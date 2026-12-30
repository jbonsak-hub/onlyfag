/* The stepwise lesson about the electromagnetic spectrum, from a camera to a bar of chocolate. */
const {runLesson}=require('./lesson-checks.cjs');
const kit='../naturfag/bolger-straling/em-start/';
runLesson('em',['kamera','storrelse','lysfart','fotoner','farger','sjokolade'],({assert,open,solved,followed,range,pick})=>{
 const wait=(page,ms)=>page.waitForTimeout(ms),label=content=>content.locator('#r2-task .r2-task');
 const solve={
  async kamera(content,page){
   const canvas=content.locator('#r2-canvas'),camera=id=>content.locator(`[data-cam=${id}]`).click();
   // Where the camera should point, and how the answer is seen in the picture.
   const move=async(x,y)=>{await canvas.focus();for(let i=0;i<14;i++)await page.keyboard.press('ArrowLeft');for(let i=0;i<14;i++)await page.keyboard.press('ArrowUp');for(let i=0;i<x;i++)await page.keyboard.press('ArrowRight');for(let i=0;i<y;i++)await page.keyboard.press('ArrowDown');};
   const either=async()=>{const buttons=label(content).locator('[data-pick]');for(const i of [0,1]){await buttons.nth(i).click();if(await buttons.nth(i).getAttribute('data-result')==='right')break;}await solved(content);};
   await label(content).locator('[data-pick]').first().click();
   await camera('ir');await move(5,6);await either();assert.match(await label(content).innerText(),/infrarød stråling/i);await content.locator('#e2-next').click();
   await camera('rontgen');await move(13,7);await pick(content,'#r2-task',0,1);await solved(content);await content.locator('#e2-next').click();
   await camera('uv');for(const x of [3,8]){await move(x,13);await wait(page,60);}await either();await content.locator('#e2-next').click();
   await camera('radio');await move(0,6);await pick(content,'#r2-task',0,2);
  },
  async storrelse(content){
   await range(content,'[data-w=zoom]',285);await solved(content);
   await range(content,'[data-w=zoom]',747);await content.locator('#r2-extra',{hasText:'øyet kan se'}).waitFor();
   await range(content,'[data-w=zoom]',700);await range(content,'[data-w=zoom]',545);await followed(content);
   assert.match(await content.locator('#r2-learn').innerText(),/det elektromagnetiske spekteret/);
  },
  async lysfart(content,page){
   const hint=async(slot,n)=>{await content.locator(`${slot} [data-pick="${n}"]`).click();assert.match(await content.locator('.r2-hint').last().innerText(),/knappen/);};
   await hint('#r2-task',0);await content.locator('#e2-send').click();await content.locator('#r2-canvas').press('Tab');await page.waitForTimeout(1500);await pick(content,'#r2-task',3,1);
   await content.locator('#e2-talk').click();await page.waitForTimeout(2900);await pick(content,'#r2-extra',1,0);
   await content.locator('#e2-sun').click();await page.waitForTimeout(4000);await pick(content,'#r2-extra',1,2);await followed(content);
  },
  async fotoner(content){
   await range(content,'[data-w=power]',10);await pick(content,'#r2-task',1,0);
   await content.locator('[data-lamp=uv]').click();await content.locator('#r2-extra',{hasText:'Hvorfor hjalp det ikke'}).waitFor();await pick(content,'#r2-extra',0,1);await followed(content);
  },
  async farger(content){
   const lamp=i=>content.locator(`[data-light="${i}"]`).click();
   await lamp(2);await solved(content);await lamp(0);await content.locator('#r2-task',{hasText:'Hvorfor er sitronen gul'}).waitFor();await pick(content,'#r2-task',1,0);await solved(content);
  },
  async sjokolade(content){
   await content.locator('#e2-cook').click();await solved(content);await range(content,'[data-w=ruler]',173);assert.match(await content.locator('#r2-extra .r2-hint').innerText(),/hoppet over/);
   await range(content,'[data-w=ruler]',80);await pick(content,'#r2-extra',2,0);await content.locator('#r2-extra',{hasText:'2450'}).waitFor();await pick(content,'#r2-extra',0,1);await followed(content);
   assert.match(await content.locator('#r2-learn').innerText(),/lysfarten/);
  }
 };
 return {solve,checks:{
  'The numbers behind the models':async()=>{
   const {bands,bandAt,lengthAt,place}=await import(kit+'em-kit.js'),{things}=await import(kit+'chapters-waves.js'),{goods,seenColor,ovenWave}=await import(kit+'chapters-light.js');
   assert.deepEqual([100,.0122,1e-5,5e-7,1e-7,1e-10,1e-13].map(length=>bandAt(length).id),bands.map(b=>b.id));
   assert.ok(Math.abs(lengthAt(place(5e-7))/5e-7-1)<1e-9);
   assert.ok(things.every((t,i)=>!i||t.size<things[i-1].size),'The things get smaller and smaller.');
   assert.ok(Math.abs(ovenWave-.1224)<.0001);
   assert.ok(Math.max(...seenColor(goods[0].back,[0,1,1]))<.06,'The tomato is dark without red light.');
  }
 }};
});
