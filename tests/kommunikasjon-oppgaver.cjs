/* Exercises about wireless communication: each one is opened, solved by using it, and measured. */
const assert=require('node:assert/strict'),{runBank}=require('./bank-checks.cjs'),{moduleUrl}=require('./bolger-straling-paths.cjs');
(async()=>{
 const {wirelessTasks}=await import(moduleUrl('wireless-tasks')),{covers}=await import(moduleUrl('wireless-do')),{byteOf}=await import('../naturfag/bolger-straling/kommunikasjon-start/radio-kit.js');
 // Only the high mountain gives one mast a view of all three places.
 const good=Array.from({length:97},(_,i)=>.02+i*.01).filter(x=>[.09,.24,.67].every(to=>covers(x,to)));assert.ok(good.length&&good.every(x=>Math.abs(x-.37)<.05),good.join());assert.ok(covers(.79,.93)&&!covers(.37,.93));
 await runBank('kommunikasjon',wirelessTasks,({card,goal,slide,canvas,choose,place,speech,pause})=>{
  const press=async(page,key,n)=>{await canvas(page).focus();for(let i=0;i<n;i++)await page.keyboard.press(key);},same=(page,ids,drop)=>place(page,ids.map(id=>[id,id]),drop);
  return {
   async 'ko-vei'(page){await same(page,['biter','sender','mast','fiber','ut','leser'],true);},
   async 'ko-data'(page){await same(page,['tekst','tale','bilde','video','film']);},
   async 'ko-les'(page){
    const letters=await card(page).locator('.un-row [data-pl-target]').evaluateAll(list=>list.map(t=>t.dataset.plTarget)),all=await card(page).locator('[data-pl-chip]').evaluateAll(list=>list.map(c=>c.dataset.plChip));assert.ok(all.length>4);
    for(const l of all)assert.match(await card(page).locator(`[data-pl-chip="${l}"]`).innerText(),new RegExp(byteOf(l).slice(3)));
    await place(page,all.map(l=>[l,letters.includes(l)?l:'rest']));
   },
   async 'ko-kanal'(page,shot){
    for(const v of [912,948]){await slide(page,'dial',v);await pause(page,800);}await shot('a');assert.match(await speech(page),/94,8/);await slide(page,'dial',986);await goal(page,1);await choose(page,0,1);await goal(page,2);
    await slide(page,'dial',948);await pause(page,300);await shot('b');await choose(page,0,1);
    // What comes out of the loudspeaker: hiss between the stations, and the notes of the station when the radio is tuned.
    await card(page).evaluate(()=>{const old=AudioNode.prototype.connect;AudioNode.prototype.connect=function(to,...rest){const c=this.context;if(to!==c.destination)return old.call(this,to,...rest);if(!c.meter){c.meter=c.createAnalyser();c.meter.fftSize=8192;c.meter.smoothingTimeConstant=0;old.call(c.meter,to);window.radioMeter=c.meter;}return old.call(this,c.meter,...rest);};});
    const heard=async()=>{const found=new Set();for(let i=0;i<14;i++){const f=await card(page).evaluate(()=>{const m=window.radioMeter,d=new Float32Array(m.frequencyBinCount);m.getFloatFrequencyData(d);let best=0;d.forEach((v,k)=>{if(v>d[best])best=k;});const near=d.slice(Math.max(0,best-60),best+60),mean=near.reduce((a,b)=>a+b,0)/near.length;return d[best]-mean>18?best*m.context.sampleRate/8192:0;});if(f)found.add(Math.round(f));await pause(page,140);}return [...found];};
    const close=(list,notes)=>list.filter(f=>notes.some(n=>Math.abs(n-f)<9)).length;
    await slide(page,'dial',888);await card(page).locator('[data-sound]').click();await pause(page,300);assert.ok(close(await heard(),[262,330,392,523,349,440,110,165])<2,'Between the stations there is only hiss');
    await slide(page,'dial',912);await pause(page,350);const fjord=await heard();assert.ok(close(fjord,[262,330,392,523])>=2,'Radio Fjord plays its melody: '+fjord);
    await slide(page,'dial',986);await pause(page,350);const skog=await heard();assert.ok(close(skog,[440,392,349,294,330])>=2&&!close(skog,[523,262]),'Radio Skog plays its melody: '+skog);
    await card(page).locator('[data-sound]').click();
   },
   async 'ko-ruter'(page,shot){
    await shot('a');await press(page,'ArrowLeft',9);await press(page,'ArrowDown',8);await goal(page,1);await press(page,'ArrowLeft',9);await press(page,'ArrowUp',9);await goal(page,2);await shot('b');await choose(page,0,1);
   },
   async 'ko-mast'(page,shot){await shot('a');await press(page,'ArrowLeft',9);await goal(page,1);await shot('b');await press(page,'ArrowLeft',12);await goal(page,2);await choose(page,0,1);await pause(page,1500);await shot('c');},
   async 'ko-tur'(page,shot){await slide(page,'km',500);await shot('a');await goal(page,1);await choose(page,0,1);await goal(page,2);await pause(page,900);await shot('b');await choose(page,0,2);},
   async 'ko-rett'(page,shot){
    for(let n=0;n<2;n++){
     // The answer is one of four short words, so the right letter is found by trying.
     const buttons=card(page).locator('[data-fix]');for(let i=0;i<5;i++)await buttons.nth(i).click();if(!n){assert.match(await speech(page),/kolonne/);await shot('a');}
     for(let turn=0;turn<6&&!await card(page).locator(`.tk-goals li:nth-child(${n+1})[data-done]`).count();turn++){const column=/kolonne (\d)/.exec(await speech(page))?.[1];if(!column)break;await buttons.nth(column-4).click();}
     await goal(page,n+1);
    }
    await choose(page,0,1);
   },
   async 'ko-satellitt'(page,shot){await slide(page,'height',995);await goal(page,1);await shot('a');await choose(page,1,2);await goal(page,2);await slide(page,'height',80);await pause(page,500);await shot('b');}
  };
 });
})().catch(error=>{console.error(error);process.exit(1);});
