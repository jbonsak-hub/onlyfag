// Kloden i «Norges geologiske historie»: hvor Norge lå, hvem det lå inntil, og farten på platene.
//   node --test tests/norgesklode.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { test } from 'node:test';
const MAPPE = new URL('../assets/geography/norgeshistorie/', import.meta.url);
globalThis.fetch = async u => new Response(readFileSync(new URL(String(u).split('?')[0])));
const { bredde, ELDST, flytt, hentPoler, NAVN, norge, PLATER, rotasjon, utsikt, vek } = await import(new URL('klode.js?v=1', MAPPE));
await hentPoler(); const prikk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], km = (a, b) => Math.acos(Math.min(1, prikk(a, b))) * 6371, lengdeforskjell = (a, b) => Math.abs((a - b + 540) % 360 - 180);

test('Norge lå på riktig bredde', () => {
  for (const [ma, lat] of [[550, -40], [500, -45], [480, -50], [470, -55], [450, -25], [440, -18], [430, -12], [420, -5], [400, -5], [380, -10], [360, -10], [340, 0], [330, 4], [320, 8], [300, 15], [250, 30], [200, 47], [150, 43], [100, 53], [55, 51], [0, 61]]) { const n = norge(ma).lat; assert.ok(Math.abs(n - lat) <= 4, `${ma} mill. år: ${n.toFixed(1)}°, skulle vært ${lat}°`); }
});
test('Øst-Grønland lå like sør for ekvator, og havet mot Norge var nesten 5000 km bredt', () => {
  for (const ma of [550, 520, 500, 480, 470, 460, 450, 440, 430]) { const b = bredde(flytt('gro', -25, 72, ma)); assert.ok(Math.abs(b + 10) < 2, `${ma} mill. år: ${b.toFixed(1)}°`); }
  const mest = Math.max(...[520, 500, 490, 480, 475, 470].map(ma => km(flytt('bal', 5.1, 62.2, ma), flytt('gro', -22.5, 70.2, ma)))); assert.ok(mest > 4400 && mest < 5400, Math.round(mest) + ' km');
});
test('landet var vridd andre veier før kollisjonen', () => {
  for (const [ma, v] of [[535, 135], [478, 67], [454, 0], [430, -45], [0, 0]]) { const n = norge(ma).vinkel; assert.ok(lengdeforskjell(n, v) < 12, `${ma} mill. år: vridd ${n.toFixed(0)}°, skulle vært ${v}°`); }
});
test('Norge og Øst-Grønland: langt fra hverandre, så inntil, så fra hverandre igjen', () => {
  const avst = ma => km(flytt('bal', 5, 62, ma), flytt('gro', -22, 70, ma)); assert.ok(avst(500) > 4000 && avst(480) > 4000, 'Iapetushavet var bredt'); for (let ma = 420; ma >= 60; ma -= 10) assert.ok(avst(ma) < 500, `${ma} mill. år: ${Math.round(avst(ma))} km`); assert.ok(avst(0) > 1300 && avst(0) < 1700 && avst(30) > avst(55) && avst(10) > avst(30), 'Atlanterhavet vokser');
});
test('Gondwana lå over Sørpolen, og Pangea hang sammen', () => {
  for (const ma of [500, 480, 450]) assert.ok(bredde(flytt('afr', 5, 25, ma)) < -65, 'Sahara ved Sørpolen for ' + ma); for (const ma of [300, 250, 200]) assert.ok(km(flytt('lau', -72, 41, ma), flytt('afr', -12, 27, ma)) < 1500, 'Nord-Amerika inntil Afrika for ' + ma); assert.ok(km(flytt('lau', -72, 41, 0), flytt('afr', -12, 27, 0)) > 5000);
});
test('platene flytter seg jevnt', () => {
  // Raskest er Baltika for 460 millioner år siden. Målingene fra Siljan gir opptil 35 cm i året (Ahanin og Gilder 2025).
  const midt = { bal: [30, 60], sko: [-4, 57], ava: [-1, 52], gro: [-40, 73], lau: [-95, 50], sib: [105, 63], afr: [20, 5], sam: [-58, -12], ind: [78, 22], ant: [60, -78], aus: [134, -25] };
  for (const [p, s] of Object.entries(midt)) for (let ma = 5; ma <= ELDST; ma += 5) { const f = km(flytt(p, ...s, ma), flytt(p, ...s, ma - 5)) / 50; assert.ok(f < 24, `${p} for ${ma} mill. år siden: ${f.toFixed(1)} cm i året`); }
  // Et hopp er at et steg på én million år plutselig blir et helt annet enn steget før. (Baltika dreide selv 2,9° per million år for 463 millioner år siden.)
  const steg = (p, ma) => { const [w, x, y, z] = rotasjon(p, ma), [W, X, Y, Z] = rotasjon(p, ma - 1), q = [x * W - w * X + z * Y - y * Z, y * W - w * Y + x * Z - z * X, z * W - w * Z + y * X - x * Y], f = Math.sign(w * W + x * X + y * Y + z * Z) * 114.6; return q.map(v => v * f); };
  for (const p of PLATER) { let f = steg(p, 1); for (let ma = 2; ma <= ELDST; ma++) { const s = steg(p, ma), d = Math.hypot(...s.map((v, i) => v - f[i])); assert.ok(d < 1, `${p} hopper ${d.toFixed(2)}° ved ${ma}`); f = s; } }
});
test('navnene ligger på forsida av kula med kameraet som er foreslått', () => {
  for (const [ma, navn] of [[500, ['Baltika', 'Laurentia', 'Gondwana']], [300, ['Grønland', 'Pangea']]]) { const u = utsikt(ma), s = vek(u.lon, u.lat); assert.ok(prikk(s, flytt('bal', 9, 61, ma)) > .7, 'Norge midt i bildet'); for (const t of navn) { const n = NAVN.find(x => x.t === t); assert.ok(ma <= n.fra && ma >= n.til, t + ' gjelder for ' + ma); const d = prikk(s, flytt(n.plate, ...n.p, ma)); assert.ok(d > .3, `${t} for ${ma}: ${d.toFixed(2)}`); } }
});
test('dataene er små', () => { const d = new URL('data/', MAPPE), sum = readdirSync(d).filter(f => f.startsWith('klode')).reduce((s, f) => s + statSync(new URL(f, d)).size, 0); assert.ok(sum < 350e3, Math.round(sum / 1000) + ' kB'); });
