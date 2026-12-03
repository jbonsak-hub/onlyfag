// Real Naturfag routes and the same quizzes opened inside the physics trivia menu.
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:58390');
const fillSource = '/naturfag/fyll-ut-periodesystemet.html';
const quizzes = [
  {name:'Grunnstoffsymbolene i rekkefølge', page:'elementnames', physics:'grunnstoffquiz', ready:'#elementNameStart', board:'#page-elementnames .pt-grid', tiles:'.pt-cell'},
  {name:'Fyll ut periodesystemet', page:'periodic-fill', physics:'fyll-ut-periodesystemet', ready:'#answer:enabled', board:'#board', tiles:'.tile'},
  {name:'Finn grunnstoffenes plassering i periodesystemet', page:'elementquiz', physics:'periodesystemquiz', ready:'#ptIshTable', board:'#ptIshTable .pt-grid', tiles:'.pt-cell'}
];

async function checkCompactBoard(game,quiz) {
  const board=game.locator(quiz.board);
  await board.waitFor();
  assert.equal(await board.locator(quiz.tiles).count(),118);
  const {ratio,offset}=await board.evaluate(el=>{
    const box=el.getBoundingClientRect();
    return {ratio:box.width/innerWidth,offset:Math.abs(box.left+box.width/2-innerWidth/2)};
  });
  assert.ok(ratio>=.64&&ratio<=.82,quiz.name+' renders a compact board');
  assert.ok(offset<=5,quiz.name+' centers the board');
  for(const text of ['Lantanoider','Aktinoider']){
    const label=board.getByText(text,{exact:true});
    assert.equal(await label.isVisible(),false);
  }
}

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
  const table = root.locator('#ptIshTable');
  assert.equal(await table.locator('.pt-cell').count(),118);
  const layout = await table.evaluate(el=>{
    const prompt = el.parentElement.querySelector('.pt-target');
    return {boardFits:el.clientWidth<=innerWidth,
      promptBelow:prompt.getBoundingClientRect().top>=el.getBoundingClientRect().bottom-1};
  });
  assert.ok(layout.boardFits && layout.promptBelow,'the board fits above the game controls');
  assert.equal(await root.locator('#ptStart,#quizPresetTabs').count(),0);
  const start=root.getByRole('button',{name:'Start quiz',exact:true});
  await start.waitFor();
  assert.ok(await table.evaluate(el=>el.inert),'the board waits for the player');
  const timer=root.locator('#ptIshTimer');
  assert.equal(await timer.textContent(),'0:00');
  assert.equal(await timer.evaluate(async el=>{
    await new Promise(resolve=>setTimeout(resolve,1150));
    return el.textContent;
  }),'0:00','time spent reading the instructions does not count');
  await start.click();
  assert.equal(await table.evaluate(el=>el.inert),false);
  await timer.filter({hasNotText:'0:00'}).waitFor({timeout:5000});
  const symbol=(await root.locator('.pt-target').textContent()).match(/\(([^)]+)\)/)[1];
  await table.locator('[data-el="'+symbol+'"]').click();
  await root.getByText('1,0 poeng – fulltreff.',{exact:true}).waitFor();
  await table.locator('.pt-cell.solved[data-el="'+symbol+'"]').waitFor();
  await root.getByRole('button',{name:'Avslutt',exact:true}).click();
  const ranking=root.locator('#ptIshScores[open] li');
  assert.ok(await ranking.count()>=1&&await ranking.count()<=5);
  assert.match(await ranking.first().innerText(),/1,0 poeng.*1\/118 besvart/s);
}

async function checkNaturfag(page) {
  await page.goto(new URL('/naturfag.html',base).href);
  await page.locator('.nf-subject-card[data-subject="chemistry"]').click();
  const cards=page.locator('#homeGrid .home-card');
  assert.deepEqual((await cards.locator('strong').allTextContents()).slice(-2),['Kjemiquiz – alle tema','Periodesystemquiz']);
  await cards.filter({hasText:'Periodesystemquiz'}).click();
  await page.waitForURL(url=>url.hash==='#chemistry/periodic-quiz');
  const selector='#page-shared-quiz iframe';
  const frame=page.locator(selector),game=page.frameLocator(selector);
  const chooser=page.locator('#periodic-quiz-options');
  assert.deepEqual(await chooser.getByRole('link').allTextContents(),quizzes.map(quiz=>quiz.name));
  assert.equal(await frame.count(),0);
  const sources=new Map();
  for(const quiz of quizzes){
    await chooser.getByRole('link',{name:quiz.name,exact:true}).click();
    await page.waitForURL(url=>url.hash==='#chemistry/'+quiz.page);
    await page.reload();
    await game.locator(quiz.ready).waitFor();
    await checkCompactBoard(game,quiz);
    assert.equal(await page.locator('#nf-periodic-quizzes').getAttribute('open'),'');
    sources.set(quiz.page,await frame.getAttribute('src'));
    if(quiz.page==='elementquiz')await checkPlacementGrid(game);
    if(quiz.page==='periodic-fill'){
      await checkFillViewport(frame);
      assert.equal(await game.locator('#round-time').textContent(),'0:00');
      await game.locator('#answer').fill('oksygen');
      await game.locator('.tile.found[data-z="8"]').waitFor();
      assert.equal(await game.locator('#found-count').textContent(),'1');
      await game.locator('#round-time').filter({hasNotText:'0:00'}).waitFor();
    }
    await page.goBack();
    await chooser.waitFor();
  }
  return sources;
}

async function checkInlineOptions(page, chooser, panel, selected) {
  const first = await chooser.getByRole('link').first().boundingBox();
  const last = await chooser.getByRole('link').last().boundingBox();
  const options = await panel.boundingBox();
  assert.ok(last.y >= first.y + first.height, 'the two main choices are stacked');
  assert.equal(await selected.getAttribute('aria-expanded'), 'true');
  if (page.viewportSize().width > 800) {
    assert.ok(options.x > first.x + first.width && Math.abs(options.y - first.y) < 2,
      'the options sit to the right of the two still-visible choices');
  } else {
    assert.ok(options.y >= last.y + last.height, 'the options stack beneath the chooser on mobile');
  }
}

async function checkOriginalTrivia(page, chooser) {
  const nativeHash = '#trivia-quiz/fysikktrivia';
  const hashes = await chooser.getByRole('link').evaluateAll(links=>links.map(link=>link.hash));
  assert.equal(hashes.length,2,'the chooser has the original game and the periodic-table group');
  assert.equal(hashes[0],nativeHash,'the original physics game is the first choice');
  assert.equal(hashes[1],'#trivia-quiz/periodesystem');
  assert.equal(await page.locator('.trivia-return').count(),0);
  const start=page.locator('#trivia-start-screen'), play=page.locator('#trivia-play-screen'), result=page.locator('#trivia-result-screen');
  for (const screen of [start,play,result]) assert.equal(await screen.isVisible(),false,'the chooser shows just the game choices');
  const trivia = chooser.getByRole('link',{name:'Fysikktrivia',exact:true});
  await trivia.click();
  await page.waitForURL(url=>url.hash===nativeHash);
  await start.waitFor();
  await checkInlineOptions(page,chooser,start,trivia);
  await page.reload();
  await start.waitFor();
  await checkInlineOptions(page,chooser,start,trivia);
  assert.equal(await page.locator('#trivia-linked-screen iframe').count(),0,'the original game runs directly in physics');
  const categoryCounts=await start.locator('.trivia-category-count').allTextContents();
  assert.equal(categoryCounts.length,8);
  assert.ok(categoryCounts.every(count=>Number(count)>0));
  const total=categoryCounts.reduce((sum,count)=>sum+Number(count),0);
  const status=start.locator('#trivia-selection-status');
  assert.match(await status.textContent(),new RegExp(total+' spørsmål'));
  await start.getByRole('button',{name:'Fjern alle',exact:true}).click();
  const begin=start.getByRole('button',{name:'Start quiz',exact:true});
  assert.equal(await begin.isDisabled(),true);
  await start.getByRole('checkbox',{name:'Grunnstoffer',exact:true}).check();
  const elementCount=await start.locator('label').filter({hasText:'Grunnstoffer'}).locator('.trivia-category-count').textContent();
  assert.match(await status.textContent(),new RegExp(elementCount+' spørsmål'));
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

async function checkPhysics(page,sources) {
  await page.goto(new URL('/fysikk2.html#trivia-quiz',base).href);
  const chooser=page.locator('#trivia-chooser');
  await checkOriginalTrivia(page,chooser);
  const periodic = chooser.getByRole('link',{name:'Periodesystemet',exact:true});
  await periodic.click();
  const links=page.locator('#trivia-periodic-chooser');
  await links.waitFor();
  await checkInlineOptions(page,chooser,links,periodic);
  assert.deepEqual(await links.locator('a strong').allTextContents(),quizzes.map(quiz=>quiz.name));
  assert.equal(await links.locator('.trivia-art:visible').count(),3);
  const frame = page.locator('#trivia-linked-screen iframe');
  const game = page.frameLocator('#trivia-linked-screen iframe');
  for (const quiz of quizzes) {
    await links.getByRole('link',{name:quiz.name,exact:true}).click();
    await page.waitForURL(url=>url.hash==='#trivia-quiz/'+quiz.physics);
    await game.locator(quiz.ready).waitFor();
    await checkCompactBoard(game,quiz);
    assert.equal(await frame.getAttribute('src'),sources.get(quiz.page),'both subjects use the same game URL');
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
      if (quiz.page==='elementnames') {
        await game.locator(quiz.ready).click();
        await game.locator('#elementNameInput').fill('H');
        await game.getByText('Grunnstoff nr. 2',{exact:true}).waitFor();
      }
    }
    await page.goBack();
    await links.waitFor();
    assert.equal(await frame.count(),0,'leaving the game releases its frame');
  }
  await page.goto(new URL('/fysikk2.html#trivia-quiz/fyll-ut-periodesystemet',base).href);
  await page.reload();
  await game.locator('.tile.found[data-z="26"]').waitFor();
  await page.goto(new URL('/naturfag.html#chemistry/periodic-fill',base).href);
  const shared=page.frameLocator('#page-shared-quiz iframe');
  await shared.locator('.tile.found[data-z="26"]').waitFor();
  assert.equal(await shared.locator('.tile.found[data-z="8"]').count(),1);
  assert.equal(await shared.locator('#found-count').textContent(),'2','Naturfag restores answers entered in both subjects');
  assert.notEqual(await shared.locator('#round-time').textContent(),'0:00','the timer follows the restored round');
  await shared.locator('#restart').click();
  await shared.locator('#confirm-restart').click();
  await shared.getByRole('button',{name:'Topp 5',exact:true}).click();
  const nameRanking=shared.locator('#leaderboard-results tr');
  assert.equal(await nameRanking.count(),1);
  assert.match(await nameRanking.first().innerText(),/2 \/ 118/);
  await shared.getByRole('button',{name:'Lukk',exact:true}).click();
  assert.equal(await shared.locator('#round-time').textContent(),'0:00');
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
      const sources=await checkNaturfag(page);
      await checkPhysics(page,sources);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log('Grouped quiz chooser, original trivia round, shared progress, native routes, themes and frame sizing passed at',viewport.width,'px');
    }
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
