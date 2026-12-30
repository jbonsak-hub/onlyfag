/* The stepwise radioactivity lesson, the fission and fusion model, and the step-by-step exercise banks. */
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
const chapters=['kjernen','isotoper','stabil','nuklidekart','henfall','likninger','veien','ladning','halveringstid','karbonklokka'];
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
  async 'The ten chapters follow each other, and the address follows along'(){
   const {page,content,close}=await open('stralevern/fagstoff');
   await page.locator('[data-waves-toggle="radioaktivitet"]').click();
   await content.locator('#r2-lesson').waitFor();
   assert.deepEqual(await page.locator('[data-waves-topic="radioaktivitet"]').evaluateAll(links=>links.map(link=>link.dataset.wavesView)),['kom-i-gang','fagstoff','oppgaver','begreper']);
   assert.equal(await page.locator('[data-waves-toggle="radioaktivitet2"]').count(),0);
   const links=content.locator('[data-chapter]'),title=content.locator('#r2-title'),titles=new Set();
   assert.deepEqual(await links.evaluateAll(all=>all.map(one=>one.dataset.chapter)),chapters);
   assert.equal(await content.locator('#r2-back').isVisible(),false);
   for(const [i,id] of chapters.entries()){
    if(i){
     await content.locator('#r2-forward').click();
     await page.waitForURL(new RegExp('#waves/radioaktivitet/kom-i-gang/'+id+'$'));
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
   await page.waitForURL(/#waves\/stralevern\/fagstoff$/);
   await content.locator('#ri-shielding').waitFor();
   await close();
  },
  async 'Reaction equations leave out a new part every time'(){
   const {reactions,openings,totals,createDeck}=await import('../naturfag/bolger-straling/radioaktivitet-start/reactions.js');
   assert.ok(reactions.length>=40);
   for(const reaction of reactions){
    for(const key of ['a','z']){const [before,after]=totals(reaction,key);assert.equal(before,after,reaction.id+' balances');}
    assert.ok(reaction.fact.length>30&&openings(reaction).length>=3,reaction.id);
   }
   const deck=createDeck(),dealt=Array.from({length:200},()=>deck.next()),parts=new Set(dealt.map(({gap})=>gap.part));
   dealt.forEach((reaction,i)=>{
    assert.ok(!dealt.slice(Math.max(0,i-10),i).some(({id})=>id===reaction.id),'Ten other reactions come before a repeat.');
    for(const key of ['a','z']){const [before,after]=totals(reaction,key);assert.equal(before,after,reaction.id);}
   });
   assert.deepEqual([...parts].sort(),['a','both','count','kind','z']);
   assert.ok(dealt.filter(({decay})=>!decay).length>60,'Collisions, fission and fusion are part of the practice.');

   for(const [width,height] of [[1092,614],[390,844]]){
    const {page,content,close}=await open('radioaktivitet/kom-i-gang/likninger',{width,height});
    const board=content.locator('.r2-eq'),task=content.locator('#r2-task'),next=content.locator('[data-next]'),even=board.locator('.sign[data-even="true"]');
    const fits=async()=>{
     assert.ok((await size(content)).wide<=0);
     assert.equal(await board.evaluate(el=>{
      const frame=el.getBoundingClientRect(),boxes=[...el.querySelectorAll('[data-term],[data-sign]')].map(part=>{const range=document.createRange();range.selectNodeContents(part);return range.getBoundingClientRect();});
      return boxes[0].left>=frame.left&&boxes.at(-1).right<=frame.right&&boxes.every((box,i)=>!i||boxes[i-1].right<=box.left);
     }),true,'The equation fits '+width);
    };
    if(width>760){
     const [text,picture]=await Promise.all(['.r2-panel','.r2-stage'].map(name=>content.locator(name).evaluate(el=>el.getBoundingClientRect().width)));
     assert.ok(text>=378&&text>picture*.7,'The text has room beside the picture.');
    }
    await content.locator('[data-round="4"]').click();
    await task.getByRole('button',{name:/elektron/}).click();
    assert.match(await task.innerText(),/210 før pila og 206 etter/);
    await task.getByRole('button',{name:/alfapartikkel/}).click();
    assert.equal(await even.count(),2);
    assert.match(await content.locator('#r2-learn').innerText(),/210 − 206 = 4/);
    await next.click();
    const mass=board.locator('[data-in="a"]'),charge=board.locator('[data-in="z"]');
    assert.equal(await task.getByRole('button',{name:'Sjekk'}).isDisabled(),true);
    await mass.fill('32');await charge.fill('14');await charge.press('Enter');
    assert.match(await task.innerText(),/Protontallene går ikke opp/);
    assert.equal(await charge.getAttribute('aria-invalid'),'true');
    assert.equal(await charge.evaluate(el=>el===document.activeElement),true);
    await charge.fill('16');await charge.press('Enter');
    assert.equal(await even.count(),2);
    assert.match(await board.innerText(),/S/);
    assert.match(await content.locator('.r2-count').innerText(),/2 løst/);
    assert.equal(await next.evaluate(el=>el===document.activeElement),true,'Enter leads on to the next equation.');
    for(let i=0;i<14;i++){
     await next.press('Enter');
     await fits();
     const inputs=board.locator('input');
     if(await inputs.count()){
      for(const input of await inputs.all())await input.fill('1');
      await task.getByRole('button',{name:'Sjekk'}).click();
      if(await even.count()<2)await content.locator('[data-show]').click();
     }else for(const choice of await task.locator('[data-pick]').all()){if(await even.count()<2)await choice.click();}
     assert.equal(await even.count(),2,'The solution balances.');
     await fits();
    }
    await close();
   }
  },
  async 'A deep link opens its chapter, and the earlier addresses lead to the lesson'(){
   const {page,content,close}=await open('radioaktivitet/kom-i-gang/nuklidekart',{width:390,height:844});
   await content.locator('[data-chapter="nuklidekart"][aria-current="step"]').waitFor();
   for(const id of chapters){
    await content.locator(`[data-chapter="${id}"]`).click();
    assert.ok((await size(content)).wide<=0,id+' has no sideways scrolling on a phone');
   }
   for(const [from,to] of [
    ['radioaktivitet2/fagstoff','radioaktivitet/kom-i-gang'],
    ['radioaktivitet2/fagstoff/veien','radioaktivitet/kom-i-gang/veien'],
    ['stralevern/fagstoff/kjerneenergi2','stralevern/fagstoff/kjerneenergi']
   ]){
    await page.goto('about:blank');
    await page.goto(base+'/naturfag.html#waves/'+from);
    await page.waitForURL(new RegExp('#waves/'+to+'(?:/|$)'));
    await content.locator(to.startsWith('stralevern')?'.ne-energy':'#r2-lesson').waitFor();
   }
   await close();
  },
  async 'Isotopes come from changing only the number of neutrons'(){
   const {content,close}=await open('radioaktivitet/kom-i-gang/isotoper');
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
   const {content,close}=await open('radioaktivitet/kom-i-gang/nuklidekart');
   const canvas=content.locator('#r2-canvas'),state=()=>canvas.evaluate(async el=>{await new Promise(done=>setTimeout(done,90));return el.toDataURL();});
   const next=content.locator('#r2-controls button').first();
   await next.click();await next.click();
   const before=await state();
   await canvas.press('ArrowRight');
   assert.notEqual(await state(),before,'An arrow key moves the marked square.');
   await close();
  },
  async 'A neutron starts the reactor, and the rods control the power'(){
   const {content,close}=await open('stralevern/fagstoff/kjerneenergi',{reducedMotion:'no-preference'});
   const model=content.locator('.ne-energy'),text=model.locator('#ne-description'),next=model.locator('#ne-next');
   await model.locator('canvas').scrollIntoViewIfNeeded();
   await model.getByRole('button',{name:'Send inn et nøytron'}).press('Enter');
   assert.equal(await next.getAttribute('aria-disabled'),'true','The next step waits for the animation.');
   for(const result of [/svært ustabil/,/Dette er fisjon/,/siste nøytronet får fortsette/,/én ny/]){
    await text.getByText(result).or(text.filter({hasText:result})).first().waitFor();
    await next.click();
   }
   const rods=model.getByRole('slider',{name:/Kontrollstaver/});
   await rods.fill('55');
   assert.equal(await rods.getAttribute('aria-valuetext'),'55 prosent oppe');
   await text.filter({hasText:/Stabil drift/}).waitFor({timeout:25000});
   await rods.fill('100');
   await text.filter({hasText:/For høy effekt/}).waitFor({timeout:15000});
   await text.filter({hasText:/Reaktoren er stoppet/}).waitFor({timeout:15000});
   assert.equal(await rods.inputValue(),'0');
   assert.equal(await rods.isEnabled(),true);
   await close();
  },
  async 'Every neutron hits in the runaway chain, which ends in a whole block of uranium'(){
   const {content,close}=await open('stralevern/fagstoff/kjerneenergi',{reducedMotion:'no-preference'});
   const model=content.locator('.ne-energy'),text=model.locator('#ne-description'),next=model.locator('#ne-next');
   await model.locator('[data-ne-mode="runaway"]').click();
   await model.locator('canvas').scrollIntoViewIfNeeded();
   for(const result of [/ustabil uran/,/Tre nøytroner farer ut/,/ni nøytroner er på vei/,/Ni spaltinger/,/27 spaltinger/]){
    await next.click();
    await text.filter({hasText:result}).waitFor();
   }
   await next.click();
   await text.filter({hasText:/Ett nøytron førte til/}).waitFor({timeout:30000});
   const count=Number((await text.innerText()).replace(/\s/g,'').match(/til(\d+)spaltinger/)[1]);
   assert.ok(count>100,'Most of the uranium is split: '+count);
   await close();
  },
  async 'Every radiation exercise can be solved, by dragging, tapping or from the keyboard'(){
   const answers={
    1:{phone:'no',bulb:'no',micro:'no',remote:'no',xray:'yes',radon:'yes',source:'yes'},
    4:{alpha:'t-alpha',beta:'t-beta',gamma:'t-gamma'},6:{alpha:'hold',beta:'box',gamma:'eat'},
    12:{banana:'n1',tooth:'n2',plane:'n3',year:'n4',ct:'n5'},15:{tooth:'ray',ct:'ray',plane:'ray',dust:'on',mush:'on',radon:'on'},
    16:{xray:'xray',ct:'ct',pet:'pet',beam:'beam',target:'target',clean:'clean'},
    18:{sun:'fusion',plant:'fission',split:'fission',join:'fusion',u:'fission',h:'fusion',n:'fission',hot:'fusion'},
    20:{co2:'pro',fuel:'pro',steady:'pro',waste:'con',risk:'con',cost:'con'}
   };
   const {page,content,close}=await open('stralevern/oppgaver',{height:900});
   const step=n=>content.locator(`[data-bank-open="sv-q${n}"]`),card=content.locator('.q-now');
   const part=selector=>card.locator(selector);
   async function put(chip,target,how){
    const from=part(`[data-pl-chip="${chip}"]`),to=part(`[data-pl-target="${target}"]`);
    if(how==='drag')return from.dragTo(to);
    if(how==='key'){await from.press('Enter');return to.locator('.pl-put').press('Enter');}
    await from.click();
    const {width,height}=await to.evaluate(el=>({width:el.clientWidth,height:el.clientHeight}));
    await to.click({position:{x:width-8,y:height-6}});
   }
   async function measure(source,shield){
    await part(`[data-source="${source}"]`).click();await part(`[data-shield="${shield}"]`).click();
    const log=part(`[data-log="${source}${shield}"]`);
    await log.filter({hasText:/\d/}).waitFor();
    // The counter settles after about a second.
    await page.waitForTimeout(1200);
    return Number(await log.innerText());
   }
   const number=async(...values)=>{for(const [i,value] of values.entries())await part('.q-number-form input').nth(i).fill(value);await part('.q-number-form [type=submit]').click();};
   const slide=(name,value)=>part(`[data-k="${name}"]`).fill(String(value));
   const special={
    2:async()=>{await part('[data-hit]').click();await part('[data-choice="0"]').click();},
    3:async()=>{
     for(const source of 'ABC'){
      const paper=await measure(source,'paper'),metal=await measure(source,'metal');
      await put(paper<60?'alpha':metal<60?'beta':'gamma',source,'tap');
     }
     await part('.tk-check').click();
    },
    5:()=>number('4'),7:()=>part('[data-choice="2"]').click(),
    8:async()=>{for(const place of ['plane','cellar','boat']){await part(`[data-place="${place}"]`).click();if(place!=='boat')await part('.tk-check').click();}},
    9:async()=>{for(let i=0;i<8;i++){const button=part(`[data-measure="${i%2}"]`);await button.click();await part('[data-measure]:not([disabled])').first().waitFor();}await part('[data-verdict="b"]').click();},
    10:async()=>{for(const choice of ['Bakken under huset','Ny gass siver inn hele tiden','Tette sprekker og lufte'])await part('label').filter({hasText:choice}).click();await part('[type=submit]').click();},
    11:()=>number('5000'),13:()=>number('1000'),
    14:async()=>{for(const [name,value] of [['distance',2],['time',2.5],['lead',2]]){await slide(name,value);if(name!=='lead')await part('[data-reset]').click();}},
    17:async()=>{await part('[data-clear]').click();for(const i of [0,1,3,5])await part(`[data-dir="${i}"]`).dispatchEvent('click');},
    19:()=>number('27','1')
   };
   assert.equal(await content.locator('[data-bank-open]').count(),20);
   for(let n=1;n<=20;n++){
    await step(n).click();
    assert.equal(await part('.q-prompt').first().isVisible(),true);
    assert.equal(await content.locator('.q-card:visible').count(),1,'One exercise is shown at a time.');
    if(special[n])await special[n]();
    else{
     let i=0;
     for(const [chip,target] of Object.entries(answers[n])){
      const how=['drag','key','tap'][i++%3];
      await put(chip,target,how);
      await part(`[data-pl-target="${target}"] [data-pl-chip="${chip}"]`).waitFor().catch(()=>{throw new Error(`sv-q${n}: ${chip} was not placed (${how})`);});
     }
     await part('.tk-check').click();
    }
    await part('.q-status').waitFor().catch(()=>{throw new Error('sv-q'+n+' was not solved');});
    assert.equal(await step(n).getAttribute('data-done')!==null,true,'sv-q'+n+' is marked in the overview');
    assert.ok((await size(content)).wide<=0);
   }
   await close();
  },
  async 'Neste oppgave walks through the radioactivity bank and keeps the answers given'(){
   const {page,content,close}=await open('radioaktivitet/oppgaver');
   const now=content.locator('.q-now'),ids=await content.locator('[data-bank-open]').evaluateAll(all=>all.map(one=>one.dataset.bankOpen));
   assert.equal(ids.length,28);
   assert.equal(await now.getAttribute('data-question'),ids[0]);
   await content.locator('.bank-next').click();
   assert.equal(await now.getAttribute('data-question'),ids[1]);
   await now.locator('[data-nt="n"][data-by="1"]').click();
   await now.locator('.tk-check').click();
   const say=await now.locator('.tk-say').innerText();
   assert.ok(say.length>10,'A wrong nucleus gets useful feedback.');
   await content.locator(`[data-bank-open="${ids[5]}"]`).press('Enter');
   assert.equal(await now.getAttribute('data-question'),ids[5]);
   await content.locator(`[data-bank-open="${ids[1]}"]`).click();
   assert.equal(await now.locator('.tk-say').innerText(),say);
   await page.setViewportSize({width:390,height:844});
   for(const id of ids){
    await content.locator(`[data-bank-open="${id}"]`).evaluate(button=>button.click());
    assert.ok((await size(content)).wide<=0,id+' has no sideways scrolling on a phone');
   }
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
