/* Exercises about the electromagnetic spectrum: each one is opened, solved by using it, and measured. */
const assert=require('node:assert/strict'),{runBank}=require('./bank-checks.cjs'),{moduleUrl}=require('./bolger-straling-paths.cjs');
(async()=>{
 const {spectrumTasks}=await import(moduleUrl('em-tasks')),{heating}=await import(moduleUrl('em-do'));
 // 800 W for a minute heats a quarter of a litre by 46 degrees. A phone gives a hundredth of a degree.
 assert.ok(Math.abs(heating(800,60)-45.9)<.1&&Math.abs(heating(.2,60)-.0115)<.0002);
 await runBank('em',spectrumTasks,({card,goal,slide,canvas,drag,choose,place,speech,pause})=>{
  const press=(page,selector)=>card(page).locator(selector).click(),label=page=>canvas(page).getAttribute('aria-label');
  return {
   async 'em-ting'(page){await place(page,[['radio','radio'],['ovn','mikro'],['fjern','ir'],['lykt','synlig'],['solarium','uv'],['hand','rontgen'],['stoff','gamma']],true);},
   async 'em-bilder'(page){await place(page,['radio','ir','uv','rontgen'].map(id=>[id,id]));},
   async 'em-natt'(page,shot){
    // The thermal camera is moved with the keys until the picture shows the person.
    await canvas(page).focus();for(let i=0;i<9;i++)await page.keyboard.press('ArrowLeft');for(let i=0;i<8;i++)await page.keyboard.press('ArrowDown');
    for(let i=0;i<9&&!await card(page).locator('.tk-goals li:nth-child(1)[data-done]').count();i++){await press(page,'[data-run]');if(i===1)await shot('a');if(await card(page).locator('[data-run]').isVisible()){await canvas(page).focus();for(let k=0;k<2;k++)await page.keyboard.press('ArrowRight');}}
    await goal(page,1);await shot('b');await choose(page,0,1);await goal(page,2);await pause(page,900);await shot('c');await choose(page,0,1);
   },
   async 'em-kode'(page,shot){
    let code='';for(const id of ['rod','gronn','bla']){await press(page,`[data-light=${id}]`);await pause(page,700);await shot(id);code+=(await label(page)).match(/Det er (\d)/)[1];}
    const wrong=code.slice(0,2)+(code[2]==='8'?'1':'8');await card(page).locator('.em-lock input').fill(wrong);await press(page,'.em-lock button');assert.match(await speech(page),/2 av 3/);
    await card(page).locator('.em-lock input').fill(code);await page.keyboard.press('Enter');await goal(page,1);await choose(page,0,1);await goal(page,2);await choose(page,2,0);
   },
   async 'em-piksel'(page,shot){
    await choose.wrong(page,1,/Zoom helt inn/);await slide(page,'zoom',55);await pause(page,900);await shot('a');await slide(page,'zoom',100);await pause(page,900);await shot('b');await choose(page,0,2);await goal(page,1);
    await press(page,'[data-spot=sky]');await pause(page,900);await choose(page,0,1);await goal(page,2);await press(page,'[data-spot=katt]');await pause(page,900);await shot('c');await choose(page,2,0);
   },
   async 'em-energi'(page){await place(page,['ir','rod','gronn','fiolett','uv'].map(id=>[id,id]));},
   async 'em-atom'(page,shot){
    const run=card(page).locator('[data-run]'),fire=async id=>{await press(page,`[data-ray=${id}]`);await run.click();};
    await fire('radio');await pause(page,500);await shot('a');await card(page).locator('.tk-say',{hasText:'for lite energi'}).waitFor();await fire('rontgen');await card(page).locator('.tk-say',{hasText:'slo løs'}).waitFor();await pause(page,400);await shot('b');await pause(page,1200);await fire('gamma');await goal(page,1);await pause(page,1300);
    await run.click();await pause(page,1500);await shot('c');await goal(page,2);await choose(page,0,1);
   },
   async 'em-klokke'(page,shot){await press(page,'[data-sound]');await slide(page,'air',30);await pause(page,700);await shot('a');await slide(page,'air',0);await pause(page,900);await shot('b');await choose(page,0,1);await goal(page,1);await pause(page,2200);await shot('c');await choose(page,0,2);await goal(page,2);await choose(page,1,0);},
   async 'em-ovn'(page,shot){
    const run=card(page).locator('[data-run]');await press(page,'[data-source=mobil]');await run.click();await pause(page,1500);await shot('a');await card(page).locator('.tk-say',{hasText:'0,01 grad'}).waitFor();await press(page,'[data-source=ovn]');await run.click();await pause(page,1800);await shot('b');await goal(page,1);await shot('c');
    await press(page,'[data-source=mobil]');await run.click();await goal(page,2);await choose(page,1,0);
   },
   async 'em-bil'(page,shot){
    const go=card(page).locator('[data-drive="1"]'),stop=card(page).locator('[data-drive="0"]');
    // The first try stops when the car is seen at the flag, which is too late.
    await go.click();await pause(page,8300);await stop.click();await pause(page,500);await shot('a');await card(page).locator('.tk-say',{hasText:'krateret'}).waitFor();
    await go.click();await pause(page,5600);await stop.click();await goal(page,1);await shot('b');await choose(page,1,0);await goal(page,2);await choose(page,0,2);
   }
  };
 });
})().catch(error=>{console.error(error);process.exit(1);});
