'use strict';
/* 2 · One cell in each hemisphere on an earth that does not rotate.  3 · Rotation splits it into three. */
LS.scenes.push((() => {
  const { el, ui, smooth } = LS; let app, E, stage = 0;
  const look = () => { const s = E.mode === 'one' ? E.branches(0) : [.06, .5, .56, 1]; E.windBox = null; E.set({ mode: 'one', lon: 14, lat: 9, size: app.W < 560 ? .76 : .77, grid: 1, one: 1, air: 1, tubes: 1, reveal: [.128, s[1], s[2], 1.05][stage], cloudsLow: .0 }); };
  return {
    id: 'en-celle', tab: 'Én celle', title: 'Hvis jorda ikke roterte', needs: ['earth', 'relief'],
    stages: [
      ['Lufta stiger ved ekvator', 'Sola varmer mest ved ekvator. Den varme lufta blir lettere enn lufta rundt og stiger. Ved bakken blir det igjen mindre luft: lavtrykk.'],
      ['Mot polene i høyden', '10–15 km oppe kan ikke lufta stige lenger. Den strømmer mot nord og sør og blir kaldere underveis.'],
      ['Lufta synker ved polene', 'Kald luft er tung. Den synker, og ved bakken blir det høytrykk.'],
      ['Tilbake langs bakken', 'Ved bakken blåser det fra høytrykk mot lavtrykk, altså mot ekvator. Dette er en sirkulasjonscelle, og den virker på samme måte som solgangsbrisen: Lufta stiger der det er varmt og synker der det er kaldt.']
    ],
    init(a) { app = a; E = a.earth; }, panel() {}, resize: () => look(), stage(i) { stage = i; look(); },
    update() { if (E.mode === 'one' && E.t.reveal !== [.128, E.branches(0)[1], E.branches(0)[2], 1.05][stage]) look(); },
    draw(c) {
      ui.latitudes(c, app, { side: -1, out: .24, list: [0], alpha: 1 }); const r = E.v.reveal, s = E.branches(0), k = E.v.one, low = k * smooth(.0, s[0], r), high = k * smooth(s[1], s[2], r);
      for (const l of [-50, 0, 50]) { const p = E.project(E.v.lon + l, 0, .004); LS.letter(c, 'L', p.x, p.y, 32 * app.u, low); } for (const h of [84, -84]) { const p = E.project(E.v.lon, h, .004); if (p.front) LS.letter(c, 'H', p.x, p.y, 28 * app.u, high); } if (!E.project(E.v.lon, -84, .004).front) { const p = E.project(E.v.lon, -76, .004); LS.letter(c, 'H', p.x, p.y, 24 * app.u, high * smooth(0, .12, p.face)); }
      ui.beside(c, app, 'Varm luft stiger', 0, { h: .235, alpha: k * low, size: 13.5 }); if (stage > 0) ui.beside(c, app, 'Lufta avkjøles', 46, { h: .235, alpha: k * smooth(s[0], s[1], r), size: 13.5 }); if (stage > 1) { const p = E.project(E.v.lon + 90, 84, .25); LS.pill(c, 'Kald luft synker', p.x + 20 * app.u, p.y, { size: 13.5 * app.u, align: 'left', alpha: k * high, bounds: [6, 6, app.W - 6, app.H - 6] }); }
    },
    describe: () => ['Luft stiger rundt hele ekvator.', 'Lufta strømmer i høyden fra ekvator mot begge polene.', 'Lufta synker ved polene.', 'To store sirkulasjonsceller: Luft stiger ved ekvator, går mot polene i høyden, synker der og vender tilbake langs bakken.'][stage]
  };
})());
LS.scenes.push((() => {
  const { ui, smooth } = LS; let app, E, stage = 0;
  const look = () => E.set({ mode: 'three', lat: 10, size: app.W < 560 ? .76 : .77, grid: 1, spin: 5, bend: 1, air: 1, tubes: 1, hadley: 1, polar: stage > 1 ? 1 : 0, ferrel: stage > 2 ? 1 : 0, reveal: stage ? 1.05 : .50 });
  return {
    id: 'tre-celler', tab: 'Tre celler', title: 'Rotasjonen gir tre celler', needs: ['earth', 'relief'],
    stages: [
      ['Lufta bøyer av', 'Jorda roterer mot øst. Da bøyer lufta av på vei mot polene: mot høyre på den nordlige halvkule og mot venstre på den sørlige (corioliseffekten). Ved omtrent 30° blåser den nesten rett østover og kommer ikke lenger mot polen.'],
      ['Hadleycellen: 0–30°', 'Lufta avkjøles, hoper seg opp og synker ved omtrent 30°. Langs bakken går den tilbake mot ekvator.'],
      ['Polarcellen: 60–90°', 'Ved polene synker kald, tung luft og strømmer utover langs bakken. Ved omtrent 60° møter den mildere luft, og den mildeste lufta blir presset opp. Møtestedet heter polarfronten.'],
      ['Ferrelcellen: 30–60°', 'Mellom de to andre cellene går lufta motsatt vei. Den synker ved 30°, går mot polen langs bakken og stiger ved 60°. Ferrelcellen er et gjennomsnitt av lavtrykk og høytrykk som stadig flytter seg.']
    ],
    init(a) { app = a; E = a.earth; }, panel() {}, resize: () => look(), stage(i) { stage = i; look(); },
    draw(c) {
      ui.latitudes(c, app, { side: -1, out: .245 }); if (E.mode !== 'three') return; const v = E.v, full = smooth(.6, 1, v.reveal), a = smooth(.25, .5, v.reveal);
      for (const [n, lat, h, k] of [['Hadleycellen', 15, .235, stage ? v.hadley * a : 0], ['Ferrelcellen', 45, .205, v.ferrel], ['Polarcellen', 73, .175, v.polar]]) ui.beside(c, app, n, lat, { h, alpha: k, size: 13.5 });
      ui.pressure(c, app, { low: 0, high: 0 }); const put = (lat, t, k) => { for (const l of Math.abs(lat) > 80 ? [0] : [-50, 0, 50]) { const p = E.project(v.lon + l, lat, .004), s = smooth(.10, .3, p.face); if (p.front && s > .05) LS.letter(c, t, p.x, p.y, (Math.abs(lat) > 50 ? 24 : 29) * app.u, k * s); } };
      put(0, 'L', v.hadley * a); for (const h of [1, -1]) { put(30 * h, 'H', v.hadley * full); put(60 * h, 'L', Math.max(v.polar, v.ferrel)); put(84 * h, 'H', v.polar); }
    },
    describe: () => 'Jordkloden roterer. ' + ['Luft som stiger ved ekvator, går mot polene i høyden og bøyer østover ved 30 grader.', 'Hadleycellene ligger mellom ekvator og 30 grader på begge halvkuler.', 'Polarcellene ligger mellom 60 grader og polene.', 'Tre celler på hver halvkule. Lufta stiger ved ekvator og 60 grader og synker ved 30 grader og ved polene.'][stage]
  };
})());
