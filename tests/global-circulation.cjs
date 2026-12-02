/* Browser regression checks for the progressive circulation model. */
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:58390';
const screenshots=process.env.SCREENSHOT_DIR;
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
  const page=await browser.newPage({viewport:{width:1365,height:900}}),errors=[];
  page.on('pageerror',error=>errors.push(String(error)));
  const capture=async name=>{if(screenshots){await fs.mkdir(screenshots,{recursive:true});await page.screenshot({path:path.join(screenshots,name+'.png'),fullPage:true});}};
  await page.goto(base+'/geografi/global-sirkulasjon.html');
  await page.locator('#land').waitFor({state:'attached'});
  await page.waitForFunction(()=>{const c=window.CirculationGlobe?.canvas;return c&&c.toDataURL().length>30000;});
  assert.equal(await page.locator('#surface-status').textContent(),'','local surface loads successfully');
  assert.ok((await page.locator('#land').getAttribute('d')).length>10000,'real geographical surface is present locally');
  assert.equal(await page.getByRole('tab').count(),5);
  assert.equal(await page.locator('.solar-beam').count(),2,'equal-width solar bundles');
  assert.ok(!(await page.locator('#earth').textContent()).includes('Sola'),'solar icon has no redundant label');
  const initialSurface=await page.locator('#globe-surface').evaluate(c=>c.toDataURL());
  await page.locator('#longitude').fill('130');
  await page.waitForFunction(old=>window.CirculationGlobe.canvas.toDataURL()!==old,initialSurface);
  await page.locator('#longitude').fill('10');
  assert.equal(await page.getByRole('button',{name:/spill.*nytt/i}).count(),0,'no meaningless replay control');
  await page.getByRole('button',{name:'Neste →'}).click();
  assert.equal(await page.locator('.cell-group').count(),4,'one cell per hemisphere shown at two limbs');
  assert.equal(await page.locator('.cell-flow').count(),8,'warm and cool branches remain separate');
  assert.ok((await page.locator('#figure-legend').textContent()).includes('Kjøligere luft tilbake ved bakken'));
  assert.equal(await page.locator('.cell-ribbon').count(),0,'smooth closed circulation replaces annular ribbons');
  const assertLowerDirections=async()=>{
    const lower=await page.locator('.cell-flow[data-branch="lower"]').evaluateAll(paths=>paths.map(path=>{
      const start=path.getPointAtLength(0).matrixTransform(path.getCTM()),end=path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getCTM());
      return {family:path.closest('.cell-group').dataset.family,north:path.closest('.cell-group').dataset.hemisphere==='north',dy:end.y-start.y};
    }));
    for(const branch of lower){
      const northward=branch.family==='ferrel';
      const expectedPositive=branch.north?!northward:northward;
      assert.equal(branch.dy>0,expectedPositive,`${branch.family} lower branch moves ${northward?'poleward':'equatorward'} on ${branch.north?'northern':'southern'} hemisphere`);
    }
    for(const d of await page.locator('.cell-flow').evaluateAll(paths=>paths.map(path=>path.getAttribute('d')))){
      assert.ok(d.includes('C')&&!/[LA]/.test(d),'cell branches use rounded Bézier curves without straight radial corners');
    }
  };
  await assertLowerDirections();
  await capture('circulation-one-cell');
  await page.getByRole('tab',{name:'3 Tre celler'}).click();
  for(const id of ['hadley','ferrel','polar'])assert.equal(await page.locator(`.cell-group[data-family="${id}"]`).count(),4);
  await assertLowerDirections();
  assert.equal(await page.locator('.cell-particle animateMotion').count(),24,'particles follow both branches of the three cell families');
  await page.locator('[data-focus="hadley"]').click();
  assert.equal(await page.locator('[data-focus="hadley"]').getAttribute('aria-pressed'),'true');
  await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.cell-group[data-family="polar"]')).opacity)<.2);
  await page.locator('[data-focus="hadley"]').click();
  assert.equal(await page.locator('[data-focus="hadley"]').getAttribute('aria-pressed'),'false');
  await capture('circulation-three-cells');
  await page.getByRole('tab',{name:'4 Trykk og klima'}).click();
  assert.deepEqual(await page.locator('.pressure-symbol').allTextContents(),['H','L','H','L','H','L','H']);
  assert.equal(await page.locator('.cloud').count(),6);
  const polarSpacing=await page.locator('.pressure-badge').evaluateAll(els=>Math.abs(Number(els[0].getAttribute('cy'))-Number(els[1].getAttribute('cy'))));
  assert.ok(polarSpacing>34,'polar H and subpolar L badges do not overlap');
  await capture('circulation-pressure-climate');
  await page.getByRole('tab',{name:'5 Vindbelter'}).click();
  assert.deepEqual(await page.locator('.pressure-symbol').allTextContents(),['H','L','H','L','H','L','H'],'last step retains high/low pressure');
  const schematic=await page.locator('#globe-surface').evaluate(c=>c.toDataURL());
  await page.locator('#surface-toggle').click();await page.waitForFunction(()=>window.CirculationGlobe.physicalReady);
  await page.waitForFunction(old=>window.CirculationGlobe.canvas.toDataURL()!==old,schematic);
  assert.equal(await page.locator('#surface-credit').isVisible(),true);
  const physical=await page.locator('#globe-surface').evaluate(c=>c.toDataURL());
  const globeBox=await page.locator('#globe-surface').boundingBox();
  await page.mouse.move(globeBox.x+globeBox.width*.5,globeBox.y+globeBox.height*.5);await page.mouse.down();
  await page.mouse.move(globeBox.x+globeBox.width*.72,globeBox.y+globeBox.height*.5,{steps:8});await page.mouse.up();
  await page.waitForFunction(old=>window.CirculationGlobe.canvas.toDataURL()!==old,physical);
  assert.notEqual(await page.locator('#longitude').inputValue(),'10','direct drag rotates the surface below wind overlays');
  assert.equal(await page.locator('.wind-arrow').count(),18,'rotation retains the wind belts');
  await capture('circulation-physical-rotated');
  await page.locator('#projection-toggle').click();
  assert.equal(await page.locator('body').getAttribute('data-projection'),'flat');
  assert.equal(await page.locator('.wind-arrow').count(),36,'All wind belts repeat across the entire world');
  assert.equal(await page.locator('.pressure-symbol').count(),7);
  await page.waitForFunction(()=>{const c=CirculationGlobe.canvas;return c.width===2*c.height&&c.toDataURL().length>10000;});
  const flatBounds=await page.locator('#globe-surface').boundingBox();assert(Math.abs(flatBounds.width/flatBounds.height-2)<.01,'World map has the correct equirectangular aspect');
  const flatArrow=await page.locator('.wind-group[data-family="hadley"]').first().locator('.wind-arrow').first().getAttribute('d'),flatPoints=flatArrow.match(/-?\d+(?:\.\d+)?/g).map(Number);assert(flatPoints[4]<flatPoints[0]&&flatPoints[5]>flatPoints[1],'Flat northern trades still go west and toward the equator');
  await capture('circulation-world-winds');
  await page.locator('#surface-toggle').click();assert.equal(await page.locator('body').getAttribute('data-projection'),'flat','Map type retains the projection');await page.locator('#surface-toggle').click();
  await page.locator('#projection-toggle').click();assert.equal(await page.locator('body').getAttribute('data-projection'),'globe');
  await page.locator('#longitude').fill('10');await page.locator('#surface-toggle').click();
  assert.equal(await page.locator('.wind-group').count(),6);
  assert.equal(await page.locator('.wind-arrow').count(),18);
  const deflected=await page.locator('.wind-group[data-family="hadley"]').first().locator('.wind-arrow').nth(1).getAttribute('d');
  const points=deflected.match(/-?\d+(?:\.\d+)?/g).map(Number);
  assert.ok(points[4]<points[0]&&points[5]>points[1],'northern trade wind points westward and toward equator');
  await page.locator('#coriolis').click();
  assert.equal(await page.locator('#coriolis').getAttribute('aria-pressed'),'false');
  assert.notEqual(await page.locator('.wind-group[data-family="hadley"]').first().locator('.wind-arrow').nth(1).getAttribute('d'),deflected);
  await page.locator('#coriolis').click();
  for(const id of ['motion','theme','rotate-reset'])assert.equal(await page.locator('#'+id).count(),0,'Removed controls are absent');
  assert.equal(await page.locator('.live-wind-card').getAttribute('href'),'https://earth.nullschool.net/#current/wind/surface/level/orthographic=-20.28,18.44,300');
  await page.getByRole('tab',{name:'5 Vindbelter'}).focus();
  await page.keyboard.press('Home');
  assert.equal(await page.locator('#step-0').getAttribute('aria-selected'),'true');
  await page.keyboard.press('End');
  assert.equal(await page.locator('#step-4').getAttribute('aria-selected'),'true');
  await capture('circulation-winds');
  async function assertLabelsFit(root) {
    const clipped = await root.locator('#earth-stage').evaluate(stage => {
      const bounds = stage.getBoundingClientRect();
      return [...stage.querySelectorAll('svg text')].filter(label => {
        const box = label.getBoundingClientRect();
        return box.left < bounds.left - 1 || box.right > bounds.right + 1 ||
          box.top < bounds.top - 1 || box.bottom > bounds.bottom + 1;
      }).map(label => label.textContent);
    });
    assert.deepEqual(clipped, [], 'all diagram labels fit inside the stage');
  }
  async function assertSurfaceAlignment(){
    await assertLabelsFit(page);
    const surface=page.locator('#globe-surface');
    assert.equal(await surface.evaluate(canvas=>canvas.closest('svg')),null,'the map uses an HTML layer');
    const map=await surface.boundingBox(),outline=await page.locator('.earth-outline').boundingBox();
    for(const key of ['x','y','width','height']){
      assert.ok(Math.abs(map[key]-outline[key])<=1,'the map and wind overlay share their '+key);
    }
  }
  for(const width of [320,390,768]){
    await page.setViewportSize({width,height:844});
    for(const id of [0,1,2,3,4]){
      await page.locator('#step-'+id).click();
      assert.ok(await page.locator('body').evaluate(el=>el.scrollWidth<=innerWidth+1),`no horizontal scrolling at ${width}px, step ${id+1}`);
      assert.ok(await page.locator('#earth').isVisible());
      await assertSurfaceAlignment();
      if(id===4){await page.locator('#projection-toggle').click();assert.equal(await page.locator('body').getAttribute('data-projection'),'flat');await assertSurfaceAlignment();await capture('circulation-world-'+width);await page.locator('#projection-toggle').click();}
      await page.locator('#next').scrollIntoViewIfNeeded();
      assert.ok(await page.locator('#next').isVisible());
      if(width===390&&(id===1||id===2))await capture('circulation-mobile-step-'+(id+1));
    }
    if(width===390)await capture('circulation-mobile');
  }
  const reduced=await browser.newPage({reducedMotion:'reduce'});
  await reduced.addInitScript(()=>{const context=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl'?null:context.call(this,type,...args);};});
  await reduced.addInitScript(()=>localStorage.setItem('geoDarkMode','1'));
  await reduced.goto(base+'/geografi/global-sirkulasjon.html');
  assert.equal(await reduced.locator('html').getAttribute('data-theme'),'dark','standalone page uses the saved geography theme');
  assert.equal(await reduced.locator('#earth').evaluate(el=>el.animationsPaused()),true);
  await reduced.waitForFunction(()=>window.CirculationGlobe?.renderer==='canvas2d'&&window.CirculationGlobe.canvas.toDataURL().length>10000);
  await reduced.locator('#step-3').click();
  const cpuMask=await reduced.locator('#globe-surface').evaluate(c=>c.toDataURL());
  await reduced.locator('#surface-toggle').click();
  await reduced.waitForFunction(()=>window.CirculationGlobe.physicalReady);
  await reduced.waitForFunction(old=>window.CirculationGlobe.canvas.toDataURL()!==old,cpuMask);
  const cpuView=await reduced.locator('#globe-surface').evaluate(c=>c.toDataURL());
  await reduced.locator('#longitude').fill('-100');
  await reduced.waitForFunction(old=>window.CirculationGlobe.canvas.toDataURL()!==old,cpuView);
  await reduced.locator('#step-4').click();await reduced.locator('#projection-toggle').click();await reduced.waitForFunction(()=>CirculationGlobe.canvas.width===768&&CirculationGlobe.canvas.height===384);assert((await reduced.locator('#globe-surface').evaluate(c=>c.toDataURL())).length>10000,'CPU fallback draws the full world map');
  await reduced.locator('#projection-toggle').click();assert.equal(await reduced.locator('body').getAttribute('data-projection'),'globe');
  await page.setViewportSize({width:1365,height:643});
  await page.waitForFunction(()=>!document.body.classList.contains('sidebar-collapsed'));
  await page.goto(base+'/geografi.html#klima-fagstoff');
  await page.waitForFunction(()=>typeof showContent==='function');
  assert.equal(await page.locator('#global-circulation-frame').getAttribute('src'),null,'inactive module is lazy-loaded');
  await page.evaluate(()=>showContent('klima-sirkulasjon',null));
  const embedded=page.frameLocator('#global-circulation-frame');
  await embedded.locator('#earth .globe').waitFor();
  const firstGlobe = await embedded.locator('#globe-surface').boundingBox();
  for(const id of [0,1,2,3,4]){
    await embedded.locator('#step-'+id).click();
    await assertLabelsFit(embedded);
    const globe = await embedded.locator('#globe-surface').boundingBox();
    const stage = await embedded.locator('#earth-stage').boundingBox();
    assert.ok(globe.height >= stage.height * .70, 'the globe fills the central stage');
    assert.ok(Math.abs(globe.x + globe.width / 2 - stage.x - stage.width / 2) < 1, 'the globe is centered');
    for (const key of ['x','y','width','height']) assert.ok(Math.abs(globe[key] - firstGlobe[key]) < 1, 'step change preserves globe ' + key);
    const rail = await Promise.all(['#figure-legend','.globe-controls','.live-wind-card'].map(selector => embedded.locator(selector).boundingBox()));
    for (const [i, box] of rail.entries()) {
      assert.ok(box.x + box.width <= stage.x, 'controls stay left of the teaching diagram');
      if (i) assert.ok(box.y - rail[i-1].y - rail[i-1].height >= 10, 'legend, slider and live map have distinct space');
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),'the desktop host fits the viewport');
    const fit=await embedded.locator('.explanation').evaluate(el=>({client:el.clientHeight,scroll:el.scrollHeight}));
    assert.ok(fit.scroll<=fit.client+1,`explanation and navigation fit at laptop height, step ${id+1}`);
    assert.ok(await embedded.locator('#earth').evaluate(el=>{const b=el.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight;}),'whole animation stays in view');
  }
  await page.setViewportSize({width:1024,height:643});
  assert.ok(await page.locator('#geography-navigation').isVisible(),'Tablet landscape keeps the subject navigation');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),'tablet landscape fits alongside the geography menu');
  assert.ok(await embedded.locator('.explanation').evaluate(el=>el.scrollHeight<=el.clientHeight+1),'tablet landscape keeps navigation visible');
  await page.setViewportSize({width:1365,height:643});
  await page.locator('#dark-mode-toggle').click();
  await page.waitForFunction(()=>document.getElementById('global-circulation-frame').contentDocument.body.classList.contains('dark')===document.body.classList.contains('dark-mode'));
  await page.evaluate(()=>showContent('klima-fagstoff',null));
  await page.waitForFunction(()=>document.getElementById('global-circulation-frame').contentDocument.getElementById('earth').animationsPaused());
  await page.evaluate(()=>showContent('klima-sirkulasjon',null));
  await page.waitForFunction(()=>!document.getElementById('global-circulation-frame').contentDocument.getElementById('earth').animationsPaused());
  await embedded.locator('#step-3').click();
  await capture('circulation-embedded-desktop');
  await page.setViewportSize({width:390,height:844});
  await embedded.locator('#step-4').click();
  await page.waitForFunction(()=>{const f=document.getElementById('global-circulation-frame');return Math.abs(f.clientHeight-f.contentDocument.querySelector('.circulation').getBoundingClientRect().height)<3;});
  assert.ok(await page.locator('#global-circulation-frame').evaluate(el=>el.contentDocument.body.scrollWidth<=el.clientWidth+1),'embedded mobile content does not overflow horizontally');
  await capture('circulation-embedded-mobile');
  const longFrame = await page.locator('#global-circulation-frame').boundingBox();
  await embedded.locator('#step-0').click();
  await page.waitForFunction(longHeight=>document.getElementById('global-circulation-frame').clientHeight < longHeight-80, longFrame.height);
  await embedded.locator('#back').click();
  assert.equal(await page.locator('#klima-fagstoff').evaluate(el=>el.classList.contains('active')),true,'model back link returns to weather material');
  assert.deepEqual(errors,[]);
  await browser.close();
  console.log('Global circulation: five steps, geography, physical directions, emphasis, keyboard, pause, reduced motion, mobile layouts, lazy host loading, host theme and back navigation passed.');
})().catch(error=>{console.error(error);process.exit(1);});
