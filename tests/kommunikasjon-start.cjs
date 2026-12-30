/* The stepwise lesson about wireless communication, from one message on a bench to the router at home. */
const {runLesson}=require('./lesson-checks.cjs');
const kit='../naturfag/bolger-straling/kommunikasjon-start/';
runLesson('kommunikasjon',['benken','biter','bolgen','antenna','stoy','hus'],({assert,solved,followed,range,pick})=>{
 const text=(content,slot,words)=>content.locator(slot,{hasText:words}).waitFor();
 const canvas=content=>content.locator('#r2-canvas');
 const keys=async(content,page,list)=>{await canvas(content).focus();for(const key of list)await page.keyboard.press(key);};
 const read=async(content,letters)=>{const {byteOf}=await import(kit+'radio-kit.js');for(const letter of letters){await content.locator('[data-bit="3"]',{hasText:'?'}).waitFor();await content.locator('.k2-bits').evaluate(()=>new Promise(done=>setTimeout(done,160)));const bits=byteOf(letter);for(let i=3;i<8;i++){const b=content.locator(`[data-bit="${i}"]`);await b.click();if(bits[i]==='0')await b.click();}}};
 const solve={
  async benken(content){
   await content.locator('[data-guess="4 kilometer"]').click();for(let i=0;i<3;i++)await content.locator('#k2-on').click();
   await text(content,'#r2-text','1000');await pick(content,'#r2-task',1,0);await solved(content);
  },
  async biter(content){
   for(let i=0;i<4;i++)await content.locator('[data-more="1"]').click();await content.locator('.k2-lamp').nth(4).waitFor();
   for(const lamps of [[1],[2,4],[1,4]]){for(const i of lamps)await content.locator(`[data-lamp="${i}"]`).click();await content.locator('.k2-lamps').evaluate(host=>new Promise(done=>{const look=()=>host.querySelector('[aria-pressed=true]')?setTimeout(look,30):done();look();}));}
   await solved(content);
  },
  async bolgen(content){
   await content.locator('#r2-task [data-pick="1"]').click();assert.match(await content.locator('#r2-task .r2-hint').innerText(),/feltet over/);await pick(content,'#r2-task',0);await text(content,'#r2-task','Les bitene');
   await read(content,'HV');await content.locator('[data-bit="3"]',{hasText:'?'}).waitFor();for(let i=3;i<8;i++)await content.locator(`[data-bit="${i}"]`).click();assert.match(await content.locator('#r2-task .r2-hint').innerText(),/felt 4/);
   for(const i of [3,4,5,6])await content.locator(`[data-bit="${i}"]`).click();await text(content,'#r2-task','Hva er forskjellen');await pick(content,'#r2-task',0,1);await read(content,'J');await solved(content);
   await content.locator('#k2-new').click();await text(content,'#r2-task','Les meldingen');
  },
  async antenna(content,page){
   for(let i=0;i<7;i++){await keys(content,page,[i%2?'ArrowDown':'ArrowUp']);await content.locator('body').evaluate(()=>new Promise(done=>setTimeout(done,420)));}
   await pick(content,'#r2-extra',1,0);await range(content,'[data-w=length]',100);await solved(content);
  },
  async stoy(content){
   await range(content,'[data-w=km]',900);await pick(content,'#r2-extra',0,1);await content.locator('#k2-again').click();await content.locator('#k2-again').click();await pick(content,'#r2-extra',0,1);await followed(content);
  },
  async hus(content,page){
   await keys(content,page,['ArrowRight','ArrowUp']);await keys(content,page,[...Array(11).fill('ArrowRight'),...Array(13).fill('ArrowUp')]);await content.locator('[data-band="5"]').click();await pick(content,'#r2-task',0,2);await solved(content);
  }
 };
 return {solve,checks:{
  'The numbers behind the models'(){return Promise.all(['radio-kit.js','noise.js','house.js','chapters-signal.js'].map(file=>import(kit+file))).then(([{byteOf,letterOf,words},{receive,majority,gain},{strength,barsOf,speedOf},{noises,far,home}])=>{
   assert.equal(byteOf('H'),'01001000');for(const word of words)assert.equal([...word].map(l=>letterOf(byteOf(l))).join(''),word);
   const sent=byteOf('O')+byteOf('K'),got=noises.map(n=>receive(sent,n,gain(far)));for(const n of noises)assert.equal(receive(sent,n,gain(1)),sent,'The message is clear close to the mast.');
   for(const bits of got)assert.notEqual(bits,sent);assert.equal(majority(got),sent);assert.equal(letterOf(got[0].slice(0,8))+letterOf(got[0].slice(8)),'NJ');
   const all=(at,band)=>home.devices.map(d=>barsOf(strength(home,at,d.at,band)));assert.ok(all([5.500,2.400],2.4).every(n=>n>2));assert.ok(all([.7,8],2.4).some(n=>n<2));assert.ok(all([5.500,2.400],5).some(n=>n<3),'The walls stop more at 5 GHz.');
   const tv=band=>speedOf(strength(home,[5.500,2.400],home.devices[0].at,band),band);assert.ok(tv(5)>2*tv(2.4));
  });}
 }};
});
