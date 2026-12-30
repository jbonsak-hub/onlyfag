/* Kartdata for Geokampen.
   node scripts/geokampen/bygg.mjs <mappe med node_modules (world-atlas@2, us-atlas@3, topojson-client@3)>
   Skriver assets/geography/geokampen/data/{land,stater,fylker,oslo,elver,innsjoer,hav,fjell}.json og
   services/geography-scores/geokamp-omrader.json. Alle former er i lengde- og breddegrader. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const rot = path.resolve(import.meta.dirname, '../..'), nm = path.resolve(process.argv[2]), krev = createRequire(path.join(nm, 'x.js'));
const les = p => JSON.parse(fs.readFileSync(path.join(rot, p), 'utf8')), ut = path.join(rot, 'assets/geography/geokampen/data');
const topo = krev('topojson-client'), atlas = krev('world-atlas/countries-50m.json'), usa = krev('us-atlas/states-10m.json');
const data = les('services/geography-scores/data.json'), tradle = les('assets/geography/tradle/data/data.json');
const RAD = Math.PI / 180, r5 = v => Math.round(v * 1e5) / 1e5;

// ---- geometri ----
const ringflate = r => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += (r[i + 1][0] - r[i][0]) * RAD * (2 + Math.sin(r[i][1] * RAD) + Math.sin(r[i + 1][1] * RAD)); return Math.abs(s * 6371 ** 2 / 2); };
const inni = (r, x, y) => { let p = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) p = !p; return p; };
const iFlate = (polys, x, y) => polys.some(p => inni(p[0], x, y) && !p.slice(1).some(h => inni(h, x, y)));
const km = (a, b) => { const x = Math.sin((b[1] - a[1]) * RAD / 2), y = Math.sin((b[0] - a[0]) * RAD / 2); return 12742 * Math.asin(Math.min(1, Math.sqrt(x * x + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * y * y))); };
// Douglas–Peucker i grader, med lengdegradene krympet mot polene.
function forenkle(p, tol) {
  if (p.length < 5) return p; const behold = new Uint8Array(p.length); behold[0] = behold[p.length - 1] = 1; const st = [[0, p.length - 1]];
  if (p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1]) { const m = p.length >> 1; behold[m] = 1; st.splice(0, 1, [0, m], [m, p.length - 1]); }
  while (st.length) {
    const [a, b] = st.pop(), k = Math.cos(p[a][1] * RAD), dx = (p[b][0] - p[a][0]) * k, dy = p[b][1] - p[a][1], l = dx * dx + dy * dy; let m = 0, v = 0;
    for (let i = a + 1; i < b; i++) { const x = (p[i][0] - p[a][0]) * k, y = p[i][1] - p[a][1], t = l ? Math.max(0, Math.min(1, (x * dx + y * dy) / l)) : 0, d = Math.hypot(x - t * dx, y - t * dy); if (d > m) { m = d; v = i; } }
    if (m > tol) { behold[v] = 1; st.push([a, v], [v, b]); }
  }
  return p.filter((_, i) => behold[i]);
}
// Heltall i titusendels grader, som differanser. Samme format for alle lag.
const pakk = r => { let x = 0, y = 0; const o = []; for (const [a, b] of r) { const i = Math.round(a * 1e4), j = Math.round(b * 1e4); if (o.length && i === x && j === y) continue; o.push(i - x, j - y); x = i; y = j; } return o; };
const skriv = (navn, v) => { const s = JSON.stringify(v); fs.writeFileSync(path.join(ut, navn), s); console.log(navn, (s.length / 1024).toFixed(0) + ' kB'); };

// ---- land ----
const sa = 'europe asia africa northAmerica southAmerica oceania'.split(' '), bokstav = { europe: 'e', asia: 'a', africa: 'f', northAmerica: 'n', southAmerica: 's', oceania: 'o' };
const verdensdel = Object.fromEntries(data.countries.map(c => [c.country, bokstav[sa.find(r => data.kart[r].includes(c.country))] || 'a']));
const iso = new Map(tradle.land.map(l => [l.f?.slice(0, 2), l])), symb = fs.readFileSync(path.join(rot, 'assets/geography/map-symbols.js'), 'utf8'), flagg = JSON.parse(symb.match(/"countries":(\{[^}]*\})/)[1]);
// Kosovo, Liechtenstein og Monaco mangler i eksportdataene. De får ikke folketall og BNP, og er derfor ikke med i rangeringene.
const ekstra = { xk: { i: 'XKX', k: 10887 }, li: { i: 'LIE', k: 160 }, mc: { i: 'MCO', k: 2 } };
const numerisk = { ...Object.fromEntries(les('scripts/tradle/liste.json').map(([, i2, nr]) => [i2.toLowerCase(), String(nr).padStart(3, '0')])), li: '438', mc: '492' };
const former = topo.feature(atlas, atlas.objects.countries).features, polys = g => g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
const hoved = new Map(Object.values(data.mapwiz).flat().filter(t => t.category === 'capitals').map(t => [t.name, [t.lon, t.lat]]));
const geoms = atlas.objects.countries.geometries, land = [];
for (const c of data.countries) {
  const t = iso.get(c.flagCode) || ekstra[c.flagCode], nr = numerisk[c.flagCode], i = former.findIndex(f => c.flagCode === 'xk' ? f.properties.name === 'Kosovo' : f.id === nr);
  if (!t || (i < 0 && c.flagCode !== 'tv')) throw Error('mangler ' + c.country);
  const p = i < 0 ? [] : polys(former[i].geometry), stor = p.map(x => [ringflate(x[0]), x[0]]).sort((a, b) => b[0] - a[0])[0];
  let m = t.m; if (!m) { const r = stor[1]; m = [r.reduce((s, q) => s + q[0], 0) / r.length, r.reduce((s, q) => s + q[1], 0) / r.length]; }
  const by = c.capital.split(/\s*[/(]/).map(s => s.trim()).find(s => hoved.has(s));
  land.push({ n: c.country, i: t.i, f: flagg[c.flagCode], d: verdensdel[c.country], m: m.map(v => +v.toFixed(2)), k: t.k, b: t.b, g: t.g, h: c.capital, ...(by ? { p: hoved.get(by).map(v => +v.toFixed(3)) } : {}), ...(i < 0 ? {} : { a: geoms[i].arcs, ...(geoms[i].type === 'Polygon' ? { e: 1 } : {}) }) });
  if (i >= 0) geoms[i].brukt = 1;
}
const andre = geoms.map((g, i) => ({ g, n: former[i].properties.name })).filter(x => !x.g.brukt && x.g.arcs).map(({ g, n }) => ({ n, a: g.arcs, ...(g.type === 'Polygon' ? { e: 1 } : {}) }));
// Navnene i Travle er de engelske i Natural Earth 1:110 mill.
const grov = krev('world-atlas/countries-110m.json').objects.countries.geometries, nrTil = new Map(data.countries.map((c, i) => [numerisk[c.flagCode], i])), graf = grov.map(g => [g.properties.name, g.properties.name === 'Kosovo' ? data.countries.findIndex(c => c.flagCode === 'xk') : nrTil.get(g.id)]).filter(x => x[1] >= 0);
const uteGraf = Object.keys(les('services/geography-scores/monster-puzzles.json').graph).filter(n => !graf.some(g => g[0] === n)); console.log('i Travle uten land:', uteGraf.join(', '));
fs.writeFileSync(path.join(rot, 'services/geography-scores/geokamp-land.json'), JSON.stringify({ land: land.map(l => ({ i: l.i, k: l.k, ...(l.b ? { b: l.b, r: Math.round(l.g * 1e6 / l.b) } : {}), ...(iso.has(data.countries.find(c => c.country === l.n).flagCode) ? { t: 1, v: { 1: 0, 2: 1, 0: 2 }[tradle.land.find(t => t.i === l.i).v] } : {}) })), isoer: tradle.land.map(l => l.i), graf }));
// Naboene i Travle og landene i den eldre Tradle-runden, som tall
const travle = les('services/geography-scores/monster-puzzles.json'), noder = graf.concat(uteGraf.map(n => [n, -1])).filter(g => travle.graph[g[0]]), nodeNr = new Map(noder.map((g, i) => [g[0], i]));
const visGraf = noder.map(([n, i]) => [n, i, travle.graph[n].map(x => nodeNr.get(x)), ...(i < 0 ? [travle.names[n]] : [])]);
// Landene som kan velges i Kart-runden. Tre områder uten egen stat står med navn.
const kart = Object.fromEntries(Object.entries(data.kart).map(([r, l]) => [r, l.map(n => { const i = land.findIndex(x => x.n === n); return i < 0 ? n : i; })]));
skriv('land.json', { kart, graf: visGraf, tradle: travle.profiles.map(n => land.findIndex(l => l.n === n)), transform: atlas.transform, arcs: atlas.arcs, land, andre });
console.log('uten hovedstadspunkt:', land.filter(l => !l.p).map(l => l.n + ' (' + l.h + ')').join(', '));

// ---- USAs delstater ----
const delstat = new Set(data.statle), sf = topo.feature(usa, usa.objects.states).features.filter(f => delstat.has(f.properties.name));
const lag = (navn, liste, tol, min = 0) => skriv(navn, liste.map(({ n, c, linje, polys, l }) => ({ n, c: c.map(v => +v.toFixed(3)), ...(linje ? { l: 1 } : {}), ...(l != null ? { v: l } : {}), p: polys.filter((x, i) => linje || polys.length < 3 || ringflate(x[0]) > min).map(x => x.map(r => pakk(forenkle(r, tol))).filter(r => r.length > (linje ? 3 : 7))).filter(x => x.length) })));
const midt = p => { const r = p.map(x => [ringflate(x[0]), x[0]]).sort((a, b) => b[0] - a[0])[0][1], xs = r.map(q => q[0]), ys = r.map(q => q[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
lag('stater.json', sf.map(f => { const p = polys(f.geometry); return { n: f.properties.name, c: midt(p), polys: p }; }), .006, 20);

// ---- SVG-stier tilbake til grader ----
function sti(d) { // M L l Z og relative tallpar
  const o = []; let r = null, x = 0, y = 0;
  for (const m of d.matchAll(/([MLlZzm])([^MLlZzm]*)/g)) {
    if (/z/i.test(m[1])) { if (r) r.push(r[0]); r = null; continue; }
    const v = (m[2].match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []).map(Number);
    for (let i = 0; i < v.length; i += 2) { const rel = m[1] === 'l' || m[1] === 'm' && (r || i); if (rel) { x += v[i]; y += v[i + 1]; } else { x = v[i]; y = v[i + 1]; } if (!i && /m/i.test(m[1])) { r = []; o.push(r); } r.push([x, y]); }
  }
  return o;
}
// Hull hører til den ytre ringen de ligger i.
const flater = ringer => { const o = []; for (const r of ringer.filter(r => r.length > 3).sort((a, b) => ringflate(b) - ringflate(a))) { const ute = o.find(p => inni(p[0], ...r[0]) && !p.slice(1).some(h => inni(h, ...r[0]))); ute ? ute.push(r) : o.push([r]); } return o; };
const verden = ([x, y]) => [x / 1000 * 360 - 180, 84 - y / 540 * 154];
const vann = les('assets/geography/physical-maps/world-water-v2.json').regions, fj = les('assets/geography/physical-maps/mountain-europe.json').regions.mountains;
lag('elver.json', vann.rivers.states.map(s => ({ n: s.n, c: verden(s.c), linje: 1, polys: sti(s.d).map(r => [r.map(verden)]) })), .015);
lag('innsjoer.json', vann.lakes.states.map(s => ({ n: s.n, c: verden(s.c), polys: flater(sti(s.d).map(r => r.map(verden))) })), .008);
lag('hav.json', vann.seas.states.map(s => ({ n: s.n, c: verden(s.c), polys: flater(sti(s.d).map(r => r.map(verden))).map(p => p.filter((r, i) => !i || s.n !== 'Atlanterhavet' && ringflate(r) > 8000)) })), .05, 60); // Små øyer fylles, og Sargassohavet er en del av Atlanterhavet
lag('fjell.json', fj.states.map(s => ({ n: s.n, c: verden(s.c), polys: flater(sti(s.d).map(r => r.map(verden))) })), .03, 200);

// ---- fylker: målt Lambert-projeksjon, se docs/norway-county-relief-sources.md ----
const reg = les('assets/geography/norway-county-relief.json').regions.fylker.projection, [[a, b], [c, d], [e, f]] = reg.matrix, det = a * d - b * c, n = reg.coneConstant;
const fylke = ([x, y]) => { const u = ((x - e) * d - (y - f) * c) / det, v = ((y - f) * a - (x - e) * b) / det, rho = Math.hypot(u, v) / 1000; return [reg.centralMeridian + Math.atan2(u, -v) / n / RAD, (2 * Math.atan(Math.pow(rho, -1 / n)) - Math.PI / 2) / RAD]; };
lag('fylker.json', Object.values(les('assets/geography/norway-counties.json')).map(s => ({ n: s.n, c: fylke(s.c), polys: flater(sti(s.d).map(r => r.map(fylke))) })), .004, 1);

// ---- Oslo: EPSG:25833, se docs/oslo-quiz.md ----
function utm33(E, N) { const k0 = .9996, A = 6378137, F = 1 / 298.257222101, e2 = F * (2 - F), ep = e2 / (1 - e2), e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2)), mu = N / k0 / (A * (1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 ** 3 / 256)); const p = mu + (1.5 * e1 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 * e1 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + 151 * e1 ** 3 / 96 * Math.sin(6 * mu), s = Math.sin(p), co = Math.cos(p), t = Math.tan(p) ** 2, C = ep * co * co, N1 = A / Math.sqrt(1 - e2 * s * s), R1 = A * (1 - e2) / (1 - e2 * s * s) ** 1.5, D = (E - 500000) / (N1 * k0); return [15 + (D - (1 + 2 * t + C) * D ** 3 / 6 + (5 - 2 * C + 28 * t - 3 * C * C + 8 * ep + 24 * t * t) * D ** 5 / 120) / co / RAD, (p - N1 * Math.tan(p) / R1 * (D * D / 2 - (5 + 3 * t + 10 * C - 4 * C * C - 9 * ep) * D ** 4 / 24)) / RAD]; }
const ol = ([x, y]) => utm33(190000 + (x - 16) * 124.14, 6720000 - (y - 16) * 124.14), os = les('assets/geography/oslo-quiz/omrader.json');
lag('oslo.json', os.omrader.map(o => ({ n: o.n, c: ol(o.c), polys: flater(sti(o.d.replace(/M/g, ' M').replace(/z/gi, 'Z')).map(r => r.map(([x, y]) => ol([x / os.skala, y / os.skala])))) })), .0002);

// ---- verdensdel og Norge for stedene i JB og MapWiz ----
const frø = les('assets/geography/mapwiz-levels.json');
const landflate = land.map((l, i) => ({ d: l.d, n: l.n, p: l.a ? polys(former.find(f => l.i === 'XKX' ? f.properties.name === 'Kosovo' : f.id === numerisk[data.countries[i].flagCode]).geometry) : [] }));
const annen = { Greenland: 'n', 'N. Cyprus': 'e', Somaliland: 'f', 'W. Sahara': 'f', 'Puerto Rico': 'n', 'New Caledonia': 'o', 'Falkland Is.': 's', 'Fr. Polynesia': 'o', 'Hong Kong': 'a', Macao: 'a', Palestine: 'a', Taiwan: 'a', 'Faeroe Is.': 'e', Bermuda: 'n', Curaçao: 'n', Aruba: 'n', Guam: 'o', 'American Samoa': 'o', 'Cook Is.': 'o', 'Åland': 'e', Jersey: 'e', Guernsey: 'e', 'Isle of Man': 'e' };
for (const f of former) if (annen[f.properties.name] && !landflate.some(l => l.p[0] && l.p[0] === polys(f.geometry)[0])) landflate.push({ d: annen[f.properties.name], n: f.properties.name, p: polys(f.geometry) });
function sted(lon, lat) {
  let treff = landflate.find(l => iFlate(l.p, lon, lat)), av = 0;
  if (!treff) { av = 1e9; for (const l of landflate) for (const p of l.p) for (let i = 0; i < p[0].length; i += 2) { if (Math.abs(p[0][i][1] - lat) > 6) continue; const x = km([lon, lat], p[0][i]); if (x < av) { av = x; treff = l; } } }
  if (lat < -60 || av > 450) return '-';
  if (treff.n === 'Norge') return 'N';
  if (treff.n === 'Frankrike') { if (lon < -30) return lat > 10 ? 'n' : 's'; if (lon > 30) return 'f'; }
  if (treff.n === 'Nederland' && lon < -30) return 'n';
  if (treff.n === 'Russland') return lon > 60 || lon < 0 ? 'a' : 'e';
  if (treff.n === 'Tyrkia' && lon < 29.05 && lat > 40.6) return 'e';
  if (treff.n === 'Spania' && lat < 30) return 'f';
  if (treff.n === 'Indonesia' && lon > 131) return 'o';
  return treff.d;
}
const bilder = {}; const { entries } = await import(path.join(rot, 'prototyper/gateblikk-360/selection.js')); for (const [k, r] of entries) bilder[k] = sted(r[4], r[3]);
const omrade = { kart: frø.ids.map((id, i) => { const [kat, , lat, lon] = JSON.parse(id); return kat === 'place:Norge' ? 'N' : sted(lon, lat); }).join(''), land: land.map(l => l.d).join(''), bilder: Object.fromEntries('Neafnso-'.split('').map(b => [b, Object.keys(bilder).filter(k => bilder[k] === b).join(' ')]).filter(x => x[1])) };
fs.writeFileSync(path.join(rot, 'services/geography-scores/geokamp-omrader.json'), JSON.stringify(omrade));
const tell = s => { const o = {}; for (const c of s) o[c] = (o[c] || 0) + 1; return o; }; console.log('steder', tell(omrade.kart), 'land', tell(omrade.land), 'bilder', Object.fromEntries(Object.entries(omrade.bilder).map(([k, v]) => [k, v.split(' ').length])));
