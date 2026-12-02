// Exercise each checkbox combination in the same preview and print layouts a pupil uses.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');

function checkLayout() {
  const errors = new Set();
  function contained(element, parent, label) {
    const box = element.getBoundingClientRect();
    const outer = parent.getBoundingClientRect();
    if (!box.width || !box.height || box.left < outer.left - 1 || box.right > outer.right + 1 ||
        box.top < outer.top - 1 || box.bottom > outer.bottom + 1) errors.add(label);
  }
  const panels = Array.from(document.querySelectorAll('.panel'));
  for (const panel of panels) {
    contained(panel, panel.closest('.sheet'), panel.className);
    for (const part of panel.querySelectorAll('h2,h3,.formula-group,.equation-row,.formula-cell,table,td,th,.element,.pt-key,.pt-note,.hr-chart svg,pre')) {
      contained(part, panel, panel.className + ' / ' + part.tagName);
    }
    for (const math of panel.querySelectorAll('math')) {
      contained(math, math.closest('.formula-cell,td,th'), math.textContent.slice(0,32));
    }
    for (const code of panel.querySelectorAll('pre code')) {
      const range = document.createRange();
      range.selectNodeContents(code);
      contained(range, code.parentElement, 'Kode utenfor ruten');
    }
  }
  if (matchMedia('screen').matches) {
    const root = document.documentElement;
    const last = document.querySelector('.paper-preview:last-child');
    if (root.scrollWidth > root.clientWidth + 1) errors.add('Vannrett rulling');
    if (root.scrollHeight > Math.max(innerHeight, last.getBoundingClientRect().bottom + scrollY + 32)) {
      errors.add('Tom plass etter siste side');
    }
  }
  return {errors: Array.from(errors), keys: panels.map(p => p.classList[1]), pages: document.querySelectorAll('.sheet').length};
}

async function run() {
  const {chromium, devices} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const url = process.env.BASE_URL || 'http://127.0.0.1:58390';
  const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE});
  const pdfDir = process.env.PDF_DIR;
  try {
    if (pdfDir) await fs.mkdir(pdfDir,{recursive:true});
    const phone = await browser.newPage({...devices['iPhone 13'], viewport:{width:320,height:700}});
    const desktop = await browser.newPage({viewport:{width:1366,height:850}});
    await desktop.goto(url + '/fysikk2.html');
    await desktop.getByRole('button',{name:'Formler og konstanter',exact:true}).click();
    await desktop.getByRole('button',{name:'Fysikkformler',exact:true}).click();
    await desktop.locator('#formula-sheet-menu summary').click();
    const options = desktop.locator('.formula-sheet-options input[type=checkbox]');
    const keys = await options.evaluateAll(inputs => inputs.map(input => input.value));
    assert.equal(keys.length, 7);
    assert.deepEqual(await options.evaluateAll(inputs => inputs.filter(i=>i.checked).map(i=>i.value)),keys.slice(0,3));
    for (const option of await options.all()) await option.uncheck();
    assert.ok(await desktop.locator('.formula-sheet-options button').isDisabled());

    async function check(page, mobile) {
      const viewport = page.viewportSize();
      for (let mask = 1; mask < 2 ** keys.length; mask++) {
        const selected = keys.filter((_, i) => mask & (1 << i));
        await page.goto(url + '/data/fysikk2/formelark/utskrift.html?deler=' + selected.join(','),{waitUntil:'domcontentloaded'});
        await page.locator('#print:enabled').waitFor();
        for (const media of ['screen','print']) {
          // Emulating print media alone leaves the viewport at phone width in Chromium.
          if (media === 'print') await page.setViewportSize({width:726, height:1062});
          await page.emulateMedia({media});
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          const result = await page.evaluate(checkLayout);
          const message = [mobile ? 'mobil' : 'PC', media, selected.join(',')].join(' / ');
          assert.deepEqual(result.keys, selected, message);
          assert.equal(result.pages, Math.ceil(selected.length / 2), message);
          assert.deepEqual(result.errors, [], message);
        }
        await page.setViewportSize(viewport);
        if (pdfDir && mobile) {
          const file = path.join(pdfDir,mask+'.pdf');
          await page.pdf({path:file, preferCSSPageSize:true, printBackground:true, displayHeaderFooter:false});
          const info = execFileSync('pdfinfo',[file],{encoding:'utf8',env:{...process.env,LC_ALL:'C'}});
          assert.equal(Number(/^Pages:\s+(\d+)/m.exec(info)?.[1]),Math.ceil(selected.length/2),file);
        }
        await page.emulateMedia({media:'screen'});
      }
    }
    await Promise.all([check(phone,true), check(desktop,false)]);
    console.log('127 utvalg kontrollert på mobil og PC, i forhåndsvisning og utskriftsoppsett.');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
