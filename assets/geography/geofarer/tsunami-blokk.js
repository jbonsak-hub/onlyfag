/* Blokka ved Sumatra: ekte havbunn og land, et skjematisk snitt med de to platene, og en bølge som regnes ut over den ekte havbunnen.
   Havbunnen flyttes på skjermkortet, så bare noen hundre punkter i snittet regnes ut på nytt når den øvre plata bøyes. */
import { THREE } from '../trinn/rigg.js?v=1';
import { Blokk, bl, klem, myk } from '../blokk3d/blokk.js?v=1';
import { hentOmland, hentSted } from '../blokk3d/steder.js?v=1';
import { Dotter } from '../blokk3d/roeyk.js?v=1';
import { Vann, felt } from './tsunami-vann.js?v=1';
import { fr } from './tsunami-ting.js?v=1';
const L = 560, OV = 9.5, VS = 1.5, DYP = 186, NX = 321, NZ = 140;
/** Jevn kurve gjennom punktene [[x, y], …]. */
export const kurve = P => x => { if (x <= P[0][0]) return P[0][1]; const n = P.length - 1; if (x >= P[n][0]) return P[n][1]; let i = 0; while (x > P[i + 1][0]) i++; const s = j => j <= 0 || j >= n ? (P[Math.min(j + 1, n)][1] - P[Math.max(j - 1, 0)][1]) / (P[Math.min(j + 1, n)][0] - P[Math.max(j - 1, 0)][0]) : (P[j + 1][1] - P[j - 1][1]) / (P[j + 1][0] - P[j - 1][0]), h = P[i + 1][0] - P[i][0], u = (x - P[i][0]) / h, a = u * u, b = a * u; return P[i][1] * (2 * b - 3 * a + 1) + s(i) * h * (b - 2 * a + u) + P[i + 1][1] * (3 * a - 2 * b) + s(i + 1) * h * (b - a); };
// Dypet til flata der platene møtes, målt fra bunnen av gropa: km fra gropa → km
const FLATE = kurve([[0, 0], [45, 3], [90, 7.5], [140, 15], [190, 26], [240, 42], [290, 66], [340, 98], [400, 142], [480, 205]]);
// Hevingen i 2004, i meter: km fra gropa → meter. Formen er fra beregningen, og størrelsen er fra målingene (5 m opp, 1–2 m ned)
const HEV = kurve([[-20, 0], [6, .3], [34, 3.6], [62, 5], [100, 3.5], [132, 1.3], [152, -.6], [182, -2], [222, -1.35], [262, -.75], [330, -.2], [400, 0]]);
// Der sørvestkanten av gropa går i blokka: z i km → x i km fra venstre kant
const GROP = kurve([[-400, 240], [-300, 222], [-200, 216], [-100, 236], [0, 264]]);

/** Et bånd langs en linje i snittet. f(i / n) gir [x, y]. vekt er bredden. farge er GLSL som setter c og a ut fra u (langs) og v (−1 til 1 på tvers). */
export function band(n, bredde, farge, uniforms = {}, z = .4) {
  const g = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * 6), Q = new Float32Array((n + 1) * 4), I = []; for (let i = 0; i <= n; i++) { Q.set([i / n, -1, i / n, 1], 4 * i); if (i < n) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); } const pos = new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', pos); g.setAttribute('q', new THREE.BufferAttribute(Q, 2)); g.setIndex(I); const U = { uA: { value: 1 }, uTid: { value: 0 }, uL: { value: 1 }, ...uniforms };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec2 q;varying vec2 vQ;void main(){vQ=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec2 vQ;uniform float uA,uTid,uL;${Object.entries(uniforms).map(([k, v]) => `uniform ${v.value.isColor ? 'vec3' : 'float'} ${k};`).join('')}
    void main(){float u=vQ.x,v=vQ.y,a=1.;vec3 c=vec3(1.);${farge} gl_FragColor=vec4(c,a*uA);
    #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = 8;
  return { m, U, sett(f) { let s = 0, px = 0, py = 0; for (let i = 0; i <= n; i++) { const [x, y] = f(i / n), [a, b] = f(Math.max(0, i / n - .002)), [c, d] = f(Math.min(1, i / n + .002)), l = Math.hypot(c - a, d - b) || 1, nx = -(d - b) / l * bredde / 2, ny = (c - a) / l * bredde / 2; if (i) s += Math.hypot(x - px, y - py); px = x; py = y; P.set([x - nx, y - ny, z, x + nx, y + ny, z], 6 * i); } U.uL.value = s; pos.needsUpdate = true; } };
}
export async function lagBlokk() {
  const T = await hentSted('sumatra'), K = L / T.l, B = T.b * K, om = await hentOmland(T, 'sumatra', K), h = (x, z) => T.h((x + L / 2) / L, 1 + z / B) / 1000 * K * OV, xG = z => GROP(z / K) * K - L / 2, d = (x, z) => (x - xG(z)) / K, hev = (x, z) => HEV(d(x, z)), x0 = xG(0), yG = h(x0, 0);
  const plate = x => x <= x0 ? h(x, 0) : yG - FLATE((x - x0) / K) * K * VS, SK = 8.5, ST = 60, buet = new Float32Array(513); // lengden langs havbunnsplata
  const jevn = x => x <= x0 ? yG : yG - FLATE((x - x0) / K) * K * VS, hel = x => Math.hypot(1, (jevn(x + 1) - jevn(x - 1)) / 2); for (let i = 1; i < 513; i++) { const x = -L / 2 + L * i / 512; buet[i] = buet[i - 1] + L / 512 * hel(x); } const langs = x => { const f = klem((x + L / 2) / L) * 511.99, i = f | 0; return bl(buet[i], buet[i + 1], f - i); };
  let flytt = 0, def = 0; const topp = (x, z) => h(x, z), b = new Blokk({ l: L, b: B, dyp: DYP, nx: NX, nz: NZ, teppe: T.bilde, topp, ns: 640,
    lagene: [{ a: '#c79a6a', b: '#a97c52', monster: 'gneis', tett: .8 }, { a: '#8b8a63', b: '#77764f', monster: 'korn', tett: .5 }, { a: '#7d6f4c', b: '#6a5c3e', monster: 'mantel', kant: 0 }, { a: '#3c5068', b: '#2b3c52', monster: 'basalt', tett: .9 }, { a: '#64796f', b: '#52675f', monster: 'korn', tett: .5 }, { a: '#7d6f4c', b: '#6a5c3e', monster: 'mantel', kant: 1, skygge: .2 }],
    lag(x, s, t, u) { const o = u[0][0], p = Math.min(o, plate(x)), q = hel(x), s0 = langs(x) - flytt; u[1][0] = Math.max(p, Math.min(o, -34)); u[1][1] = x; u[2][0] = Math.max(p, Math.min(o, -92)); u[2][1] = x; u[3][0] = p; u[3][1] = x; u[4][0] = p - SK * q; u[4][1] = s0; u[5][0] = p - (SK + ST) * q; u[5][1] = s0; u[6][0] = -1e4; u[6][1] = x; } });
  b.landMesh.castShadow = false; b.oppdater({ a: 0 }, 0, false);
  // Havbunnen flyttes i skyggeleggeren. Attributtet def er hevingen i meter
  const D = new Float32Array(NX * NZ); for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++, k++) D[k] = hev(b.X[i], b.Z[j]); b.landG.setAttribute('def', new THREE.BufferAttribute(D, 1)); const uDef = { value: 0 }, f0 = b.landM.onBeforeCompile; b.landM.onBeforeCompile = s => { f0(s); s.uniforms.uDef = uDef; s.vertexShader = s.vertexShader.replace('attribute vec4 aux;', 'attribute vec4 aux;attribute float def;uniform float uDef;').replace('vW=vec3(mat.x,position.y,mat.y);', 'transformed.y+=uDef*def;vW=vec3(mat.x,position.y,mat.y);'); };
  // Snittet og kantene følger med
  const kant = (m, k0, dk, n) => { const a = m.geometry.attributes.position; for (let i = 0; i < n; i++) { const k = k0 + i * dk; a.array[6 * i + 1] = b.h[k] + uDef.value * D[k]; } a.needsUpdate = true; };
  function snitt() { const { N, n, data, ut } = b; for (let i = 0; i < N; i++) { const x = -L / 2 + L * i / (N - 1); ut[0][0] = h(x, 0) + uDef.value * hev(x, 0); ut[0][1] = x; b.o.lag(x, null, 0, ut); for (let k = 0; k < n; k++) { const q = 4 * (k * N + i); data[q] = ut[k][0]; data[q + 1] = ut[k][1]; } } b.T.needsUpdate = true; }
  // Der platene sitter fast: et bånd langs flata som lyser sterkere jo mer plata er bøyd. uB er bruddet som løper oppover (0–1)
  const las = band(90, 30, `float e=smoothstep(0.,.07,u)*smoothstep(1.,.86,u),g=exp(-v*v*9.),k=exp(-v*v*70.);c=mix(vec3(1.,.62,.16),vec3(1.,.16,.05),uS*.9);float b=1.-u-uB*1.2;a=e*uS*(exp(-v*v*20.)*.62+exp(-v*v*150.)*.5)*smoothstep(-.02,.05,b);
    float gl=exp(-b*b*46.)*step(.001,uB)*step(uB,.999),hale=smoothstep(0.,-.06,b)*exp(b*3.4)*step(.001,uB)*(1.-smoothstep(.8,1.,uB));c=mix(c,vec3(1.,.97,.84),clamp(gl*1.6+hale*.5,0.,1.));a=max(a,clamp((gl*1.3+hale*.45)*(exp(-v*v*5.)*.75+exp(-v*v*60.)*.6),0.,1.));`, { uS: { value: 0 }, uB: { value: 0 } }, .5); { const a = x0 + 9 * K, c = x0 + 176 * K; las.sett(u => { const x = a + (c - a) * u; return [x, plate(x)]; }); }
  // Stiplet: der havbunnen lå før plata ble bøyd
  const foer = band(160, 1.5, `float w=fract(u*uL/9.);a=smoothstep(.0,.08,w)*smoothstep(.62,.54,w)*(1.-smoothstep(.55,1.,abs(v)));`, {}, .7); { const a = x0 + 4, c = L / 2 - 2; foer.sett(u => { const x = a + (c - a) * u; return [x, h(x, 0) + .6]; }); }
  // Pila viser hvilken vei havbunnsplata går
  const pil = band(40, 17, `float w=fwidth(v)*1.2,s=u<.7?.36:(1.-u)/.3*.92,d=s-abs(v);a=smoothstep(-.16-w,-.16,d)*.8;c=mix(vec3(.03,.08,.13),vec3(1.),smoothstep(-w,w,d-.02));a*=smoothstep(0.,.12,u);`, {}, .6), pilSted = fl => pil.sett(u => { const x = -196 + fl + 92 * u; return [x, jevn(x) - 37]; }); pilSted(0);
  // Skjelvbølgene: ringer som løper ut gjennom berget fra bruddet
  const ringer = (() => { const n = 160, P = new Float32Array((n + 1) * 6), I = []; for (let i = 0; i <= n; i++) { const x = -L / 2 + L * i / n; P.set([x, h(x, 0), .55, x, -DYP, .55], 6 * i); if (i < n) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I); const pt = q => { const x = x0 + q * K; return new THREE.Vector2(x, plate(x)); }, U = { uT: { value: 0 }, uP: { value: [pt(170), pt(105), pt(40)] } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec2 p;uniform float uT;uniform vec2 uP[3];void main(){float a=0.;for(int j=0;j<3;j++){float t=uT-.19*float(j);if(t<=0.)continue;float R=t*260.,r=distance(p,uP[j]),w=5.+R*.045;a+=(exp(-pow((r-R)/w,2.))+.4*exp(-pow((r-R+5.*w)/(1.6*w),2.)))*smoothstep(1.5,.15,t)*(1.-.22*float(j));}gl_FragColor=vec4(1.,.95,.8,clamp(a,0.,1.)*.62);}` })); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; return { m, U }; })();
  // Slam som virvles opp fra havbunnen når kanten spretter opp. Det synes best i snittet og er blåere lenger inn i vannet
  const slam = new Dotter(160); slam.m.visible = false; const virvle = (s, kam, t) => { if (s > 0 && s < 6) for (let i = 0; i < 150; i++) { const a = fr(i, 71), c = fr(i, 72), e = fr(i, 73), z = -46 * c * c - 1, x = xG(z) + 2 + 80 * a ** 1.4, u = (s - .1 - .5 * e) / (2.6 + 1.8 * e), f = myk(0, 34, -z); if (u <= 0 || u >= 1) continue; const y = h(x, z) + uDef.value * hev(x, z); slam.legg(x + (a - .6) * 12 * u, y + 1 + (3 + 9 * e) * Math.sqrt(u), z, 3 + 8 * Math.sqrt(u), (.5 - .32 * f) * myk(0, .08, u) * (1 - u) ** 1.2, [bl(.42, .2, f), bl(.33, .34, f), bl(.22, .38, f)], .75, 0, e); } slam.ferdig(kam, t); };
  // Pilene over havbunnen som løfter seg (rød) og synker (blå). u er hvor langt de har vokst
  const loftpil = (farge, x, opp) => { const p = band(30, 15, `float w=fwidth(v)*1.3,s=u<.56?.34:(1.-u)/.44*.95,d=s-abs(v);a=smoothstep(-.2-w,-.2,d)*.85;c=mix(vec3(.03,.08,.13),uF,smoothstep(-w,w,d-.02));`, { uF: { value: new THREE.Color(farge).convertLinearToSRGB().convertSRGBToLinear() } }, 1.2); p.m.visible = false; return { ...p, vis(u) { p.m.visible = u > .01; if (u <= .01) return; p.U.uA.value = klem(u * 3); const y0 = opp ? h(x, 0) + uDef.value * hev(x, 0) + 2 : 62, l = opp ? 62 - y0 : -44; p.sett(v => [x, y0 + l * v * u]); } }; }, opp = loftpil('#ff4b2b', x0 + 47, true), nedp = loftpil('#2f7bff', x0 + 136, false);
  const sett = (dd, ff) => { if (dd === def && ff === flytt) return; flytt = ff; if (dd !== def) { def = uDef.value = dd; kant(b.foran, 0, 1, NX); kant(b.bak, (NZ - 1) * NX, 1, NX); kant(b.hoyre, NX - 1, NX, NZ); kant(b.venstre, 0, NX, NZ); } snitt(); };
  // Vannet
  const bunn = felt(381, 161, (u, v) => { const x = (u - .5) * L, z = (v - 1) * B; return [h(x, z), hev(x, z)]; }), rolig = felt(2, 2, () => 0);
  const vann = new Vann({ x0: -L / 2, x1: L / 2, z0: -B, z1: 0, nx: 321, nz: 120, bunn, h: rolig, dyp: 40, klar: 17, sikt: 12, tett: .74, grunn: '#3c9fb0', dypt: '#124c78', smaa: .34, glans: .7, skala: 1, skum: .6, sideTett: .8 }); const G = new THREE.Group(); G.add(b.G, om.mesh, vann.G, las.m, foer.m, pil.m, ringer.m, slam.m, opp.m, nedp.m);
  return { G, b, vann, om, las, foer, pil, pilSted, ringer, slam, virvle, opp, nedp, T, K, L, B, h, hev, xG, x0, yG, plate, rolig, hel, sett, snitt, sted: { lat: T.lat, lon: T.lon, b: T.b, K, retning: T.retning }, y: (x, z = 0) => h(x, z) + uDef.value * hev(x, z), sim: null };
}
/** Bølgen over blokka: lineære gruntvannslikninger på den ekte havbunnen, ruter på 4 km. Gir ett felt (meter) for hvert 50. sekund. */
export function regnBolge(A, T = 20 * 60, hver = 50) {
  const n = 190, m = 100, dx = 4000, G = 9.81, N = n * m, D = new Float32Array(N), e = new Float32Array(N), q = new Float32Array(N), r = new Float32Array(N); let maks = 0; for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++, k++) { const x = ((i + .5) / n - .5) * A.L, z = ((j + .5) / m - 1) * A.B, y = A.h(x, z) / A.K / OV * 1000; D[k] = y < -4 ? Math.max(25, -y) : 0; maks = Math.max(maks, D[k]); e[k] = D[k] ? A.hev(x, z) : 0; }
  const dt = hver / Math.ceil(hver / (.62 * dx / Math.sqrt(2 * G * maks))), steg = Math.round(T / dt), pr = Math.round(hver / dt), a = dt * G / dx, c = dt / dx, ut = []; // Små topper i det grunne vannet rundt øyene glattes ut, ellers stikker de opp som nåler
  const gl = new Float32Array(N), gm = new Float32Array(N), glatt = (a, b) => { for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++, k++) { let s = 0, w = 0; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const o = k + q * n + p; if (i + p < 0 || i + p >= n || j + q < 0 || j + q >= m || !D[o]) continue; const g = (p ? 1 : 2) * (q ? 1 : 2) * Math.min(1, D[o] / 500); s += a[o] * g; w += g; } b[k] = w ? s / w : 0; } };
  const lagre = () => { glatt(e, gl); glatt(gl, gm); ut.push(felt(n, m, (u, v, i, j) => { const k = j * n + i; return 5.5 * Math.tanh((D[k] > 800 ? e[k] * .5 + gm[k] * .5 : gm[k]) / 5.5); })); }; lagre();
  const Hx = new Float32Array(N), Hz = new Float32Array(N); for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++, k++) { Hx[k] = i < n - 1 && D[k] && D[k + 1] ? (D[k] + D[k + 1]) / 2 * a : 0; Hz[k] = j < m - 1 && D[k] && D[k + n] ? (D[k] + D[k + n]) / 2 * a : 0; }
  for (let s = 1; s <= steg; s++) {
    for (let k = 0; k < N; k++) { if (Hx[k]) q[k] -= Hx[k] * (e[k + 1] - e[k]); if (Hz[k]) r[k] -= Hz[k] * (e[k + n] - e[k]); }
    for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++, k++) if (D[k]) { let f = q[k] - (i ? q[k - 1] : -e[k] * Math.sqrt(G * D[k])) + r[k] - (j ? r[k - n] : 0); if (i === n - 1) f += e[k] * Math.sqrt(G * D[k]); e[k] -= c * f; }
    if (s % pr === 0) lagre();
  }
  return { ut, hver, T };
}
