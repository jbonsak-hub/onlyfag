// Presisjonsregning for fraktalsiden: fastkommatall (BigInt), referansebaner,
// lineære snarveier (BLA) og nukleussøk. Brukes av hovedtråden, arbeideren og testene.

export const BITS = 1200;            // fastkommapresisjon for posisjoner
export const MIN_SPAN = 1e-280;
export const FORMULAS = ['mandelbrot', 'ship', 'feather', 'julia'];
export const ESCAPE2 = {mandelbrot: 1e6, ship: 1e6, julia: 1e6, feather: 60};

const f64 = new Float64Array(1), u64 = new BigUint64Array(f64.buffer);

// Desimaltall som tekst -> fastkomma
export function parse(text, p = BITS) {
  const s = String(text).trim();
  if (s.length > 1600 || !/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(s)) throw Error('Ugyldig desimaltall');
  let [m, e = '0'] = s.toLowerCase().split('e');
  const negative = m[0] === '-';
  m = m.replace(/^[-+]/, '');
  const [a, b = ''] = m.split('.');
  const ex = Number(e) - b.length;
  if (!Number.isSafeInteger(ex) || Math.abs(ex) > 1500) throw Error('Eksponenten er utenfor støttet område');
  let n = BigInt((a || '0') + b);
  const one = 1n << BigInt(p);
  n = ex >= 0 ? n * 10n ** BigInt(ex) * one : n * one / 10n ** BigInt(-ex);
  return negative ? -n : n;
}

// Eksakt omregning fra flyttall
export function fromNum(x, p = BITS) {
  if (!x || !Number.isFinite(x)) return 0n;
  f64[0] = Math.abs(x);
  const raw = u64[0], e = Number(raw >> 52n);
  const m = (raw & 0xfffffffffffffn) | (e ? 0x10000000000000n : 0n);
  const shift = (e || 1) - 1075 + p;
  const n = shift >= 0 ? m << BigInt(shift) : m >> BigInt(-shift);
  return x < 0 ? -n : n;
}

export function toNum(n, p = BITS) {
  if (!n) return 0;
  const a = n < 0n ? -n : n;
  const shift = Math.max(0, a.toString(16).length * 4 - 60);
  const v = Number(a >> BigInt(shift)) * 2 ** (shift - p);
  return n < 0n ? -v : v;
}

export function decimal(n, digits, p = BITS) {
  const negative = n < 0n;
  if (negative) n = -n;
  const one = 1n << BigInt(p), q = (n * 10n ** BigInt(digits) + one / 2n) / one;
  const s = q.toString().padStart(digits + 1, '0'), b = s.slice(-digits).replace(/0+$/, '');
  return (negative && q ? '-' : '') + s.slice(0, -digits) + (b ? '.' + b : '');
}

export const rescale = (n, p) => n >> BigInt(BITS - p);
export const precisionFor = step => Math.min(BITS, Math.max(128, Math.ceil(-Math.log2(step)) + 72));

// ---------------------------------------------------------------- referansebane

// Én bane fra (x, y). Stopper ved flukt, ved maxIter eller når banen har falt
// inn i en tiltrekkende syklus (loop = indeksen den kan hoppe tilbake til).
function segment(formula, x, y, cr, ci, p, maxIter, loops = true) {
  const pb = BigInt(p), fine = BigInt(Math.max(0, p - 60)), fineScale = 2 ** -(p - Number(fine));
  const ship = formula === 'ship', feather = formula === 'feather';
  const limit = ESCAPE2[formula], one = 1n << pb;
  const fast = n => {
    const v = Number(n >> fine) * fineScale;
    return Math.abs(v) > 1e-6 ? v : toNum(n, p);
  };
  let out = new Float64Array(2 * Math.min(maxIter + 1, 4096));
  let fx = fast(x), fy = fast(y), bx = x, by = y;
  out[0] = fx; out[1] = fy;
  let n = 0, loop = -1, sx = fx, sy = fy, sn = 0, next = 16, check = null;
  const gap = (a, b, c, d) => { const u = a > c ? a - c : c - a, v = b > d ? b - d : d - b; return u > v ? u : v; };
  while (n < maxIter) {
    if (feather) {
      const xx = (x * x) >> pb, yy = (y * y) >> pb;
      const zr = (x * (xx - 3n * yy)) >> pb, zi = (y * (3n * xx - yy)) >> pb, br = one + xx, bi = yy;
      const den = (br * br + bi * bi) >> pb;
      x = (zr * br + zi * bi) / den + cr;
      y = (zi * br - zr * bi) / den + ci;
    } else {
      const xx = x * x, yy = y * y;
      let xy = (x * y) >> (pb - 1n);
      if (ship && xy < 0n) xy = -xy;
      x = ((xx - yy) >> pb) + cr;
      y = xy + ci;
    }
    n++;
    if (2 * n + 1 >= out.length) {
      const bigger = new Float64Array(Math.min(2 * (maxIter + 1), out.length * 2));
      bigger.set(out); out = bigger;
    }
    fx = fast(x); fy = fast(y);
    out[2 * n] = fx; out[2 * n + 1] = fy;
    if (fx * fx + fy * fy > limit) break;
    if (ship || feather || !loops) continue;
    // En bane som bare passerer tett forbi, kan ligne en syklus i mange omløp.
    // Avstanden må krympe helt ned til siste bit før banen gjentas.
    if (check) {
      if (n === check.at) {
        const d = gap(x, y, check.x, check.y);
        if (d <= 4n) { loop = n - check.length; break; }
        if (d >= check.gap) check = null;
        else { check.x = x; check.y = y; check.gap = d; check.at += check.length; }
      }
    } else if (Math.abs(fx - sx) <= 4e-16 * Math.abs(sx) && Math.abs(fy - sy) <= 4e-16 * Math.abs(sy) + 1e-300) {
      check = {x, y, gap: gap(x, y, bx, by), length: n - sn, at: 2 * n - sn};
    }
    if (!check && n >= next) { sx = fx; sy = fy; bx = x; by = y; sn = n; next = Math.ceil(next * 1.5); }
  }
  return {values: out.slice(0, 2 * n + 2), last: n, loop, escaped: fx * fx + fy * fy > limit};
}

// Referansen for et utsnitt. Julia bruker to baner etter hverandre: fra
// midtpunktet, og den kritiske banen fra 0 som piksler flyttes over på.
export function reference({formula, cr, ci, juliaRe = 0, juliaIm = 0, p, maxIter, period = 0}) {
  const julia = formula === 'julia';
  if (!julia) {
    const s = segment(formula, 0n, 0n, cr, ci, p, period || maxIter);
    const ends = [[s.last, period ? -1 : s.loop]];
    return {formula, orbit: s.values, ends, start: 0, critical: 0, maxIter, escaped: s.escaped, period};
  }
  const jr = fromNum(juliaRe, p), ji = fromNum(juliaIm, p);
  const a = segment(formula, cr, ci, jr, ji, p, maxIter), b = segment(formula, 0n, 0n, jr, ji, p, maxIter);
  const orbit = new Float64Array(a.values.length + b.values.length);
  orbit.set(a.values); orbit.set(b.values, a.values.length);
  const at = a.last + 1;
  return {formula, orbit, start: 0, critical: at, maxIter, escaped: a.escaped,
    ends: [[a.last, a.loop], [at + b.last, b.loop < 0 ? -1 : at + b.loop]]};
}

// ---------------------------------------------------------------- lineære snarveier

// Nivå l dekker 2^l steg fra indeks k*2^l + 1. Hver post: A, B (komplekse) og radius.
export function buildBLA(ref, cmax, eps) {
  const o = ref.orbit, total = o.length / 2, n = total - 1;
  if (n < 4 || (ref.formula !== 'mandelbrot' && ref.formula !== 'julia')) return null;
  const b1 = ref.formula === 'julia' ? 0 : 1, stops = new Set(ref.ends.map(e => e[0]));
  let M = 4; while (M < n) M *= 2;
  let prev = new Float64Array(5 * n);
  for (let j = 0; j < n; j++) {
    const m = j + 1, x = o[2 * m], y = o[2 * m + 1], k = 5 * j, z = Math.hypot(x, y);
    prev[k] = 2 * x; prev[k + 1] = 2 * y; prev[k + 2] = b1;
    prev[k + 4] = stops.has(m) || m >= n || z > 4 ? 0 : eps * 2 * z;
  }
  const levels = [];
  while (prev.length >= 10) {
    const count = Math.floor(prev.length / 10), next = new Float64Array(5 * count);
    let any = false;
    for (let j = 0; j < count; j++) {
      const x = 10 * j, y = x + 5, k = 5 * j;
      const ar = prev[x], ai = prev[x + 1], br = prev[x + 2], bi = prev[x + 3], cr = prev[y], ci = prev[y + 1];
      next[k] = cr * ar - ci * ai; next[k + 1] = cr * ai + ci * ar;
      next[k + 2] = cr * br - ci * bi + prev[y + 2]; next[k + 3] = cr * bi + ci * br + prev[y + 3];
      const r = Math.min(prev[x + 4], (prev[y + 4] - Math.hypot(br, bi) * cmax) / Math.hypot(ar, ai));
      if (r > 0 && r < Infinity) { next[k + 4] = r; any = true; }
    }
    if (!any) break;
    levels.push(next); prev = next;
  }
  return levels.length ? {levels, M, cmax} : null;
}

// ---------------------------------------------------------------- pakking til GPU

export const END = 1e5;              // markør i banen: her slutter eller gjentas den
export const TEX_W = 2048;
const TINY = 2 ** -40;
const rows = n => Math.max(1, Math.ceil(n / TEX_W));
function split(x, y) {               // felles eksponent for et komplekst tall
  const a = Math.max(Math.abs(x), Math.abs(y));
  if (!(a > 0)) return [0, 0, -2000];
  const e = Math.floor(Math.log2(a));
  // To halve skaleringer holder oss unna subnormale tall.
  const h = Math.trunc(-e / 2), s = 2 ** h, t = 2 ** (-e - h);
  return [x * s * t, y * s * t, e];
}

export function pack(ref, bla, extended) {
  const o = ref.orbit, n = o.length / 2, orbit = new Float32Array(4 * TEX_W * rows(n));
  const first = bla?.levels[0];
  for (let m = 0; m < n; m++) {
    const k = 4 * m, x = o[2 * m], y = o[2 * m + 1];
    let r = 0;
    if (first && m >= 1 && !((m - 1) & 1)) r = first[5 * ((m - 1) >> 1) + 4] || 0;
    orbit[k] = x; orbit[k + 1] = y;
    orbit[k + 2] = extended ? (r > 0 ? Math.log2(r) : -9e4) : r;
    if (extended && Math.max(Math.abs(x), Math.abs(y)) < TINY) {
      const [mx, my, e] = split(x, y);
      orbit[k] = mx; orbit[k + 1] = my; orbit[k + 3] = e;
    }
  }
  for (const [last, loop] of ref.ends) orbit[4 * last + 2] = -(END + loop + 2);
  let table = null;
  if (bla) {
    const M = bla.M;
    table = new Float32Array(4 * TEX_W * rows(2 * M));
    if (extended) for (let i = 1; i < 2 * M; i += 2) table[4 * i] = -9e4;
    bla.levels.forEach((level, index) => {
      const base = M - (M >> index);
      for (let j = 0; j < level.length / 5; j++) {
        const s = 5 * j, k = 8 * (base + j), r = level[s + 4];
        if (!(r > 0)) continue;
        if (extended) {
          const a = split(level[s], level[s + 1]), b = split(level[s + 2], level[s + 3]);
          table.set([a[0], a[1], b[0], b[1], Math.log2(r), a[2], b[2], 0], k);
        } else table.set([level[s], level[s + 1], level[s + 2], level[s + 3], r, 0, 0, 0], k);
      }
    });
  }
  return {orbit, rows: rows(n), length: n, table, tableRows: bla ? rows(2 * bla.M) : 0, M: bla?.M || 0, levels: bla?.levels.length || 0};
}

// ---------------------------------------------------------------- CPU-utregning (f64)

const smooth = (n, r2) => n + 1 - Math.log2(.5 * Math.log(r2));
function finish(formula, n, x, y, gx, gy, previous) {
  // gx, gy: gradienten til |z| per piksel. Resultat: glatt iterasjonstall,
  // log2 av endringen per piksel, og retningen bort fra mengden.
  const r2 = x * x + y * y, r = Math.sqrt(r2), g = Math.hypot(gx, gy);
  let nu, slope;
  if (formula === 'feather') {
    const R = Math.sqrt(ESCAPE2.feather), a = Math.log(Math.max(previous, 1e-9)), b = Math.log(r);
    nu = n - 1 + Math.max(0, Math.min(1, (Math.log(R) - a) / (b - a || 1)));
    slope = .012 * g / (r * Math.max(b - a, 1e-3));
  } else { nu = smooth(n, r2); slope = g / (r * Math.log(r) * Math.LN2); }
  return [Math.max(nu, 1e-6), Math.log2(Math.max(slope, 1e-30)), Math.atan2(gy, gx)];
}

// Perturbasjon i f64 med omplassering av referansen. dx, dy er avstanden til
// referansen; step er pikselbredden og bare et mål for den deriverte.
export function pixel(ref, bla, dx, dy, step, maxIter) {
  const {formula, orbit: o} = ref, limit = ESCAPE2[formula];
  const julia = formula === 'julia', ship = formula === 'ship', feather = formula === 'feather', conformal = !ship && !feather;
  const jump = new Map(ref.ends);
  let x = julia ? dx : 0, y = julia ? dy : 0, m = ref.start, n = 0, previous = 0;
  const cx = julia ? 0 : dx, cy = julia ? 0 : dy, add = julia ? 0 : step;
  let a = julia ? step : 0, b = 0, c = 0, d = 0; // dz: a+ib, ellers rad (a, b) og (c, d)
  let sx = NaN, sy = NaN, sm = -1, next = 32;
  while (n < maxIter) {
    let skipped = 0;
    if (bla && m >= 1) {
      const t = m - 1, mag = Math.max(Math.abs(x), Math.abs(y));
      const top = Math.min(bla.levels.length, t ? 31 - Math.clz32(t & -t) : 31);
      let best = 0;
      for (let l = 1; l <= top; l++) { const e = bla.levels[l - 1], k = 5 * (t >> l); if (!(e[k + 4] > mag)) break; best = l; }
      if (best) {
        const e = bla.levels[best - 1], k = 5 * (t >> best), ar = e[k], ai = e[k + 1], br = e[k + 2], bi = e[k + 3];
        const nx = ar * x - ai * y + br * cx - bi * cy; y = ar * y + ai * x + br * cy + bi * cx; x = nx;
        const na = ar * a - ai * b + br * add; b = ar * b + ai * a + bi * add; a = na;
        skipped = 1 << best;
      }
    }
    if (skipped) { m += skipped; n += skipped; } else {
      const X = o[2 * m], Y = o[2 * m + 1], zx = X + x, zy = Y + y;
      previous = Math.hypot(zx, zy);
      if (conformal) {
        const na = 2 * (zx * a - zy * b) + add; b = 2 * (zx * b + zy * a); a = na;
        const px = 2 * X + x, py = 2 * Y + y, nx = px * x - py * y + cx; y = px * y + py * x + cy; x = nx;
      } else if (ship) {
        const s = zx * zy < 0 ? -2 : 2, na = 2 * (zx * a - zy * c) + add, nb = 2 * (zx * b - zy * d);
        c = s * (zx * c + zy * a); d = s * (zx * d + zy * b) + add; a = na; b = nb;
        const nx = (2 * X + x) * x - (2 * Y + y) * y + cx, k = X * Y, e = X * y + Y * x + x * y;
        y = 2 * (k >= 0 ? (k + e >= 0 ? e : -2 * k - e) : (k + e > 0 ? 2 * k + e : -e)) + cy; x = nx;
      } else {
        const f = featherStep(X, Y, x, y, x, y);
        const g = featherStep(zx, zy, 0, 0, a, c), h = featherStep(zx, zy, 0, 0, b, d);
        a = g[0] + add; c = g[1]; b = h[0]; d = h[1] + add;
        x = f[0] + cx; y = f[1] + cy;
      }
      m++; n++;
    }
    const X = o[2 * m], Y = o[2 * m + 1], zx = X + x, zy = Y + y, r2 = zx * zx + zy * zy;
    if (r2 > limit) {
      const r = Math.sqrt(r2);
      return conformal ? finish(formula, n, zx, zy, (zx * a + zy * b) / r, (zy * a - zx * b) / r, previous)
        : finish(formula, n, zx, zy, (zx * a + zy * c) / r, (zx * b + zy * d) / r, previous);
    }
    if (r2 !== r2) return [-1, 0, 0];
    const end = jump.get(m);
    if (end >= 0) m = end;
    else if (end === -1 || Math.max(Math.abs(zx), Math.abs(zy)) < Math.max(Math.abs(x), Math.abs(y))) { x = zx; y = zy; m = ref.critical; }
    if (x === sx && y === sy && m === sm) return [-1, 0, 0];
    if (n >= next) { sx = x; sy = y; sm = m; next = Math.ceil(n * 1.5); }
  }
  return [-1, 0, 0];
}

// Endringen i z^3/(1 + z⊙z) når Z flyttes med (dx, dy); (tx, ty) er samme flytting
// i en egen skala, slik at uttrykket kan brukes også for uendelig små steg.
export function featherStep(X, Y, dx, dy, tx, ty) {
  const zr = X * (X * X - 3 * Y * Y), zi = Y * (3 * X * X - Y * Y), br = 1 + X * X, bi = Y * Y;
  const qr = 3 * (X * X - Y * Y) + 3 * (X * dx - Y * dy) + dx * dx - dy * dy, qi = 6 * X * Y + 3 * (X * dy + Y * dx) + 2 * dx * dy;
  const nr = qr * tx - qi * ty, ni = qr * ty + qi * tx, er = (2 * X + dx) * tx, ei = (2 * Y + dy) * ty;
  const ar = nr * br - ni * bi - (zr * er - zi * ei), ai = nr * bi + ni * br - (zr * ei + zi * er);
  const fr = br + (2 * X + dx) * dx, fi = bi + (2 * Y + dy) * dy, gr = br * fr - bi * fi, gi = br * fi + bi * fr, q = gr * gr + gi * gi;
  return [(ar * gr + ai * gi) / q, (ai * gr - ar * gi) / q];
}

// Fasit med fastkommatall for hvert eneste steg, uten snarveier. Brukt i testene.
export function exact(formula, cr, ci, maxIter, p, juliaRe = 0, juliaIm = 0) {
  const s = formula === 'julia' ? segment(formula, cr, ci, fromNum(juliaRe, p), fromNum(juliaIm, p), p, maxIter, false) : segment(formula, 0n, 0n, cr, ci, p, maxIter, false);
  if (!s.escaped) return -1;
  const n = s.last, x = s.values[2 * n], y = s.values[2 * n + 1];
  return finish(formula, n, x, y, 1, 0, Math.hypot(s.values[2 * n - 2], s.values[2 * n - 1]))[0];
}

// ---------------------------------------------------------------- minibroter

// Laveste periode for en nukleus i skiven rundt c med gitt radius. Den deriverte
// kan bli større enn f64 rommer, så den bærer sin egen eksponent.
export function findPeriod(cr, ci, radius, p, maxIter) {
  const s = segment('mandelbrot', 0n, 0n, cr, ci, p, maxIter), o = s.values;
  let dx = 0, dy = 0, e = 0;
  const lr = Math.log2(radius);
  for (let n = 1; n <= s.last; n++) {
    const X = o[2 * n - 2], Y = o[2 * n - 1], nx = 2 * (X * dx - Y * dy) + 2 ** -e;
    dy = 2 * (X * dy + Y * dx); dx = nx;
    const a = Math.max(Math.abs(dx), Math.abs(dy));
    if (a > 1e100) { dx *= 2 ** -300; dy *= 2 ** -300; e += 300; }
    const z = Math.hypot(o[2 * n], o[2 * n + 1]);
    if (z > 4) return 0;
    if (Math.log2(z + 1e-300) < lr + Math.log2(Math.hypot(dx, dy) + 1e-300) + e) return n;
  }
  return 0;
}

// Newtons metode mot nukleusen. Returnerer midtpunkt og størrelse, eller null.
export function nucleus(cr, ci, period, p, limit) {
  const pb = BigInt(p), startR = cr, startI = ci;
  let lastStep = Infinity;
  for (let k = 0; k < 60; k++) {
    let x = 0n, y = 0n, dx = 0, dy = 0, e = 0;
    for (let n = 0; n < period; n++) {
      const X = toNum(x, p), Y = toNum(y, p), nx = 2 * (X * dx - Y * dy) + 2 ** -e;
      dy = 2 * (X * dy + Y * dx); dx = nx;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 1e100) { dx *= 2 ** -300; dy *= 2 ** -300; e += 300; }
      const xx = x * x, yy = y * y, xy = (x * y) >> (pb - 1n);
      x = ((xx - yy) >> pb) + cr; y = xy + ci;
      if (Math.abs(X) + Math.abs(Y) > 10) return null;
    }
    const X = toNum(x, p), Y = toNum(y, p), q = dx * dx + dy * dy;
    const sx = (X * dx + Y * dy) / q * 2 ** -e, sy = (Y * dx - X * dy) / q * 2 ** -e, size = Math.hypot(sx, sy);
    if (!Number.isFinite(size)) return null;
    cr -= fromNum(sx, p); ci -= fromNum(sy, p);
    if (limit && Math.hypot(toNum(cr - startR, p), toNum(ci - startI, p)) > limit) return null;
    if (size < 2 ** (12 - p) || (size >= lastStep && size < 2 ** (40 - p))) return {cr, ci, ...nucleusSize(cr, ci, period, p)};
    lastStep = size;
  }
  return null;
}

// Størrelse og dreining: 1/(β λ²), der λ er produktet av 2z rundt syklusen.
function nucleusSize(cr, ci, period, p) {
  const o = segment('mandelbrot', 0n, 0n, cr, ci, p, period).values;
  let lx = 1, ly = 0, le = 0, bx = 1, by = 0;
  for (let n = 1; n < period; n++) {
    const X = 2 * o[2 * n], Y = 2 * o[2 * n + 1], nx = lx * X - ly * Y;
    ly = lx * Y + ly * X; lx = nx;
    const a = Math.max(Math.abs(lx), Math.abs(ly));
    if (a > 1e100) { lx *= 2 ** -300; ly *= 2 ** -300; le += 300; } else if (a < 1e-100) { lx *= 2 ** 300; ly *= 2 ** 300; le -= 300; }
    const q = lx * lx + ly * ly, s = 2 ** -le;
    if (Number.isFinite(s)) { bx += lx / q * s; by -= ly / q * s; }
  }
  const x2 = lx * lx - ly * ly, y2 = 2 * lx * ly, dx = bx * x2 - by * y2, dy = bx * y2 + by * x2;
  return {size: 2 ** (-Math.log2(Math.hypot(dx, dy)) - 2 * le), angle: -Math.atan2(dy, dx), period};
}
