/* The stepwise lesson about waves, from a rope to a guitar string. */
const {runLesson}=require('./lesson-checks.cjs');
const lesson='../naturfag/bolger-straling/bolger-start/';
runLesson('bolger',['tauet','maal','havet','lyd','tone','gitar','regn'],({assert,open,solved,followed,range,pick})=>{
 const wait=(page,ms)=>page.waitForTimeout(ms);
 const solve={
  async tauet(content){
   await content.locator('#w2-jerk').click();await solved(content);
   await pick(content,'#r2-extra',2,0);await followed(content);
  },
  async maal(content){
   await range(content,'[data-w=size]',40);await solved(content);
   await range(content,'[data-w=often]',20);await content.locator('#r2-extra',{hasText:'Hva gjorde du'}).waitFor();
   await pick(content,'#r2-extra',0,1);await followed(content);
  },
  async havet(content,page){
   // Too early presses are not accepted. Then the crests are followed: they come every 2.5 seconds.
   const top=content.locator('#w2-top');
   for(let i=0;i<5;i++)await top.dispatchEvent('pointerdown');
   await content.locator('.r2-hint',{hasText:'mellom toppene'}).waitFor();
   for(let i=0;i<5;i++){await top.dispatchEvent('pointerdown');if(i<4)await wait(page,2470);}
   await solved(content);
   for(let i=0;i<40&&await content.locator('[data-w=tape]').count();i++){await range(content,'[data-w=tape]',123);await wait(page,120);}
   await pick(content,'#r2-extra',0,2);await followed(content);
  },
  async lyd(content){
   await content.locator('#w2-push').click();await solved(content);
   await content.locator('#w2-tone').click();await pick(content,'#r2-extra',1,0);
   await content.locator('#w2-pump').click();await content.locator('#r2-extra',{hasText:'Pump ut lufta'}).waitFor();
   await pick(content,'#r2-extra',2,1);await followed(content);
   assert.match(await content.locator('#r2-learn').innerText(),/langsbølge/);
  },
  async tone(content){
   await content.locator('#w2-hear').click();
   await range(content,'[data-w=tone]',830);await solved(content);
   await range(content,'[data-w=tone]',930);await content.locator('#r2-extra',{hasText:'blir lysere'}).waitFor();
   await pick(content,'#r2-extra',0,1);await followed(content);
  },
  async gitar(content,page){
   await content.locator('#w2-pluck').click();await solved(content);
   await range(content,'[data-w=finger]',5);await content.locator('#w2-pluck').click();await content.locator('.r2-hint',{hasText:'262 Hz'}).waitFor();
   await range(content,'[data-w=finger]',12);await content.locator('#w2-pluck').click();await content.locator('#r2-extra',{hasText:'står den stille'}).waitFor();
   await pick(content,'#r2-extra',0,1);
   // The tune can be played with the keyboard as well.
   await content.locator('#r2-canvas').press('Home');for(let i=0;i<12;i++)await content.locator('#r2-canvas').press('ArrowLeft');
   await content.locator('#r2-canvas').press('Enter');for(let i=0;i<2;i++)await content.locator('#r2-canvas').press('ArrowRight');await content.locator('#r2-canvas').press('Enter');
  },
  async regn(content){
   const {waveExamples}=await import(lesson+'practice.js');
   const seen=[];
   for(let i=0;i<3;i++){
    const task=await content.locator('#r2-task .r2-task').innerText(),ex=waveExamples.filter(e=>task.includes(e.name)).sort((a,b)=>b.name.length-a.name.length)[0];
    assert.ok(ex&&!seen.includes(ex.name),'A new wave every time.');seen.push(ex.name);
    const find=/bølgefart/.test(task)?'v':/frekvens/.test(task)?'f':/bølgelengde/.test(task)?'l':'T',value=find==='T'?1/ex.f:ex[find],input=content.locator('.w2-answer input');
    if(!i){await input.fill('');await content.locator('.w2-answer button').click();await content.locator('.r2-hint',{hasText:'Skriv et tall'}).waitFor();await input.fill('123456');await input.press('Enter');assert.ok((await content.locator('.r2-hint').innerText()).length>15);}
    await input.fill(String(value).replace('.',','));await input.press('Enter');await solved(content);
    if(i<2)await content.locator('#w2-new').click();
   }
  }
 };
 const checks={
  async 'The numbers in the lesson are right'(){
   const {waveExamples,solution}=await import(lesson+'practice.js'),{fret,openString,hearing,toneAt}=await import(lesson+'chapters-sound.js');
   for(const e of waveExamples){assert.ok(Math.abs(e.f*e.l-e.v)<1e-9,e.name);assert.ok(e.fact.length>25);for(const k of e.ask)assert.match(solution(e,k),/<strong>[\d\s  ,]+ (m\/s|Hz|m|s)<\/strong>/);}
   assert.ok(waveExamples.length>=12&&waveExamples.filter(e=>e.where==='sound').every(e=>e.v===340));
   assert.ok(Math.abs(fret(12)-.5)<1e-9&&openString*2===392,'The middle of the string gives twice the frequency.');
   assert.ok(hearing.every(a=>a.low<a.high)&&toneAt(0)<20&&toneAt(1000)>100000);
  },
  async 'The rope and the string can be pulled'(){
   const {page,content,close}=await open('bolger/kom-i-gang/tauet',{width:1092,height:614,reducedMotion:'no-preference'});
   let box=await content.locator('#r2-canvas').boundingBox();
   // The hand is found where the rope starts.
   const s=Math.min(box.width/640,box.height/430)*1.24,x=box.x+84*s,y=box.y+box.height-Math.max(26,box.height*.1)-96*s;
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y-60*s,{steps:4});await wait(page,130);await page.mouse.move(x,y,{steps:4});await page.mouse.up();
   await solved(content);
   await content.locator('[data-chapter="gitar"]').click();await wait(page,300);box=await content.locator('#r2-canvas').boundingBox();
   await page.mouse.move(box.x+box.width*.6,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width*.6,box.y+box.height*.65,{steps:4});await page.mouse.up();
   await solved(content);await close();
  }
 };
 return {solve,checks};
});
