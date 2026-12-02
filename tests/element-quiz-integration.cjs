// Real Naturfag routes and the same quizzes opened inside the physics trivia menu.
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:58390');
const quizzes = [
  {name:'Periodesystemquiz', page:'elementquiz', physics:'periodesystemquiz', ready:'#ptStart'},
  {name:'Grunnstoffquiz', page:'elementnames', physics:'grunnstoffquiz', ready:'#elementNameStart'},
  {name:'Fyll ut periodesystemet', page:'periodic-fill', physics:'fyll-ut-periodesystemet', ready:'#answer:enabled'}
];

async function checkPlacementGrid(root) {
  const wrap = root.locator('#page-elementquiz .periodic-table-pane .pt-wrap');
  const cells = wrap.locator('.pt-cell');
  assert.equal(await cells.count(),118);
  const overlaps = await cells.evaluateAll(items => items.filter(cell => {
    const limits = cell.getBoundingClientRect();
    return [...cell.querySelectorAll('.sym,.num')].some(label => {
      const range = new Range();
      range.selectNodeContents(label);
      const box = range.getBoundingClientRect();
      return box.width && (box.x < limits.x-.5 || box.right > limits.right+.5);
    });
  }).map(cell=>cell.dataset.el));
  assert.deepEqual(overlaps,[],'all element symbols and numbers fit their own cells');
  await wrap.evaluate(el=>{ el.scrollLeft=el.scrollWidth; });
  const lastGroupVisible=await wrap.evaluate(el=>{
    const pane=el.getBoundingClientRect(), last=el.querySelector('.pt-head:nth-child(18)').getBoundingClientRect();
    return last.x>=pane.x-.5 && last.right<=pane.right+.5;
  });
  assert.ok(lastGroupVisible,'group 18 can be reached without scrolling the page horizontally');
  await wrap.evaluate(el=>{ el.scrollLeft=0; });
}

async function checkNaturfag(page) {
  await page.goto(new URL('/naturfag.html#chemistry/elementquiz',base).href);
  await page.locator('#ptStart').waitFor();
  assert.equal(await page.locator('#periodic-fill-frame').getAttribute('src'),null,'only the chosen quiz is downloaded');
  for (const quiz of quizzes) {
    const menu = page.locator('#nfModulesMenu');
    if (await menu.isVisible()) await menu.click();
    await page.locator('#nf-chemistry-group').getByRole('button',{name:quiz.name,exact:true}).click();
    await page.waitForURL(url=>url.hash==='#chemistry/'+quiz.page);
    await page.reload();
    await page.locator('#page-'+quiz.page+'.active').waitFor();
    const inFrame = quiz.page==='periodic-fill';
    const game = inFrame ? page.frameLocator('#periodic-fill-frame') : page;
    await game.locator(quiz.ready).waitFor();
    if (quiz.page==='elementquiz') {
      assert.equal(await game.locator('#periodicMode button.active').getAttribute('data-mode'),'ish','placement quiz opens in proximity-scoring mode');
      await checkPlacementGrid(game);
    }
    assert.equal(await page.locator('[data-subject-nav]').isVisible(),true,'direct links retain the Naturfag menu');
    if (inFrame) {
      await page.locator('#themeBtn').click();
      await page.waitForFunction(()=>{
        const dark=document.body.classList.contains('dark');
        return document.querySelector('#periodic-fill-frame').contentDocument.documentElement.dataset.theme===(dark?'dark':'light');
      });
    }
  }
  await page.goto(new URL('/naturfag.html',base).href);
  await page.locator('.nf-subject-card[data-subject="chemistry"]').click();
  const cards=page.locator('#homeGrid .home-card');
  assert.deepEqual((await cards.locator('strong').allTextContents()).slice(-3),quizzes.map(quiz=>quiz.name));
  await cards.filter({hasText:'Fyll ut periodesystemet'}).click();
  await page.waitForURL(url=>url.hash==='#chemistry/periodic-fill');
  await page.frameLocator('#periodic-fill-frame').locator('#answer:enabled').waitFor();
}

async function checkPhysics(page) {
  await page.goto(new URL('/fysikk2.html#trivia-quiz',base).href);
  const links = page.locator('.trivia-related');
  const frame = page.locator('#trivia-linked-screen iframe');
  const game = page.frameLocator('#trivia-linked-screen iframe');
  for (const quiz of quizzes) {
    await links.locator('a[href="#trivia-quiz/'+quiz.physics+'"]').click();
    await page.waitForURL(url=>url.hash==='#trivia-quiz/'+quiz.physics);
    await game.locator(quiz.ready).waitFor();
    if (quiz.page==='elementquiz') {
      assert.equal(await game.locator('#periodicMode button.active').getAttribute('data-mode'),'ish','placement quiz opens in proximity-scoring mode');
      await checkPlacementGrid(game);
    }
    if (quiz.page==='periodic-fill') {
      const url = new URL(await frame.getAttribute('src'),page.url());
      assert.equal(url.pathname,'/naturfag/fyll-ut-periodesystemet.html');
      await game.locator('#answer').fill('jern');
      await game.locator('#submit').click();
      const iron=game.locator('#board .tile.found[data-z="26"]');
      await iron.waitFor();
      assert.equal(await iron.locator('.symbol').textContent(),'Fe');
      assert.match(await iron.locator('.element-name').textContent(),/jern/i);
    } else {
      const url = new URL(await frame.getAttribute('src'),page.url());
      assert.equal(url.pathname,'/naturfag.html');
      assert.equal(url.hash,'#chemistry/'+quiz.page);
      assert.equal(url.searchParams.get('quizembed'),'1');
      assert.equal(await game.locator('[data-subject-nav]').isVisible(),false);
      assert.equal(await game.locator('.topbar').isVisible(),false);
      assert.equal(await game.locator('[data-nav-collapse]:visible').count(),0,'only the physics menu owns a collapse tab');
      const checkTheme = () => page.waitForFunction(()=>{
        const child=document.querySelector('#trivia-linked-screen iframe').contentDocument;
        return child.body.classList.contains('dark')===(document.documentElement.dataset.theme==='dark');
      });
      await checkTheme();
      await page.locator('[data-nav-theme]').click();
      await checkTheme();
      await game.locator(quiz.ready).click();
      if (quiz.page==='elementnames') {
        await game.locator('#elementNameInput').fill('H');
        await game.getByText('Grunnstoff nr. 2',{exact:true}).waitFor();
      } else {
        await game.locator('#ptStart').waitFor({state:'detached'});
        await checkPlacementGrid(game);
      }
    }
    await page.waitForFunction(()=>{
      const frame=document.querySelector('#trivia-linked-screen iframe'), root=frame.contentDocument.documentElement;
      return frame.clientHeight>0 && root.scrollHeight<=frame.clientHeight+1 && root.scrollWidth<=frame.clientWidth+1;
    });
    await page.goBack();
    await links.waitFor();
    assert.equal(await frame.count(),0,'leaving the game releases its frame');
  }
  await page.goForward();
  await page.reload();
  await game.locator('.tile.found[data-z="26"]').waitFor();
  await page.goto(new URL('/naturfag.html#chemistry/periodic-fill',base).href);
  await page.frameLocator('#periodic-fill-frame').locator('.tile.found[data-z="26"]').waitFor();
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});
  try {
    for (const viewport of [{width:1366,height:768},{width:320,height:568}]) {
      const page = await browser.newPage({viewport,reducedMotion:'reduce'});
      await page.route('**/*',route=>{
        const url=new URL(route.request().url());
        return url.origin===base.origin||url.protocol==='blob:'||url.protocol==='data:'?route.continue():route.abort();
      });
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await checkNaturfag(page);
      await checkPhysics(page);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log('Shared element quizzes, native routes, theme, answers and frame sizing passed at',viewport.width,'px');
    }
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
