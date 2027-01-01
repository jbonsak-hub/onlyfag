/* Typene vulkaner: skjoldvulkan, stratovulkan, sinderkjegle, spaltevulkan, lavadom og kaldera. Fjellene vokser fram lag for lag. */
import { THREE } from '../blokk3d/motor.js?v=1';
import { Blokk, bl, klem, klokke, myk, ru, rutenett, rygger } from '../blokk3d/blokk.js?v=1';
import { Ting } from '../blokk3d/ting.js?v=1';
import { hentSted } from '../blokk3d/steder.js?v=1';
import { fro } from '../blokk3d/roeyk.js?v=1';
import { Skyer, Slor } from './vulkan-typer-sky.js?v=1';
import { Elv, glatt, Halo, Kammer, Sprut } from './vulkan-typer-lava.js?v=1';
import { haug, kyst, mobil, V3 } from './vulkan-typer-utbrudd.js?v=1';
const L = 560, DAG = { az: -60, el: 26, styrke: 3.1, farge: '#ffe8cc', himmel: 1.05 }, HIMMEL = { topp: '#5b90c2', midt: '#d3e3ec', bunn: '#12283a', h: .45 };

/* Lavastrømmer som renner nedover fjellet i alle retninger, tegnet på bakken i skyggeleggingen. uS: (x, z, rekkevidde, styrke), uSt: hvor mange runder som har rent, uSn: hvor mange i bredden.
   uBar: (x, z, radius, styrke) er nytt fjell uten planter, uBarF er fargen: aske eller lava */
function strommer(b, { n = 26, hale = .5, bred = 1 } = {}) {
  const U = { uS: { value: new THREE.Vector4(0, 0, 100, 0) }, uSt: { value: 0 }, uSn: { value: n }, uSh: { value: hale }, uSb: { value: bred }, uBar: { value: new THREE.Vector4(0, 0, 50, 0) }, uBarF: { value: new THREE.Color('#8f7f70') } }, m = b.landM, f = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { f.call(m, s, r); Object.assign(s.uniforms, U); s.fragmentShader = s.fragmentShader.replace('float gGlo;', `float gGlo;uniform vec4 uS,uBar;uniform float uSt,uSn,uSh,uSb;uniform vec3 uBarF;
float strom(vec2 p,out float mork){mork=0.;float g=0.;vec2 e=p-uS.xy;float r=length(e)/uS.z;if(uS.w<=0.||r>1.15)return 0.;float v=atan(e.y,e.x)/6.28318+.5;v+=(ru(p*5./uS.z+3.)-.5)*.2*smoothstep(0.,.5,r)+(sus(p*22./uS.z)-.5)*.016;for(int k=0;k<2;k++){float N=uSn*(k==0?1.:1.6),c=v*N+float(k)*.37,id=mod(floor(c),floor(N)),x=abs(fract(c)-.5)*2.,tt=uSt+kast(vec2(id,4.+float(k))),cy=floor(tt),fa=fract(tt);float lg=mix(.4,1.,kast(vec2(id,cy+3.))),front=lg*smoothstep(0.,.5,fa)*1.05,br=min(.95,(mix(1.,.34,smoothstep(0.,.35,r))+.2*smoothstep(front-.1,front,r))*uSb);float inne=smoothstep(br,br-.22,x)*smoothstep(front,front-.025,r)*step(.48,kast(vec2(id+.5,cy+float(k)*9.)));g=max(g,inne*(1.-smoothstep(.46,.46+uSh,fa)));mork=max(mork,inne*(1.-.6*smoothstep(.7,1.,fa)));}return g*uS.w;}`)
      .replace('gGlo=vAux.w;', `if(uBar.w>0.){float q=length((vW.xz-uBar.xy)*vec2(1.,1.))/uBar.z+.22*(n1-.5)+.1*(n2-.5);f=mix(f,uBarF*(.72+.36*n2+.2*n3)*mix(1.,.8,bratt),(1.-smoothstep(.8,1.,q))*uBar.w);}float mo;float gS=strom(vW.xz,mo);f=mix(f,vec3(.05,.042,.042)*(.8+.6*n3),mo*uS.w*.86);gGlo=max(vAux.w,gS);`); }; return U;
}

/* ---------- 5. Skjoldvulkan: Mauna Loa. Høydene er tegnet dobbelt så store som de er ---------- */
export async function skjold(M) {
  const T = await hentSted('maunaloa'), K = L / T.l, B = T.b * K, OV = 2, KH = K * OV / 1000, ZT = -8 * K, G = new THREE.Group(), BUNN = -5300 * KH, st = rutenett((x, z) => ru(x * .05 + 3, z * .05) - .5, -L / 2, L / 2, -B, 0, 260, 150);
  const F = rutenett((x, z) => { let h = T.h((x + L / 2) / L, 1 + z / B) * KH; return h; }, -L / 2, L / 2, -B, 0, 401, 229), f0 = (x, z) => F(x, Math.min(0, z));
  // Fjellet vokser med samme form hele veien: lavere og smalere jo yngre det er
  const ved = (x, z, s) => { if (s > .999) return f0(x, z); if (s < .002) return BUNN + .8 * st(x, z); const q = s ** .62, h = f0(klem(x / q, -L / 2, L / 2), klem(ZT + (z - ZT) / q, -B, 0)); return BUNN + Math.max(0, h - BUNN) * s + 1.1 * st(x, z) * (1 - s); };
  const N = 11, S0 = Array.from({ length: N }, (_, i) => 1 - ((i + 1) / (N + 1)) ** 1.05);
  const b = new Blokk({ l: L, b: B, dyp: 72, nx: mobil ? 180 : 256, nz: mobil ? 76 : 104, topp: (x, z, s) => ved(x, z, s.v), teppe: T.bilde, hav: { topp: () => 0, dyp: 24, farge: '#1b6a94', tett: .6, snitt: .66 }, flate: { gress: '#54474a', fjell: '#4b4043', fjell2: '#332b2f', sand: '#51474a', bunn: '#7d7468', klar: 9, skala: 1.6 },
    lagene: [...S0.map((_, i) => ({ a: ['#5d4e51', '#4a3d41'][i % 2], b: ['#443a3e', '#352b30'][i % 2], monster: 'lag', tett: 3.2 })), { a: '#54464a', b: '#3c3136', monster: 'lag', tett: 3 }, { a: '#5a6672', b: '#434d58', monster: 'basalt', tett: 1.3 }, { a: '#8e5d4b', b: '#6d4336', monster: 'mantel' }], lag: (x, s, t, ut) => { const h = ut[0][0]; for (let i = 0; i < N; i++) { ut[i + 1][0] = Math.min(h, ved(x, 0, S0[i])); ut[i + 1][1] = x; } ut[N + 1][0] = Math.min(h, BUNN - 1); ut[N + 2][0] = BUNN - 12 - 5 * klokke(x, 0, 90); ut[N + 3][0] = -1e4; for (let i = N + 1; i < N + 4; i++) ut[i][1] = x; } });
  b.U.uSjo.value = 0; b.U.uSno.value = 900; b.U.uSkog.value = 0; b.U.uTeppeMin.value.set(.2, 1.2); const U = strommer(b, { n: 30 }); G.add(b.G);
  return { G, b, ved, KH, K, B, ZT, topp: f0(0, ZT), k: { x: 8, y: -6, z: -80, d: 400, az: -12, el: 17 }, S: { yloa: 1, yflom: 1, ystrom: 0 }, lys: DAG, bak: HIMMEL, skygge: [330, 0, 0, -140], oppdater(S, t) {
    const v = S.yloa; b.oppdater({ v }, t); b.U.uTeppeA.value = myk(.985, 1, v); U.uS.value.set(0, ZT, 118 * Math.max(.1, v ** .62), S.yflom); U.uSt.value = S.ystrom + t * .07;
  } };
}

/* ---------- 6. Stratovulkan: Fuji. 18,7 enheter er én km, og høydene er ikke strukket ---------- */
const ASKE = new THREE.Color('#a8957f'), LAVA = new THREE.Color('#4a3f42');
export async function strato(M) {
  const T = await hentSted('fuji'), K = L / T.l, B = T.b * K, KH = K / 1000, G = new THREE.Group(), NED = 760 * KH, R0 = 196, ZT = -1.2 * K;
  const F = rutenett((x, z) => T.h((x + L / 2) / L, 1 + z / B) * KH - NED, -L / 2, L / 2, -B, 0, 401, 321);
  // Landet uten Fuji: høyden på kanten av fjellet, fordelt innover
  const kant = Array.from({ length: 60 }, (_, i) => { const v = Math.PI * (.96 + 1.08 * i / 59), x = R0 * Math.cos(v), z = Math.min(0, ZT + R0 * Math.sin(v)); return [x, z, Math.min(F(x, z), 3)]; }), under = rutenett((x, z) => { let s = 0, n = 0; for (const [a, c, h] of kant) { const w = 1 / ((x - a) ** 2 + (z - c) ** 2 + 30) ** 1.5; s += w * h; n += w; } return s / n + 2 * (ru(x * .03, z * .03) - .5); }, -L / 2, L / 2, -B, 0, 200, 120);
  const prof = Array.from({ length: 90 }, (_, i) => { const r = i / 89 * R0; let s = 0; for (let k = 0; k < 24; k++) { const v = Math.PI * (1.02 + .96 * k / 23), x = r * Math.cos(v), z = ZT + r * Math.sin(v); s += F(x, z) - under(x, z); } return s / 24; }), H = prof[4], P = r => { const a = klem(r / R0 * 89, 0, 88.99), i = a | 0; return Math.max(0, prof[i] + (prof[i + 1] - prof[i]) * (a - i)); }; for (let i = 0; i < 4; i++) prof[i] = H;
  const rn = rutenett((x, z) => { const v = Math.atan2(z - ZT, x), r = Math.hypot(x, z - ZT); return 2.6 * (rygger(v * 6 + 20, r * .006 + 1) - .42) * myk(3, 30, r) * myk(R0, 60, r) + .9 * (ru(x * .12, z * .12) - .5); }, -L / 2, L / 2, -B, 0, 360, 220);
  const ved = (x, z, s) => { const f = F(x, z); if (s > .999) return f; const r = Math.sqrt(x * x + (z - ZT) * (z - ZT)); if (r > R0 * 1.25) return f; const q = s ** .55 + .001, y = under(x, z) + P(r / q) * s + (s > .02 ? rn(x, z) * Math.min(1, s * 2) - 2.4 * klokke(r, 0, 2.6) * Math.min(1, s * 3) : 0), m = f + .02 < y ? f + .02 : y; return bl(m, f, Math.max(myk(R0 * .96, R0 * 1.25, r), myk(.96, 1, s))); };
  const N = 10, S0 = Array.from({ length: N }, (_, i) => 1 - (i + 1 - (i % 2 ? 0 : .22)) / (N + .3));
  const ASK = { a: '#b59c84', b: '#8f7863', monster: 'sand', tett: 1.5 }, LAV = { a: '#54464a', b: '#3c3136', monster: 'basalt', tett: 1.5 };
  const b = new Blokk({ l: L, b: B, dyp: 58, nx: mobil ? 180 : 256, nz: mobil ? 80 : 110, topp: (x, z, s) => ved(x, z, s.v), teppe: T.bilde, flate: { gress: '#8a7c6c', fjell: '#7d6e60', fjell2: '#5f534b' }, lagene: [...S0.map((_, i) => i % 2 ? LAV : ASK), { a: '#a88d74', b: '#846c58', monster: 'lag' }, { a: '#b08a72', b: '#8a6a58', monster: 'gneis' }], lag: (x, s, t, ut) => { const h = ut[0][0]; for (let i = 0; i < N; i++) { ut[i + 1][0] = Math.min(h - .05, ved(x, 0, S0[i])); ut[i + 1][1] = x; } const u = under(x, 0), w = myk(R0, R0 * .8, Math.abs(x)); ut[N + 1][0] = Math.min(h, bl(h, u, w)) - 6; ut[N + 2][0] = -1e4; ut[N + 1][1] = ut[N + 2][1] = x; } });
  b.U.uSno.value = 900; b.U.uSkog.value = 0; const U = strommer(b, { n: 16, bred: 1.15 });
  // Askesøyla i askefasene
  const sky = new Skyer({ n: mobil ? 130 : 230, detalj: 4, U: { uO: V3(0, 20, ZT), uKr: 1 }, bane: `
void bane(vec4 f,float i,out vec3 p,out float R,out vec4 fa,out float glo,out vec3 akse,out float rull){float u=fract(uT/15.+i*.61803399),a=f.x*6.28318,y=1.-pow(1.-u,1.6),rk=2.+15.*y;p=uO+vec3(cos(a)*rk*sqrt(f.y)+70.*u*u,86.*y*mix(.82,1.06,f.z)*(.3+.7*uKr),sin(a)*rk*sqrt(f.y)-16.*u*u);R=(2.2+11.*y)*(.65+.55*f.w)*smoothstep(0.,.02,u)*(1.-smoothstep(.72,1.,u))*smoothstep(0.,.5,uKr-.5*u);fa=vec4(mix(vec3(.22,.20,.19),vec3(.50,.47,.45),smoothstep(0.,.7,y)),1.);glo=(1.-smoothstep(0.,.03,y))*.3;akse=vec3(-sin(a),0.,cos(a));rull=-u*7.-f.y*6.;}` });
  G.add(b.G, sky.m); return { G, b, ved, F, KH, NED, K, H, ZT, k: { x: 0, y: 22, z: -70, d: 420, az: -14, el: 11 }, S: { yfuji: 1, yaske: 0, yflom: 0, ystrom: 0, yaskeg: 1 }, lys: DAG, bak: HIMMEL, skygge: [330, 0, 0, -140], oppdater(S, t) {
    const v = S.yfuji, r = 205 * v ** .55; b.oppdater({ v }, t); U.uS.value.set(0, ZT, 118 * v ** .55, S.yflom); U.uSt.value = S.ystrom + t * .05; U.uBar.value.set(0, ZT, Math.max(8, r), (1 - myk(.965, 1, v)) * myk(0, .03, v)); U.uBarF.value.copy(LAVA).lerp(ASKE, S.yaskeg ?? 1); sky.m.visible = S.yaske > .01; if (sky.m.visible) { sky.sol(M); sky.sett(t, { uO: [0, ved(0, ZT, v), ZT], uKr: S.yaske }); }
  } };
}
