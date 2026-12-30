/* Banene, bølgene og skyvekraften i prøveversjonen av Saturn.
   node tests/saturn-ringer.mjs */
import assert from 'node:assert/strict';
import { makeSculpture, orbit, wind, values, moons } from '../prototyper/saturn/sculpture.js';
import { makeField, makeWakes, lanes, sectors, innermost, outermost, most, swing } from '../prototyper/saturn/field.js';

// Keplers tredje lov: omløpstiden i andre er proporsjonal med radien i tredje.
for (const [a, b] of [[1.3, 2.2], [1.5, 3.95]]) assert(Math.abs((orbit(a)/orbit(b))**2/((b/a)**3)-1) < 1e-9);
assert(orbit(1.23) > 2*orbit(2.05)); assert(wind(0) > wind(.6));

const s = makeSculpture(), count = s.points.length/values;
assert(count > 40000 && count < 60000);
assert(s.points.every(Number.isFinite)); assert(Math.max(...s.threads.slice(0, 5000)) < count);
let inGap = 0, kinds = [0, 0, 0, 0];
for (let i = 0; i < count; i++) {
  const r = s.points[i*values], kind = s.points[i*values+3]; kinds[kind]++;
  if (kind === 1 && r > 1.975 && r < 2.005) inGap++;
}
assert.equal(inGap, 0, 'Cassini-delingen skal være tom'); assert(kinds.every(Boolean));
// Trådene i en ring følger én bane. Ellers ville de blitt surret opp over tid.
for (let i = 0; i < s.threads.length; i += 2) {
  const a = s.threads[i]*values, b = s.threads[i+1]*values;
  if (s.points[a+3] === 1) assert(Math.abs(s.points[a]-s.points[b]) < 1e-6);
}
assert(moons[0].orbit < 2.346 && moons[1].orbit > 2.358, 'gjetermånene skal ligge på hver sin side av F-ringen');

const wakes = makeWakes(), at = (r, angle) => {
  const lane = Math.floor((r-innermost)/(outermost-innermost)*lanes), k = ((Math.round(angle/(2*Math.PI)*sectors)%sectors)+sectors)%sectors;
  return lane*sectors+k;
};
assert(!wakes.live);
// Et dytt ved tiden 40 treffer kornene som er der nå, ikke der de startet.
wakes.push(1.8, 1, .05, 0, .16, 0, 40);
const cell = at(1.8, 1-orbit(1.8)*40), start = wakes.across[cell];
assert(start > .03 && start <= most+1e-6); assert.equal(wakes.across[at(1.8, 1+Math.PI-orbit(1.8)*40)], 0);
// En halv svingning senere er kornet like langt på den andre siden av banen sin.
const half = Math.PI/swing(1.8); for (let i = 0; i < 100; i++) wakes.step(half/100);
assert(wakes.across[cell] < -.8*start);
// Bølgen får flere topper etter hvert. De telles langs radien, der kornene er ved tiden t.
const crests = t => { let n = 0, last = 0;
  for (let i = 0; i < lanes; i++) { const r = innermost+(i+.5)/lanes*(outermost-innermost), x = wakes.across[at(r, 1+orbit(1.8)*(t-40)-orbit(r)*t)]; if (Math.abs(x) < 1e-5) continue; const sign = Math.sign(x); if (last && sign !== last) n++; last = sign; } return n; };
const early = crests(40+half); for (let i = 0; i < 100; i++) wakes.step(.04);
assert(crests(44+half) > early, `toppene skal bli flere: ${early} → ${crests(44+half)}`);
for (let i = 0; i < 2500 && wakes.live; i++) wakes.step(.05);
assert(!wakes.live && wakes.across.every(x => x === 0) && wakes.pixels[0] === 128, 'ringen skal falle til ro');
for (let i = 0; i < 200; i++) wakes.push(1.4, i*.05, .3, .3, .2, .2, i);
assert(Math.max(...wakes.across.map(Math.abs)) <= most+1e-6);

const field = makeField(); field.resize(1032, 700);
field.tug(400, 300, 420, 300, true); field.step(.016);
assert(field.live && Math.max(...field.dx) > 5);
for (let i = 0; i < 900 && field.live; i++) field.step(.016);
assert(!field.live, 'dyttet skal fjære tilbake');
for (let i = 0; i < 60; i++) { field.gather(400, 300, 80, 9); field.step(.016); }
const col = Math.round(400/1032*field.cols), row = Math.round(300/700*field.rows), k = col+row*field.cols;
assert(field.dx[k-2] > 0 && field.dx[k+2] < 0, 'kornene skal trekkes mot fingeren');

const slow = performance.now(); wakes.push(1.6, 0, .05, 0, .2, 0, 0); for (let i = 0; i < 200; i++) { wakes.step(.016); field.step(.016); }
console.log(`ok  ${count} korn, ${((performance.now()-slow)/200).toFixed(2)} ms beregning per bilde`);
