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
