/* De fire utbruddene: lavasøyler, små smell, askesøyla over Vesuv og magma som møter havet. */
import { THREE } from '../blokk3d/motor.js?v=1';
import { Blokk, bl, klem, klokke, myk, ru, rutenett, rygger } from '../blokk3d/blokk.js?v=1';
import { Ting } from '../blokk3d/ting.js?v=1';
import { hentSted } from '../blokk3d/steder.js?v=1';
import { fro } from '../blokk3d/roeyk.js?v=1';
import { Skyer, Slor } from './vulkan-typer-sky.js?v=1';
import { Elv, glatt, Halo, Kammer, naerElv, Sprut } from './vulkan-typer-lava.js?v=1';
export const mobil = innerWidth < 700, V3 = (...a) => new THREE.Vector3(...a);
/** Dypet utenfor kysten: 0 på land, og avstanden til nærmeste strand ute i havet (i enheter). */
export function kyst(T, L, B, n = 161) { const m = Math.round(n * B / L), A = new Uint8Array(n * m), C = [], D = new Float32Array(n * m), X = i => -L / 2 + L * i / (n - 1), Z = j => -B + B * j / (m - 1); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) A[j * n + i] = T.h(i / (n - 1), j / (m - 1)) > 2 ? 1 : 0; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if (A[j * n + i] && ((i && !A[j * n + i - 1]) || (i < n - 1 && !A[j * n + i + 1]) || (j && !A[j * n - n + i]) || (j < m - 1 && !A[j * n + n + i]))) C.push(X(i), Z(j)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if (!A[j * n + i]) { const x = X(i), z = Z(j); let d = 1e9; for (let k = 0; k < C.length; k += 2) d = Math.min(d, (C[k] - x) ** 2 + (C[k + 1] - z) ** 2); D[j * n + i] = Math.sqrt(d); } return rutenett((x, z) => D[Math.round((z + B) / B * (m - 1)) * n + Math.round((x + L / 2) / L * (n - 1))], -L / 2, L / 2, -B, 0, n, m); }

/* ---------- 1. Rolig utbrudd. 1 enhet er 1,5 meter ---------- */
const TY = 6.6, langs = (A, Å, s) => [bl(A[0], Å[0], s), bl(A[1], Å[1], s)];
export function rolig(M) {
  const L = 560, B = 400, G = new THREE.Group(), A = [168, 0], Å = [-150, -380], F0 = .2, F1 = .96, dx = Å[0] - A[0], dz = Å[1] - A[1], LL = dx * dx + dz * dz, u = [0, 0, 0];
  const E1 = glatt([[34, -160, 7], [10, -136, 11], [-4, -108, 13], [14, -80, 14], [48, -60, 15], [70, -38, 18], [78, -9, 21]], 110), E2 = glatt([[-61, -274, 5], [-100, -248, 8], [-126, -208, 9], [-116, -164, 9], [-140, -120, 10], [-134, -86, 12]], 80);
  const g = rutenett((x, z) => { const t = ((x - A[0]) * dx + (z - A[1]) * dz) / LL, d = Math.hypot(x - A[0] - dx * t, z - A[1] - dz * t); let y = -z * .075 - x * .012 + 11 * (ru(x * .011 + 3, z * .011) - .5) * 2 + 3.4 * (ru(x * .05, z * .05 + 7) - .5) * 2 + 1.3 * (ru(x * .17, z * .17) - .5) * 2 + 17 * klokke(Math.hypot(x + 62, (z + 34) * 1.15), 0, 27); y += (8 + 7 * ru(x * .07, z * .07)) * klokke(d, 0, 12) * myk(.1, .24, t) * myk(1.04, .95, t) - 5 * klokke(d, 0, 2.6); for (const P of [E1, E2]) { naerElv(P, x, z, u); const k = u[0] / u[1]; y += 3.6 * klokke(k, 1.32, .28) - 5 * myk(1.2, .6, k) * myk(0, .05, u[2] + (k < 1 ? .03 : 0)); } return y; }, -L / 2, L / 2, -B, 0, 360, 260);
  const b = new Blokk({ l: L, b: B, dyp: 120, nx: mobil ? 200 : 320, nz: mobil ? 90 : 150, topp: g, lagene: [{ a: '#54464a', b: '#3c3136', monster: 'lag', tett: 1.5 }, { a: '#5d4c4c', b: '#443839', monster: 'basalt', tett: .7 }, { a: '#4a3d40', b: '#342a2e', monster: 'lag', tett: 1 }], lag: (x, s, t, ut) => { const h = ut[0][0]; ut[1][0] = h - 26 - 5 * Math.sin(x * .02); ut[2][0] = -72 + 6 * Math.sin(x * .015 + 1); ut[3][0] = -1e4; for (let i = 1; i < 4; i++) ut[i][1] = x; }, flate: { gress: '#51474a', fjell: '#40363b', fjell2: '#2c2529' } }); b.U.uSkog.value = 0; b.Us.uDemp.value = .55; b.oppdater({}, 0);
  // Lavasøylene langs sprekken: høyde og bakken for hver av dem
  const H = [.3, .46, .74, 1, .8, .56, .72, .46, .32], paa = k => langs(A, Å, bl(F0, F1, (k + .5) / 9)), Hv = H.map((h, k) => { const [x, z] = paa(k); return V3(h, g(x, z) + 1, z); });
  const s = new Sprut({ n: mobil ? 3000 : 6500, tyng: TY, hale: .16, U: { uA: V3(A[0], 0, A[1]), uB: V3(Å[0], 0, Å[1]), uAap: 1, uMaks: 150 }, kast: `uniform vec3 uH[9];
void kast(vec4 f,float i,out vec3 o,out vec3 v,out float a,out float liv,out float str,out float va){
  float k=floor(f.x*9.),s=(k+.5)/9.,h=uH[int(k)].x,br=fract(f.x*9.)-.5;vec3 b=mix(uA,uB,mix(${F0},${F1},s+br*.8/9.));b.y=uH[int(k)].y;
  float start=abs(s-.38)*.9,ap=smoothstep(start,start+.45,uAap),stor=step(f.w,.07);h*=uMaks*ap*(.86+.14*sin(uT*.9+k*2.4))*(.95+.05*sin(uT*3.1+k))*(1.-1.5*br*br);
  float q=pow(f.y,.5),v0=sqrt(2.*uTyng*max(h,.01));liv=2.*sqrt(2.*uTyng*uMaks*uH[int(k)].x)/uTyng*(stor>.5?.42:1.);a=fract(uT/liv+f.w*7.13+f.z*3.)*liv;
  float an=f.z*43.98,sp=(.03+.11*(1.-q)*(1.-q))*v0;v=vec3(cos(an)*sp,v0*(.55+.45*q),sin(an)*sp);o=b+vec3((f.w-.5)*2.,0.,(f.z-.5)*2.);
  float y=v.y*a-.5*uTyng*a*a,l=a/liv;if(y<-3.||ap<.01)a=-1.;va=mix(1.02,.36,pow(l,.8))-.12*f.w;str=.55+1.15*f.w*f.w;if(stor>.5){str=(3.4+3.*f.y)*(1.-.4*l);va=.92-.3*l;}
}` }); s.U.uH = { value: Hv };
  const e1 = new Elv(E1, g, { over: 2.4, fart: 10, kald: .6 }), e2 = new Elv(E2, g, { over: 2, fart: 7, kald: .8 }), spr = new Elv(glatt([0, .25, .5, .75, .99].map(q => [...langs(A, Å, q), 2.4]), 90), g, { over: 3.4, fart: 1, kald: 0 });
  // Magmaen som kommer opp i sprekken, sett i snittet
  const yt = g(A[0], 0), km = new Kammer({ x0: 120, x1: 216, y0: -120, y1: yt + 4, U: { uTp: yt }, form: 'float form(vec2 p){float x=168.+3.*sin(p.y*.06)+2.*sin(p.y*.13+1.);return max(abs(p.x-x)-2.6-.012*max(0.,-p.y)*(1.+.5*sin(p.y*.09)),p.y-uTp+1.);}' });
  const lys = [1, 3.5, 6.4].map(k => { const [x, z] = paa(k), l = new THREE.PointLight('#ff6a22', 0, 0, 1.6); l.position.set(x, g(x, z) + 50, z + 6); G.add(l); return l; }), haloer = H.map(() => { const o = new Halo('#ff5016'); G.add(o); return o; });
  const hus = new Ting([{ type: 'hus', x: -62, z: -36, b: 10, d: 7, h: 6, vegg: '#cfc4b2', tak: '#6d3a30', rot: .22 }, { type: 'hus', x: -49, z: -45, b: 5, d: 4, h: 3.4, vegg: '#8b4a3a', tak: '#4a3a38', rot: -.3 }], { vindu: [2.4, 3.4] }); hus.natt.value = 2.2; hus.oppdater(b);
  // Gassen fra sprekken: tynn, og lyst opp nedenfra av lavaen
  const gass = new Slor({ n: mobil ? 60 : 110, U: { uA: V3(A[0], 0, A[1]), uB: V3(Å[0], 0, Å[1]), uAap: 1 }, bane: `
void bane(vec4 f,float i,out vec3 p,out float R,out vec4 fa,out float ly,out float vr,out float sk){float u=fract(uT/40.+i*.61803399);p=mix(uA,uB,.24+.68*f.x)+vec3((f.y-.5)*16.,70.+230.*u,(f.z-.5)*16.);p.xz+=vec2(150.,-10.)*u*u;R=(24.+74.*u)*(.7+.6*f.w);fa=vec4(vec3(.62,.58,.60),.34*smoothstep(0.,.14,u)*(1.-smoothstep(.45,1.,u))*smoothstep(.3,1.,uAap));ly=.5;vr=uT*.05*(f.z-.5);sk=1.;}` }); gass.U.uHim.value.set('#3b4468');
  G.add(b.G, km.m, spr.G, e1.G, e2.G, s.m, gass.m, hus.G);
  return { G, b, hus, hoy: g, paa, H, E1, E2, k: { x: 8, y: 58, z: -130, d: 640, az: -14, el: 12 }, S: { yapen: 1, yelv: 1 }, lys: { az: -78, el: 8, styrke: .7, farge: '#ff9c74', himmel: .6, hf: '#7486c4', jf: '#3a2a30' }, bak: { topp: '#0a1230', midt: '#8e4b52', bunn: '#090d16', h: .34, stjerner: .07, sol: [.12, .32, .2] }, skygge: [330, 0, 0, -150], oppdater(S, t) {
    const o = S.yapen, bl2 = .87 + .08 * Math.sin(t * 7.3) + .05 * Math.sin(t * 17.1 + 1); s.sett(M, t, { uAap: o }); e1.sett(t, { uFront: S.yelv }); e2.sett(t, { uFront: klem(S.yelv * 1.25 - .25) }); spr.sett(t, { uFront: 1, uLys: Math.min(1, o * 3) }); spr.G.visible = o > .003; km.sett(t, { uVarm: .35 + .65 * Math.min(1, o * 2) }); gass.sol(M); gass.sett(t, { uAap: o, uLava: [...paa(3.4).toSpliced(1, 0, 90), 120], uLavaF: [2.3 * o * bl2, .62 * o * bl2, .14 * o * bl2] });
    lys.forEach((l, k) => { l.intensity = 6400 * o * bl2 * [.7, 1.4, .9][k]; }); haloer.forEach((h, k) => { const [x, z] = paa(k), y = 150 * H[k] * o; h.sett(x, y * .45 + 10, z, 44 + y * .6, .26 * o * bl2); });
  } };
}

/* ---------- 2. Små smell: Stromboli. 1 enhet er 10 meter ---------- */
export async function smell(M) {
  const T = await hentSted('stromboli'), L = 560, K = L / T.l, B = T.b * K, G = new THREE.Group(), d0 = kyst(T, L, B), KR = [0, -5];
  // Høydedataene er grove her. De jevnes ut, og renner og kratre tegnes inn
  const raa = rutenett((x, z) => { let s = 0, n = 0; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const w = Math.exp(-(i * i + j * j) / 3); s += w * T.h((x + 4 * i + L / 2) / L, 1 + Math.min(0, z + 4 * j) / B); n += w; } return s / n / 1000 * K; }, -L / 2, L / 2, -B, 0, 281, 161);
  const g = rutenett((x, z) => { const h = raa(x, z), d = d0(x, z); if (d > 1) return -d * .52 - 2.5 * ru(x * .05, z * .05); const r = Math.hypot(x - 20, z + 40), v = Math.atan2(z + 40, x - 20), m = myk(18, 60, r) * myk(1, 12, h); let y = h * 1.03 + m * (4.4 * (rygger(v * 5.2 + 40, r * .006 + 2) - .42) + 2.2 * (rygger(v * 13 + 7, r * .012) - .42)) + 1.6 * (ru(x * .09, z * .09) - .5) * myk(0, 4, h); for (const [cx, cz, cr, cd] of [[0, -1.5, 9.5, 10], [-25, -12, 7, 5], [24, -14, 6.5, 4]]) { const q = Math.hypot(x - cx, z - cz) / cr; y += cd * .34 * klokke(q, 1.25, .3) - cd * klokke(q, 0, .55); } return Math.max(y, .7); }, -L / 2, L / 2, -B, 0, 420, 240);
  const F = [.07, .16, .25, .36, .47, .6];
  const b = new Blokk({ l: L, b: B, dyp: 150, nx: mobil ? 200 : 330, nz: mobil ? 90 : 150, topp: g, teppe: T.bilde, hav: { topp: () => 0, dyp: 90, farge: '#123a55', tett: .62, snitt: .84 }, flate: { gress: '#6a6450', fjell: '#5a4d4c', fjell2: '#39302f', klar: 20 },
    lagene: [...F.map((_, i) => i % 2 ? { a: '#54464a', b: '#3c3136', monster: 'basalt', tett: 1.2 } : { a: '#b59c84', b: '#8f7863', monster: 'sand', tett: 1.3 }), { a: '#7a675f', b: '#5b4b48', monster: 'lag', tett: .8 }], lag: (x, s, t, ut) => { const h = ut[0][0], e = (h + 62) * myk(-300, -150, -Math.abs(x)); F.forEach((f, i) => { ut[i + 1][0] = h - (h + 90) * f * (.5 + .5 * myk(330, 40, Math.abs(x))); ut[i + 1][1] = x; }); ut[7][0] = -1e4; ut[7][1] = x; } });
  b.U.uSkog.value = 0; b.U.uSjo.value = .4; b.U.uTeppeA.value = .5; b.Us.uDemp.value = .42; b.Uv.uHimmel.value.set('#8f6d86'); b.vM.uniforms.uA.value.set('#2c6480'); b.vM.uniforms.uB.value.set('#0a2741'); b.oppdater({}, 0);
  const yk = g(0, -1), vx = 0;
  // Røret med én stor boble på vei opp
  const ror = new Kammer({ x0: -26, x1: 26, y0: -150, y1: yk + 6, skala: 1.5, U: { uTp: g(0, 0) + .6, uBy: -60, uBs: 1, uBa: 1 }, form: `float rx(float y){return ${vx.toFixed(1)}+2.6*sin(y*.045+.6)*smoothstep(0.,30.,uTp-y);}
float form(vec2 p){float w=4.5+1.1*sin(p.y*.11)+2.4*smoothstep(12.,0.,uTp-p.y);return max(abs(p.x-rx(p.y))-w,p.y-uTp);}`, ekstra: `
{float cx=rx(p.y);vec2 b=p-vec2(cx,uBy);b/=uBs;float e=(length(vec2(b.x/3.7,b.y>0.?b.y/5.2:b.y/9.))-1.)*3.7*uBs,k=fwidth(e)*1.2;float m=smoothstep(k,-k,e)*uBa;vec3 gs=mix(vec3(1.,.90,.72),vec3(1.,.66,.34),smoothstep(0.,-2.4,e));col=mix(col,gs,m);col=mix(col,vec3(1.,.98,.92),smoothstep(1.,.2,abs(e))*uBa*inne);a=max(a,m);
vec2 q2=vec2(p.x-cx,p.y-uT*5.)*.32,g2=floor(q2);vec2 o2=vec2(kast(g2),kast(g2+3.))*.5+.25;float r2=length(fract(q2)-o2)-.13*kast(g2+6.);col=mix(col,vec3(1.,.93,.8),smoothstep(.05,-.02,r2)*step(.62,kast(g2+1.))*inne*.85*step(.5,-form(p)));}` });
  // Klumpene: fart og landing regnes ut én gang, for tre ulike smell
  const P = 7.2, TY2 = 9.5, N = mobil ? 900 : 1700, E = new Float32Array(N * 4), ut0 = [0, yk - 1, -4]; for (let i = 0; i < N; i++) { const q = fro(i * 3.1 + 5), h = 5 + 43 * fro(i * 1.7 + 3) ** 1.15, th = .05 + .5 * fro(i * 2.3 + 8) ** 1.1, az = fro(i * 5.9 + 1) * 6.283, v = Math.sqrt(2 * TY2 * h), sk = (i % 3 - 1) * .16, vx0 = v * (Math.sin(th) * Math.cos(az) + sk), vy = v * Math.cos(th), vz0 = -Math.abs(v * Math.sin(th) * Math.sin(az)) * (q < .2 ? -.25 : 1); let a = .15; for (; a < 9; a += .05) { const x = ut0[0] + vx0 * a, y = ut0[1] + vy * a - TY2 / 2 * a * a, z = Math.min(0, ut0[2] + vz0 * a); if (y < g(x, z) && a > .4) break; } E.set([vx0, vy, vz0, a], 4 * i); }
  const sp = new Sprut({ n: N, tyng: TY2, hale: .17, eks: E, U: { uO: V3(...ut0), uSm: V3(99, 99, 1.2) }, kast: `void kast(vec4 f,float i,out vec3 o,out vec3 v,out float a,out float liv,out float str,out float va){float s=mod(i,3.),al=(s<.5?uSm.x:s<1.5?uSm.y:uSm.z)-f.x*f.x*.7;o=uO;v=eks.xyz;liv=99.;a=min(al,eks.w);float ned=max(0.,al-eks.w);va=mix(1.1,.72,smoothstep(0.,2.6,a))*exp(-ned*.42)-.1*f.y;gHale=ned>0.?.0:1.;str=(.5+1.15*f.z*f.z*f.z)*(ned>0.?.9:1.);if(va<.12)str=0.;if(al<0.)a=-1.;}` });
  const ash = new Slor({ n: mobil ? 60 : 105, U: { uSm: V3(99, 99, 1.2), uO: V3(0, yk, -6) }, bane: `
void bane(vec4 f,float i,out vec3 p,out float R,out vec4 fa,out float ly,out float vr,out float sk){float s=mod(i,3.),a=(s<.5?uSm.x:s<1.5?uSm.y:uSm.z)-f.x*.9,k=1.-exp(-a*.55);p=uO+vec3((f.y-.5)*14.+34.*a*.16*(1.+f.w),4.+(26.+44.*f.z)*k+a*3.,(f.w-.5)*12.-a*1.5);R=(5.+17.*k)*(.7+.6*f.w);fa=vec4(mix(vec3(.38,.33,.33),vec3(.56,.5,.52),f.z),.62*smoothstep(0.,.5,a)*(1.-smoothstep(4.,13.,a)));if(a<0.)R=0.;ly=.55;vr=a*.2*(f.z-.5);sk=1.;}` }); ash.U.uHim.value.set('#46507a');
  const lys = new THREE.PointLight('#ff6a22', 0, 0, 1.7); lys.position.set(0, yk + 14, -2); const hal = new Halo('#ff5a1a'), hal2 = new Halo('#ff5a1a'), by = [[-214, -62], [-205, -76], [-219, -48], [-196, -88], [-209, -58], [-225, -70], [-201, -66], [198, -46], [191, -52]].map(([x, z]) => { const h = new Halo('#ffc46a'); h.sett(x, Math.max(1, g(x, z)) + 1.2, z, 2.1, .85); G.add(h); return h; });
  G.add(b.G, ror.m, ash.m, sp.m, lys, hal, hal2);
  const naar = t => { const u = t + P * .62 + 1.25, c = Math.floor(u / P - .62), f = u / P - .62 - c; return { a: [0, 1, 2].map(s => (((c - s) % 3 + 3) % 3 + f) * P), f }; };
  return { G, b, hoy: g, yk, k: { x: 6, y: 92, z: -30, d: 340, az: 14, el: 9 }, lys: { az: -70, el: 9, styrke: .8, farge: '#ffab84', himmel: .62, hf: '#7486c4', jf: '#3a2a30' }, bak: { topp: '#0b1434', midt: '#8a4c56', bunn: '#0a1220', h: .4, stjerner: .07, sol: [.1, .42, .24] }, skygge: [330, 0, 0, -120], boble: 0, oppdater(S, t) {
    const { a, f } = naar(t), u = f / 1, opp = myk(.25, 1, u) ** 1.5; b.oppdater({}, t); ror.sett(t, { uBy: bl(-128, yk - 4, opp), uBs: bl(.72, 1.18, opp), uBa: myk(.2, .3, u) }); this.bobleY = bl(-128, yk - 4, opp); this.bobleA = u > .3 && u < .95; sp.sett(M, t, { uSm: a }); ash.sol(M); const gn = Math.exp(-Math.min(...a) * 1.1), l = .42 + .06 * Math.sin(t * 6.1) + 1.25 * gn; ash.sett(t, { uSm: a, uLava: [0, yk + 6, -4, 42], uLavaF: [3.2 * l, .8 * l, .18 * l] }); lys.intensity = 2300 * l; hal.sett(0, yk + 5, 0, 26 + 22 * gn, .36 * l); hal2.sett(-25, g(-25, -12) + 5, -12, 9, .5);
  } };
}

/* ---------- 3. Askesøyla over Vesuv. 12,2 enheter er én km, og høydene er ikke strukket ---------- */
/** Søyla. uF er hvor høyt den har kommet (0–1), uBr hvor langt skiva øverst har bredt seg (0–1). Toppen skyter litt over, synker og glir ut i skiva. */
export const SKIVE = `float flik(vec2 e){return 1.+.12*e.x*e.y*2.+.09*sin(e.x*5.+e.y*3.+1.)+.07*sin(e.y*7.-e.x*4.+2.)+.05*sin(e.x*13.+e.y*9.);}`;
export const SOYLE = `${SKIVE}
void bane(vec4 f,float i,out vec3 p,out float R,out vec4 fa,out float glo,out vec3 akse,out float rull){
  float u=fract(uT/uLiv+i*.61803399),o=.56,s=min(u/o,1.),w=max(0.,(u-o)/(1.-o)),H=uH*uF,y=1.-pow(1.-s,1.45);
  float a=f.x*6.28318+u*.9,rk=uR0+H*(.06*y+.11*y*y),c=sqrt(mix(.3,1.,f.y));vec2 e=vec2(cos(a),sin(a));
  p=vec3(e.x*rk*c,H*y*(1.-.085*uBr*smoothstep(.6,1.,y)),e.y*rk*c);R=uR0*.8+rk*(.44+.26*f.z);
  float ned=smoothstep(0.,.5,w),E=uH*uPar*sqrt(w)*mix(.4,1.,sqrt(f.w))*mix(.3*smoothstep(0.,.3,uF),.3,uBr);
  p.xz+=e*E*vec2(1.,.82);p.y=mix(p.y-H*.05*ned*(1.-f.z),H*(.865+.07*(f.z-.4)),ned*(.35+.65*uBr));
  R*=1.-uBr*(.18*smoothstep(.75,1.,y)+.42*ned);R*=1.-smoothstep(mix(.45,.3,uBr),1.,w);R*=smoothstep(0.,.004,u);
  p.xz+=uVind*uH*(y*y*.10+sqrt(w)*.2*uBr);p+=uSted;
  float l=smoothstep(0.,.9,y),under=mix(1.,.62+.46*f.z,ned*uBr);fa=vec4(mix(uMork,uLyse,l*l*.7+.3*l)*under,1.);glo=(1.-smoothstep(0.,.02,y))*.25;akse=vec3(-e.y,0.,e.x);rull=-(u*5.+f.y*6.);
}`;
/** Skiva øverst: mykt askeslør som tegnes bakfra og framover. Den er flat, ujevn i kanten og tynnest ytterst. */
export const SKIVESLOR = `${SKIVE}
void bane(vec4 f,float i,out vec3 p,out float R,out vec4 fa,out float ly,out float vr,out float sk){
  float u=fract(uT/uLiv+i*.61803399),v=(i/uN-.5)*3.14159,q=sqrt(mix(.02,1.,u))*mix(.72,1.,f.y),hz=fract(f.w*7.3+f.z*3.1);vec2 e=vec2(f.x<.5?-cos(v):cos(v),sin(v));
  float E=uH*uPar*q*flik(e)*(.16+.84*uBr),tyk=mix(.125,.036,smoothstep(.1,1.,q));p=vec3(e.x*E,uH*uF*(.855+(hz-.5)*tyk-.012*q),e.y*E*.82);p.xz+=uVind*uH*(.10+q*.6*uBr);p+=uSted;
  R=uH*mix(.098,.082,q)*(.7+.6*f.z);fa=vec4(uLyse*mix(mix(.58,.8,q),1.45,hz),smoothstep(0.,.3,uBr)*mix(.97,.42,smoothstep(.6,1.,q))*smoothstep(0.,.05,u)*(1.-smoothstep(.78,1.,u)));ly=mix(.15,1.15,hz);vr=uT*.012*(f.y-.5);sk=1.;
}`;
function fly() { // Et lite rutefly med kondensstripe. Det er tegnet mye større enn i virkeligheten
  const G = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: '#3d586d', emissive: '#16324a', emissiveIntensity: .6 }), del = (g, x, y, z, r = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = r; G.add(o); return o; }, kropp = new THREE.CapsuleGeometry(.95, 12.5, 4, 10); kropp.rotateZ(Math.PI / 2); del(kropp, 0, 0, 0);
  for (const k of [-1, 1]) { del(new THREE.BoxGeometry(2.5, .3, 8.6), 1.3, -.2, k * 4.3, k * -.5); del(new THREE.BoxGeometry(1.3, .22, 3.1), 6.4, .5, k * 1.6, k * -.5); } del(new THREE.BoxGeometry(1.9, 3, .25), 6.3, 1.9, 0);
  const g = new THREE.PlaneGeometry(74, 1.1); g.translate(45, 0, 0); const st = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){float k=abs(v.y*2.-1.);gl_FragColor=vec4(1.,1.,1.,.8*smoothstep(0.,.06,v.x)*pow(1.-v.x,1.3)*(1.-k*k));}' })); G.add(st); return G;
}
export async function pliniansk(M) {
  const T = await hentSted('vesuv'), L = 560, K = L / T.l, B = T.b * K, G = new THREE.Group(), KRX = -24, KRZ = -240, d0 = kyst(T, L, B);
  const g = rutenett((x, z) => { const d = d0(x, z); return d > .5 ? -Math.min(14, 1 + d * .16) : Math.max(.25, T.h((x + L / 2) / L, 1 + z / B) / 1000 * K - 5 * klokke(Math.hypot(x - KRX, z - KRZ), 0, 3.4)); }, -L / 2, L / 2, -B, 0, 369, 289);
  const b = new Blokk({ l: L, b: B, dyp: 70, nx: mobil ? 210 : 330, nz: mobil ? 90 : 150, topp: g, teppe: T.bilde, hav: { topp: () => 0, dyp: 16, farge: '#1f6f96', tett: .55, snitt: .84 }, lagene: [{ a: '#b59c84', b: '#8f7863', monster: 'lag', tett: 2 }, { a: '#cbbd9e', b: '#a6977a', monster: 'kalk', tett: 1.4 }, { a: '#b08a72', b: '#8a6a58', monster: 'gneis' }], lag: (x, s, t, ut) => { const h = ut[0][0]; ut[1][0] = Math.min(h, -2) - 5 - 2 * Math.sin(x * .02); ut[2][0] = -42 + 5 * Math.sin(x * .012 + 1); ut[3][0] = -1e4; for (let i = 1; i < 4; i++) ut[i][1] = x; } });
  b.U.uSjo.value = 0; b.U.uSno.value = 900; b.U.uSkog.value = 0; b.oppdater({}, 0);
  const Y0 = g(KRX, KRZ), U = { uLiv: 50, uH: 30 * K, uF: 1, uBr: 1, uPar: .68, uVind: new THREE.Vector2(.14, .02), uSted: V3(KRX, Y0, KRZ), uLyse: V3(.33, .312, .302) };
  const s = new Skyer({ n: mobil ? 300 : 520, detalj: mobil ? 4 : 5, U: { ...U, uR0: 5, uMork: V3(.13, .117, .112) }, bane: SOYLE }), slor = new Slor({ n: mobil ? 230 : 420, U: { ...U, uSted: U.uSted.clone(), uVind: U.uVind.clone(), uLyse: U.uLyse.clone() }, bane: SKIVESLOR }); slor.U.uHim.value.set('#b9afa8'); slor.m.material.depthTest = false;
  // Ei usynlig skive som bare kaster skygge
  const sk = (() => { const P = Array.from({ length: 60 }, (_, i) => { const v = i / 60 * 6.28318, x = Math.cos(v), z = Math.sin(v), f = 1 + .24 * x * z + .09 * Math.sin(x * 5 + z * 3 + 1) + .07 * Math.sin(z * 7 - x * 4 + 2); return new THREE.Vector2(x * f, z * f * .82); }), o = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(P)).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); o.castShadow = true; o.frustumCulled = false; G.add(o); return o; })();
  // Høydelinjer: 10, 20 og 30 km
  const lin = [10, 20, 30].map(km => { const o = new THREE.Mesh(new THREE.PlaneGeometry(500, .9), new THREE.MeshBasicMaterial({ color: '#12324a', transparent: true, opacity: 0, depthWrite: false })); o.position.set(KRX + 32, km * K, KRZ); o.renderOrder = 1; G.add(o); return o; }), f = fly(); f.position.set(KRX - 70, 11 * K, KRZ + 96); G.add(b.G, s.m, slor.m, f);
  return { G, b, s, K, KR: [KRX, Y0, KRZ], km: 0, hoy: 0, fly: [0, 0, 0], merke(km) { return this.hoy > km - 1.5 ? [KRX + 286, km * K, KRZ] : null; }, k: { x: 0, y: 140, z: -210, d: 1180, az: -12, el: 10 }, S: { ymin: 15 }, lys: { az: -62, el: 30, styrke: 3.4, farge: '#ffe9cf', himmel: .95 }, bak: { topp: '#4f83b4', midt: '#cfe0ea', bunn: '#12283a', h: .36 }, skygge: [480, 0, 60, -200], hoyde: m => 30 * (1 - (1 - klem(m / 20)) ** 1.6), oppdater(S, t, M, k) {
    b.oppdater({}, t); const h = this.hoy = this.hoyde(S.ymin), F = h / 30, V = { uF: F, uBr: myk(8.5, 20, S.ymin) }; s.m.visible = F > .01; s.sol(M); s.sett(t, { ...V, uR0: 3 + 2 * Math.min(1, F * 3) }); slor.m.visible = V.uBr > .01; slor.sol(M); slor.sett(t, V); { const q = 30 * K * .68 * (.16 + .84 * V.uBr) * .93; sk.visible = V.uBr > .02; sk.scale.set(q, 1, q); sk.position.set(KRX + .14 * 30 * K * .5 * V.uBr, Y0 + 30 * K * F * .85, KRZ); } lin.forEach((o, i) => { o.material.opacity = .42 * myk(10 * i + 8, 10 * i + 10, h); });
    if (t - (this.sist ?? -9) > .6) this.t0 = t; this.sist = t; const x = KRX - 112 - Math.min(130, (t - this.t0) * 2); f.position.x = x; f.position.y = 11 * K; f.scale.setScalar(1.7 * klem(k.d / 1180, .3, 1)); this.fly = [x, 11 * K + 2, KRZ + 96];
  } };
}

/* ---------- 4. Når vann møter magma: Surtsey. 1 enhet er 4 meter ---------- */
/** En haug av løst stoff rundt en åpning: rette sider, rund topp, krater i midten. r: avstand, h: høyden over bakken, sk: stigningen */
export const haug = (r, h, sk, kr, kd) => { const R = h / sk, t = h - Math.max(0, r - kr) * sk, y = Math.max(0, t); return Math.max(0, y - Math.max(0, kd * (1 - (r / kr) ** 2)) + (R > kr ? -.5 * sk * Math.max(0, 6 - Math.abs(r - kr)) ** 2 / 12 : 0)); };
export async function vannmagma(M) {
  const L = 560, B = 330, DJ = -32.5, G = new THREE.Group(), VX = 30, VZ = -2, st = rutenett((x, z) => ru(x * .022 + 3, z * .022) - .5, -L / 2, L / 2, -B, 0, 220, 130), fin = rutenett((x, z) => ru(x * .11, z * .11) - .5, -L / 2, L / 2, -B, 0, 320, 190), rn = rutenett((x, z) => { const v = Math.atan2(z - VZ, x - VX), r = Math.hypot(x - VX, z - VZ); return rygger(v * 4.5 + 20, r * .008 + 1) - .42; }, -L / 2, L / 2, -B, 0, 320, 190);
  const bunn = (x, z) => DJ + 4 * st(x, z) + 1.2 * fin(x, z), H = s => bl(0, 76, s.yoy), topp = (x, z, s) => { const r = Math.hypot((x - VX) * (1 + .1 * st(x, z)), (z - VZ) * .92) * (1 + .35 * st(x * .8, z * .8)), h = H(s); if (h < .2) return bunn(x, z); const y = haug(r, h, .40, bl(4, 21, s.yoy), bl(1, 17, s.yoy)); return bunn(x, z) + (y > 0 ? y + Math.min(1, y / 8) * (5 * rn(x, z) + 2.4 * fin(x, z)) * Math.min(1, h / 30) : 0); };
  const b = new Blokk({ l: L, b: B, dyp: 150, nx: mobil ? 170 : 250, nz: mobil ? 76 : 105, topp, hav: { topp: () => 0, dyp: 36, farge: '#1a5876', tett: .62, snitt: .7 }, flate: { gress: '#4d4745', fjell: '#45403f', fjell2: '#2e2a2b', sand: '#4a4443', bunn: '#5e5c58', klar: 14 }, lagene: [{ a: '#4b4543', b: '#2f2b2b', monster: 'lag', tett: 2.6 }, { a: '#5a6672', b: '#434d58', monster: 'basalt' }, { a: '#525d68', b: '#3b444e', monster: 'basalt', tett: .6 }], lag: (x, s, t, ut) => { ut[1][0] = Math.min(ut[0][0], bunn(x, 0)); ut[2][0] = -86 + 5 * Math.sin(x * .014); ut[3][0] = -1e4; for (let i = 1; i < 4; i++) ut[i][1] = x; } });
  b.U.uSkog.value = 0; b.U.uSjo.value = 0; b.U.uSno.value = 900; b.Uv.uHimmel.value.set('#c3d3dc'); b.vM.uniforms.uA.value.set('#4f9db4'); b.vM.uniforms.uB.value.set('#12405f');
  const ror = new Kammer({ x0: VX - 34, x1: VX + 34, y0: -150, y1: 60, skala: 1.3, U: { uTp: -30 }, form: `float form(vec2 p){float x=${VX}.+3.*sin(p.y*.04+.4)*smoothstep(0.,40.,uTp-p.y);float w=3.6+1.*sin(p.y*.1)+3.*smoothstep(14.,0.,uTp-p.y);return max(abs(p.x-x)-w,p.y-uTp-1.5*sin(p.x*.9+uT*3.));}` });
  // Svarte stråler av sprengt stein. Alt i en stråle skytes ut samtidig: det raskeste ligger i spissen, og strålen blir lengre og tykkere mens den faller
  const J = mobil ? 11 : 15, JN = mobil ? 26 : 38, STRAALE = `
float tl(float a,float b){return fract(sin(a*12.9898+b*78.233)*43758.5453);}
void skudd(float j,out float a0,out vec3 d,out float v0){float P=4.4,tt=uT/P+j*.61803399+40.,c=floor(tt);a0=fract(tt)*P;v0=sqrt(2.*15.*uH*mix(.3,1.,tl(j,c)))*uKr;float az=(j+tl(j+3.,c))*2.39996,th=.06+.66*tl(j+7.,c);d=vec3(sin(th)*cos(az),cos(th),sin(th)*sin(az)*.7);}
vec3 langs(vec3 d,float v0,float a0,float q,out float a){a=a0-(1.-q)*.5;return uO+d*v0*mix(.16,1.,q)*a-vec3(0.,7.5*a*a,0.);}`;
  const str = new Skyer({ n: J * JN, detalj: 3, knute: 1.9, kant: .25, U: { uO: V3(VX, 0, VZ), uKr: 1, uH: 120 }, bane: `${STRAALE}
void bane(vec4 f,float i,out vec3 p,out float R,out vec4 fa,out float glo,out vec3 akse,out float rull){
  float j=mod(i,${J}.),q=(floor(i/${J}.)+f.x*.8)/${JN}.,a0,v0,a;vec3 d;skudd(j,a0,d,v0);p=langs(d,v0,a0,q,a);p+=(f.yzw-.5)*vec3(2.4,1.,2.4)*(.6+a*1.5)*(1.1-q);
  R=mix(6.6,1.25,pow(q,.8))*(.5+.42*a)*(.75+.5*f.w)*smoothstep(0.,.14,a)*smoothstep(3.5,2.1,a);if(a<0.||p.y<-5.||uKr<.02)R=0.;
  fa=vec4(mix(vec3(.022,.019,.019),vec3(.16,.15,.15),smoothstep(.8,3.,a)*(.5+.5*f.z)),1.);glo=0.;akse=vec3(d.z,0.,-d.x)+.001;rull=a*2.+f.y*6.;}` });
  // Aske og damp som henger igjen etter strålene: svart i spissen, hvitt lenger bak
  const hale = new Slor({ n: J * (mobil ? 12 : 20), U: { uO: V3(VX, 0, VZ), uKr: 1, uH: 120 }, bane: `${STRAALE}
void bane(vec4 f,float i,out vec3 p,out float R,out vec4 fa,out float ly,out float vr,out float sk){float j=mod(i,${J}.),q=(floor(i/${J}.)+f.x)/${mobil ? 12 : 20}.,a0,v0,a;vec3 d;skudd(j,a0,d,v0);p=langs(d,v0,a0,q*.96,a);p+=(f.yzw-.5)*6.*a+vec3(3.*a*a,0.,0.);float g=smoothstep(.5,2.3,a+.5*(1.-q)+.5*(f.z-.5));R=mix(9.,3.4,q)*(.55+.55*a)*(.7+.6*f.w);fa=vec4(mix(vec3(.045,.04,.04),vec3(.72,.73,.75),g),(.8-.25*g)*smoothstep(0.,.25,a)*smoothstep(3.9,2.,a));if(a<0.||p.y<-2.||uKr<.02)R=0.;ly=.7;vr=a*(f.z-.5);sk=1.;}` });
  const biter = new Sprut({ n: mobil ? 900 : 2400, tyng: 15, hale: .05, mork: 1, U: { uO: V3(VX, 0, VZ), uKr: 1, uH: 120 }, kast: `${STRAALE}
void kast(vec4 f,float i,out vec3 o,out vec3 v,out float a,out float liv,out float str,out float va){float a0,v0;vec3 d;skudd(mod(i,${J}.),a0,d,v0);a=a0-.3*f.x*f.x;v=(d+(f.yzw-.5)*.2)*v0*mix(.45,1.14,sqrt(f.y));o=uO;liv=4.4;va=.1;str=.22+.62*f.w*f.w*f.w;if(a<0.||o.y+v.y*a-7.5*a*a<-3.||uKr<.02)a=-1.;}` });
  // Hvit damp som stiger og driver med vinden
  const damp = new Slor({ n: mobil ? 130 : 270, U: { uO: V3(VX, 0, VZ - 12), uKr: 1 }, bane: `
void bane(vec4 f,float i,out vec3 p,out float R,out vec4 fa,out float ly,out float vr,out float sk){
  float u=fract(uT/24.+i*.61803399),a=f.x*6.28318,y=1.-pow(1.-u,1.6),rk=13.+56.*y,ut=sqrt(f.y);p=uO+vec3(cos(a)*rk*ut+20.+165.*u*u+34.*u,2.+200.*y*mix(.66,1.1,f.z),sin(a)*rk*ut*.8-24.-20.*u);R=(11.+44.*y)*(.5+.75*f.w*f.w)*smoothstep(.0,.9,uKr);
  float sol=smoothstep(.9,-.9,cos(a)*ut-.5*(f.z-.5));fa=vec4(mix(vec3(.50,.49,.50),vec3(.95,.955,.96),smoothstep(0.,.28,u)),.96*smoothstep(0.,.06,u)*(1.-smoothstep(.46,1.,u))*min(1.,uKr*1.4));ly=mix(.34,1.05,sol);vr=uT*.05*(f.z-.5);sk=1.;}` }); damp.U.uHim.value.set('#90a6ba');
  // Damp og askesky som velter utover havet rundt øya
  const dis = new Slor({ n: mobil ? 44 : 84, U: { uO: V3(VX, 0, VZ - 6), uKr: 1, uRa: 60 }, bane: `
void bane(vec4 f,float i,out vec3 p,out float R,out vec4 fa,out float ly,out float vr,out float sk){float u=fract(uT/9.+i*.61803399),a=3.14159+f.x*3.14159;p=uO+vec3(cos(a),0.,sin(a)*.8)*(uRa*(.55+.3*f.y)+60.*sqrt(u))+vec3(18.*u,4.+26.*u*f.y,0.);R=(8.+24.*u)*(.7+.6*f.w);p.z=min(p.z,-R*.8);fa=vec4(vec3(.95,.96,.97),.55*smoothstep(0.,.15,u)*(1.-smoothstep(.35,1.,u))*uKr);ly=1.1;vr=u*(f.z-.5)*2.;sk=1.;}` });
  // Dampbobler i vannet før toppen når overflata
  const bob = new Slor({ n: 70, U: { uO: V3(VX, -30, 1.5), uKr: 1 }, bane: `
void bane(vec4 f,float i,out vec3 p,out float R,out vec4 fa,out float ly,out float vr,out float sk){float u=fract(uT/2.6+i*.61803399);p=uO+vec3((f.x-.5)*(8.+30.*u)+2.*sin(u*9.+f.y*6.),u*(1.5-uO.y),0.);R=(1.6+5.5*u)*(.5+.8*f.w);fa=vec4(vec3(.93,.98,1.),.75*smoothstep(0.,.1,u)*(1.-smoothstep(.85,1.,u))*uKr*step(p.y,-1.));ly=1.;vr=u*2.;sk=1.;}` });
  const baat = new Ting([{ type: 'baat', x: -104, z: -34, y: -1.2, b: 14, d: 5, h: 7, rot: .3, vegg: '#a8342a', tak: '#f4f1ea' }]), hal = new Halo('#ff7a2a');
  G.add(b.G, ror.m, damp.m, hale.m, str.m, biter.m, dis.m, bob.m, baat.G, hal);
  return { G, b, VX, k: { x: 24, y: 46, z: -40, d: 720, az: -13, el: 8 }, S: { yoy: 1 }, lys: { az: -58, el: 24, styrke: 3, farge: '#ffe6c8', himmel: 1.05 }, bak: { topp: '#6f93ae', midt: '#dbe4e8', bunn: '#12283a', h: .4 }, skygge: [360, 20, 40, -120], oppdater(S, t) {
    b.oppdater({ yoy: S.yoy }, t); const h = topp(VX, 0, S), over = myk(.34, .5, S.yoy), u = Math.min(h, 10); ror.sett(t, { uTp: h + 1 }); this.topp = h; const pulse = 1 + .06 * Math.sin(t * 2.3); const V = { uKr: over * bl(.72, 1, S.yoy), uO: [VX, Math.max(-3, u), VZ] }; str.sol(M); str.sett(t, V); hale.sol(M); hale.sett(t, V); biter.sett(M, t, V); damp.sol(M, 1.15); damp.sett(t, { uKr: over, uO: [VX, Math.max(0, h * .6), VZ - 12] }); dis.sol(M); dis.sett(t, { uKr: over * pulse, uRa: 30 + 110 * myk(.4, 1, S.yoy) }); bob.sol(M); const un = myk(.01, .05, S.yoy) * (1 - myk(.36, .46, S.yoy)); bob.m.visible = un > .01; bob.sett(t, { uKr: un, uO: [VX, h, 1.5] }); hal.sett(VX, h + 3, 1, 20, .4 * myk(0, .1, S.yoy));
    baat.oppdater(b, (v, o) => { o.y = .6 * Math.sin(t * .9); o.rz = .04 * Math.sin(t * .8 + 1); });
  } };
}
