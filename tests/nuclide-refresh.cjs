const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const url = 'http://chart.test/data/fysikk2/nuklidekart.html';
const htmlPath = path.resolve(__dirname, '../data/fysikk2/nuklidekart.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const embedded = JSON.parse(html.match(/<script id="embedded-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);

const reserve = embedded.filter(nuclide => nuclide.symbol !== 'C' || nuclide.a !== 12).map(nuclide => ({
  z: nuclide.z,
  n: nuclide.n,
  name: nuclide.symbol,
  life: nuclide.halfLifeSec ?? '',
  mode: nuclide.halfLife === 'STABLE' ? 'S' : nuclide.decay1
}));
const reserveRow = (z, n) => reserve.find(nuclide => nuclide.z === z && nuclide.n === n);
// The reserve response used S alongside these positive, finite times.
reserveRow(102, 146).mode = 'S';
reserveRow(58, 84).mode = 'S';
Object.assign(reserveRow(118, 176), { mode: 'S', life: '' });
// A lower-trust reserve value should not overwrite an evaluated IAEA time.
reserveRow(77, 124).life = '0.0000003';
reserve.push({ z: 118, n: 179, name: 'Og', life: '-1', mode: '' });

const articles = embedded.filter(nuclide => nuclide.article);
assert.equal(articles.length, 56);
assert.equal(embedded.length, 3433);
assert.equal(articles.filter(nuclide => nuclide.source === 'article').length, 47);
const expected = 'Cs152 Ba155 La158 Ce159 Ce160 Gd173 Tb175 Eu132 Eu133 Gd133 Gd134 Gd136 Tb136 Tb137 Tb138 Dy138 Ho143 Er143 Tm144 Yb147 Yb148 Bk235 Am231 Cr72 Mn74 Mn75 Fe77 Co79 Co80 Cu85 Ga90 Ce118 Pr120 Ho179 Er181 Er182 Tm184 Tm185 Tm186 Yb188 Yb189 Lu191 Hf152 Hf153 Hf193 Hf194 Ta154 Ta195 Ta196 W198 W199 Re200 Re201 Ba113 Ce117 Nd122'.split(' ');
assert.deepEqual(articles.map(x=>x.symbol+x.a).sort(),expected.sort());
const csv = [
  'z,n,symbol,half_life,half_life_sec,operator_hl,unit_hl,decay_1',
  ...embedded.filter(nuclide => nuclide.source !== "article").map(nuclide => {
    const measured = nuclide.z === 6 && nuclide.a === 14
      ? { ...nuclide, halfLife: '5731', halfLifeSec: 5731 * 31557600 }
      : nuclide;
    return [measured.z, measured.n, measured.symbol, measured.halfLife, measured.halfLifeSec,
      measured.operator, measured.unit, measured.decay1].join(',');
  })
].join('\n');

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    let availability = 'reserve';
    await page.route('**/*', route => {
      const requested = route.request().url();
      if (requested === url) return route.fulfill({ path: htmlPath, contentType: 'text/html; charset=utf-8' });
      if (requested.startsWith('https://nds.iaea.org/')) {
        return availability === 'primary'
          ? route.fulfill({ body: csv, contentType: 'text/csv', headers: { 'Access-Control-Allow-Origin': '*' } })
          : route.fulfill({ status: 503 });
      }
      if (requested.includes('/jbonsak-hub/onlyfag/')) {
        return availability === 'published'
          ? route.fulfill({ body: html, contentType: 'text/plain', headers: { 'Access-Control-Allow-Origin': '*' } })
          : route.fulfill({ status: 503 });
      }
      if (requested.startsWith('https://raw.githubusercontent.com/')) {
        const data = availability === 'duplicate' ? [...reserve, reserve[0]]
          : availability === 'invalid' ? [...reserve, { z: 'ukjent', n: 12 }] : reserve;
        return route.fulfill({ json: data, headers: { 'Access-Control-Allow-Origin': '*' } });
      }
      return route.abort();
    });
    await page.addInitScript(()=>{
      if(!localStorage.getItem('test-cache-seeded')){
        localStorage.setItem('nuklide-data-cache-v4',JSON.stringify({source:'gammel kopi',data:[]}));
        localStorage.setItem('test-cache-seeded','1');
      }
    });
    await page.goto(url);
    await page.waitForFunction(() => state.initialized);

    const select = async symbol => {
      await page.locator('#search-input').fill(symbol);
      await page.locator('#search-input').press('Enter');
    };
    const assertNo248 = async () => {
      assert.equal(await page.locator('.nuclide-name').innerText(), 'nobelium-248');
      assert.doesNotMatch(await page.locator('#details .status').innerText(), /^Stabil$/i);
      assert.match(await page.locator('#details').innerText(), /< 2 µs/);
    };
    const refresh = async () => {
      await page.locator('#about-toggle').click();
      await page.locator('#refresh-data').click();
      await page.waitForFunction(() => !document.getElementById('refresh-data').disabled);
    };
    const status = () => page.locator('#about-status').innerText();
    const closeAbout = () => page.locator('#about-close').click();

    const assertDiscoveries = async () => {
      const result = await page.evaluate(() => ({
        count: NUC.filter(x=>x.article).length,
        am: halfLifeText(BY_KEY.get('95-136')),
        bk: halfLifeText(BY_KEY.get('97-138')),
        ba: halfLifeText(BY_KEY.get('56-57')),
        amUnc: BY_KEY.get('95-136').unc,
        amType: BY_KEY.get('95-136').type,
        baMass: massSource(BY_KEY.get('56-57')),
        er: BY_KEY.get('68-75').article,
        estimated: massSource(BY_KEY.get('95-134')),
        css: massSource(BY_KEY.get('55-97'))
      }));
      assert.equal(result.count,56);
      assert.equal(result.am,'75 (+137/−30) s');
      assert.match(result.bk,/Ikke målt/);
      assert.equal(result.ba,'ikke oppgitt');
      assert.equal(result.amUnc.d1,'+65-15');
      assert.equal(result.amType,'unknown');
      assert.equal(result.baMass,'modellestimat');
      assert.equal(result.er,'10.1093/ptep/ptaf190');
      assert.equal(result.css,'AME-estimat');
    };
    await assertDiscoveries();
    assert.equal(await page.locator('#about-source').textContent(),'innebygd');
    await select('Am-231');
    assert.match(await page.locator('#details').innerText(),/75 [(][+]137\/−30[)] s/);
    assert.match(await page.locator('#details').innerText(),/17 [(][+]65\/−15[)] %/);
    await select('Ba-113');
    assert.equal(await page.locator('#details a[href="https://doi.org/10.1093/ptep/ptag135"]').count(),1);
    await select('No-248');
    await assertNo248();
    await refresh();
    assert.match(await status(), /supplert fra reservekilden.*avvist for 3 nuklider/);
    await closeAbout();
    await assertNo248();
    await assertDiscoveries();
    assert.equal(await page.evaluate(() => halfLifeText(BY_KEY.get('58-84'))), '> 5E+16 år');
    assert.equal(await page.evaluate(() => BY_KEY.get('118-176').type === 'stable'), false);
    assert.equal(await page.evaluate(() => halfLifeText(BY_KEY.get('77-124'))), '21 ± 5 s');
    assert.equal(await page.evaluate(() => halfLifeText(BY_KEY.get('118-179'))), 'ikke oppgitt');
    assert.equal(await page.evaluate(() => BY_KEY.get('6-6').source), 'IAEA');
    await select('He-4');
    assert.equal(await page.locator('#details .status').innerText(), 'Stabil');

    await page.reload();
    await page.waitForFunction(() => state.initialized);
    assert.equal(await page.locator('#about-source').textContent(), 'IAEA + reserve');
    await select('No-248');
    await assertNo248();

    for (const failure of ['duplicate', 'invalid']) {
      availability = failure;
      await refresh();
      assert.match(await status(), /beholder gjeldende datasett/);
      assert.equal(await page.locator('#about-source').textContent(), 'IAEA + reserve');
      await closeAbout();
      await assertNo248();
    }

    availability = 'published';
    await refresh();
    assert.match(await status(), /OnlyFags publiserte datasett/);
    await closeAbout();
    await assertDiscoveries();

    availability = 'primary';
    await refresh();
    assert.match(await status(), /Oppdatert fra IAEA LiveChart/);
    await closeAbout();
    await select('C-14');
    assert.match(await page.locator('#details').innerText(), /5731 år/);
    await select('No-248');
    await assertNo248();
    await assertDiscoveries();
    console.log('Validated published copy, discoveries, uncertainties, primary and reserve refresh, conflicting stability flags, cache, and rejected invalid data.');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
