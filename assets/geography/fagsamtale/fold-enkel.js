/* Blokka tegnet med vanlige flater, for nettlesere uten WebGL 2. Formen og fargene er de samme som i fold-gl.js, men uten skog, skygger og bekkedaler. */
import { FORM, klem, mix } from './fold-form.js?v=1';
const { B: DYP, bunn, hard } = FORM, NX = 76, NY = 30, LEIRE = [134, 152, 164], HARDT = [234, 186, 92], ELDST = [112, 104, 121], KALK = [176, 169, 163], SKOG = [70, 104, 58], ENG = [152, 172, 104], HAV = [78, 158, 192];
const bland = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), rgb = (f, l = 1) => `rgb(${f.map(v => Math.round(klem(v * l, 0, 255))).join()})`;
/** c: tegneflata, v: tilstanden, F: formen fra form(), K: kameraet fra kamera(). */
export function enkel(c, v, F, K) {
  const X = Array.from({ length: NX + 1 }, (_, i) => mix(F.a, F.b, i / NX)), Y = Array.from({ length: NY + 1 }, (_, j) => j / NY * DYP), L = Y.map(y => X.map(x => { const l = F.land(x, y); return { ...l, x, y, z: Math.max(l.h, v.hav), h2: hard / l.q.c }; }));
  const flate = (P, f) => { c.beginPath(); P.forEach((p, i) => { const q = K.pro(...p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fillStyle = c.strokeStyle = f; c.lineWidth = .8; c.fill(); c.stroke(); };
  const stein = (z, p) => { const d = z - p.q.z; return d > p.h2 ? LEIRE : d > -p.h2 ? HARDT : ELDST; };
  c.save(); c.lineJoin = 'round';
  const skygge = [[F.a - .5, -.5, bunn], [F.b + .5, -.5, bunn], [F.b + .5, DYP + .5, bunn], [F.a - .5, DYP + .5, bunn]]; flate(skygge, 'rgba(20,34,46,.10)');
  for (let j = NY - 1; j >= 0; j--) for (let i = 0; i < NX; i++) { // landet, bakerst først
    const a = L[j][i], b = L[j][i + 1], d = L[j + 1][i + 1], e = L[j + 1][i], m = { ...a, h: (a.h + d.h) / 2 }, dx = (b.h - a.h) / (X[1] - X[0]), dy = (e.h - a.h) / (Y[1] - Y[0]), n = Math.hypot(dx, dy, 1), lys = .62 + .48 * klem((dx * .5 * (K.oye[0] > 0 ? 1 : -1) + dy * .3 + .75) / n / .9);
    if (m.h < v.hav) flate([a, b, d, e].map(p => [p.x, p.y, v.hav]), rgb(bland(HAV, [150, 208, 216], Math.exp(-(v.hav - m.h) * 6)))); else { const gronn = bland(ENG, SKOG, klem(a.aas * 1.6)), f = stein(m.h, a), g = v.gro * (f === HARDT && a.aas > .8 ? .25 : 1); flate([a, b, d, e].map(p => [p.x, p.y, p.z]), rgb(bland(f, gronn, g), lys)); }
  }
  const side = (A, l) => { for (let i = 0; i < A.length - 1; i++) { // veggene, lag for lag
    const p = A[i], q = A[i + 1], ved = (r, n) => Math.min(r.h, n > 1 ? 99 : n > -1.2 ? r.q.z + n * r.h2 : mix(r.q.z - r.h2, bunn, -n - 1)), trinn = [[-2, ELDST], [-1.5, KALK], [-1.3, ELDST], [-1, HARDT], [1, LEIRE], [2]];
    for (let k = 0; k < 5; k++) { const [u, f] = trinn[k], o = trinn[k + 1][0]; if (ved(p, o) > ved(p, u) + 1e-3 || ved(q, o) > ved(q, u) + 1e-3) flate([[p.x, p.y, ved(p, u)], [q.x, q.y, ved(q, u)], [q.x, q.y, ved(q, o)], [p.x, p.y, ved(p, o)]], rgb(f, l)); }
    if (v.hav > Math.min(p.h, q.h)) flate([[p.x, p.y, p.h], [q.x, q.y, q.h], [q.x, q.y, Math.max(q.h, v.hav)], [p.x, p.y, Math.max(p.h, v.hav)]], rgb(HAV, l * 1.05));
  } };
  side(L.map(r => r[K.oye[0] > 0 ? NX : 0]), .74); side(L[0], 1);
  if (v.spok > .02) for (let i = 0; i < NX; i++) { const p = L[0][i], q = L[0][i + 1], o = r => Math.max(r.h, r.q.z + r.h2), u = r => Math.max(r.h, r.q.z - r.h2); if (o(p) > p.h + .02 && o(q) > q.h + .02) flate([[p.x, 0, u(p)], [q.x, 0, u(q)], [q.x, 0, o(q)], [p.x, 0, o(p)]], `rgba(226,170,76,${.34 * v.spok})`); } // det som er slitt bort
  c.restore();
}
