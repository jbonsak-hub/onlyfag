/* Exercises about stars and the universe: each one is opened, solved by using it, and measured. */
const assert=require('node:assert/strict'),{runBank}=require('./bank-checks.cjs'),{moduleUrl}=require('./bolger-straling-paths.cjs');
(async()=>{
 const {universeTasks}=await import(moduleUrl('universet-tasks')),{eraAt}=await import(moduleUrl('universet-do'));
 assert.deepEqual([10,57,1000,4500,2e4,6.7e7].map(y=>eraAt(y).id),['by','rakett','viking','pyramide','mammut','dino']);
 await runBank('universet',universeTasks,({card,goal,slide,canvas,drag,choose,place,speech,pause})=>{
  const same=(page,ids,drop)=>place(page,ids.map(id=>[id,id]),drop),far=y=>Math.log(y/4)/Math.log(2e8/4)*1000;
  return {
   async 'un-sted'(page){await same(page,['jorda','sola','solsystemet','melkeveien','universet'],true);},
   async 'un-avstand'(page){
    await place(page,[['mane','sola'],['sola','mane'],...['neptun','proxima','sentrum','andromeda'].map(id=>[id,id])]);assert.match(await speech(page),/2 tider ligger feil/);
    await place(page,[['mane','mane'],['sola','sola']]);
   },
   async 'un-liv'(page){await same(page,['giant','nebula','white','supergiant','explosion','neutron']);},
   async 'un-ferd'(page){await place(page,[['rod','mot'],['hvit','mot'],['bla','fra'],['gul','fra']]);},
   async 'un-kalender'(page){await same(page,['start','atomer','stjerner','sola','dino','menneske','viking']);},
   async 'un-spor'(page){await same(page,['linjer','himmel','gass']);},
   async 'un-romvesen'(page,shot){
    for(const [y,name] of [[57,'rakett'],[4500,'pyramide'],[2e4,'mammut'],[2e6,'savanne'],[300,'skog']]){await slide(page,'far',far(y));await pause(page,350);await shot(name);}
    await slide(page,'far',far(8e7));await pause(page,500);await shot('dino');await goal(page,1);await slide(page,'far',far(1000));await pause(page,500);await shot('viking');await goal(page,2);await choose(page,1,0);
   },
   async 'un-kjerne'(page,shot){
    // The balance is somewhere between 48 and 72.
    for(let value=48;value<73&&!await card(page).locator('.tk-goals li:nth-child(1)[data-done]').count();value+=3){await slide(page,'power',value);await pause(page,3300);if(value===51)await shot('a');}
    await choose(page,0,1);await goal(page,2);await choose(page,0,2);await pause(page,2200);await shot('b');
   },
   async 'un-utvid'(page,shot){await shot('a');await drag(page,[.47,.5],[.83,.5]);await goal(page,1);await shot('b');await choose(page,2,0);await goal(page,2);await choose(page,1,0);},
   async 'un-antenne'(page,shot){
    await choose.wrong(page,1,/fra den ene siden/);await slide(page,'turn',2);await pause(page,700);await shot('a');await slide(page,'turn',97);await choose(page,2,0);await goal(page,1);
    await card(page).locator('[data-birds]').click();await pause(page,900);await shot('b');await choose(page,1,0);await goal(page,2);await choose(page,1,0);
   }
  };
 });
})().catch(error=>{console.error(error);process.exit(1);});
