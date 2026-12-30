/* Exercises about light from atoms: each interactive one is opened, solved by using it, and measured. */
const assert=require('node:assert/strict'),{runBank}=require('./bank-checks.cjs'),{moduleUrl}=require('./bolger-straling-paths.cjs');
(async()=>{
 const {atomQuestions}=await import('../naturfag/bolger-straling/atom-questions.js'),{sameLines,photonAJ}=await import(moduleUrl('atom-do'));
 // Swapping the two short jumps gives the same three lines. Other ladders do not.
 assert.ok(sameLines([190,340],[150,340])&&!sameLines([190,340],[190,350])&&!sameLines([190,340],[160,340]));
 for(const [nm,aJ] of [[656,.303],[486,.409],[434,.458],[122,1.63]])assert.ok(Math.abs(photonAJ(nm)-aJ)<.005,nm+' '+photonAJ(nm));
 await runBank('atomer',atomQuestions.filter(q=>q.type==='reaction'),({card,goal,solved,slide,canvas,choose,place,speech,pause})=>{
  const label=page=>canvas(page).first().getAttribute('aria-label'),press=(page,name,value)=>card(page).locator(`[data-${name}="${value}"]`).click();
  const ready=(page,name,value)=>card(page).locator(`[data-${name}="${value}"]:not([disabled])`).waitFor();
  return {
   async 'atom-02'(page,shot){await place(page,[['a','eksitert'],['b','grunn'],['c','eksitert'],['d','eksitert'],['e','ion'],['f','ion']],true);assert.match(await speech(page),/Ett bilde/);await shot('a');await place(page,[['a','grunn']]);},
   async 'at-tegning'(page,shot){await press(page,'voice','opp');assert.match(await speech(page),/får/);await press(page,'voice','kjerne');await shot('a');await press(page,'voice','ned');},
   async 'atom-08'(page){await place(page,['fart','treff','opp','ned','skilt'].map(id=>[id,id]),true);},
   async 'atom-16'(page,shot){
    await press(page,'to',3);await ready(page,'to',2);await press(page,'to',1);await pause(page,700);assert.match(await speech(page),/2 fotoner/);await ready(page,'to',3);await press(page,'to',1);await goal(page,1);await shot('a');
    for(const n of [3,2,1]){await ready(page,'to',n);await press(page,'to',n);}await goal(page,2);await shot('b');await choose(page,2,0);await pause(page,1300);
   },
   async 'at-sti'(page,shot){
    const start={'rødt':3,'turkis':4,'blått':5},go=async n=>{await press(page,'level',n);await pause(page,480);};
    const ask=async()=>/Bestilling: (.*)\./.exec(await label(page))[1].split(', ');
    await go(4);await go(3);assert.match(await speech(page),/Fallet fra 4 til 3 ga et IR-foton/);await shot('a');
    let list=await ask();assert.equal(list[1],'UV');await go(start[list[0]]);await go(2);await go(1);await goal(page,1);await pause(page,1600);
    list=await ask();assert.deepEqual([list[0],list[2]],['IR','UV']);await go(start[list[1]]+1);await go(start[list[1]]);await go(2);await go(1);await goal(page,2);await pause(page,1600);
    list=await ask();assert.deepEqual(list,['usynlig','usynlig','rødt']);await shot('b');await go(6);await go(4);await go(3);await go(2);
   },
   async 'at-kilder'(page,shot){await place(page,[['pare','alle'],['lys','alle'],['neon','linjer'],['gate','linjer'],['nord','linjer'],['sol','alle'],['stjerne','morke']],true);assert.match(await speech(page),/Ett bilde/);await shot('a');await place(page,[['sol','morke']]);},
   async 'atom-06'(page,shot){
    await press(page,'salt','Na');await pause(page,1200);assert.equal(await card(page).locator('.tk-goals [data-done]').count(),0,'White light passes');await press(page,'lamp','rod');await pause(page,1200);assert.equal(await card(page).locator('.tk-goals [data-done]').count(),0,'Red light passes');
    await press(page,'lamp','natrium');await goal(page,1);await shot('a');await choose(page,0,1);await goal(page,2);await pause(page,1200);await shot('b');await choose(page,0,1);await pause(page,900);
   },
   async 'atom-15'(page){await place(page,['hel','mork','lyse','tom'].map(id=>[id,id]),true);},
   async 'at-rakett'(page,shot){
    const fire=async ids=>{for(const id of ids)await press(page,'metal',id);await card(page).locator('[data-fire]').click();};
    await fire(['K']);await pause(page,1500);assert.match(await speech(page),/lilla/);await shot('a');await fire(['Ba']);await goal(page,1);await pause(page,500);await shot('b');
    const lines=/ved (.*) nanometer/.exec(await label(page))[1].split(', ').map(Number),right={Li:671,Na:589,Ba:554,K:767};const need=Object.keys(right).filter(id=>lines.some(nm=>Math.abs(nm-right[id])<2));assert.equal(need.length,2,lines.join());
    await card(page).locator('[data-metal]').first().waitFor();await fire([need[0]]);await pause(page,1400);assert.match(await speech(page),/mangler et metall/);await fire([need[1]]);await goal(page,2);await pause(page,600);await shot('c');await choose(page,0,1);
   },
   async 'at-kopi'(page,shot){
    const [,a,b]=/ved (\d+), (\d+), (\d+) nano/.exec(await label(page)).slice(1).map(nm=>Math.round(124000/nm/5)*5);
    await slide(page,'e3',a+b);await slide(page,'e2',a);await goal(page,1);await shot('a');await pause(page,900);assert.equal(await card(page).locator('.tk-goals li:nth-child(2)[data-done]').count(),0,'The first ladder counts once');
    await slide(page,'e2',b);await goal(page,2);await shot('b');await choose(page,0,1);
   },
   async 'at-duell'(page,shot){
    // The reason after a wrong answer is useful, and the row starts again.
    const names=['radiobølger','mikrobølger','infrarød stråling','rødt lys','gult lys','grønt lys','blått lys','fiolett lys','UV-stråling','røntgenstråling'],nm=[650,585,535,460,420];
    const energy=text=>{const at=names.indexOf(text),len=/(\d+) (nm|nanometer)/.exec(text),hz=/^([\d,]+) · 10/.exec(text);return len?3000/len[1]:hz?+hz[1].replace(',','.'):text==='synlig lys'?5:at<3?at/100:at>7?at*10:3000/nm[at-3];};
    const next=card(page).locator('.tk-check'),sides=card(page).locator('[data-side]');let row=0;
    for(let i=0;row<5;i++){
     const value=await sides.evaluateAll(list=>list.map(b=>b.getAttribute('aria-label')||b.innerText.trim())),best=energy(value[0])>energy(value[1])?0:1;
     if(i===2){await sides.nth(1-best).click();assert.equal(await sides.nth(1-best).getAttribute('data-ok'),'false',value.join());assert.ok((await speech(page)).length>25);row=0;await shot('a');await sides.nth(best).click();}
     else{await sides.nth(best).click();assert.equal(await sides.nth(best).getAttribute('data-ok'),'true',value.join());row++;}
     assert.equal(await card(page).locator('.at-row [data-on]').count(),row);if(row<5)await next.click();
    }
    assert.equal(row,5);await solved(page);await shot('b');await next.click();assert.equal(await card(page).locator('.at-row [data-on]').count(),0);
   },
   async 'at-stjerner'(page,shot){
    const lamp=card(page).locator('[data-switch]'),light=async(name,ms=1000)=>{await press(page,'bulb',name);await lamp.click();await pause(page,ms);if(name==='bla')await shot('a');await lamp.click();};
    await light('rod');assert.match(await speech(page),/mørke/);await light('gul');assert.match(await speech(page),/mørke/);await light('bla');await goal(page,1);await pause(page,700);await shot('b');
    await light('rod');assert.match(await speech(page),/helt opp/);await slide(page,'power',100);await lamp.click();await pause(page,1000);await shot('c');await lamp.click();await goal(page,2);await choose(page,0,1);await pause(page,1200);
   },
   async 'at-linje'(page,shot){
    const nm=+/bølgelengden (\d+)/.exec(await label(page))[1],aJ=photonAJ(nm),input=card(page).locator('.at-number input'),send=card(page).locator('.at-number button');
    await input.fill(String((aJ*10).toFixed(2)).replace('.',','));await send.click();assert.match(await speech(page),/tierpotens/);await shot('a');await input.fill(aJ.toFixed(2).replace('.',','));await send.click();await goal(page,1);await shot('b');
    const i=[656,486,434,122].indexOf(nm);await choose(page,i,(i+1)%4);await pause(page,900);
   }
  };
 });
})().catch(error=>{console.error(error);process.exit(1);});
