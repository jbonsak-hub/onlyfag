'use strict';
/* 1 · The same sunlight spread over different areas, and what that does to the energy balance. */
LS.scenes.push((() => {
  const { el, clamp, ui } = LS; let app, E, stage = 0, lat = 60, slider, meters, held = false;
  const look = () => {
    const small = app.W < 560, base = { lat: 5, grid: 1, lon: 12 };
    if (stage === 0) { E.discAt = [small ? -1.02 : -1.04, .02, small ? .30 : .42]; E.set({ ...base, sunMix: 1, sunLon: -56, disc: 1, beamA: 1, beamB: 1, beamLat: lat, x: small ? .22 : .20, size: small ? .70 : .76 }); }
    else { E.set({ ...base, lon: undefined, lat: 14, field: stage, fieldAlpha: .92, spin: 4, size: .78, heat: stage === 2 ? 1 : 0 }); E.need('radiation'); }
  };
  const show = () => { if (!meters) return; const k = 1 / Math.cos(lat * Math.PI / 180), [a, b] = meters.children; a.querySelector('b').textContent = ui.comma(k) + ' ganger så stort'; a.querySelector('u').style.width = clamp(k / 5.8) * 100 + '%'; b.querySelector('b').textContent = Math.round(100 / k) + ' %'; b.querySelector('u').style.width = 100 / k + '%'; };
  const move = v => { lat = clamp(v, 0, 80); E.tweak({ beamLat: lat }); show(); };
  return {
    id: 'sola', tab: 'Sola', title: 'Sola varmer jorda ulikt', needs: ['earth', 'relief'],
    stages: [
      ['Samme stråler, ulikt areal', 'To like brede strålebunter treffer jorda. Ved ekvator treffer sola nesten rett på. Nærmere polen treffer den på skrå, og energien blir spredt over et større areal. Dra den øverste bunten opp og ned.'],
      ['Mest energi i tropene', 'Kartet viser hvor mye solenergi jorda tar opp i løpet av året. Mot polene er det lite. Der treffer strålene på skrå, og snø og is kaster mye av lyset tilbake.'],
      ['Overskudd og underskudd', 'Jorda sender også varme ut i verdensrommet. Tropene får mer energi enn de gir fra seg (rødt). Polområdene får mindre (blått). Luft og hav frakter varme mot polene. Denne forskjellen driver vindene på jorda.']
    ],
    init(a) { app = a; E = a.earth; },
    panel(body) {
      slider = LS.slider('Strålebunten treffer ved', { min: 0, max: 80, value: lat, format: v => ui.latName(Math.round(v)), input: move });
      meters = el('div', { class: 'meters' }, el('div', { class: 'meter in' }, el('span', {}, 'Areal'), el('b'), el('i', {}, el('u'))), el('div', { class: 'meter in' }, el('span', {}, 'Energi per m²'), el('b'), el('i', {}, el('u')))); body.append(slider, meters); show();
    },
    stage(i) { stage = i; look(); if (slider) slider.hidden = meters.hidden = i > 0; },
    resize: look,
    pointer(type, x, y) {
      if (stage) return false; const l = E.v.lon - 56, p = E.project(l, lat, .02); if (type === 'down') { held = Math.abs(y - p.y) < 54 && x < p.x + 60; if (!held) return false; } if (!held) { app.cursor(Math.abs(y - p.y) < 40 && x < p.x + 40 ? 'ns-resize' : ''); return false; }
      let best = lat, d = 1e9; for (let v = 0; v <= 80; v++) { const q = E.project(l, v, .02), k = Math.abs(q.y - y); if (k < d) { d = k; best = v; } } move(best); slider.show(best); if (type === 'up') held = false; return true;
    },
    draw(c) {
      ui.latitudes(c, app, { side: 1, out: .06, list: [60, 30, 0, -30, -60].filter(l => stage || Math.abs(l - lat) > 13) }); const v = E.v, u = app.u;
      if (v.beamA > .05) for (const [at, text, a] of [[0, 'Lite areal: mye energi per m²', v.beamA], [v.beamLat, v.beamLat < 12 ? '' : v.beamLat < 42 ? 'Større areal' : 'Stort areal: lite energi per m²', v.beamB]]) { const p = E.project(v.lon - 56, at, .0), q = E.project(v.lon - 56 + (at ? 14 / Math.cos(at * Math.PI / 180) : 14), at, 0); if (text) LS.pill(c, text, Math.max(p.x, q.x) + 14 * u, p.y + (at ? 0 : 0), { size: 13.5 * u, align: 'left', alpha: a, bounds: [6, 6, app.W - 6, app.H - 6] }); }
      if (stage === 1) ui.scale(c, app, 0, 'Solenergi som tas opp, watt per m²', [[0, '50'], [.5, '200'], [1, '350']], v.fieldAlpha); if (stage === 2) ui.scale(c, app, 1, 'Energi inn minus energi ut', [[0, 'Underskudd'], [1, 'Overskudd']], v.fieldAlpha);
    },
    describe: () => stage === 0 ? `Jordkloden belyst fra venstre. En strålebunt treffer ekvator, en like bred bunt treffer ved ${Math.round(lat)} grader nord og dekker et større areal.` : stage === 1 ? 'Jordkloden farget etter solenergi: mest rundt ekvator, minst ved polene.' : 'Jordkloden farget etter energibalanse: overskudd i tropene, underskudd mot polene. Røde piler går fra tropene mot polene.',
    probe: () => ({ lat, area: 1 / Math.cos(lat * Math.PI / 180) })
  };
})());
