// Exercise the same menu from the published physics page and its solar-system prototype.
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:58390');
const topRows = ['Formler og konstanter', 'Periodesystem', 'Nuklidekart', 'HR-diagrammet', 'Fysikk 2 eksamen', 'Trivia-quiz'];
const references = ['Fysikkformler', 'Matematiske formler', 'Fysiske konstanter', 'SI-prefikser', 'Greske bokstaver'];
const seasons = ['Våren 2026', 'Høsten 2025', 'Våren 2025', 'Høsten 2024', 'Våren 2024', 'Høsten 2023', 'Våren 2023', 'Våren 2023 - eksempelsett'];
const topicGroup = 'Flervalgsoppgaver fra eksamen etter tema';
const topics = ['Usikkerhet', 'Mekanikk', 'Gravitasjon', 'Elektriske felt', 'Magnetisme', 'Induksjon', 'Relativitet', 'Kvantefysikk', 'Flervalgsquiz', 'Ekstraoppgaver'];

async function openDrawer(root) {
  const menu = root.locator('[data-menu-trigger]');
  if (await menu.isVisible() && await menu.getAttribute('aria-expanded') !== 'true') await menu.click();
}

async function openGroup(root, parent, name) {
  const button = parent.getByRole('button', {name, exact:true});
  const pane = root.locator('#' + await button.getAttribute('aria-controls'));
  assert.equal(await button.getAttribute('aria-expanded'),'false',name);
  await button.press('Enter');
  await pane.waitFor({state:'visible'});
  assert.equal(await button.getAttribute('aria-expanded'),'true',name);
  return pane;
}

async function choose(root, button, id) {
  await button.click();
  await root.locator('#' + id + '.active').waitFor({state:'visible'});
  assert.equal(await root.locator('[data-menu-trigger]').getAttribute('aria-expanded'),'false','choosing a page closes the phone menu');
  await openDrawer(root);
  assert.equal(await button.getAttribute('aria-current'),'page',id);
  assert.equal(await root.locator('[data-subject-nav] [aria-current="page"]').count(),1,'only the current item is marked');
}

async function checkExamMenu(root) {
  const nav = root.locator('[data-subject-nav]');
  await openDrawer(root);
  assert.deepEqual(await nav.locator('[data-nav-icon]:visible').allInnerTexts(),topRows);
  const resources = await openGroup(root, nav, topRows[0]);
  assert.deepEqual(await resources.getByRole('button').allInnerTexts(),references);
  await nav.getByRole('button',{name:topRows[0], exact:true}).click();
  const exams = await openGroup(root, nav, 'Fysikk 2 eksamen');
  assert.deepEqual(await exams.getByRole('button').allInnerTexts(),['Eksamenssett',topicGroup]);
  const papers = await openGroup(root, exams, 'Eksamenssett');
  assert.deepEqual(await papers.getByRole('button').allInnerTexts(),[...seasons,'Løsningsforslag']);
  await choose(root, papers.getByRole('button',{name:seasons[0],exact:true}),'eksamen-v26');
  assert.match(await root.locator('#frame-v26').getAttribute('src'),/\/v26\.pdf(?:#|$)/);
  const solutions = await openGroup(root, papers, 'Løsningsforslag');
  assert.deepEqual(await solutions.getByRole('button').allInnerTexts(),seasons);
  await choose(root, solutions.getByRole('button',{name:seasons.at(-1),exact:true}),'losning-v23-eksempel');
  assert.match(await root.locator('#frame-lf-v23-eksempel').getAttribute('src'),/\/lf-v23-eksempel\.pdf(?:#|$)/);
  await exams.getByRole('button',{name:'Eksamenssett',exact:true}).click();
  const topicList = await openGroup(root, exams, topicGroup);
  assert.deepEqual(await topicList.getByRole('button').allInnerTexts(),topics);
  for (const [name, id] of [['Kvantefysikk','mc-kvante'], ['Flervalgsquiz','mc-quiz'], ['Ekstraoppgaver','new-exam-practice']]) {
    await choose(root, topicList.getByRole('button',{name,exact:true}),id);
  }
}

async function checkPhysics(page) {
  await page.goto(new URL('/fysikk2.html',base).href);
  await checkExamMenu(page);
  const nav = page.locator('[data-subject-nav]');
  await nav.getByRole('button',{name:'Fysikk 2 eksamen',exact:true}).click();
  await choose(page,nav.getByRole('button',{name:'Periodesystem',exact:true}),'periodesystem');
  const drawer = page.locator('[data-menu-trigger]');
  if (await drawer.getAttribute('aria-expanded') === 'true') await drawer.click();
  const info = page.getByRole('button',{name:'Grunnstoffinfo',exact:true});
  const details = page.locator('#pt-details');
  assert.equal(await details.isVisible(),false);
  const workspace=await page.locator('.pt-workspace').boundingBox();
  const chartBounds=await page.locator('#pt-chart-scroll').boundingBox();
  const infoBounds=await info.boundingBox();
  const findBounds=await page.getByRole('button',{name:'Finn',exact:true}).boundingBox();
  const standardBounds=await page.locator('#pt-view-controls [data-view="standard"]').boundingBox();
  assert.deepEqual(chartBounds,workspace,'the closed details panel leaves the whole workspace for the table');
  assert.equal(infoBounds.height,standardBounds.height,'the info button uses the toolbar controls’ height');
  assert.ok(infoBounds.y+infoBounds.height<=workspace.y,'the info button sits in the toolbar');
  if(page.viewportSize().width>800){
    const gapBefore=infoBounds.x-findBounds.x-findBounds.width;
    const gapAfter=standardBounds.x-infoBounds.x-infoBounds.width;
    assert.ok(gapBefore>=0&&gapAfter>=0&&Math.abs(gapBefore-gapAfter)<=1,'the info button is centered between Finn and Standard');
  }else{
    assert.ok(infoBounds.y+infoBounds.height<=standardBounds.y,'view buttons wrap below the search and info controls');
    assert.equal(await page.locator('.pt-tool-scroll').evaluate(toolbar=>toolbar.scrollWidth-toolbar.clientWidth),0,'toolbar controls fit the phone width');
  }
  const example=page.getByRole('img',{name:'Slik leser du en grunnstoffrute'});
  const categories=page.locator('#pt-category-key');
  const carbon=page.locator('.pt-tile[data-z="6"]');
  assert.deepEqual(await example.locator('[data-example-field]').allTextContents(),[
    await carbon.locator('.pt-z').textContent(),await carbon.locator('.pt-mass').textContent(),
    await carbon.locator('.pt-symbol').textContent(),await carbon.locator('.pt-name').textContent()
  ]);
  assert.deepEqual(await example.locator('text:not([data-example-field])').allTextContents(),['Atomnummer','Atommasse (u)','Grunnstoffsymbol','Grunnstoffnavn']);
  assert.equal(await example.locator('.pt-example-arrows path').count(),4);
  assert.equal(await categories.getByRole('button').count(),10);
  const exampleBounds=await example.boundingBox();
  const categoriesBounds=await categories.boundingBox();
  const frame=page.locator('.pt-chart-frame');
  if(page.viewportSize().width>800){
    assert.ok(exampleBounds.x+exampleBounds.width<categoriesBounds.x,'the example sits to the left of the category buttons');
    assert.equal(await page.locator('.pt-key').evaluate(key=>key.scrollHeight-key.clientHeight),0,'the whole legend fits inside the table gap');
  }else{
    assert.ok(exampleBounds.y+exampleBounds.height<categoriesBounds.y,'the category buttons sit below the example');
    assert.ok(categoriesBounds.y+categoriesBounds.height<(await frame.boundingBox()).y,'the legend sits above the chart');
    assert.equal(await page.locator('#pt-chart-scroll').evaluate(chart=>chart.scrollWidth-chart.clientWidth),0,'the page fits the mobile width');
    assert.ok(await frame.evaluate(chart=>chart.scrollWidth>chart.clientWidth),'the chart can scroll sideways on a narrow screen');
  }
  const massLayout=await page.locator('#pt-grid .pt-tile').evaluateAll(tiles=>tiles.map(tile=>{
    const mass=tile.querySelector('.pt-mass'),atomic=tile.querySelector('.pt-z');
    const massStyle=getComputedStyle(mass),numberStyle=getComputedStyle(atomic);
    const numbers=[atomic,mass].map(element=>{
      const range=document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect();
    });
    return {
      visible:massStyle.display!=='none',
      hierarchy:parseFloat(numberStyle.fontSize)>parseFloat(massStyle.fontSize)&&Number(numberStyle.fontWeight)>=600,
      gap:Math.max(numbers[1].left-numbers[0].right,numbers[1].top-numbers[0].bottom),
      clipped:mass.scrollWidth>mass.clientWidth+1
    };
  }));
  assert.ok(massLayout.every(row=>row.visible&&row.hierarchy&&row.gap>=1&&!row.clipped),'each semibold atomic number is larger and separated from the mass');
  await page.locator('.pt-tile[data-z="26"]').click();
  assert.equal(await details.isVisible(),false);
  await info.press('Enter');
  assert.equal(await details.isVisible(),true);
  assert.equal(await page.locator('#pt-symbol').textContent(),'Fe');
  await info.click();
  assert.equal(await info.getAttribute('aria-expanded'),'false');
  const markers=page.locator('.pt-series-marker');
  await categories.locator('[data-cat="alkali"]').click();
  assert.equal(await markers.count(),2);
  assert.equal(await page.locator('.pt-series-marker.pt-dim').count(),2);
  assert.equal(await page.locator('.pt-series-marker.pt-series-match').count(),0);
  await categories.locator('[data-cat="lanthanide"]').click();
  assert.equal(await page.locator('.pt-series-marker.pt-series-match').textContent(),'57–71');
  await categories.locator('[data-cat="actinide"]').click();
  assert.equal(await page.locator('.pt-series-marker.pt-series-match').textContent(),'89–103');
  await categories.locator('[data-cat="actinide"]').click();
  assert.equal(await page.locator('.pt-series-marker.pt-series-match,.pt-series-marker.pt-dim').count(),0);
  await openDrawer(page);
  await choose(page,nav.getByRole('button',{name:'Nuklidekart',exact:true}),'nuklidekart');
  const hr = nav.getByRole('link',{name:'HR-diagrammet',exact:true});
  await hr.click();
  await page.waitForURL(url=>url.hash==='#hr-diagram');
  await page.locator('#hr-diagram.active').waitFor();
  assert.equal(await nav.locator('[href="#hr-diagram"]').getAttribute('aria-current'),'page');
  const diagram=page.frameLocator('#frame-hr-diagram');
  const cluster=diagram.getByRole('button',{name:'Stjernehop',exact:true});
  const clusterHelp=diagram.getByRole('tooltip').and(diagram.locator('#hr-cluster-help'));
  await cluster.hover();
  await clusterHelp.waitFor();
  assert.match(await clusterHelp.innerText(),/tyngdekraften.*165 stjerner/);
  assert.match(await clusterHelp.innerText(),/knekkpunktet.*hovedserien.*anslå alderen/is);
  assert.equal(await cluster.getAttribute('aria-pressed'),'false','the explanation leaves the mode unselected');
  await page.keyboard.press('Escape');
  await clusterHelp.waitFor({state:'hidden'});
  await page.goBack();
  await page.locator('#nuklidekart.active').waitFor();
  await openDrawer(page);
  assert.equal(await nav.getByRole('button',{name:'Nuklidekart',exact:true}).getAttribute('aria-current'),'page');
  await choose(page,nav.getByRole('button',{name:'Trivia-quiz',exact:true}),'trivia-quiz');
  await nav.locator('[data-subject-home]').click();
  await page.locator('#welcome:visible').waitFor();
  await page.goto(new URL('/fysikk2.html#hr-diagram',base).href);
  await page.reload();
  await page.locator('#hr-diagram.active').waitFor();
  await openDrawer(page);
  assert.equal(await hr.getAttribute('aria-current'),'page','direct HR link selects the main row');
}

async function checkPrototype(page) {
  await page.goto(new URL('/prototyper/solsystem.html',base).href);
  const physics = page.frameLocator('iframe[title*="solsystem"]');
  await checkExamMenu(physics);
  const nav = physics.locator('[data-subject-nav]');
  await nav.locator('[data-subject-home]').click();
  await physics.locator('#welcome .solar-space').waitFor();
  await openDrawer(physics);
  await nav.locator('[data-site-back]').click();
  await page.waitForURL(url=>url.pathname==='/'||url.pathname==='/index.html');
  await page.getByRole('navigation',{name:'Fag',exact:true}).waitFor();
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});
  try {
    for (const width of [1366,320]) {
      const page = await browser.newPage({viewport:{width,height:width===320?568:768},reducedMotion:'reduce'});
      const errors = [];
      page.on('pageerror',error=>errors.push(error.message));
      await page.route('**/*',route=>{
        const url = new URL(route.request().url());
        return url.origin===base.origin || ['data:','blob:'].includes(url.protocol) ? route.continue() : route.abort();
      });
      await checkPhysics(page);
      await checkPrototype(page);
      assert.deepEqual(errors,[],'student-facing routes execute without script errors');
      await page.close();
      console.log('Physics menu, PDF and topic branches, deep link, history and prototype passed at',width,'px');
    }
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
