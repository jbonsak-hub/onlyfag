/* The chemistry bank in naturfag.html with the kinds from naturfag/kjemi: the mix, the ways to answer, the scores, the quiz and phones.
   Parts: mix, forms, input, quiz, phone. Run one with PART=mix, or all of them side by side. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{try {const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://x').pathname));if (!file.startsWith(root+path.sep)) return res.writeHead(403).end();res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch {res.writeHead(404).end();}});
let browser,base;
async function open(route,{width=1366,height=768,touch=false}={}) {
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route(u=>!u.href.startsWith(base),r=>r.abort());
  await page.goto(`${base}/naturfag.html#chemistry/${route}`);await page.waitForFunction(()=>window.onlyfagKjemi);
  // answers in the order they are recorded
  await page.evaluate(()=>{const record=window.chemRecordAnswer;window.answers=[];window.chemRecordAnswer=(area,ok)=>{window.answers.push(ok);record(area,ok);};
    // chips stay inside their place, and pictures and words inside their chip
    window.chipsFit=r=>[...r.querySelectorAll('.kx-spot .kx-chip')].every(c=>{const s=c.closest('.kx-spot').getBoundingClientRect(),b=c.getBoundingClientRect();return b.left>=s.left-1&&b.right<=s.right+1&&c.scrollWidth<=c.clientWidth+1&&[...c.children].every(x=>x.getBoundingClientRect().right<=b.right+2);});
    window.kindsOf=name=>{const page=onlyfagKjemi.pages[name];return [...new Set(Object.values(page.sets).flatMap(s=>s[0]))];};
    window.api={record:ok=>window.chemRecordAnswer(document.querySelector('#probe'),ok),next(){}};
    window.showKind=(name,id)=>{const area=document.getElementById(onlyfagKjemi.pages[name].area);delete area.dataset.scoreRecorded;area.classList.add('is-kx');area.dataset.answer='';window.answers.length=0;return onlyfagKjemi.render(area,onlyfagKjemi.fresh(kindsOf(name).find(k=>k.id===id),[]),{record:ok=>window.chemRecordAnswer(area,ok),next(host){window.v14AddNextButton(host);}});};});
  return {page,errors,async close() {assert.deepEqual(errors,[]);await context.close();}};
}
const names=['atom','periodic','ionsalts','binding','polar','solubility','balance','carbon','combustion'];
const parts={
  async mix() {
    await Promise.all([0,1,2].map(async part=>{const t=await open('atom');
      for (const name of names.filter((_,i)=>i%3===part)) {
        await t.page.goto(`${base}/naturfag.html#chemistry/${name}`);await t.page.waitForTimeout(80);
        for (const mode of await t.page.evaluate(n=>Object.keys(onlyfagKjemi.pages[n].sets),name)) {
          await t.page.evaluate(m=>document.querySelector(`.page.active [data-mode="${m}"],.top-module-slot [data-mode="${m}"]`)?.click(),mode);
          const r=await t.page.evaluate(async([name,mode])=>{const p=onlyfagKjemi.pages[name],a=document.getElementById(p.area),out={mode:p.mode(),kinds:[],wide:[],tall:[],empty:0};
            for (let i=0;i<45;i++) {window[p.fn]();await new Promise(r=>setTimeout(r));const kit=a.querySelector('.kx')?.kit,k=kit?kit.task.kind:'original';out.kinds.push(k);if (document.documentElement.scrollWidth>innerWidth) out.wide.push(k);
              if (a.closest('.card').getBoundingClientRect().bottom+scrollY>innerHeight) out.tall.push(k);if (!a.innerText.trim()) out.empty++;}return out;},[name,mode]);
          const where=`${name} ${mode}`;assert.equal(r.mode,mode,where);assert.deepEqual([r.wide,r.tall,r.empty],[[],[],0],where);assert.ok(r.kinds.includes('original'),where+' keeps the original tasks');
          assert.ok(new Set(r.kinds).size>=5,where+' varies');r.kinds.slice(1).forEach((k,i)=>assert.notEqual(k,r.kinds[i],where));
        }
      }
      await t.close();}));
  },
  async forms() {
    await Promise.all([0,1,2].map(async part=>{const t=await open('atom');
      for (const name of names.filter((_,i)=>i%3===part)) {
        await t.page.goto(`${base}/naturfag.html#chemistry/${name}`);await t.page.waitForTimeout(80);
        const bad=await t.page.evaluate(name=>{const bad=[],say=(k,m)=>bad.push(k.id+': '+m),done=r=>r.classList.contains('is-done')&&r.querySelector('.explain.show')&&r.querySelector('.next-task-row');
          for (const k of kindsOf(name)) {
            // «Vis svar» is support, so it never counts as correct
            let r=showKind(name,k.id),solve=r.querySelector('[data-solve]');
            if (solve) {solve.click();if (!done(r)) say(k,'not finished after «Vis svar»');if (answers.join()!=='false') say(k,'recorded '+answers);if (!chipsFit(r)) say(k,'chip outside its place');
              if (r.querySelector('.kx-chip.is-wrong,.kx-number.is-wrong,.kx-tray .kx-chip:not(:disabled)')) say(k,'the shown answer is not right');}
            else {r.kit.show();if (!done(r)||!r.classList.contains('is-right')) say(k,'not right');if (answers.join()!=='true') say(k,'recorded '+answers);
              // a wrong choice counts once, and the right one is shown
              for (let n=0;n<8;n++) {r=showKind(name,k.id);const task=r.kit.task,cells=[...r.querySelectorAll('button.kx-cell:not(:disabled)')];(cells.length?cells.find(b=>!task.a.includes(b.dataset.el)):r.querySelector('.option')).click();if (!answers[0]) break;}
              if (answers.join()!=='false'||!r.querySelector('.is-right,.correct')) say(k,'after a wrong answer: '+answers);}
          }return bad;},name);
        assert.deepEqual(bad,[],name);
      }
      await t.close();}));
  },
  async input() {
    await Promise.all([
      // keyboard: chips, numbers and the table
      (async()=>{const t=await open('ionsalts'),p=t.page;
        // three formulas belong to a name, and three are left over
        await p.evaluate(()=>showKind('ionsalts','salt-names'));
        for (let i=0;i<3;i++) {
          await p.evaluate(()=>{window.plain=t=>t.replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d));window.belongs=b=>document.querySelector('#ionSaltArea .kx').kit.task.chips.find(c=>plain(c.text)===plain(b.textContent)).to;[...document.querySelectorAll('#ionSaltArea .kx-tray .kx-chip')].find(belongs).focus();});
          await p.keyboard.press('Enter');const at=await p.evaluate(()=>document.querySelector('#ionSaltArea .kx').kit.task.places.findIndex(x=>x.id===belongs(document.querySelector('.kx-chip.is-held'))));
          for (let k=0;k<at;k++) await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');}
        assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Sjekk svar');await p.keyboard.press('Enter');
        assert.ok(await p.evaluate(()=>document.querySelector('#ionSaltArea .kx').classList.contains('is-right')));assert.deepEqual(await p.evaluate(()=>answers),[true]);
        await p.evaluate(()=>showKind('ionsalts','read-count'));const values=await p.evaluate(()=>document.querySelector('#ionSaltArea .kx').kit.task.fields.map(f=>f.a));
        await p.locator('#ionSaltArea input').first().focus();for (const v of values) {await p.keyboard.type(String(v));await p.keyboard.press('Enter');}
        assert.deepEqual(await p.evaluate(()=>answers),[true]);
        await t.close();})(),
      (async()=>{const t=await open('periodic'),p=t.page;
        await p.evaluate(()=>{const kit=showKind('periodic','table-find').kit;window.goal=kit.task.a[0];document.querySelector('#periodicArea button.kx-cell').focus();});
        for (let i=0;i<40;i++) {const step=await p.evaluate(()=>{const at=document.activeElement,to=document.querySelector(`#periodicArea [data-el="${goal}"]`),r=+to.style.gridRow-at.style.gridRow,c=+to.style.gridColumn-at.style.gridColumn;return r?(r>0?'ArrowDown':'ArrowUp'):c?(c>0?'ArrowRight':'ArrowLeft'):'';});if (!step) break;await p.keyboard.press(step);}
        await p.keyboard.press('Enter');assert.deepEqual(await p.evaluate(()=>answers),[true]);await t.close();})(),
      // mouse: drag, a wrong check, then a correction. The first check is the one that counts.
      (async()=>{const t=await open('balance'),p=t.page;await p.evaluate(()=>showKind('balance','bal-judge'));
        const drag=async(i,k)=>{const a=await p.locator('#balanceArea .kx-chip').nth(i).boundingBox(),b=await p.locator('#balanceArea .kx-spot').nth(k).boundingBox();await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();await p.mouse.move(b.x+b.width/2,b.y+b.height-20,{steps:6});await p.mouse.up();};
        const n=await p.locator('#balanceArea .kx-chip').count();for (let i=0;i<n;i++) await drag(0,0);
        assert.equal(await p.locator('#balanceArea .kx-spot').first().locator('.kx-chip').count(),n);await p.locator('#balanceArea [data-check]').click();
        assert.deepEqual(await p.evaluate(()=>answers),[false]);const wrong=await p.locator('#balanceArea .kx-chip.is-wrong').count();assert.ok(wrong>0&&wrong<n);
        for (let i=0;i<wrong;i++) {const at=await p.evaluate(()=>[...document.querySelectorAll('#balanceArea .kx-chip')].findIndex(c=>!c.classList.contains('is-right')&&c.closest('[data-spot="0"]')));await drag(at,1);}
        await p.locator('#balanceArea [data-check]').click();assert.ok(await p.evaluate(()=>document.querySelector('#balanceArea .kx').classList.contains('is-done')));assert.deepEqual(await p.evaluate(()=>answers),[false]);await t.close();})(),
      // N draws a new task, the score is shown in the menu and on the front page, and the cards open with the keyboard
      (async()=>{const t=await open('atom'),p=t.page;const before=await p.locator('#atomArea').innerHTML();await p.evaluate(()=>document.activeElement.blur());await p.keyboard.press('n');assert.notEqual(await p.locator('#atomArea').innerHTML(),before);
        await p.evaluate(()=>showKind('atom','atom-which').kit.show());await p.goto(base+'/naturfag.html#chemistry/home');await p.waitForTimeout(150);
        assert.equal((await p.locator('.home-card[data-go="atom"] .home-score').innerText()).trim(),'100%');
        assert.equal(await p.locator('.home-card[data-go]').count(),await p.locator('.home-card[data-go] .kx-homefig > *').count());
        await p.locator('.home-card[data-go="carbon"]').focus();await p.keyboard.press('Enter');await p.waitForTimeout(100);assert.match(p.url(),/#chemistry\/carbon/);await t.close();})(),
    ]);
  },
  async quiz() {
    const t=await open('mix'),r=await t.page.evaluate(()=>{const bad=[];let drawn=0,pictures=0;
      for (let round=0;round<3;round++) {document.querySelector('#quizCount').value='30';startQuiz();
        for (let i=0;i<30;i++) {const it=quiz.items[quiz.i];if (it.kind==='balanceInput') {document.querySelector('#quizBalanceCheck').click();}
          else {const all=[...document.querySelectorAll('#qOptions .option')],right=all.filter(b=>b.dataset.v===it.a);if (right.length!==1) bad.push(it.q);if (it.task) {drawn++;if (it.task.figure&&!document.querySelector('#quizArea .kx-fig > *')) bad.push('figure: '+it.q);if (it.task.html) pictures++;}
            const score=quiz.score;right[0]?.click();if (quiz.score!==score+1) bad.push('score: '+it.q);}
          if (document.documentElement.scrollWidth>innerWidth) bad.push('wide: '+it.q);document.querySelector('#quizNext button').click();}}
      return {bad,drawn,pictures};});
    assert.deepEqual(r.bad,[]);assert.ok(r.drawn>20&&r.drawn<70,'new kinds in the quiz: '+r.drawn);assert.ok(r.pictures>3);await t.close();
  },
  async phone() {
    await Promise.all([0,1,2].map(async part=>{const t=await open('atom',{width:390,height:844,touch:true});
      for (const name of names.filter((_,i)=>i%3===part)) {await t.page.goto(`${base}/naturfag.html#chemistry/${name}`);await t.page.waitForTimeout(80);
        const bad=await t.page.evaluate(name=>{const bad=[];for (const k of kindsOf(name)) for (let i=0;i<3;i++) {const r=showKind(name,k.id),card=r.closest('.card').getBoundingClientRect(),check=when=>{if (document.documentElement.scrollWidth>innerWidth) bad.push(k.id+' wide '+when);
            for (const b of r.querySelectorAll('button:not(:disabled),input,svg.kx-svg')) {const x=b.getBoundingClientRect();if (x.width&&(x.right>card.right+1||x.left<card.left-1)) {bad.push(k.id+' outside the card '+when);break;}}};
            check('before');for (const b of r.querySelectorAll('.kx-answer .option,.kx-chip,.kx-actions .btn')) {const x=b.getBoundingClientRect();if (x.height<38) {bad.push(k.id+' low button '+Math.round(x.height));break;}}
            (r.querySelector('[data-solve]')||{click:r.kit.show}).click();check('after');
              if (!chipsFit(r)) bad.push(k.id+' chip outside its place');}return bad;},name);
        assert.deepEqual(bad,[],name);}
      if (part===0) {await t.page.goto(base+'/naturfag.html#chemistry/polar');await t.page.waitForTimeout(80);await t.page.evaluate(()=>showKind('polar','polar-sort'));const n=await t.page.locator('#polarArea .kx-chip').count();
        for (let i=0;i<n;i++) {await t.page.locator('#polarArea .kx-tray .kx-chip').first().tap();await t.page.locator('#polarArea .kx-spot').nth(i%2).tap({position:{x:20,y:12}});}
        assert.equal(await t.page.locator('#polarArea .kx-hold .kx-chip').count(),n);await t.page.locator('#polarArea [data-check]').tap();assert.equal((await t.page.evaluate(()=>answers)).length,1);}
      await t.close();}));
  },
};
(async()=>{
  await new Promise(done=>server.listen(0,'127.0.0.1',done));base='http://127.0.0.1:'+server.address().port;browser=await chromium.launch();
  try {const wanted=process.env.PART?[process.env.PART]:Object.keys(parts);const results=await Promise.allSettled(wanted.map(async name=>{await parts[name]();console.log('ok',name);}));
    for (const [i,r] of results.entries()) if (r.status==='rejected') {console.error('not ok',wanted[i],r.reason);process.exitCode=1;}}
  finally {await browser.close();server.close();}
})();
