/* Et stykke av Nordsjøen i snitt, fra Statfjord i vest til Troll i øst: omtrent 120 km bredt og 10 km dypt.
   Høydene er tegnet fire ganger for store, og sanden og det svarte slammet er tegnet tre ganger for tykke.
   Alt regnes ut fra delta (0–1), sand (0–1), strekk (0–1), slam (0–1) og t (millioner år etter at slammet la seg, 0–145). */
import { Blokk, bl, klem, klokke, myk, ru, rutenett } from '../blokk3d/blokk.js?v=2';
import { THREE } from '../blokk3d/motor.js?v=2';
import { fro } from '../blokk3d/roeyk.js?v=2';
const mobil = innerWidth < 700, C = h => new THREE.Color(h);
export const L = 560, B = 236, KM = 18, DYP = 186, SLUTT = 145;
const BRATT = 4.4, SAND = 16, TRIAS = 52, N = 700, X0 = -340, DX = 680 / (N - 1);

/* Forkastningene: sted før (a) og etter (b) strekkingen, og om de heller mot høyre (1) eller venstre (-1) */
const F = [{ a: -166, b: -192, r: 1 }, { a: -80, b: -94, r: 1 }, { a: -14, b: -16, r: 1 }, { a: 54, b: 64, r: -1 }, { a: 148, b: 172, r: -1 }];
/* Blokkene: y er høyden ved forkastningen de henger på (nummer f), h er hellingen, u hvor langt de glir */
const BL = [{ f: 0, y: 2, h: .27, u: -24 }, { f: 1, y: 4, h: .3, u: -18 }, { f: 1, y: -39, h: -.03, u: -8 }, { f: 2, y: -46, h: .03, u: 4 }, { f: 3, y: -2, h: -.27, u: 14 }, { f: 4, y: 4, h: -.2, u: 23 }];
const synk = rutenett(x => x < -94 ? bl(44, 47, myk(-340, -94, x)) : x < -14 ? bl(47, 52, myk(-94, -14, x)) : x < 64 ? bl(52, 45, myk(-14, 64, x)) : bl(45, 30, myk(112, 215, x)), X0, -X0, 0, 1, N, 2);

/* Elvene i deltaet: en hovedelv fra sør og en fra Norge i øst, som deler seg igjen og igjen */
function elver() {
  const P = [], gren = (x, z, v, b, n, fr) => { const k = Math.round((n ? 16 : 22) * (.8 + .5 * fro(fr))); for (let i = 0; i < k; i++) { const s = (n < 3 ? .5 : .34) * Math.sin(i * .36 + fr * 9); x += Math.sin(v + s) * 3; z -= Math.cos(v + s) * 3; P.push([x, z, b * (1 - .2 * i / k)]); if (z < -B - 8 || x < -L / 2 - 8) return; } if (n < 4) for (const d of [-1, 1]) gren(x, z, v + d * (.28 + .26 * fro(fr * 7 + d)), b * .74, n + 1, fr * 2.3 + d * 1.7 + 3.1); };
  gren(92, 9, -.6, 9, 0, 1.3); gren(290, -54, -1.15, 6.6, 0, 4.1); gren(-108, 8, -.5, 5, 2, 7.7); return P;
}
/* Kart over deltaet: avstand til nærmeste elvekant (r), når land bygges her (g), hvor sumpete det er (b) og litt støy (a) */
function kart(n = 448, m = 190) {
  const P = elver(), D = new Float32Array(n * m * 4), H = new Uint16Array(n * m * 4), half = THREE.DataUtils.toHalfFloat;
  for (let j = 0, k = 0; j < m; j++) { const z = -B + B * j / (m - 1); for (let i = 0; i < n; i++, k += 4) { const x = -L / 2 + L * i / (n - 1); let d = 1e9; for (const p of P) { const a = p[0] - x, c = p[1] - z, q = a * a + c * c; if (q < (d + 5) * (d + 5)) { const w = Math.sqrt(q) - p[2] / 2; if (w < d) d = w; } } D[k] = Math.min(d, 60); D[k + 1] = -z / 250 + (L / 2 - x) / L * .44 + .1 * (ru(x * .016 + 2, z * .02, 3) - .5) - .16 * Math.exp(-((Math.max(0, d) / 14) ** 2)) - .03; D[k + 2] = ru(x * .035 + 7, z * .05 + 3, 3); D[k + 3] = ru(x * .09 + 1, z * .09); } }
  for (let i = 0; i < D.length; i++) H[i] = half(D[i]); const T = new THREE.DataTexture(H, n, m, THREE.RGBAFormat, THREE.HalfFloatType); T.minFilter = T.magFilter = THREE.LinearFilter; T.needsUpdate = true; return { D, n, m, T };
}
const bytt = (s, a, b) => { if (!s.includes(a)) console.warn('Nordsjøen: fant ikke «' + a.slice(0, 30) + '» i skyggeleggeren'); return s.replace(a, () => b); };

export function nordsjoblokk() {
  const E = kart(), R = Array.from({ length: 12 }, () => new Float32Array(N)), ned = new Float32Array(N), bunn = new Float32Array(N), U0 = new Float32Array(N);
  const stoy = rutenett((x, z) => ru(x * .03 + 5, z * .035 + 2), -L / 2, L / 2, -B, 0, 220, 100), rygg = rutenett((x, z) => ru(x * .02 + 9, z * .045 + 4, 3), X0, -X0, -B, 0, 160, 100);
  let eA = 0, eD = 0; const hent = (x, z) => { const { D, n, m } = E, a = klem((x + L / 2) / L) * (n - 1.001), c = klem(1 + z / B) * (m - 1.001), p = a | 0, q = c | 0, u = a - p, v = c - q, k = 4 * (q * n + p), r = 4 * n; eD = (D[k] * (1 - u) + D[k + 4] * u) * (1 - v) + (D[k + r] * (1 - u) + D[k + r + 4] * u) * v; eA = (D[k + 1] * (1 - u) + D[k + 5] * u) * (1 - v) + (D[k + r + 1] * (1 - u) + D[k + r + 5] * u) * v; };
  const les = (A, x) => { const k = klem((x - X0) / DX, 0, N - 1.001), i = k | 0, u = k - i; return A[i] * (1 - u) + A[i + 1] * u; };

  /* Hvor de gamle overflatene ligger etter strekkingen, og hvor langt de er begravd */
  const f = F.map(() => ({ x: 0, y: 0 })); let sE = 0;
  const linje = (k, x) => { const q = BL[k]; return sE * (q.y + q.h * (x - f[q.f].x)); };
  const kast = (x, v, h, k) => { const q = F[k].r, g = f[k]; return x <= g.x + q * (g.y - v) / BRATT ? v : x >= g.x + q * (g.y - h) / BRATT ? h : g.y - q * BRATT * (x - g.x); };
  const slamtykk = (k, x) => { const w = k === 2 || k === 3 ? 1 : k === 0 ? klem((f[0].x - x) / 92) : k === 1 ? klem((f[1].x - x) / 98) : k === 4 ? klem((x - f[3].x) / 108) : klem((x - f[4].x) / 108); return 1.8 + 10.6 * myk(.08, 1, w); };
  const G = [x => -52 - 7 * klokke(x, -14, 80) + 20 * myk(90, 190, x), x => -38 - 5 * klokke(x, -14, 90) + 13 * myk(90, 190, x), x => -28 - 4 * klokke(x, -14, 110) + 7 * myk(90, 190, x), x => -17.5 - 2.5 * klokke(x, -14, 120) + 2.5 * myk(90, 190, x)], TETT = [.7, .92, .98, 1], TID = [[0, .2], [.2, .42], [.42, .62], [.62, .84], [.84, 1]];
  const havbunn = x => -6.5 - 1.6 * myk(-60, 260, x), H = [0, 0, 0, 0, 0, 0], th = [0, 0, 0, 0, 0];
  function tabeller(s) {
    sE = s.strekk; const e = myk(0, 1, s.strekk), u = s.t / SLUTT, fyll = myk(0, .34, u), tyk = SAND * s.sand, ta = Math.min(tyk, SAND / 3), tb = Math.min(tyk, SAND * 2 / 3); F.forEach((q, k) => { f[k].x = bl(q.a, q.b, e); }); F.forEach((q, k) => { f[k].y = linje(q.r > 0 ? k : k + 1, f[k].x); });
    for (let i = 0; i < N; i++) {
      const x = X0 + i * DX, h0 = linje(0, x); let uk = BL[0].u; H[0] = h0 + slamtykk(0, x) * s.slam; H[1] = h0; H[2] = h0 - tyk + tb; H[3] = h0 - tyk + ta; H[4] = h0 - tyk; H[5] = h0 - tyk - TRIAS;
      for (let k = 0; k < F.length; k++) { const h = linje(k + 1, x); H[0] = kast(x, H[0], h + slamtykk(k + 1, x) * s.slam, k); H[1] = kast(x, H[1], h, k); H[2] = kast(x, H[2], h - tyk + tb, k); H[3] = kast(x, H[3], h - tyk + ta, k); H[4] = kast(x, H[4], h - tyk, k); H[5] = kast(x, H[5], h - tyk - TRIAS, k); if (x > f[k].x) uk = BL[k + 1].u; }
      const mF = H[0] - synk(x, 0), hav = havbunn(x); let c = mF, sum = 0; for (let j = 0; j < 5; j++) { const t = j === 4 ? hav : Math.max(c + 1.1, bl(mF, G[j](x), TETT[j])), g = myk(TID[j][0], TID[j][1], u) * .35 + .65 * klem((u - TID[j][0]) / (TID[j][1] - TID[j][0])); th[j] = (t - c) * g; c = t; sum += th[j]; }
      const topp = bl(H[0], hav, fyll), d = topp - sum - H[0]; ned[i] = d; U0[i] = x - uk * e; let y = topp; R[0][i] = topp; for (let j = 4; j >= 0; j--) { y -= th[j]; R[5 - j][i] = y; } // undersiden av leirlagene, yngst først
      for (let j = 1; j < 6; j++) R[5 + j][i] = H[j] + d;
    }
    { const w = 34; let sum = 0, n = 0; for (let i = -w; i < N; i++) { if (i + w < N) { sum += R[0][i + w]; n++; } if (i - w - 1 >= 0) { sum -= R[0][i - w - 1]; n--; } if (i >= 0) bunn[i] = sum / n; } } // jevnet havbunn, for varmen
  }
  // Overflata: deltaet, øyene der blokkene stikker opp, og en jevn havbunn til slutt. Støyen regnes ut én gang for hvert punkt i rutenettet.
  const skraa = z => .14 * z + 5 * (Math.sin(z * .021 + .6) - Math.sin(.6)), rad = new Map(); let zN = 1, xZ = 0, jN = -1, g = null, vD = 0, vR = 0, vE = 0, dD = 0, x0 = 0, kx = 1;
  const topp = (x, z) => {
    if (z !== zN) { zN = z; xZ = skraa(z); jN = rad.get(z) ?? -1; }
    const X = x + xZ, i = jN < 0 ? -1 : Math.round((x - x0) * kx), k = i >= 0 && g.X[i] === x ? jN * g.X.length + i : -1; let y = les(R[0], X), A, D, Y, T;
    if (k >= 0) { A = g.A[k]; D = g.D[k]; Y = g.Y[k]; T = g.T[k]; } else { hent(x, z); A = eA; D = 1 - myk(-1.8, .4, eD); T = stoy(x, z) - .5; Y = 9 * (rygg(X, z) - .5) + 3 * T; }
    if (vD > .001) { const a = dD - A; y += vD * (bl(-7.5, 1.4, myk(-.06, .03, a)) - (a > -.01 ? 3.4 * D : 0)); } return y + vR * Y + vE * .8 * T; };
  const b = new Blokk({ l: L, b: B, dyp: DYP, nx: mobil ? 210 : 300, nz: mobil ? 70 : 96, topp, foer(s) { tabeller(s); const e = myk(0, .34, s.t / SLUTT); vD = (1 - .72 * s.strekk) * (1 - e); vR = s.strekk * (1 - e); vE = e; dD = s.delta; },
    lag(x, s, t, ut) { const d = ut[0][0] - les(R[0], x), u = les(U0, x); for (let i = 1; i < 11; i++) { ut[i][0] = Math.min(ut[i - 1][0], les(R[i], x) + (i < 7 ? d : i < 9 ? d * .4 : 0)); ut[i][1] = u; } ut[11][0] = -1e4; ut[11][1] = u; },
    lagene: [{ a: '#a9b0ab', b: '#8f9996', monster: 'lag', tett: 1.5 }, { a: '#98a2a2', b: '#7d888b', monster: 'lag', tett: 1.5 }, { a: '#a5aba2', b: '#8a938e', monster: 'lag', tett: 1.5 }, { a: '#929c9f', b: '#778287', monster: 'lag', tett: 1.5 }, { a: '#a0a79f', b: '#858f8b', monster: 'lag', tett: 1.5 }, { a: '#3a3b42', b: '#24252b', monster: 'skifer', tett: 1.2 }, { a: '#ead5a0', b: '#d2b573', kant: .6, skygge: .15 }, { a: '#e0c58a', b: '#c6a560', kant: .6, skygge: .15 }, { a: '#e8d19a', b: '#cfae6a', skygge: .15 }, { a: '#b5674a', b: '#8f4a36' }, { a: '#b98f83', b: '#8c6a66' }],
    hav: { topp: () => 0, dyp: 40, farge: '#1a7391', snitt: .84, tett: .55 }, flate: { klar: 15, gress: '#8aa05a', skog: '#47713f', sand: '#dcc591', bunn: '#9a8d6c' } });
  { const { X, Z } = b, n = X.length * Z.length; x0 = b.x0; kx = (X.length - 1) / L; g = { X, A: new Float32Array(n), D: new Float32Array(n), Y: new Float32Array(n), T: new Float32Array(n) }; for (let j = 0, k = 0; j < Z.length; j++) { rad.set(Z[j], j); const s = skraa(Z[j]); for (let i = 0; i < X.length; i++, k++) { hent(X[i], Z[j]); g.A[k] = eA; g.D[k] = 1 - myk(-1.8, .4, eD); g.T[k] = stoy(X[i], Z[j]) - .5; g.Y[k] = 9 * (rygg(X[i] + s, Z[j]) - .5) + 3 * g.T[k]; } } zN = 1; }
  b.U.uSjo.value = 0; b.U.uSno.value = 900;
  // Havflata er flat, så bare bakken trenger nye normaler
  { const { X, Z } = b; b.normaler = (g, nx, nz) => { const p = g.attributes.position.array, n = g.attributes.normal.array; if (g !== b.havG) for (let j = 0, k = 0; j < nz; j++) { const a = (j && j - 1) * nx, c = Math.min(nz - 1, j + 1) * nx, dz = 1 / (Z[c / nx] - Z[a / nx]); for (let i = 0; i < nx; i++, k++) { const v = i && i - 1, h = i < nx - 1 ? i + 1 : i, q = j * nx, gx = (p[3 * (q + h) + 1] - p[3 * (q + v) + 1]) / (X[h] - X[v]), gz = (p[3 * (c + i) + 1] - p[3 * (a + i) + 1]) * dz, l = 1 / Math.sqrt(gx * gx + 1 + gz * gz); n[3 * k] = -gx * l; n[3 * k + 1] = l; n[3 * k + 2] = -gz * l; } } g.attributes.position.needsUpdate = true; if (g !== b.havG) g.attributes.normal.needsUpdate = true; }; }

  // Deltaet males i skjermkortet: ny, våt sand ytterst, grønt land innenfor, skog langs elvene og slam ut i havet
  const Um = { uFelt: { value: E.T }, uDe: { value: new THREE.Vector2(0, 0) }, uNyS: { value: C('#dcc793') }, uGr1: { value: C('#71864a') }, uGr2: { value: C('#9ba05f') }, uSkg: { value: C('#3d6236') }, uSump: { value: C('#5a6a42') }, uElv: { value: C('#4e8f95') }, uPlum: { value: C('#a9b98c') } }, f0 = b.landM.onBeforeCompile;
  b.landM.onBeforeCompile = (s, r) => { f0(s, r); Object.assign(s.uniforms, Um); s.fragmentShader = bytt(bytt(s.fragmentShader, 'float gGlo;', 'float gGlo;uniform sampler2D uFelt;uniform vec2 uDe;uniform vec3 uNyS,uGr1,uGr2,uSkg,uSump,uElv;'), 'f*=1.-uMork;', `
    if(uDe.y>0.){vec4 d=texture2D(uFelt,vec2((vW.x-uRute.x)/uRute.z,(vW.z-uRute.y)/uRute.w));float al=uDe.x-d.g,e=max(fwidth(d.r)*.75,.02),fi=sus(q*.55+4.);
      vec3 g=mix(uGr2,uGr1,smoothstep(.3,.7,n1*.45+d.a*.55))*(.9+.2*n3);g=mix(g,uSump*(.85+.3*fi),smoothstep(.5,.66,d.b+.12*(n2-.5))*.8);g=mix(g,uSkg*(.7+.6*n3),(1.-smoothstep(2.,8.5,d.r+5.*(n2-.5)))*.82);
      g=mix(uNyS*(.93+.12*n3),g,smoothstep(.02,.13,al+.06*(n2-.5)));g=mix(g,uNyS*.9,(1.-smoothstep(0.,1.1+.8*e,d.r+.8*(fi-.5)))*.55);g=mix(g,uElv,(1.-smoothstep(-e,e,d.r))*.94);g=mix(g*.62,g,smoothstep(-.004,.014,al));f=mix(f,g,uDe.y*smoothstep(-.035,-.01,al));}
    f*=1.-uMork;`); }; b.landM.customProgramCacheKey = () => 'nordsjoen';
  { const m = b.havMesh.material; Object.assign(m.uniforms, { uFelt: Um.uFelt, uDe: Um.uDe, uPlum: Um.uPlum, uRute: b.U.uRute }); let s = bytt(m.fragmentShader, 'void main(){', `uniform sampler2D uFelt;uniform vec2 uDe;uniform vec3 uPlum;uniform vec4 uRute;float gPl=0.;
    vec3 sjo(vec2 p){if(uDe.y<=0.)return uFarge;vec4 d=texture2D(uFelt,(p-uRute.xy)/uRute.zw);float al=uDe.x-d.g,n=ru(p*.035+vec2(uTid*.02,-uTid*.03)),h=ru(p*.11+n*3.);gPl=uDe.y*(smoothstep(-.34,-.02,al+.22*(n-.5)+.10*(h-.5)))*.75;return mix(uFarge,uPlum,gPl*(.55+.5*h));}
    void main(){`); s = bytt(s, 'uFarge*(.5', 'sjo(p)*(.5'); m.fragmentShader = bytt(s, 'uTett*(1.-exp(-vD*.16))', 'mix(uTett*(1.-exp(-vD*.16)),.9,gPl*smoothstep(0.,1.6,vD)*.8)'); m.needsUpdate = true; }

  // Snittet: steinen følger blokkene den sitter i. Dessuten vann, olje og gass i sanden, varmen nedenfra og det svarte laget som gir fra seg olje.
  const Us = { uFo: { value: F.map(() => new THREE.Vector3()) }, uBl: { value: BL.map(() => new THREE.Vector4()) }, uTyk: { value: SAND }, uVann: { value: 0 }, uVarme: { value: 0 }, uModen: { value: 0 }, uFelle: { value: new THREE.Vector4(-190, -76, -200, -200) }, uGassF: { value: C('#f6c9a8') }, uOljeF: { value: C('#2b1508') }, uOljeL: { value: C('#8c4a12') }, uVannF: { value: C('#8fc3da') } };
  for (const m of [b.foran, b.bak, b.hoyre, b.venstre]) { const M = m.material; Object.assign(M.uniforms, Us); let s = bytt(M.fragmentShader, 'void main(){', `float gI=0.,gD=0.;uniform float uVann,uVarme,uModen,uTyk;uniform vec4 uFelle;uniform vec3 uGassF,uOljeF,uOljeL,uVannF;uniform vec3 uFo[${F.length}];uniform vec4 uBl[${BL.length}];
    float lesZ(int r,float x){float f=clamp((x-uX0)/(uX1-uX0),0.,1.)*(uN-1.);int a=int(floor(f));return mix(texelFetch(uLag,ivec2(a,r),0).z,texelFetch(uLag,ivec2(min(a+1,int(uN)-1),r),0).z,f-float(a));}
    vec2 maal(vec2 p){float y=p.y-lesZ(1,p.x);int k=0;for(int j=0;j<${F.length};j++)if(p.x>uFo[j].x+uFo[j].z*(uFo[j].y-y)/${BRATT.toFixed(2)})k=j+1;vec4 q=uBl[k];return vec2(p.x-q.w+(uFast>.5?vZ:0.),q.y+q.z*(p.x-q.x)-y);}
    vec3 stein(vec3 c,vec2 p){int i=int(gI+.5);if(i<7)return c;vec2 q=maal(p);
      if(i<10){q.y=uTyk-q.y;float n=ru(q*vec2(.05,.11)+3.),h=q.y/2.66+.22*(n-.5),k=floor(h),v=fract(h),w=q.x*.3-v*1.25+kast(vec2(k,3.))*9.+.5*n,e=fwidth(w);c=mix(uA[i],uB[i],.2+.55*n+.14*(kast(vec2(k,1.))-.5));c*=1.-.15*smoothstep(.55,.95,abs(fract(w)-.5)*2.)*(1.-smoothstep(.2,.8,e));c*=1.-.13*(1.-smoothstep(.0,.16,v))*(1.-smoothstep(.12,.5,fwidth(h)));return c*(.95+.1*sus(q*vec2(1.9,2.6)));}
      if(i==10){q.y-=uTyk;float n=ru(q*vec2(.022,.07)+5.),h=q.y*.17+.9*n,k=floor(h),v=fract(h);c=mix(uA[10]*1.08,uB[10],clamp(.12+.6*kast(vec2(k,7.))+.35*(n-.5),0.,1.));c=mix(c,uB[10]*.62,(1.-smoothstep(.1,.2,v))*step(.45,kast(vec2(k,2.)))*.55);float w=q.x*.16-v*1.1+k*.37;c*=1.-.07*smoothstep(.6,.95,abs(fract(w)-.5)*2.)*(1.-smoothstep(.2,.8,fwidth(w)));return c*(.93+.14*sus(q*vec2(.6,2.2)));}
      q.y-=uTyk+${TRIAS.toFixed(1)};float n=ru(q*.09),w=sin(q.y*.22+5.*ru(q*vec2(.018,.05))+q.x*.012);return mix(uA[i],uB[i],smoothstep(-.5,.7,w)*.8+.2*n)*(.93+.14*sus(q*vec2(.5,1.4)));}
    vec3 nord(vec3 c,vec2 p){float i=gI,T=5.+35.*(lesZ(0,p.x)-p.y)/${KM.toFixed(1)};
      if(i>6.5&&i<9.5&&uVann>0.){float k=dot(c,vec3(.3,.5,.2));c=mix(c,c*vec3(.56,.83,1.06)+vec3(0.,.035,.09),uVann);if(p.x>uFelle.x&&p.x<uFelle.y){float w=fwidth(p.y),o=smoothstep(uFelle.w-w,uFelle.w+w,p.y),g=smoothstep(uFelle.z-w,uFelle.z+w,p.y);vec3 ol=mix(uOljeF,uOljeL,clamp(k*1.25-.22,0.,1.));c=mix(c,mix(ol,uGassF*(.35+.9*k),g),o);}}
      if(i>5.5&&i<6.5&&uModen>0.){float h=smoothstep(56.,92.,T)*uModen;c=mix(c,c*vec3(1.22,1.,.88)+vec3(.018,.005,0.),h);for(float j=0.;j<2.;j++){vec2 q=p/(1.7-.7*j)+j*17.,k=floor(q),o=(vec2(kast(k+3.1),kast(k+7.7))-.5)*.5;float r=.13+.19*kast(k+5.);c+=vec3(1.,.43,.07)*step(kast(k),.55*h)*(1.-smoothstep(r*.45,r,length(fract(q)-.5-o)))*(.62+.38*sin(uTid*1.2+kast(k+2.)*6.28));}}
      if(uVarme>0.&&i>5.5){float h=smoothstep(70.,330.,T);c=mix(c,c*vec3(1.30,.80,.55)+vec3(.16,.03,0.),uVarme*h*.8);}
      return c;}
    void main(){`); s = bytt(s, 'fr=uFram[i];', 'fr=uFram[i];gI=float(i);gD=d;'); M.fragmentShader = bytt(s, 'c=mix(c,c*.42,kant);', 'c=stein(c,vec2(x,y));if(gI>9.5)c*=1.-.28*(1.-smoothstep(0.,4.5,gD));c=mix(c,c*.42,kant);c=nord(c,vec2(x,y));'); }

  // Forkastningene tegnes som mørke streker i snittet
  const fg = new THREE.BufferGeometry(), fn = 26, fp = new Float32Array(F.length * fn * 6), fi = []; F.forEach((_, k) => { for (let i = 0; i < fn - 1; i++) { const a = 2 * (k * fn + i); fi.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3).setUsage(THREE.DynamicDrawUsage)); fg.setIndex(fi); const fM = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: '#1d120d', transparent: true, opacity: .82, side: THREE.DoubleSide })); fM.frustumCulled = false; b.G.add(fM);
  const o = { b, G: b.G, Us, Um, F: f,
    /** Undersiden av lag i: 0 er overflata, 5 toppen av det svarte laget, 6 toppen av sanden og 9 bunnen av den. */
    flate: (i, x) => les(R[i], x),
    /** Hvor mange grader det er på toppen av det svarte laget ved x. */
    grader: x => 5 + 35 * (les(bunn, x) - les(R[5], x)) / KM,
    /** Stedet på forkastning k i høyden y. */
    sprekk(k, y) { const q = F[k].r, n = les(ned, f[k].x); return f[k].x + q * (f[k].y + n - y) / BRATT; },
    /** Hvor mange kilometer leire det ligger over det svarte laget ved x, som funksjon av tida t. */
    dypkurve(x) { const K = Array.from({ length: 30 }, (_, i) => { tabeller({ strekk: 1, sand: 1, slam: 1, t: SLUTT * i / 29 }); return (les(R[0], x) - les(R[5], x)) / KM; }); b.tving = true; return t => { const k = klem(t / SLUTT) * 28.999, i = k | 0; return K[i] + (K[i + 1] - K[i]) * (k - i); }; },
    oppdater(s, t) { Um.uDe.value.set(s.delta, 1 - myk(.15, .8, s.strekk)); const ny = b.oppdater(s, t); if (ny) { const { data, N: n } = b, e = myk(0, 1, s.strekk); for (let i = 0; i < n; i++) { const x = b.x0 + L * i / (n - 1); data[4 * i + 2] = les(bunn, x); data[4 * (n + i) + 2] = les(ned, x); } b.T.needsUpdate = true; Us.uTyk.value = SAND * s.sand; F.forEach((q, k) => Us.uFo.value[k].set(f[k].x, f[k].y, q.r)); BL.forEach((q, k) => Us.uBl.value[k].set(f[q.f].x, q.y * sE, q.h * sE, q.u * e));
      F.forEach((q, k) => { for (let i = 0; i < fn; i++) { const y0 = bl(f[k].y, -262, i / (fn - 1)), x = f[k].x + q.r * (f[k].y - y0) / BRATT, y = Math.max(-DYP, y0 + les(ned, x)), w = (i ? .42 : .05) * myk(.02, .2, s.strekk), a = 6 * (k * fn + i); fp[a] = x - w; fp[a + 3] = x + w; fp[a + 1] = fp[a + 4] = y; fp[a + 2] = fp[a + 5] = .35; } }); fg.attributes.position.needsUpdate = true; fM.visible = s.strekk > .02; } return ny; } };
  return o;
}
