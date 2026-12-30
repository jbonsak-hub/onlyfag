// Tung presisjonsregning utenfor hovedtråden: referansebaner, BLA-tabeller og
// søk etter minibroter. Flisene for nettlesere uten WebGL2 regnes også her.
import {reference, buildBLA, pack, rescale, findPeriod, nucleus, fromNum, pixel, BITS} from './math.js?v=1';

let kept = [];                       // de siste banene, slik at bare tabellen må lages på nytt

function orbitFor(q) {
  const key = [q.formula, q.re, q.im, q.juliaRe, q.juliaIm, q.period || 0].join();
  let hit = kept.find(k => k.key === key && k.p >= q.p && (k.maxIter >= q.maxIter || k.ref.ends.every(e => e[0] < k.maxIter)));
  if (!hit) {
    hit = {key, p: q.p, maxIter: q.maxIter, ref: reference({...q, cr: rescale(q.re, q.p), ci: rescale(q.im, q.p)})};
    kept = [hit, ...kept.filter(k => k.key !== key)].slice(0, 4);
  }
  return hit;
}

// Prøver flere punkter og velger den dypeste minibroten, innenfor en tidsramme.
function dive(q) {
  const began = performance.now();
  let best = null, tried = 0;
  for (const [re, im] of q.points) {
    // Nukleusen er gjerne dobbelt så dyp som utsnittet; øk presisjonen ved behov.
    let p = Math.min(BITS, Math.ceil(-2.6 * Math.log2(q.radius)) + 160);
    const period = findPeriod(rescale(re, p), rescale(im, p), q.radius, p, q.maxIter);
    if (period < 3) continue;
    let n = nucleus(rescale(re, p), rescale(im, p), period, p, q.radius * 4);
    if (n && Math.ceil(-Math.log2(n.size)) + 110 > p && p < BITS) {
      const r = Math.min(BITS, Math.ceil(-Math.log2(n.size)) + 110), shift = BigInt(r - p);
      n = nucleus(n.cr << shift, n.ci << shift, period, r); p = r;
    }
    if (!n || !(n.size < q.radius * .4) || n.size < q.minimum) continue;
    if (!best || n.size < best.size) best = {re: n.cr << BigInt(BITS - p), im: n.ci << BigInt(BITS - p), size: n.size, period};
    if ((n.size < q.radius * .05 && ++tried >= 8) || performance.now() - began > 900) break;
  }
  return best;
}

onmessage = ({data: q}) => {
  try {
    if (q.type === 'reference') {
      const {ref, p, maxIter} = orbitFor(q), bla = q.bla ? buildBLA(ref, q.cmax, 2 ** -22) : null;
      const packed = pack(ref, bla, q.extended);
      postMessage({type: 'reference', id: q.id, p, maxIter, ended: ref.ends.every(e => e[0] < maxIter), critical: ref.critical, ...packed},
        [packed.orbit.buffer, ...(packed.table ? [packed.table.buffer] : [])]);
    } else if (q.type === 'dive') postMessage({type: 'dive', id: q.id, found: dive(q)});
    else if (q.type === 'tile') {
      const {ref} = orbitFor(q), bla = q.step < 1e-9 ? buildCached(q, ref) : null;
      const n = q.w * q.h, nu = new Float32Array(n), slope = new Float32Array(n), angle = new Float32Array(n);
      for (let y = 0, i = 0; y < q.h; y++) for (let x = 0; x < q.w; x++, i++) {
        const v = pixel(ref, bla, (q.offX + q.x + x + .5) * q.step, (q.offY + q.y + y + .5) * q.step * q.flip, q.step, q.maxIter);
        nu[i] = v[0]; slope[i] = v[1]; angle[i] = v[2] * q.flip;
      }
      postMessage({type: 'tile', id: q.id, x: q.x, y: q.y, w: q.w, h: q.h, nu, slope, angle}, [nu.buffer, slope.buffer, angle.buffer]);
    }
  } catch (error) { postMessage({type: 'error', id: q.id, message: error.message}); }
};

let blaKey = '', blaTable = null;
function buildCached(q, ref) {
  const key = q.re + ',' + q.im + ',' + q.cmax;
  if (key !== blaKey) { blaKey = key; blaTable = buildBLA(ref, q.cmax, 1e-13); }
  return blaTable;
}
