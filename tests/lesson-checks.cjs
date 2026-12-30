/* Shared harness for the stepwise lessons: every chapter is opened, solved and measured. */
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
const capital=text=>text[0].toUpperCase()+text.slice(1);
// `make(tools)` gives {solve, checks}: one solver for each chapter, and extra checks for the topic.
exports.runLesson=async(topic,chapters,make)=>{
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
 async function pick(content,slot,right,wrong){
  const box=content.locator(slot);
  if(wrong!==undefined){
   await box.locator('[data-pick]').nth(wrong).click();
   assert.ok((await box.locator('.r2-hint').innerText()).length>15,'A wrong choice gets a useful hint.');
  }
  await box.locator('[data-pick]').nth(right).click();
 }
 const shots=process.env.SCREENSHOT_DIR;
 const {solve,checks:extra={}}=make({assert,open,size,solved,followed,finished,range,pick});
 assert.deepEqual(Object.keys(solve),chapters,'Every chapter has a solution.');
 async function chapter(id,width,height){
  const {page,content,close}=await open(topic+'/kom-i-gang/'+id,{width,height});
  await content.locator(`[data-chapter="${id}"][aria-current="step"]`).waitFor();
  assert.ok((await content.locator('#r2-canvas').getAttribute('aria-label')).length>20,id+' describes its figure');
  const before=await size(content);assert.ok(before.wide<=0,`${id} is not wider than ${width}`);
  if(width>1300)assert.ok(before.tall<=1,`${id} fits a laptop screen (${before.tall})`);
  await solve[id](content,page);await finished(content,id);
  const after=await size(content);if(shots)await page.screenshot({path:path.join(shots,`${topic}-${id}-${width}.png`)});
  assert.ok(after.wide<=0,`${id} is not wider than ${width} when it is solved`);
  if(width>1300)assert.ok(after.tall<=1,`${id} fits a laptop screen when it is solved (${after.tall})`);
  if(width<500){const small=await content.locator('.r2 button:visible').evaluateAll(all=>all.filter(b=>!b.matches('.r2-reveal,[data-chapter]')&&b.getBoundingClientRect().height<34).map(b=>b.textContent));assert.deepEqual(small,[],id+' has room for a finger');}
  await close();
 }
 const checks={
  async 'The lesson opens first, and the address follows along'(){
   const other=topic==='stralevern'?'radioaktivitet':'stralevern',{page,content,close}=await open(other+'/fagstoff');
   await page.locator(`[data-waves-toggle="${topic}"]`).click();
   await content.locator(`#r2-lesson[data-lesson="${topic}"]`).waitFor();
   assert.deepEqual(await page.locator(`[data-waves-topic="${topic}"]`).evaluateAll(links=>links.map(link=>link.dataset.wavesView)),['kom-i-gang','fagstoff','oppgaver','begreper']);
   assert.deepEqual(await content.locator('[data-chapter]').evaluateAll(all=>all.map(one=>one.dataset.chapter)),chapters);
   const titles=new Set([await content.locator('#r2-title').innerText()]);
   for(const id of chapters.slice(1)){
    await content.locator('#r2-forward').click();
    await page.waitForURL(new RegExp(`#waves/${topic}/kom-i-gang/${id}$`));
    titles.add(await content.locator('#r2-title').innerText());
   }
   assert.equal(titles.size,chapters.length);
   assert.equal(await content.locator('#r2-forward').isVisible(),false);
   await page.goBack();await page.waitForURL(new RegExp(`#waves/${other}/fagstoff$`));await close();
  },
  ...extra,
  ...Object.fromEntries(chapters.flatMap(id=>[[1366,768],[390,844]].map(([w,h])=>[`${capital(id)} can be solved at ${w} × ${h}`,()=>chapter(id,w,h)])))
 };
 const [part,parts]=(process.env.SHARD||'1/1').split('/').map(Number),only=process.env.ONLY;
 for(const [name,run] of Object.entries(checks).filter(([name],i)=>only?name.toLowerCase().includes(only):i%parts===part-1)){
  errors.length=0;
  try{await run();assert.deepEqual(errors,[]);console.log('ok   '+name);}
  catch(error){failures.push(name);console.log('FEIL '+name+'\n     '+(error.stack||error).split('\n').slice(0,6).join('\n     '),errors.slice(0,2));}
 }
 await browser.close();server.close();
 console.log(failures.length?failures.length+' failed':'All checks passed');
 process.exit(failures.length?1:0);
};
