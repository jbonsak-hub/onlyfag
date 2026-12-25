// Serve the repository root on :8000 or set BASE_URL.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {values}=require('../assets/geography/mapwiz-levels.json');
const url=new URL('/geografi/jeopardy.html',process.env.BASE_URL||'http://127.0.0.1:8000');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});
  try{
    for(const [width,height,teams,dark] of [[1365,648,2,1],[1246,624,6,0],[390,844,2,1],[844,390,4,0]]){
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('**/*',route=>{
        const target=new URL(route.request().url());
        if(target.pathname==='/jb/levels')return route.fulfill({json:{values,revision:4}});
        return target.origin===url.origin?route.continue():route.abort();
      });
      await page.addInitScript(dark=>localStorage.setItem('geoDarkMode',String(dark)),dark);
      await page.goto(url.href);
      await page.waitForFunction(()=>window.JBDirectory?.bank);
      const locator=selector=>page.locator(selector);
      await locator('#team-count').selectOption(String(teams));
      for(const id of ['natursteder','rekorder','historie','kultur','mysterier']){
        await locator('#jeopardy-category-picker input[value="'+id+'"]').check();
      }
      await locator('.jeopardy-launch button').click();
      await locator('.jeopardy-value').first().waitFor();
      const questions=await page.evaluate(()=>activeJeopardyCategories.flatMap(cat=>cat.questions));
      assert.equal(questions.length,25);
      assert.equal(new Set(questions.map(q=>q.a)).size,25);
      for(const q of questions){
        assert.ok(q.sourceId&&q.q&&!q.options&&!q.html);
        assert.doesNotMatch(q.q,/passer til beskrivelsen|hvilke[nt] av disse/i);
      }
      const board=locator('#jeopardy-board'),dialog=locator('dialog#jeopardy-card');
      const initial=await board.boundingBox();
      assert.ok(initial.y>=0&&initial.y+initial.height<=height+1);
      await locator('.jeopardy-value').first().click();
      await dialog.waitFor();
      for(const state of ['question','answer']){
        if(state==='answer')await locator('.jeopardy-reveal').click();
        assert.deepEqual(await board.boundingBox(),initial);
        assert.ok(await dialog.evaluate(d=>d.matches(':modal')&&
          d.clientHeight+1>=d.scrollHeight&&d.clientWidth+1>=d.scrollWidth));
        assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1));
      }
      const score=locator('#jeopardy-scoreboard .score-card span').first();
      const buttons=locator('#score-actions .score-button');
      assert.equal(await buttons.count(),teams*2);
      await buttons.first().click();
      assert.equal(await score.innerText(),'100');
      await buttons.nth(1).click();
      assert.equal(await score.innerText(),'0');
      await locator('.jeopardy-unified-close').click();
      await dialog.waitFor({state:'hidden'});
      assert.equal(await locator('#j-progress').evaluate(p=>p.value),1);
      await locator('.jeopardy-value').last().click();
      await page.keyboard.press('Escape');
      await dialog.waitFor({state:'hidden'});
      assert.deepEqual(await board.boundingBox(),initial);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log('PASS',width,height,teams,'teams');
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
