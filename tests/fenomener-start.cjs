/* The stepwise lesson about wave phenomena, from an echo to seven phenomena in one picture. */
const {runLesson}=require('./lesson-checks.cjs');
const kit='../naturfag/bolger-straling/fenomener-start/';
runLesson('fenomener',['ekko','speil','mynten','hjulene','regnbue','bassen','motes','boble','skjelv','forbi','havna'],({assert,open,solved,followed,range,pick})=>{
 const text=(content,slot,words)=>content.locator(slot,{hasText:words}).waitFor();
 const canvas=content=>content.locator('#r2-canvas');
 const rest=(content,ms)=>content.locator('body').evaluate((_,wait)=>new Promise(done=>setTimeout(done,wait)),ms);
 const keys=async(content,page,list)=>{await canvas(content).focus();for(const key of list)await page.keyboard.press(key);};
 const solve={
  async ekko(content){
   await content.locator('#f2-shout').click();await text(content,'#r2-task','Ekkoet kom etter 3 sekunder');await pick(content,'#r2-task',1,0);
   await content.locator('#f2-sea').click();await range(content,'[data-w=boat]',364);await rest(content,900);
   for(const x of [128,232,286,334]){if(await content.locator('#r2-extra [data-done]').count())break;await range(content,'[data-w=boat]',x);await rest(content,1500);if(x===128)assert.match(await content.locator('#r2-extra .r2-hint').innerText(),/skarpe kanter/);}
   await followed(content);
  },
  async speil(content){
   for(let v=2;v<=33;v+=1.25){if(await content.locator('#f2-cloth').count())break;await range(content,'[data-w=turn]',v);await rest(content,420);}
   await content.locator('#f2-cloth').click();await range(content,'[data-w=mark]',20);await content.locator('#f2-open').click();await text(content,'#r2-task .r2-hint','Sammenlign de to vinklene');await rest(content,2900);
   await range(content,'[data-w=mark]',46);await content.locator('#f2-open').click();await text(content,'#r2-extra','Speilet blir vridd');await rest(content,400);
   await range(content,'[data-w=mark]',22);await content.locator('#f2-open').click();await text(content,'#r2-learn','refleksjonsloven');
  },
  async mynten(content){await range(content,'[data-w=water]',40);await range(content,'[data-w=water]',100);await text(content,'#r2-task','Hva gjorde vannet');await pick(content,'#r2-task',1,0);await pick(content,'#r2-extra',0,1);await followed(content);},
  async hjulene(content){
   await range(content,'[data-w=aim]',28);await content.locator('#f2-roll').click();await text(content,'#r2-task .r2-hint','under ballen');await rest(content,1800);
   await range(content,'[data-w=aim]',40);await content.locator('#f2-roll').click();await text(content,'#r2-extra','Hvorfor svingte de');await pick(content,'#r2-extra',0,1);
   await range(content,'[data-w=aim]',0);await content.locator('#f2-roll').click();await content.locator('#f2-light').click();await text(content,'#r2-learn','bølgetopper');
  },
  async regnbue(content,page){
   const box=await canvas(content).boundingBox(),w=box.width,h=box.height,R=Math.min(h*.7,w*.465),land=h*.8,at=turn=>[w/2-R*.96*Math.cos(turn*Math.PI),land+R*.09-R*.96*Math.sin(turn*Math.PI)];
   if(w>500){const go=(turn)=>page.mouse.move(box.x+at(turn)[0],box.y+Math.min(at(turn)[1],land-6));await go(.04);await page.mouse.down();for(let round=0;round<3;round++)for(let i=0;i<=40;i++){await go(.04+.92*(round%2?1-i/40:i/40));await rest(content,16);}await page.mouse.up();}
   else{let [x,y]=[w*.5,h*.36];const step=w*.03;for(const turn of [...Array(12)].map((_,i)=>.5-i*.042).concat([...Array(23)].map((_,i)=>.04+i*.042))){const [a,b]=at(turn),list=[];while(Math.abs(a-x)>step*.6){list.push(a>x?'ArrowRight':'ArrowLeft');x+=Math.sign(a-x)*step;}while(Math.abs(b-y)>step*.6){list.push(b>y?'ArrowDown':'ArrowUp');y+=Math.sign(b-y)*step;}await keys(content,page,list);if(await content.locator('#f2-drop').count())break;}}
   await content.locator('#f2-drop').click();await pick(content,'#r2-task',1,0);await pick(content,'#r2-extra',0,1);await followed(content);
  },
  async bassen(content,page){
   for(const i of [1,2])await content.locator(`[data-tone="${i}"]`).click();await pick(content,'#r2-task',0,2);await text(content,'#r2-extra','Dra deg selv');await keys(content,page,Array(9).fill('ArrowDown'));
   await text(content,'#r2-task','Døra er 1 meter bred');await pick(content,'#r2-task',0,1);await pick(content,'#r2-extra',0,1);await followed(content);
  },
  async motes(content){
   const send=async()=>{await content.locator('#f2-send').click();};
   await send();await text(content,'#r2-task .r2-hint','slokket hverandre');await rest(content,1300);await content.locator('[data-side="1"][data-way="1"]').click();await send();await solved(content);await rest(content,1300);
   await content.locator('[data-side="0"][data-way="-1"]').click();await send();await text(content,'#r2-extra','Hva skjedde med bølgene');await pick(content,'#r2-extra',0,1);await followed(content);
  },
  async boble(content){await range(content,'[data-w=film]',199);await text(content,'#r2-task','Bobla ble lilla');await pick(content,'#r2-task',0,1);await range(content,'[data-w=film]',5);await followed(content);},
  async skjelv(content){
   await range(content,'[data-w=shake]',22);await solved(content);await range(content,'[data-w=shake]',90);await text(content,'#r2-task','Hvorfor svinger ett hus');await pick(content,'#r2-task',0,1);
   await content.locator('#f2-ball').click();await range(content,'[data-w=shake]',22);await followed(content);
  },
  async forbi(content){
   await content.locator('#f2-go').click();await text(content,'#r2-task','Når ble tonen mørkere');await pick(content,'#r2-task',1,0);await content.locator('#f2-three').click();
   const shown=await canvas(content).getAttribute('aria-label'),most='ABC'.indexOf(shown.match(/Kurve (.) faller mest/)[1]);await pick(content,'#r2-extra',most,(most+1)%3);await followed(content);
  },
  async havna(content){
   const {places}=await import(kit+'chapters-harbour.js');
   for(let k=0;k<places.length;k++){
    const name=(await content.locator('.f2-names [data-now]').innerText()).trim(),i=places.findIndex(p=>p.name===name);
    if(!k){await content.locator(`[data-spot="${(i+3)%places.length}"]`).click();assert.equal(await content.locator('#r2-task .r2-hint').innerText(),places[i].means);}
    await content.locator(`[data-spot="${i}"]`).click();await text(content,'#r2-task [data-done]',name);if(k<places.length-1)await content.locator('#f2-next').click();
   }
   assert.equal(await content.locator('.f2-names [data-found]').count(),places.length);assert.equal(await content.locator('.r2-end [data-route="fenomener/oppgaver"]').count(),1);
  }
 };
 return {solve,checks:{
  'The numbers behind the models'(){return Promise.all(['bounce','bend','meet','rhythm','harbour'].map(name=>import(kit+`chapters-${name}.js`))).then(async([bounce,bend,meet,rhythm,harbour])=>{
   const near=(a,b,by,why)=>assert.ok(Math.abs(a-b)<=by,`${why}: ${a} is not ${b}`);
   assert.equal(2*bounce.cliff/340,3,'The echo takes three seconds.');
   for(const wreck of [232,286,334])for(const x of [wreck-40,wreck+40])assert.ok(bounce.echoTime(bounce.seaBed(wreck,wreck))<bounce.echoTime(bounce.seaBed(x,wreck))-.012,'The echo is quicker above the wreck.');
   for(const tilt of [-5,4,16])near(bounce.reflected(tilt)-tilt,50+tilt,1e-9,'Angle in and out');
   const {cup}=bend;assert.ok(bend.seenBottom(0)>cup.coin+cup.half,'The coin is hidden in the dry cup.');assert.ok(bend.seenBottom(1)<cup.coin-cup.half+.012,'Water shows all of it.');
   for(const aim of [0,20,40]){const end=bend.rollWheels(aim).at(-1)[2];near(Math.sin(end),bend.sandSpeed*Math.sin(aim*Math.PI/180),1e-6,'The new direction');}
   assert.deepEqual(meet.party.tones.map((_,i)=>meet.levelAt(i,2.6,-2.5)>.5),[true,false,false],'Only the bass reaches the corner.');for(let i=0;i<3;i++)assert.ok(meet.levelAt(i,3,0)>.9);
   assert.ok(meet.reflectedLight(199,530)<.001);const [r,g,b]=meet.filmColor(199);assert.ok(g<r*.4&&g<b*.4,'Without green the film is purple.');assert.ok(Math.max(...meet.filmColor(5))<70,'The thinnest film is nearly black.');
   const sway=(k,hz,hung)=>{const s={x:0,v:0,b:0,bv:0},dt=1/480,house=rhythm.houses[k];let most=0;for(let t=0;t<40;t+=dt){const w=2*Math.PI*hz,a=rhythm.groundSwing(hz);rhythm.swayStep(house,s,a*Math.sin(w*t),a*w*Math.cos(w*t),dt,hung);if(t>25)most=Math.max(most,Math.abs(s.x-a*Math.sin(w*t)));}return most/house.high;};
   rhythm.houses.forEach((house,k)=>{const all=rhythm.houses.map((_,i)=>sway(i,house.own,false));assert.equal(all.indexOf(Math.max(...all)),k,house.name+' swings most in its own rhythm.');});assert.ok(sway(2,.5,true)<.6*sway(2,.5,false),'The ball calms the tall house.');
   const v=rhythm.kmh(300);near(rhythm.toneRatio(-20,v).ratio,1/(1-v/340),.001,'Towards you');near(rhythm.toneRatio(20,v).ratio,1/(1+v/340),.001,'Away from you');
   const {topics}=await import('../naturfag/bolger-straling/waves.js'),terms=topics[0].terms.map(t=>t.term);for(const place of harbour.places)assert.ok(terms.includes(place.name),place.name+' is in the glossary.');
  });},
  async 'The sound is off until it is asked for'(){
   const {content,close}=await open('fenomener/kom-i-gang/bassen');
   assert.equal(await content.locator('#f2-music').getAttribute('aria-pressed'),'false');await content.locator('#f2-music').click();assert.equal(await content.locator('#f2-music').getAttribute('aria-pressed'),'true');await content.locator('#f2-music').click();assert.equal(await content.locator('#f2-music').getAttribute('aria-pressed'),'false');await close();
  }
 }};
});
