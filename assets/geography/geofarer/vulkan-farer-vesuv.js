/* Vesuv i ekte terreng: ringene, steinene, lavaen, askesøyla og den pyroklastiske strømmen. Høydene er tegnet dobbelt så store som de er. */
import { bl, klem, myk, ru } from '../blokk3d/blokk.js?v=1';
import { Puff, fro } from './vulkan-farer-sky.js?v=1';
import { THREE, himmel, lagLys, lapp, lappOmland, mobil, terreng, verdier } from './vulkan-farer-land.js?v=1';
const { sin, cos, sqrt, exp, hypot, max, min, PI } = Math;
export async function vesuv(M) {
  const A = await terreng('vesuv', { omland: true }), { T, K, B, L, H, xz, b, om } = A, G = new THREE.Group(), C = xz(40.8213, 14.426), cy = H(...C);
  const sted = { pompeii: xz(40.7505, 14.489), herculaneum: xz(40.806, 14.348), napoli: xz(40.846, 14.262), stabiae: xz(40.703, 14.498), sebastiano: xz(40.8306, 14.370) };
  const P = await Puff.lag({ maks: mobil ? 1600 : 3000, felt: { x: 0, y: 30, z: -B * .5, r: 300 }, grunn: A.grunn }), Hi = himmel(); G.add(b.G, om.mesh, P.m, Hi.m);

  /* ---- Den pyroklastiske strømmen: først banene nedover det ekte terrenget. Kilometer og minutter. ---- */
  const hel = (x, z, e = .22) => [(T.h((x + e * K + L / 2) / L, 1 + z / B) - T.h((x - e * K + L / 2) / L, 1 + z / B)) / (2000 * e), (T.h((x + L / 2) / L, 1 + (z + e * K) / B) - T.h((x + L / 2) / L, 1 + (z - e * K) / B)) / (2000 * e)], DT = .05, TM = 9, NB = mobil ? 130 : 240, NT = TM / DT + 1 | 0;
  const baner = Array.from({ length: NB }, (_, i) => { // vinkel 0 er rett mot den som ser
    const q = (i + .5) / NB * 2 - 1, v = PI * (q * .62 + .38 * q * q * q), r0 = (.25 + .5 * fro(i + 5)) * K; let x = C[0] + sin(v) * r0, z = C[1] + cos(v) * r0, kraft = .72 + .62 * ru(v * 3.1 + 20, 5.5), vx = sin(v) * 3 * kraft, vz = cos(v) * 3 * kraft, D = new Float32Array(NT * 3), s = 0; const mot = (fro(i * 3.3 + 1) - .5) * .8;
    const ut = 9.6 + 3.6 * exp(-(((v - 1.35) / .55) ** 2)) - .8 * exp(-(((v + 1.1) / .5) ** 2)) + 2.4 * (ru(v * 3.1 + 20, 5.5) - .5) * 2;
    for (let k = 0; k < NT; k++) { D[3 * k] = x; D[3 * k + 1] = z; D[3 * k + 2] = s; const [gx, gz] = hel(x, z), rx = x - C[0], rz = z - C[1], r = hypot(rx, rz) || 1, skyv = 3.3 * kraft * exp(-r / K / 5), f = hypot(vx, vz), br = .62 * f + .25 + 14 * myk(ut - 2.4, ut + .6, r / K); let ax = -gx * 38 + rx / r * skyv - vx * br, az = -gz * 38 + rz / r * skyv - vz * br; const sv = mot * 1.3 * sin(k * .11 + i); ax += -vz * sv; az += vx * sv; vx += ax * DT; vz += az * DT; x += vx * K * DT; z += vz * K * DT; s += hypot(vx, vz) * DT; }
    return { D, v }; });
  const paaBane = (D, t, ut) => { const k = klem(t / DT, 0, NT - 1.01), i = k | 0, u = k - i, j = 3 * i; ut[0] = D[j] * (1 - u) + D[j + 3] * u; ut[1] = D[j + 1] * (1 - u) + D[j + 4] * u; ut[2] = D[j + 2] * (1 - u) + D[j + 5] * u; ut[3] = (D[j + 3] - D[j]) / DT; ut[4] = (D[j + 4] - D[j + 1]) / DT; return ut; };
  // Hver dott følger bakken en stund og løfter seg så: fart, høyde og størrelse videre er gitt av hvor den slapp taket
  const q = [0, 0, 0, 0, 0], ND = mobil ? 760 : 1700, dotter = Array.from({ length: ND }, (_, i) => { const front = i < ND * .26, B0 = baner[(front ? i * 7.3 + fro(i) * 3 : fro(i * 1.3 + 50) * NB) % NB | 0], f = fro(i + 900), e = front ? .03 + .32 * f * f : 2.9 * fro(i * 2.1 + 7) ** 1.9, lop = front ? 20 : .22 + 4.2 * fro(i * 1.9 + 31) ** 1.1; paaBane(B0.D, lop, q); return { D: B0.D, e, lop, front, x: q[0], z: q[1], s: q[2], vx: q[3], vz: q[4], a: fro(i + 11), b: fro(i + 222), c: fro(i + 3333), sky: front ? i % 6 : fro(i + 77) < .9 ? i * 5 % 6 : 6 + i % 2 }; });
  const strom = t => { if (t <= 0) return; for (const o of dotter) { const u = t - o.e; if (u <= 0) continue; const W = u - o.lop; paaBane(o.D, u, q); const g = o.front ? 1 : .8 + .5 * o.a; let x, z, y, r, dekk, tone, tynn, rot;
      const r0 = (3.4 + .8 * min(q[2], 11)) * (o.front ? .85 + .35 * o.a : g);
      if (W <= 0) { x = q[0]; z = q[1]; const f = hypot(q[3], q[4]) / K; r = r0; y = r * (.42 + .5 * o.b) + (o.front ? 0 : r * .5 * o.c); tone = .2 + .16 * o.b; tynn = .04 + .3 * o.c * o.c; dekk = myk(0, .12, u); rot = o.a * 6.28 - (q[3] > 0 ? 1 : -1) * q[2] * 1.1; y += H(x, z); if (o.front) { const e = u - 6.2; dekk *= 1 - myk(0, 2.6, e); } }
      else { const w = 1 - exp(-W * 1.5), R = 1 + 1.15 * (1 - exp(-W * .9)) + .22 * W; x = o.x + o.vx * .5 * w + 3.5 * W; z = o.z + o.vz * .5 * w; r = (3.4 + .8 * min(o.s, 11)) * g * R; y = H(x, z) + r * .6 + (10 + 26 * o.b) * (1 - exp(-W * .75)) * (.55 + .09 * o.s) + W * 3.4 * o.b; tone = .28 + .14 * o.b + .42 * (1 - exp(-W * .8)); tynn = .08 + .32 * o.c + .4 * myk(1.6, 4.6, W); dekk = 1 - myk(2.2, 5.4, W); rot = o.a * 6.28 + (o.c - .5) * W * .7; }
      P.legg(x, y, z, r, dekk, tone, 0, rot, o.sky, tynn); } };
  /* ---- Søyla som faller sammen: dotter som kastes opp, mister farten og velter ned igjen på alle kanter ---- */
  const fontene = (t, st) => { if (st <= .01) return; const N = mobil ? 190 : 420; for (let i = 0; i < N; i++) { const a = fro(i + 1.5), c = fro(i + 77.5), d = fro(i * 2.7 + 9), opp = i % 2 < 1, liv = opp ? .62 : .85 + .3 * d, f = t / liv + a, u = f - Math.floor(f), nr = Math.floor(f), v = fro(i * 5.1 + nr * 13.7) * 6.283; if (c > st) continue; let R, y, r, tone = .2 + .12 * d;
      if (opp) { R = (4 + 17 * u) * sqrt(c); y = cy + 150 * (1 - (1 - u) ** 1.5); r = 6.5 + 17 * u; tone = .1 + .25 * u; } else { const top = 58 + 46 * d, g = u < .3 ? 1 - (1 - u / .3) ** 2 : 1 - ((u - .3) / .7) ** 2; R = 6 + 7 * myk(0, .3, u) + (10 + 14 * c) * max(0, u - .2) ** 1.3 * 1.6; y = cy * (u < .3 ? 1 : 0) + top * g * (u < .3 ? .9 : 1); r = 5 + 5 * u + 3 * c; }
      const x = C[0] + sin(v) * R, z = C[1] + cos(v) * R; P.legg(x, max(y, H(x, z) + r * .55), z, r, myk(0, .06, u) * (1 - myk(.88, 1, u)), tone, 0, v + u * 2, i % 6, .08); } };

  /* ---- Det som legges oppå landskapet: ringer, rødt inni den innerste og dagens byer gjort om til jorder ---- */
  const U = { ...verdier(P), uRm: { value: new THREE.Vector4(C[0], C[1], K, 0) }, uRa: { value: new THREE.Vector4() }, uRod: { value: 0 }, uGraa: { value: 1 } };
  const felles = `uniform vec4 uRm,uRa;uniform float uRod,uGraa;
    vec3 landfarge(vec3 c,float st){float by=clamp((c.r-c.g*.93)*9.,0.,1.)*uGraa;vec3 aaker=mix(vec3(.105,.135,.045),vec3(.21,.19,.085),st);return mix(c,aaker*(.65+.7*st),by*.8)*vec3(1.08,1.04,.92);}
    float ring(float r,float R,float w){return 1.-smoothstep(w*.5,w*.5+fwidth(r)*1.2,abs(r-R));}
    vec3 ringer(vec3 c,vec2 p){float r=length(p-uRm.xy)/uRm.z,w=.07+fwidth(r)*1.1;c=mix(c,vec3(.72,.05,.02),uRod*.34*(1.-smoothstep(4.9,5.,r)));float a=max(ring(r,5.,w)*uRa.x,ring(r,15.,w)*uRa.y),m=max(ring(r,5.,w*2.2)*uRa.x,ring(r,15.,w*2.2)*uRa.y);c=mix(c,c*.35,m*.6);return mix(c,vec3(1.),a);}`, HAV = 'vec3(.012,.055,.085)';
  lapp(b, U, { felles, farge: `f=mix(landfarge(f,n2),${HAV},gHav);f=ringer(f,vW.xz);` }); const omM = lappOmland(om, U, { felles, farge: `c=ringer(mix(landfarge(c,.5),${HAV},hv),vW.xz);` }), lys = lagLys(M, Hi, U, { P: [P], om: omM });
  return { ...A, G, C, cy, sted, P, pos: (x, z, o = 2) => [x, H(x, z) + o, z],
    oppdater(S, t) { M.skyggefelt(250, 0, 0, -B * .5); lys(S.fLys); om.vis(S.fOm, 0, -.02); b.oppdater({ a: 1 }, 0); U.uTidH.value = t; U.uRa.value.set(S.fR5, S.fR15, 0, 0); U.uRod.value = S.fRod; U.uGraa.value = S.fGammel;
      fontene(S.fMin, S.fFall); strom(S.fMin); P.ferdig(M); } };
}
