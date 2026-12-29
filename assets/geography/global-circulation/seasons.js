'use strict';
/* 6 · The whole system follows the sun through the year; the tropical rain belt makes wet and dry seasons. */
LS.scenes.push((() => {
  const { el, ui, smooth, clamp, data: D } = LS; let app, E, stage = 0, month = 6, playing = false, slider, play, form, chips, box, place = 'Bamako', graph = null;
  const PLACES = {
    Bamako: [-8, 12.6, 'Bamako i Mali får regn når ITCZ ligger over byen. Resten av året er det høytrykk og tørt. Lang tørketid gir savanne.'],
    Manaus: [-60, -3.1, 'Manaus i Amazonas ligger nær ekvator. Regnbeltet er aldri langt unna. Varmt og vått hele året gir regnskog.'],
    Mumbai: [72.9, 19.1, 'Om sommeren trekkes ITCZ langt nord over det varme Asia. Fuktig luft fra havet blåser inn over India: monsunen.'],
    Athen: [23.7, 38, 'Om sommeren flytter høytrykket ved 30° seg nordover, og det blir tørt. Om vinteren kommer vestavinden med regn.']
  };
  const look = () => {
    const small = app.W < 560, flat = app.flat && stage > 0, d = ui.declination(month), base = { month, curve: flat ? 0 : 1, season: 1, grid: 1, lat: flat ? 0 : 6, size: small ? .76 : .77 };
    if (stage === 0) E.set({ ...base, mode: 'three', lat: 0, lon: 15, bend: 1, hadley: 1, ferrel: 1, polar: 1, tubes: 1, air: .25, shift: d * .42, cloudsLow: 1, rain: 1, sunMix: .55, sunLon: -38, sunLat: d });
    if (stage === 1) E.set({ ...base, spin: flat ? 0 : 3, field: 4, fieldAlpha: .82, size: flat ? 1 : .84 });
    if (stage === 2) { const [lon, lat] = PLACES[place]; E.set({ ...base, field: 4, fieldAlpha: .62, lon, lat: flat ? 0 : lat * .7, size: flat ? 1 : small ? .95 : 1.05 }); }
    if (stage) E.need('rain', 'temperature').then(chart); E.need(...[0, 1, 2, 3].map(k => 'season-' + k));
  };
  const now = () => Math.round(Math.round(month * 10) / 10) % 12; // The month the slider shows
  const chart = () => { if (stage !== 2 || !box || !D.P || !D.T) return; const [lon, lat, text] = PLACES[place]; graph = ui.figure(D.climate(lon, lat), '', { month: now(), plain: true, scale: place === 'Mumbai' ? 800 : 400 }); box.replaceChildren(graph, el('p', {}, text)); };
  const go = m => { month = ((m % 12) + 12) % 12; const d = ui.declination(month); E.tweak({ month: E.v.month + ((month - E.v.month % 12 + 18) % 12 - 6) }); if (stage === 0) E.tweak({ shift: d * .42, sunLat: d }); slider.show(Math.round(month * 10) / 10); graph?.month(now()); };
  return {
    id: 'arstider', tab: 'Årstider', title: 'Beltene følger sola', needs: ['earth', 'relief'],
    stages: [
      ['Hele systemet flytter seg', 'Jordaksen er skrå. I juni står sola rett over 23,5° nord, i desember rett over 23,5° sør. Lavtrykket, regnet og cellene følger etter.'],
      ['ITCZ', 'Regnbeltet der passatvindene møtes, kalles den intertropiske konvergenssonen (ITCZ). Den ligger lengst nord rundt juli og lengst sør rundt januar, og den flytter seg mest over land.'],
      ['Regntid og tørketid', '']
    ],
    init(a) { app = a; E = a.earth; },
    panel(body) {
      slider = LS.slider('Måned', { min: 0, max: 11.9, step: .1, value: month, format: v => D.monthNames[Math.round(v) % 12], input: v => { stop(); go(v); app.announce(); } }); slider.classList.add('clock');
      play = el('button', { type: 'button', class: 'small', onclick: () => { playing = !playing; play.textContent = playing ? 'Pause' : 'Spill av'; app.wake(); } }, 'Spill av'); slider.append(play); form = ui.projection(app, look);
      chips = ui.choices('Sted', Object.keys(PLACES).map(k => [k, k]), place, v => { place = v; look(); chart(); app.announce(); }); box = el('div', { class: 'state' }); body.append(slider, chips, box); if (playing) play.textContent = 'Pause';
    },
    stage(i) { stage = i; look(); form.hidden = !i; chips.hidden = box.hidden = i !== 2; chart(); }, enter() { if (!app.reduced) { playing = true; play.textContent = 'Pause'; } }, resize: () => look(), leave() { playing = false; graph = null; },
    update(dt) { if (playing) go(month + dt * .62); },
    draw(c) {
      const v = E.v, u = app.u, d = ui.declination(v.month); ui.latitudes(c, app, { side: -1, out: stage ? .06 : .245 });
      if (stage === 0) {
        if (E.mode === 'three') { ui.pressure(c, app, { low: v.tubes, high: v.tubes, poles: 0, lons: [-30, 30], shift: v.shift, size: 25 }); }
        // The parallel where the sun stands overhead at noon.
        c.save(); c.setLineDash([7 * u, 6 * u]); c.strokeStyle = '#ffd968'; c.lineWidth = 2.6 * u; c.beginPath(); let pen = false; for (let l = -90; l <= 90; l += 3) { const p = E.project(v.lon + l, d, .002); if (!p.front) { pen = false; continue; } pen ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); pen = true; } c.stroke(); c.restore();
        const p = E.project(v.lon + 90, d, .285), r = 15 * u; LS.sun(c, Math.min(p.x + 14 * u, app.W - r * 1.6), p.y, r); ui.text(c, 'Sola i senit', Math.min(p.x + 14 * u, app.W - 48 * u), p.y + 30 * u, { size: 13 * u, color: '#ffe38f' });
      } else {
        const belt = ui.rainBelt(v.month), a = smooth(.3, .6, v.fieldAlpha); if (belt) { c.save(); c.lineCap = v.curve > .5 ? 'round' : 'butt'; c.lineJoin = 'round'; for (const [w, s] of [[13, 'rgba(255,255,255,.26)'], [3.4, '#ffffff']]) { c.globalAlpha = a * (stage === 2 ? .7 : 1); c.beginPath(); let pen = false; for (let i = 0; i <= 180; i++) { const lon = v.lon - 180 + i * 2, x = ((lon + 180) / 6 % 60 + 60) % 60, k = Math.floor(x), lat = LS.lerp(belt[k], belt[(k + 1) % 60], x - k), p = E.project(lon + (i === 0 ? .01 : i === 180 ? -.01 : 0), lat, .003); if (!p.front) { pen = false; continue; } pen ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); pen = true; } c.strokeStyle = s; c.lineWidth = w * u; c.stroke(); } c.restore(); if (stage === 1) { const lon = v.lon + (v.curve > .5 ? 0 : -150), x = ((lon + 180) / 6 % 60 + 60) % 60, p = E.project(lon, belt[Math.floor(x)], .003); LS.pill(c, 'ITCZ', p.x, p.y - 24 * u, { size: 14 * u, alpha: a }); } }
        ui.scale(c, app, 3, 'Nedbør i ' + D.monthNames[now()] + ', mm', [[0, '0'], [Math.sqrt(50) / 21, '50'], [Math.sqrt(150) / 21, '150'], [1, '400']], a); if (stage === 2) for (const k in PLACES) { const p = E.project(PLACES[k][0], PLACES[k][1]); if (p.front && (k === place || v.curve < .5)) ui.pin(c, app, p, k, { size: k === place ? 14 : 12, color: k === place ? '#ffd061' : '#f4f1e4' }); }
      }
      if (stage === 0) ui.text(c, D.monthNames[now()], 16 * u, app.H - 22 * u, { size: 17 * u, align: 'left', weight: 700 });
    },
    describe: () => `${D.monthNames[now()]}. ` + ['Sola står i senit over ' + ui.latName(Math.round(ui.declination(month))) + '. Lavtrykk, regn og celler er forskjøvet samme vei.', 'Kartet viser nedbør. Den hvite linjen er ITCZ.', PLACES[place][2]][stage],
    probe: () => ({ month, place, declination: ui.declination(month) })
  };
})());
