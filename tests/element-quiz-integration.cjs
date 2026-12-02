// Real Naturfag routes and the same quizzes opened inside the physics trivia menu.
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:58390');
const fillSource = '/naturfag/fyll-ut-periodesystemet.html';
const quizzes = [
  {name:'Periodesystemquiz', page:'elementquiz', physics:'periodesystemquiz', ready:'#ptStart'},
  {name:'Grunnstoffquiz', page:'elementnames', physics:'grunnstoffquiz', ready:'#elementNameStart'},
  {name:'Fyll ut periodesystemet', page:'periodic-fill', physics:'fyll-ut-periodesystemet', ready:'#answer:enabled'}
];

async function checkFillViewport(frame) {
  const layout = await frame.evaluate(async el => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const game = el.contentDocument;
    const bounds = el.getBoundingClientRect();
    const board = game.querySelector('#board-scroll').getBoundingClientRect();
    const lastRow = game.querySelector('#board .tile[data-z="103"]').getBoundingClientRect();
    const mobileMenu = document.querySelector('[data-menu-trigger]').getClientRects().length > 0;
    const workTop = mobileMenu ? document.querySelector('[data-subject-nav]').getBoundingClientRect().bottom : 0;
    const overflow = doc => Math.max(doc.scrollingElement.scrollHeight - doc.documentElement.clientHeight,
                                     doc.scrollingElement.scrollWidth - doc.documentElement.clientWidth);
    return {
      subject: location.pathname, hostOverflow: overflow(document), gameOverflow: overflow(game),
      top: bounds.top, workTop, bottom: bounds.bottom, viewport: document.documentElement.clientHeight,
      lastRowVisible: lastRow.height > 0 && lastRow.top >= Math.max(0,board.top)-1 &&
        lastRow.bottom <= Math.min(el.clientHeight,board.bottom)+1
    };
  });
  assert.ok(layout.hostOverflow <= 1,layout.subject+' has '+layout.hostOverflow+'px of page overflow');
  assert.ok(layout.gameOverflow <= 1,layout.subject+' has '+layout.gameOverflow+'px of overflow inside the quiz frame');
  assert.ok(Math.abs(layout.top-layout.workTop) <= 1,layout.subject+' quiz starts at '+layout.top+'px, expected '+layout.workTop+'px');
  assert.ok(layout.bottom <= layout.viewport+1,layout.subject+' quiz extends beyond the visible viewport');
  assert.ok(layout.lastRowVisible,layout.subject+' must show the actinides without scrolling');
}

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
      await checkFillViewport(page.locator('#periodic-fill-frame'));
      const src = new URL(await page.locator('#periodic-fill-frame').getAttribute('src'),page.url());
      assert.equal(src.pathname,fillSource);
      assert.equal(src.searchParams.get('embedded'),'1');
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
  const fill = page.frameLocator('#periodic-fill-frame');
  await fill.locator('#answer:enabled').fill('oksygen');
  await fill.locator('.tile.found[data-z="8"]').waitFor();
  assert.equal(await fill.locator('#found-count').textContent(),'1');
}

async function checkOriginalTrivia(page, chooser) {
  const nativeHash = '#trivia-quiz/fysikktrivia';
  const hashes = await chooser.getByRole('link').evaluateAll(links=>links.map(link=>link.hash));
  assert.equal(hashes.length,4,'the chooser has exactly four games');
  assert.equal(hashes[0],nativeHash,'the original physics game is the first choice');
  assert.deepEqual(new Set(hashes.slice(1)),new Set(quizzes.map(quiz=>'#trivia-quiz/'+quiz.physics)));
  assert.equal(await page.locator('.trivia-return').count(),0);
  const start=page.locator('#trivia-start-screen'), play=page.locator('#trivia-play-screen'), result=page.locator('#trivia-result-screen');
  for (const screen of [start,play,result]) assert.equal(await screen.isVisible(),false,'the chooser shows just the game choices');
  await chooser.getByRole('link',{name:'Fysikktrivia',exact:true}).click();
  await page.waitForURL(url=>url.hash===nativeHash);
  await page.reload();
  await start.waitFor();
  assert.equal(await chooser.isVisible(),false);
  assert.equal(await page.locator('#trivia-linked-screen iframe').count(),0,'the original game runs directly in physics');
  await start.getByRole('button',{name:'Fjern alle',exact:true}).click();
  const begin=start.getByRole('button',{name:'Start quiz',exact:true});
  assert.equal(await begin.isDisabled(),true);
  await start.getByRole('checkbox',{name:'Grunnstoffer',exact:true}).check();
  await begin.click();
  await play.waitFor();
  assert.equal(await page.locator('#trivia-question-type').textContent(),'Grunnstoffer');
  const choices=play.locator('#trivia-options button');
  assert.equal(await choices.count(),4);

  // Read the answer key so both score paths are exercised regardless of the randomly drawn question.
  const correct=await page.evaluate(()=>triviaState.question.options.indexOf(triviaState.question.answer));
  assert.ok(correct>=0);
  await choices.nth(correct).click();
  await page.waitForFunction(()=>document.querySelector('#trivia-streak').textContent==='1 riktig' &&
    !document.querySelector('#trivia-options button').disabled);
  const wrong=await page.evaluate(()=>triviaState.question.options.findIndex(option=>option!==triviaState.question.answer));
  assert.ok(wrong>=0);
  await choices.nth(wrong).click();
  await result.waitFor();
  assert.equal(await result.locator('#trivia-final-score').textContent(),'1');
  assert.equal(await result.locator('#trivia-result-reason').textContent(),'Feil svar.');
  assert.equal(await result.locator('#trivia-answer-summary').isVisible(),true);
  assert.equal(await chooser.isVisible(),false);
  await result.getByRole('button',{name:'Prøv igjen',exact:true}).click();
  await play.waitFor();
  const toggle=page.locator('[data-menu-trigger]');
  if (await toggle.isVisible()) await toggle.click();
  await page.locator('[data-subject-nav] .trivia-main-link').click();
  await page.waitForURL(url=>url.hash==='#trivia-quiz');
  await chooser.waitFor();
  assert.equal(await play.isVisible(),false);
}

async function checkPhysics(page) {
  await page.goto(new URL('/fysikk2.html#trivia-quiz',base).href);
  const links = page.locator('.trivia-related');
  await checkOriginalTrivia(page,links);
  const frame = page.locator('#trivia-linked-screen iframe');
  const game = page.frameLocator('#trivia-linked-screen iframe');
  for (const quiz of quizzes) {
    await links.getByRole('link',{name:quiz.name,exact:true}).click();
    await page.waitForURL(url=>url.hash==='#trivia-quiz/'+quiz.physics);
    await game.locator(quiz.ready).waitFor();
    if (quiz.page==='elementquiz') {
      assert.equal(await game.locator('#periodicMode button.active').getAttribute('data-mode'),'ish','placement quiz opens in proximity-scoring mode');
      await checkPlacementGrid(game);
    }
    if (quiz.page==='periodic-fill') {
      await checkFillViewport(frame);
      const url = new URL(await frame.getAttribute('src'),page.url());
      assert.equal(url.pathname,fillSource);
      assert.equal(url.searchParams.get('embedded'),'1');
      await game.locator('.tile.found[data-z="8"]').waitFor();
      assert.equal(await game.locator('#found-count').textContent(),'1','the Naturfag answer is present in physics');
      await game.locator('#answer').fill('jern');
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
  const shared=page.frameLocator('#periodic-fill-frame');
  await shared.locator('.tile.found[data-z="26"]').waitFor();
  assert.equal(await shared.locator('.tile.found[data-z="8"]').count(),1);
  assert.equal(await shared.locator('#found-count').textContent(),'2','Naturfag restores answers entered in both subjects');
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});
  try {
    for (const viewport of [{width:1365,height:645},{width:320,height:568}]) {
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
      console.log('Four-game chooser, original trivia round, shared progress, native routes, themes and frame sizing passed at',viewport.width,'px');
    }
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
