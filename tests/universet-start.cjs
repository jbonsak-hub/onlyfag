/* The stepwise lesson about stars and the universe, from the colours in Orion to the oldest light. */
const {runLesson}=require('./lesson-checks.cjs');
const kit='../naturfag/bolger-straling/universet-start/';
runLesson('universet',['orion','kurve','lysar','livet','fart','utvidelse','eldste-lys'],({assert,solved,followed,range,pick})=>{
 const text=(content,slot,words)=>content.locator(slot,{hasText:words}).waitFor();
 const canvas=content=>content.locator('#r2-canvas');
 const keys=async(content,page,list)=>{await canvas(content).focus();for(const key of list)await page.keyboard.press(key);};
 const solve={
  async orion(content,page){
   await keys(content,page,['ArrowRight','ArrowRight','Enter']);assert.match(await content.locator('#r2-task .r2-hint').innerText(),/blåhvit/);
   await keys(content,page,['ArrowLeft','Enter']);await content.locator('[data-w=heat]').waitFor();
   await range(content,'[data-w=heat]',429);await text(content,'#r2-task','3200');await range(content,'[data-w=heat]',814);
   await text(content,'#r2-task','vannkran');await pick(content,'#r2-task',1,0);await solved(content);
  },
  async kurve(content){
   await content.locator('#r2-task [data-pick="1"]').click();assert.match(await content.locator('#r2-task .r2-hint').innerText(),/Dra i glideren/);
   await range(content,'[data-w=star]',600);await pick(content,'#r2-task',0);await range(content,'[data-w=star]',405);
   await text(content,'#r2-extra','Hvorfor blir ikke');await pick(content,'#r2-extra',1,0);await range(content,'[data-w=star]',763);await text(content,'#r2-task','Sirius');
  },
  async lysar(content){
   const {places}=await import(kit+'chapters-space.js'),span=Math.log10(3.6e6*31557600),go=id=>range(content,'[data-w=light]',Math.round(Math.log10(places.find(p=>p.id===id).time)/span*1500));
   await go('sol');await solved(content);await go('proxima');await text(content,'#r2-extra','eksplodere');await pick(content,'#r2-extra',2,0);await go('altair');await followed(content);
   assert.match(await content.locator('#r2-learn').innerText(),/avstand/);
  },
  async livet(content){
   const live=async mass=>{await range(content,'[data-w=mass]',Math.round(Math.log(mass/.1)/Math.log(400)*1000));await content.locator('#u2-born').click();for(let i=0;i<6;i++){const button=content.locator('#u2-on');if(await button.innerText()==='Lag en ny stjerne')break;await button.click();}};
   const again=()=>content.locator('#u2-on').click();
   await live(20);assert.match(await content.locator('#r2-task .r2-hint').innerText(),/samme masse/);await again();
   await live(1);await solved(content);assert.match(await content.locator('#r2-title').innerText(),/Hvit dverg/);await again();
   await live(3);assert.match(await content.locator('#r2-task .r2-hint').innerText(),/for lett/);await again();
   await live(12);await solved(content);assert.match(await content.locator('#r2-title').innerText(),/Nøytronstjerne/);await again();
   await live(35);await solved(content);await pick(content,'#r2-extra',0,1);await followed(content);
  },
  async fart(content){
   await content.locator('#r2-task [data-pick="1"]').click();assert.match(await content.locator('#r2-task .r2-hint').innerText(),/venstre/);
   await range(content,'[data-w=speed]',-80);await content.locator('#r2-task [data-pick="0"]').click();await range(content,'[data-w=speed]',80);
   await text(content,'#r2-extra','51 Pegasi');await pick(content,'#r2-extra',1,0);await followed(content);
  },
  async utvidelse(content,page){
   await keys(content,page,['ArrowRight','Enter']);assert.match(await content.locator('#r2-task .r2-hint').innerText(),/høyre/);
   await range(content,'[data-w=time]',1000);const {galaxies}=await import(kit+'chapters-motion.js'),reach=galaxies.map(g=>Math.hypot((g.x-.5)*1.5,g.y-.5)),far=reach.indexOf(Math.max(...reach));
   await keys(content,page,['Enter']);await keys(content,page,[...Array(far).fill('ArrowRight'),'Enter']);await solved(content);
   await keys(content,page,['ArrowRight','Enter']);await pick(content,'#r2-extra',0,1);await range(content,'[data-w=time]',0);
   await text(content,'#r2-task','Big Bang');await range(content,'[data-w=time]',1000);await pick(content,'#r2-extra',0,1);await followed(content);
  },
  async 'eldste-lys'(content){
   await range(content,'[data-w=cool]',430);await solved(content);await range(content,'[data-w=cool]',1000);await text(content,'#r2-extra','Hva slags stråling');await pick(content,'#r2-extra',1,0);await followed(content);
  }
 };
 return {solve,checks:{
  'The numbers behind the models'(){return Promise.all([import(kit+'star-kit.js'),import(kit+'chapters-space.js')]).then(([{peakOf,curve,years},{lifetime,heat,fate,travel}])=>{
   assert.ok(Math.abs(peakOf(5800)-500)<1);assert.ok(Math.abs(curve(peakOf(9900),9900)-1)<1e-9);assert.ok(curve(400,3500)<curve(700,3500));
   const masses=[.1,.5,1,2,5,10,25,40];for(let i=1;i<masses.length;i++){assert.ok(lifetime(masses[i])<lifetime(masses[i-1]),'Heavy stars live shorter.');assert.ok(heat(masses[i])>heat(masses[i-1]),'Heavy stars are hotter.');}
   assert.deepEqual([1,7.9,8,24,25].map(fate),['dverg','dverg','noytron','noytron','hull']);assert.equal(years(1e10),'10 milliarder år');assert.equal(travel(499),'8 min 19 s');
  });}
 }};
});
