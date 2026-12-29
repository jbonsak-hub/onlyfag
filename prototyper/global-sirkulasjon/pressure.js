'use strict';
/* 4 · Rising air gives low pressure and rain, sinking air high pressure and clear skies. Checked against real clouds and a year of rain. */
LS.scenes.push((() => {
  const { ui, smooth, el, data: D } = LS; let app, E, stage = 0, form, mean = null;
  const look = () => {
    const small = app.W < 560, flat = app.flat && stage > 1 ? 0 : 1, base = { mode: 'three', curve: flat, grid: 1, lat: flat ? 10 : 0, size: small ? .76 : .77 };
    if (stage === 0) E.set({ ...base, spin: 3, bend: 1, hadley: 1, ferrel: 1, polar: 1, air: .35, tubes: 1, cloudsLow: 1, cloudsMid: 1, rain: 1 });
    if (stage === 1) E.set({ ...base, lon: 18, bend: 1, hadley: 1, ferrel: 1, polar: 1, air: .35, tubes: 1, cloudsLow: .75, cloudsMid: .75, belts: [17, 34], belt: .85 });
    if (stage === 2) { E.set({ ...base, spin: flat ? 2 : 0, clouds: 1, film: 1, size: flat ? .86 : 1, lon: flat ? undefined : 0 }); E.need('clouds'); if (!app.reduced) E.startFilm(); } else E.stopFilm();
    if (stage === 3) { E.set({ ...base, lon: flat ? 18 : 0, field: 5, fieldAlpha: 1, x: flat ? (small ? -.24 : -.14) : 0, size: flat ? (small ? .66 : .84) : 1 }); E.need('rain-year'); }
  };
  const clock = () => { const h = E.film && E.filmSeen > 1 ? Math.floor(E.film.currentTime * 24) : 84, d = 12 + Math.floor(h / 24); return `${d}. april 2019 kl. ${String(h % 24).padStart(2, '0')}`; };
  return {
    id: 'trykk', tab: 'Trykk og nedbør', title: 'Fra trykk til nedbør', needs: ['earth', 'relief'],
    stages: [
      ['Lavtrykk ved 0° og 60°', 'Luft som stiger, avkjøles. Vanndampen blir til skyer og regn. Derfor er det vått rundt ekvator og ved omtrent 60°.'],
      ['Høytrykk ved 30° og polene', 'Luft som synker, varmes opp. Skyene løses opp, og det blir tørt. Rundt 30° ligger mange av de store ørkenene, for eksempel Sahara. Ved polene er lufta så kald at den nesten ikke inneholder vanndamp.'],
      ['Ekte skyer', 'Seks døgn i april 2019. Se etter skybeltet ved ekvator, de skyfrie ørkenene rundt 30° og lavtrykkene som virvler østover rundt 40–60°.'],
      ['Nedbør gjennom et år', 'Gjennomsnitt for 1990–2019. Kurven viser nedbøren på hver breddegrad. Den er høyest ved ekvator, faller rundt 30° og stiger igjen mot 50–60°.']
    ],
    init(a) { app = a; E = a.earth; }, panel() { form = ui.projection(app, look); },
    stage(i) { stage = i; look(); form.hidden = i < 2; }, resize: () => look(), leave() { E.stopFilm(); },
    draw(c) {
      const v = E.v, u = app.u, curve = stage === 3 && v.curve > .9 && D.Y, cells = v.tubes; if (cells > .03 || v.curve < .5) ui.latitudes(c, app, { side: -1, out: cells > .4 ? .245 : .05 }); else ui.latitudes(c, app, { side: -1, out: .05 });
      if (E.mode === 'three' && v.tubes > .03) { ui.pressure(c, app, { low: stage === 0 ? v.tubes : 0, high: stage === 1 ? v.tubes : 0, lons: stage === 0 ? [-52, 0, 52] : [-52, 0, 52] }); if (stage === 0) { ui.beside(c, app, 'Lufta stiger: regn', 0, { h: .27, alpha: v.cloudsLow * v.tubes, size: 13.5 }); ui.beside(c, app, 'Polarfronten', 60, { h: .235, alpha: v.cloudsMid * v.tubes, size: 13.5 }); } if (stage === 1) ui.beside(c, app, 'Lufta synker: klarvær', 30, { h: .235, alpha: v.belt * v.tubes, size: 13.5 }); }
      if (stage === 2 && v.clouds > .3) ui.text(c, clock(), 16 * u, app.H - 20 * u, { size: 14 * u, align: 'left', alpha: v.clouds });
      if (stage === 3) ui.scale(c, app, 3, 'Årsnedbør i mm', [[0, '0'], [Math.sqrt(500) / 55, '500'], [Math.sqrt(1000) / 55 + .01, '1000'], [1, '3000']], v.fieldAlpha);
      if (curve) { // Mean rain along each parallel, drawn beside the globe at the height of that parallel.
        mean ||= Array.from({ length: 86 }, (_, i) => { const lat = 85 - i * 2; let s = 0; for (let k = 0; k < 120; k++) s += (LS.data.sample(D.Y, k * 3 - 180, lat) / 4) ** 2; return [lat, s / 120]; }); const a = smooth(.6, 1, v.fieldAlpha), x0 = E.center[0] + E.radius * 1.10, w = Math.min(app.W - x0 - 14 * u, 190 * u), X = p => x0 + p / 2400 * w; if (w > 50) {
          const y = lat => E.project(v.lon + 90, lat).y; c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(230,240,245,.28)'; c.lineWidth = 1; c.beginPath(); for (const p of [0, 1000, 2000]) { c.moveTo(X(p), y(82)); c.lineTo(X(p), y(-82)); } c.stroke();
          const line = () => { c.beginPath(); mean.forEach(([lat, p], i) => c[i ? 'lineTo' : 'moveTo'](X(p), y(lat))); }; line(); c.lineTo(X(0), y(-85)); c.lineTo(X(0), y(85)); c.closePath(); c.fillStyle = 'rgba(90,170,225,.34)'; c.fill(); line(); c.strokeStyle = '#8fd0ff'; c.lineWidth = 2.4 * u; c.lineJoin = 'round'; c.stroke(); c.restore(); for (const p of [0, 1000, 2000]) ui.text(c, String(p), X(p), y(-85) + 14 * u, { size: 11.5 * u, weight: 600, alpha: a }); ui.text(c, 'mm per år', X(1000), y(-85) + 30 * u, { size: 11.5 * u, weight: 600, alpha: a });
        }
      }
    },
    describe: () => ['Skyer og regn ligger i belter rundt ekvator og ved 60 grader nord og sør, der lufta stiger.', 'Lufta synker ved 30 grader. Beltet med Sahara, Arabia og Australia er fremhevet og skyfritt.', 'Skydekket på jorda time for time i april 2019.', 'Verden farget etter årsnedbør: mest rundt ekvator, minst rundt 30 grader og mot polene.'][stage]
  };
})());
