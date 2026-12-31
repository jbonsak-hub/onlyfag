// Jorda før i tida: rotasjonene, reisene og oppgavene om platedrift og klima.
//   node --test tests/fortid.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
const ROT = new URL('../', import.meta.url), GEO = new URL('assets/geography/', ROT);
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.fetch = async u => new Response(readFileSync(new URL(String(u).split('?')[0])));
const { flytt, bredde, hentPoler, kamera, PLATER, vek } = await import(new URL('fortid/fortid.js?v=1', GEO)), { SCENER, alder, plass, alderstekst } = await import(new URL('fortid/scener.js?v=1', GEO)), { drift } = await import(new URL('fagsamtale/klima/drift.js?v=4', GEO));
await hentPoler(); const lat = (p, lo, la, t) => bredde(flytt(p, lo, la, t)), km = (a, b) => Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * 6371;

test('kontinentene ligger der de lå', () => {
  for (const p of PLATER) { const a = flytt(p, 20, 30, 0), b = vek(20, 30); assert.ok(km(a, b) < 1, p + ' ligger på plass i dag'); }
  const norge = lat('eur', 10.98, 60.93, 280); assert.ok(norge > 15 && norge < 25, 'Brumunddal lå i ørkenbeltet: ' + norge); assert.ok(Math.abs(lat('eur', 10.98, 60.93, 50) - 53) < 5);
  const delhi = t => lat('ind', 77, 28, t); assert.ok(delhi(70) < -18 && delhi(50) > 0 && delhi(50) < 12); const fart = km(flytt('ind', 77, 28, 70), flytt('ind', 77, 28, 50)); assert.ok(fart > 2600 && fart < 3500, 'India flyttet seg rundt 3 000 km: ' + Math.round(fart));
  assert.ok(km(flytt('aus', 147, -43, 45), flytt('ant', 154, -68.3, 45)) < 900, 'Australia lå inntil Antarktis'); assert.ok(km(flytt('aus', 147, -43, 0), flytt('ant', 154, -68.3, 0)) > 2500); assert.ok(lat('ant', 90, -85, 50) < -75, 'Antarktis lå over Sydpolen');
  assert.ok(km(flytt('sam', -35, -7, 220), flytt('afr', 9.5, 3, 220)) < 900, 'Brasil lå inntil Afrika'); const nord = lat('eur', 16.3, 78.45, 320); assert.ok(nord < 40);
  const cm = km(flytt('aus', 143, -12, 0), flytt('aus', 143, -12, 10)) / 100; assert.ok(cm > 5.5 && cm < 8, 'Australia flytter seg rundt 7 cm i året: ' + cm);
});
test('reisene går fram til i dag', () => {
  for (const [k, s] of Object.entries(SCENER)) { assert.equal(alder(s, 0), s.fra, k); assert.equal(s.tid.at(-1), 0, k); assert.equal(alder(s, plass(s, s.fra / 3)).toFixed(3), (s.fra / 3).toFixed(3)); for (const n of s.navn) assert.ok(!n.plate || PLATER.includes(n.plate), k + ' ' + n.t); for (const q of s.strommer || []) for (const t of s.tid) assert.ok(q.styrke(t) >= 0 && q.styrke(t) <= 1.0001); }
  assert.equal(alderstekst(0), 'i dag'); assert.match(alderstekst(12), /^12 mill/); const g = SCENER.panama.strommer; assert.ok(g[0].styrke(15) > .95 && g[0].styrke(1) === 0 && g[1].styrke(1) > g[1].styrke(15) * 2);
  const k = kamera({ W: 800, H: 500, lat: 10, lon: 20 }), p = k.pro(...vek(20, 10)); assert.ok(Math.hypot(p[0] - 400, p[1] - 250) < .01 && p[2] > .999); assert.ok(k.pro(...vek(30, 10))[0] > 400 && k.pro(...vek(20, 20))[1] < 250);
});
test('spørsmålene bruker reiser som finnes, og figurene kommer etter svaret', () => {
  assert.equal(drift.length, 4); for (const s of drift) for (const q of s.spm) { for (const v of [q.vaer, q.fasit?.vaer]) if (v?.fortid) { assert.ok(SCENER[v.fortid], s.id); assert.ok((v.ma ?? 0) <= SCENER[v.fortid].fra); } assert.ok(!q.vaer?.strommer || q.vaer.ma != null, s.id + ': strømmene vises ikke før eleven har prøvd'); assert.ok(!/forvitring|kraft/.test(q.fig || ''), s.id); }
  let sum = 0; for (const f of ['hoyde', 'skygge', 'plater', 'omraader']) { const u = new URL(`fortid/data/${f}.webp`, GEO); assert.ok(existsSync(u)); sum += statSync(u).size; } assert.ok(sum < 9e5, 'bildene er små: ' + sum);
});
