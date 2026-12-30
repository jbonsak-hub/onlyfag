// Mandelbrot: perturbasjonsregningen skal gi samme svar som eksakt regning.
// node tests/mandelbrot-math.mjs
import assert from 'node:assert/strict';
import * as M from '../assets/matematikk/mandelbrot/math.js';
import {GALLERY} from '../assets/matematikk/mandelbrot/gallery.js';
import {PALETTES, lut, normalize} from '../assets/matematikk/mandelbrot/palettes.js';

let seed = 7; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// Tall inn og ut uten tap
for (const text of ['-0.7451968299999999', '1.5', '-0.00000550991906629096602513098567268615714673236269915508056068145']) assert.equal(M.decimal(M.parse(text), 70).replace(/0+$/, ''), text);
assert(Math.abs(M.toNum(M.fromNum(-1.234e-200)) / -1.234e-200 - 1) < 1e-12);
assert.throws(() => M.parse('abc'));

const cases = [
  ['mandelbrot', '-0.7451968299999999', '0.10186988500000009', .0059, 1400, 60],
  ['mandelbrot', '-1.74907816150520173167912454515663360420734509948112463480292338384', '-0.00000550991906629096602513098567268615714673236269915508056068145', 1.53e-62, 12000, 14],
  ['ship', '-1.77375', '-0.05825', .034, 2200, 60],
  ['ship', '-1.780425137323272787815501970866799220117', '-0.065003779333257556579221667263435686133', 3.2e-20, 5000, 20],
  ['feather', '0.3', '0.4', .01, 1200, 60],
  ['julia', '0.1', '0.2', 1e-3, 1400, 60],
];
for (const [formula, a, b, span, maxIter, count] of cases) {
  const re = M.parse(a), im = M.parse(b), step = span / 1000, p = M.precisionFor(step), jr = -.8, ji = .156, differences = []; let wrong = 0;
  const ref = M.reference({formula, cr: M.rescale(re, p), ci: M.rescale(im, p), p, maxIter, juliaRe: jr, juliaIm: ji}), bla = M.buildBLA(ref, span, 1e-13);
  for (let k = 0; k < count; k++) {
    const dx = (random() - .5) * span, dy = (random() - .5) * span, fast = M.pixel(ref, bla, dx, dy, step, maxIter)[0];
    const right = M.exact(formula, M.rescale(re + M.fromNum(dx), p + 40), M.rescale(im + M.fromNum(dy), p + 40), maxIter, p + 40, jr, ji);
    if ((fast < 0) !== (right < 0)) wrong++; else if (fast >= 0) differences.push(Math.abs(fast - right));
  }
  differences.sort((x, y) => x - y);
  assert(wrong <= 1, `${formula} ${span}: ${wrong} piksler på feil side av grensen`);
  assert(!differences.length || differences[differences.length >> 1] < 1e-6, `${formula} ${span}: avvik ${differences[differences.length >> 1]}`);
}

// Banen her passerer tett forbi en syklus i flere omløp uten å bli fanget. Dype steder må likevel stemme.
for (const id of ['wreath', 'dragons', 'googol']) {
  const g = GALLERY.find(g => g.id === id), re = M.parse(g.re), im = M.parse(g.im), span = +g.span, step = span / 1000, p = M.precisionFor(step), limit = Math.min(g.iterations, 90000);
  const at = {formula: g.formula, cr: M.rescale(re, p), ci: M.rescale(im, p), p, maxIter: limit};
  for (const ref of [M.reference(at), M.reference({...at, period: g.period})]) {
    const bla = M.buildBLA(ref, span, 1e-13);
    for (const [x, y] of [[.1, .05], [-.3, .2], [.45, -.1]]) {
      const fast = M.pixel(ref, bla, x * span, y * span, step, limit)[0], right = M.exact(g.formula, M.rescale(re + M.fromNum(x * span), p + 40), M.rescale(im + M.fromNum(y * span), p + 40), limit, p + 40);
      assert(right > 0 && Math.abs(fast - right) < .01, `${id}: ${fast} mot ${right}`);
    }
  }
}

// Perioden og midtpunktet til minibroten med periode 3
const p = 200, period = M.findPeriod(M.parse('-1.7548', p), M.parse('0.0001', p), .01, p, 1000), n = M.nucleus(M.parse('-1.7548', p), M.parse('0.0001', p), period, p);
assert.equal(period, 3); assert(Math.abs(M.toNum(n.cr, p) + 1.7548776662466927) < 1e-14); assert(n.size > .001 && n.size < .1);

// Galleriet: gyldige steder, og periodene stemmer
const ids = new Set(PALETTES.map(x => x.id));
assert.equal(new Set(GALLERY.map(g => g.id)).size, GALLERY.length);
for (const g of GALLERY) {
  assert(M.FORMULAS.includes(g.formula) && ids.has(g.palette) && +g.span >= M.MIN_SPAN, g.id); M.parse(g.re); M.parse(g.im);
  if (g.period) {
    const q = M.precisionFor(+g.span / 4000), orbit = M.reference({formula: g.formula, cr: M.rescale(M.parse(g.re), q), ci: M.rescale(M.parse(g.im), q), p: q, maxIter: g.period + 5, period: g.period});
    assert(!orbit.escaped, g.id + ': referansen slipper ut');
  }
}

// Paletter: glatte overganger (ingen harde sprang) og sømløs skjøt
for (const x of PALETTES) {
  const c = lut(x), size = c.length / 4; let jump = 0;
  for (let i = 0; i < size; i++) for (let k = 0; k < 3; k++) jump = Math.max(jump, Math.abs(c[i * 4 + k] - c[(i + 1) % size * 4 + k]));
  assert(jump <= 12, `${x.id}: sprang på ${jump}`);
}
assert(normalize(Float32Array.from({length: 4000}, () => 100 + random() * 900), 1e-3).width > 0);
console.log('mandelbrot-math: ok');
