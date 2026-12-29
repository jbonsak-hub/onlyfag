/* The stepwise radioactivity lesson and the interactive fission and fusion models. */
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
const chapters=['kjernen','isotoper','stabil','nuklidekart','henfall','veien','ladning','halveringstid','karbonklokka'];
(async()=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const base='http://127.0.0.1:'+server.address().port,errors=[],failures=[];
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||undefined});
 async function open(hash,{width=1366,height=768,reducedMotion='reduce'}={}){
  const context=await browser.newContext({viewport:{width,height},reducedMotion});
  await context.route('**/*',route=>route.request().url().startsWith(base)||/^(data|blob):/.test(route.request().url())?route.continue():route.abort());
  const page=await context.newPage();page.setDefaultTimeout(9000);
  page.on('pageerror',error=>errors.push(error.stack||error.message));
  await page.goto(base+'/naturfag.html#waves/'+hash);
  const content=page.frameLocator('#waves-module-frame');
  await content.locator('#topic-content > *').first().waitFor({state:'attached'});
  return {page,content,close:()=>context.close()};
 }
 const size=content=>content.locator('html').evaluate(html=>({wide:html.scrollWidth-html.clientWidth,tall:html.scrollHeight-innerHeight}));
 const checks={
  async 'The nine chapters follow each other, and the address follows along'(){
   const {page,content,close}=await open('radioaktivitet/fagstoff');
   await page.locator('[data-waves-toggle="radioaktivitet2"]').click();
   await content.locator('#r2-lesson').waitFor();
   assert.deepEqual(await page.locator('[data-waves-topic="radioaktivitet2"]').evaluateAll(links=>links.map(link=>link.dataset.wavesView)),['fagstoff']);
   const topics=await page.locator('[data-waves-toggle]').evaluateAll(all=>all.map(one=>one.dataset.wavesToggle));
   assert.equal(topics.indexOf('radioaktivitet2'),topics.indexOf('radioaktivitet')+1);
   const links=content.locator('[data-chapter]'),title=content.locator('#r2-title'),titles=new Set();
   assert.deepEqual(await links.evaluateAll(all=>all.map(one=>one.dataset.chapter)),chapters);
   assert.equal(await content.locator('#r2-back').isVisible(),false);
   for(const [i,id] of chapters.entries()){
    if(i){
     await content.locator('#r2-forward').click();
     await page.waitForURL(new RegExp('#waves/radioaktivitet2/fagstoff/'+id+'$'));
     assert.equal(await title.evaluate(el=>el===document.activeElement),true,'Neste moves the focus to the new heading.');
    }
    assert.equal(await content.locator('[data-chapter][aria-current="step"]').getAttribute('data-chapter'),id);
    assert.ok((await content.locator('#r2-canvas').getAttribute('aria-label')).length>20,id+' describes its figure');
    titles.add(await title.innerText());
    const {wide,tall}=await size(content);
    assert.ok(wide<=0&&tall<=1,`${id} fits a laptop screen (${wide}, ${tall})`);
   }
   assert.equal(titles.size,chapters.length);
   assert.equal(await content.locator('#r2-forward').isVisible(),false);
   await page.goBack();
   await page.waitForURL(/#waves\/radioaktivitet\/fagstoff$/);
   await content.locator('.ra-isotope-intro').waitFor();
   await close();
  },
  async 'A deep link opens its chapter, and a missing view falls back to the lesson'(){
   const {page,content,close}=await open('radioaktivitet2/fagstoff/nuklidekart',{width:390,height:844});
   await content.locator('[data-chapter="nuklidekart"][aria-current="step"]').waitFor();
   for(const id of chapters){
    await content.locator(`[data-chapter="${id}"]`).click();
    assert.ok((await size(content)).wide<=0,id+' has no sideways scrolling on a phone');
   }
   await page.goto(base+'/naturfag.html#waves/radioaktivitet2/oppgaver');
   await content.locator('#r2-lesson').waitFor();
   await close();
  },
  async 'Isotopes come from changing only the number of neutrons'(){
   const {content,close}=await open('radioaktivitet2/fagstoff/isotoper');
   const label=content.locator('.r2-id'),more=content.locator('[data-step="1"]');
   assert.match(await label.innerText(),/12/);
   await more.click();
   assert.match(await label.innerText(),/13/);
   await more.press('Enter');
   assert.match(await label.innerText(),/14/);
   assert.equal(await more.isDisabled(),true);
   assert.match(await content.locator('#r2-learn').innerText(),/isotop/i);
   await close();
  },
  async 'The nuclide chart can be used from the keyboard'(){
   const {content,close}=await open('radioaktivitet2/fagstoff/nuklidekart');
   const canvas=content.locator('#r2-canvas'),state=()=>canvas.evaluate(async el=>{await new Promise(done=>setTimeout(done,90));return el.toDataURL();});
   const next=content.locator('#r2-controls button').first();
   await next.click();await next.click();
   const before=await state();
   await canvas.press('ArrowRight');
   assert.notEqual(await state(),before,'An arrow key moves the marked square.');
   await close();
  },
  async 'One neutron splits uranium, and the rods control the power'(){
   const {content,close}=await open('stralevern/fagstoff/kjerneenergi2',{reducedMotion:'no-preference'});
   const lab=content.locator('#nl-lab'),text=lab.locator('#nl-text');
   await lab.locator('canvas').scrollIntoViewIfNeeded();
   await lab.getByRole('button',{name:'Send et nøytron'}).press('Enter');
   await text.getByText(/spalting av en tung atomkjerne/).waitFor();
   await lab.getByRole('button',{name:'Bruk energien i et kraftverk'}).click();
   assert.equal(await lab.locator('[data-nl-step][aria-current]').innerText().then(name=>name.replace(/\s/g,'')),'2Kraftverket');
   const rods=lab.getByRole('slider',{name:/Kontrollstaver/});
   await rods.fill('55');
   assert.equal(await rods.getAttribute('aria-valuetext'),'55 prosent oppe');
   await text.getByText(/Stabil drift/).waitFor({timeout:25000});
   await rods.fill('100');
   await text.getByText(/For høy effekt/).waitFor({timeout:15000});
   await text.getByText(/falt ned av seg selv/).waitFor();
   assert.equal(await rods.inputValue(),'0');
   assert.equal(await rods.isEnabled(),true);
   await close();
  },
  async 'Control rods stop the chain that grows without them'(){
   const {content,close}=await open('stralevern/fagstoff/kjerneenergi2',{reducedMotion:'no-preference'});
   const lab=content.locator('#nl-lab'),text=lab.locator('#nl-text');
   await lab.locator('[data-nl-tab="runaway"]').click();
   await lab.locator('canvas').scrollIntoViewIfNeeded();
   await lab.getByRole('button',{name:'Send ett nøytron'}).click();
   await text.getByText(/Ett nøytron førte til/).waitFor({timeout:20000});
   const count=Number((await text.innerText()).match(/(\d+)\s+spaltinger/)[1]);
   assert.ok(count>40,'Most of the uranium is split: '+count);
   await lab.locator('[data-nl-step="1"]').click();
   await lab.getByRole('button',{name:'Send ett nøytron'}).click();
   await text.getByText(/Bare den første|før den stoppet/).waitFor({timeout:20000});
   const limited=Number((await text.innerText()).match(/(\d+) spaltinger/)?.[1]||1);
   assert.ok(limited<count/2,'The rods keep the chain short: '+limited);
   await close();
  },
  async 'Fusion needs a high temperature and ends as sunlight'(){
   const {content,close}=await open('stralevern/fagstoff/kjerneenergi2',{reducedMotion:'no-preference'});
   const lab=content.locator('#nl-lab'),text=lab.locator('#nl-text'),join=lab.locator('#nl-join');
   await lab.locator('[data-nl-tab="fusion"]').press('Enter');
   await lab.locator('canvas').scrollIntoViewIfNeeded();
   await join.click();
   await text.getByText(/frastøter hverandre/).waitFor();
   await lab.getByRole('slider',{name:/Temperatur/}).fill('100');
   for(const result of [/smeltet sammen til hydrogen-2/,/blitt til helium-3/,/Tilbake er helium-4/]){
    await join.click();
    await text.getByText(result).waitFor();
    await lab.locator('#nl-next').click();
   }
   assert.match(await text.innerText(),/stråler ut som lys/);
   assert.equal(await lab.locator('[data-nl-step="3"]').getAttribute('aria-current'),'step');
   await close();
  }
 };
 try{
  await Promise.all(Object.entries(checks).map(async([name,check])=>{
   try{await check();}catch(error){failures.push(name);console.error('FAIL '+name+': '+error.message);}
  }));
  assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
  console.log('Radioactivity lesson checks passed: '+Object.keys(checks).length+' groups.');
 }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
