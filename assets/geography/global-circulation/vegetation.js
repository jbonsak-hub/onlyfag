'use strict';
/* 7 · From sunlight to forest and desert: north–south zones, the Andes from east to west, and any place on earth. */
LS.scenes.push((() => {
  const { el, ui, smooth, data: D } = LS; let app, E, stage = 0, zone = 1, side = 'east', spot = null, chips, chain, sides, sideText, found, form, press = null;
  // Camera position and the chain from sun to vegetation.
  const ZONES = {
    1: [18, 1, 2.35, ['Sola står høyt hele året.', 'Varm, fuktig luft stiger: lavtrykk.', 'Regn hele året.', 'Varmt og vått: tett, grønn skog.']],
    2: [16, 11, 2.2, ['Sola står høyt, men ITCZ flytter seg med årstidene.', 'Lavtrykk en del av året, høytrykk resten.', 'Regntid og tørketid.', 'Gress og spredte trær som tåler tørke.']],
    3: [14, 24, 2.1, ['Lufta fra ekvator synker ved omtrent 30°.', 'Synkende luft varmes opp: høytrykk.', 'Skyene løses opp. Nesten ikke regn.', 'For tørt for skog: sand, stein og spredte planter.']],
    4: [13, 38.5, 2.6, ['Beltene følger sola nordover og sørover.', 'Høytrykk om sommeren, vestavind om vinteren.', 'Tørr sommer og mild, våt vinter.', 'Busker og trær med harde blader, for eksempel oliven.']],
    5: [58, 49, 2.2, ['Langt fra havet, i det indre av kontinentet.', 'Vestavinden har mistet det meste av fukten på veien.', 'Lite regn, varm sommer og kald vinter.', 'For tørt for skog: gress.']],
    6: [12, 50, 2.4, ['Sola står midt på himmelen, med tydelige årstider.', 'Vestavinden kommer inn med mild havluft.', 'Regn hele året.', 'Lange somrer: trær som feller bladene om vinteren.']],
    7: [34, 66, 2.3, ['Sola står lavt. Vinteren er lang.', 'Lavtrykk ved polarfronten, omtrent 60°.', 'Nok nedbør, mye av den som snø.', 'Kort sommer: gran, furu og lerk.']],
    8: [70, 70, 2.3, ['Strålene treffer på skrå: lite energi.', 'Kald luft synker og strømmer ut fra polen.', 'Lite nedbør. Jorda er frossen store deler av året.', 'For kaldt for trær: mose, lav og lyng.']]
  };
  const SIDES = {
    east: [-64, -13, 1.95, 'Nord for omtrent 30° sør kommer passatvinden fra øst med fuktig luft fra Atlanterhavet. Lufta presses opp langs Andes og avkjøles: regn og regnskog på østsida. På vestsida synker lufta og er tørr. En kald havstrøm langs kysten gjør det enda tørrere. Derfor er Atacama ørken.'],
    west: [-69, -44, 2.35, 'Sør for omtrent 35° sør er vi i vestavindsbeltet. Nå kommer den fuktige lufta fra Stillehavet, og det er vestsida i Chile som får regn og skog. Patagonia på østsida ligger i regnskyggen og er tørt.']
  };
  const look = () => {
    const small = app.W < 560, k = small ? .80 : 1; if (stage === 0) { const [lon, lat, size] = ZONES[zone], low = zone === 1 ? 1 : 0, mid = zone === 7 ? .55 : 0; E.set({ lon, lat: lat - 4, size: size * k, pitch: 44, y: -.10, trees: 1, treePick: .55, pick: zone, pickMix: 0, grid: 1, mode: 'three', cloudsLow: low, cloudsMid: mid, rain: low || mid ? 1 : 0 }, { rate: 1.9 }); }
    if (stage === 1) { const [lon, lat, size] = SIDES[side]; E.set({ lon, lat, size: size * k, pitch: 36, y: -.02, trees: .0, grid: 1, patch: 1, lift: .052, east: side === 'east' ? 1 : 0, west: side === 'west' ? 1 : 0 }, { rate: 1.9 }); E.need('andes', 'andes-relief'); }
    if (stage === 2) { const flat = app.flat; E.set({ lon: flat ? 10 : undefined, curve: flat ? 0 : 1, lat: flat ? 0 : spot ? spot[1] * .8 : 14, size: flat ? 1 : .88, zones: 1, grid: 1, spin: spot || flat ? 0 : 3 }); E.need('zones', 'rain', 'temperature').then(report); }
  };
  /* Air going up or down over the chosen zone, with the pressure at the ground. */
  const AIR = { 1: [1, 0, [6, 30], 0], 3: [-1, 27, [2, 26], 1], 7: [1, 60, [20, 52], 0] };
  function column(c, k) {
    const a = AIR[zone]; if (!a) return; const E = app.earth, u = app.u, t = app.reduced ? .5 : E.time * .35;
    for (const lon of a[2]) { const p = E.project(lon, a[1], .02), q = E.project(lon, a[1], .15); if (!p.front || p.x < 0 || p.x > app.W) continue; const [from, to] = a[0] > 0 ? [p, q] : [q, p]; LS.arrow(c, [[from.x, from.y], [to.x, to.y]], { color: a[0] > 0 ? '#ff9a4a' : '#ffc46b', width: 10 * u, reveal: LS.clamp(k * 1.1), alpha: .95 * k }); LS.letter(c, a[0] > 0 ? 'L' : 'H', p.x, p.y + 14 * u, 30 * u, k); }
  }
  const links = () => { const names = ['Sol', 'Luft', 'Nedbør', 'Vegetasjon']; chain.replaceChildren(...ZONES[zone][3].map((t, i) => el('li', {}, el('b', {}, names[i]), el('span', {}, t)))); };
  /* Why this vegetation grows here: a short reading of the climate at the chosen place. */
  function why(lat, lon, z, k) {
    const a = Math.abs(lat), warm = Math.max(...k.t), cold = Math.min(...k.t), wet = k.p.filter(p => p > 60).length, half = lat > 0 ? [5, 6, 7] : [11, 0, 1], other = lat > 0 ? [11, 0, 1] : [5, 6, 7], sum = l => l.reduce((s, m) => s + k.p[m], 0);
    if (z === 9) return 'Så kaldt at snøen ikke rekker å smelte om sommeren.'; if (z === 8) return a > 58 ? `Varmeste måned er bare ${Math.round(warm)} °C. Det er for kaldt for skog.` : 'Høyt over havet er det for kaldt for skog.';
    if (z === 1) return `Lavtrykk og regn i ${wet} av årets måneder, og over ${Math.floor(cold)} °C hele året.`; if (z === 2) return wet > 9 ? 'Varmt, med mest regn når ITCZ er i nærheten.' : wet < 3 ? 'Kort regntid når ITCZ er lengst mot ' + (lat > 0 ? 'nord' : 'sør') + '. Resten av året er tørt.' : `Regntid når ITCZ er i nærheten: ${wet} måneder med mer enn 60 mm. Resten av året er tørt.`;
    if (z === 3) return a > 15 && a < 34 ? (k.sum > 350 ? 'Tørt fordi området ligger nær høytrykksbeltet ved 30°.' : 'Høytrykk ved omtrent 30° gir synkende luft, klarvær og svært lite regn.') : 'Fjell eller lang avstand til havet stenger for fuktig luft.';
    if (z === 4) return sum(half) < sum(other) ? 'Høytrykk og tørke om sommeren. Vestavind og regn om vinteren.' : 'Mildt klima med en tørr periode.'; if (z === 5) return `For tørt for tett skog. Forskjellen mellom varmeste og kaldeste måned er ${Math.round(warm - cold)} °C.`;
    if (z === 6) return a < 33 ? 'Mye regn og en kjøligere årstid.' : 'Fuktig luft hele året og en varm nok sommer til løvtrær.'; if (z === 7) return cold > -3 ? 'Kjølig klima med nok nedbør til barskog.' : a > 42 ? `Lang, kald vinter (${Math.round(cold)} °C i kaldeste måned) og kort sommer.`.replace('-', '−') : 'Kjølig fjellklima med nok nedbør til barskog.'; return '';
  }
  function report() {
    if (!found || stage !== 2) return; if (!spot || !D.zones || !D.P || !D.T) { found.replaceChildren(el('p', {}, 'Trykk på et sted på kloden eller kartet.'), legend()); return; }
    const [lon, lat] = spot, z = D.zone(lon, lat), k = D.climate(lon, lat), title = `${ui.latName(lat).replace('Ekvator', '0°')}, ${Math.abs(Math.round(lon))}° ${lon < 0 ? 'V' : 'Ø'}`; found.replaceChildren(el('h3', {}, el('i', { style: `background:rgb(${D.zoneColors[z]})` }), D.zoneNames[z], el('small', {}, title)), z ? el('p', {}, why(lat, lon, z, k)) : null, ui.figure(k, ''));
  }
  const legend = () => el('ul', { class: 'legend' }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(z => el('li', {}, el('i', { style: `background:rgb(${D.zoneColors[z]})` }), D.zoneNames[z])));
  return {
    id: 'vegetasjon', tab: 'Vegetasjon', title: 'Fra sol til skog og ørken', needs: ['earth', 'relief', 'zones'],
    stages: [['Fra ekvator mot polene', ''], ['Fra øst til vest: Andes', 'I Sør-Amerika skiller også fjellene mellom vått og tørt, og skillet snur ved omtrent 30–35° sør.'], ['Utforsk selv', '']],
    init(a) { app = a; E = a.earth; },
    panel(body) {
      chips = ui.choices('Vegetasjonssone', [1, 2, 3, 4, 5, 6, 7, 8].map(z => [z, ['', 'Regnskog', 'Savanne', 'Ørken', 'Middelhav', 'Steppe', 'Løvskog', 'Barskog', 'Tundra'][z], `rgb(${D.zoneColors[z]})`]), zone, z => { zone = Number(z); links(); look(); app.announce(); }); chain = el('ol', { class: 'chain' }); links();
      sides = LS.segment('Vindbelte', [['east', 'Passatvind'], ['west', 'Vestavind']], side, v => { side = v; sideText.textContent = SIDES[v][3]; look(); app.announce(); }); sideText = el('p', { class: 'state' }, SIDES[side][3]); found = el('div', { class: 'found' }); form = ui.projection(app, look); body.append(chips, chain, sides, sideText, found); report();
    },
    stage(i) { stage = i; chips.hidden = chain.hidden = i !== 0; sides.hidden = sideText.hidden = i !== 1; found.hidden = form.hidden = i !== 2; report(); look(); }, resize: () => look(),
    tap(lon, lat) { if (stage !== 2) return; spot = [lon, lat]; E.tweak({ spin: 0 }); report(); app.announce(); },
    draw(c) {
      const v = E.v, u = app.u; if (stage === 0 && v.pitch > 30) { const k = smooth(30, 43, v.pitch); for (const l of [0, 30, 60, -30]) { const p = E.project(v.lon - (app.W < 560 ? 9 : 17) / Math.cos(l * LS.RAD) ** .8, l, .002); if (p.front && p.x > 0 && p.y > 0 && p.y < app.H) ui.text(c, ui.latName(l), p.x, p.y - 11 * u, { size: 13 * u, alpha: k }); } column(c, k); }
      if (stage === 1 && v.lift > .02) { const k = smooth(.02, .05, v.lift), put = (n, lon, lat, h = .002) => { const p = E.project(lon, lat, h); if (!p.front) return; c.font = LS.font(14.5 * u, 650); const half = c.measureText(n).width / 2 + 8; if (p.x > -half && p.x < app.W + half) ui.text(c, n, LS.clamp(p.x, half, app.W - half), p.y, { size: 14.5 * u, alpha: k }); }; if (side === 'east') { put('Amazonas', -61, -6.5, .02); put('Atacama', -73.8, -23.5); put('Atlanterhavet', -38, -23); put('Stillehavet', -83, -14); LS.pill(c, 'Fuktig passatvind', ...(({ x, y }) => [x, y])(E.project(-41, -9, .035)), { size: 13.5 * u, dot: '#73d1ff', alpha: k * v.east, bounds: [6, 6, app.W - 6, app.H - 6] }); } else { put('Chile', -76.5, -38.5); put('Patagonia', -67, -46.5, .015); put('Stillehavet', -85, -51); put('Atlanterhavet', -58, -48); LS.pill(c, 'Fuktig vestavind', ...(({ x, y }) => [x, y])(E.project(-82, -44, .03)), { size: 13.5 * u, dot: '#73d1ff', alpha: k * v.west, bounds: [6, 6, app.W - 6, app.H - 6] }); } const p = E.project(side === 'east' ? -56 : -64, -30, .002); if (p.front) ui.text(c, '30° S', p.x, p.y - 10 * u, { size: 13 * u, alpha: k }); }
      if (stage === 2) { ui.latitudes(c, app, { side: -1, out: .05 }); if (spot) { const p = E.project(...spot); if (p.front) ui.pin(c, app, p, ''); } }
    },
    describe: () => stage === 0 ? `${D.zoneNames[zone]}. ${ZONES[zone][3].join(' ')}` : stage === 1 ? 'Sør-Amerika i relieff. ' + SIDES[side][3] : spot ? `Valgt sted: ${D.zoneNames[D.zone(...spot)]}.` : 'Jordkloden med vegetasjonssoner i farger.',
    zones: ZONES, probe: () => ({ zone, side, spot })
  };
})());
