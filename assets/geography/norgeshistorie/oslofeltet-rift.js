/* Oslofeltet for rundt 300 millioner år siden: et flatt, tørt land strekkes til det sprekker. Et belte synker mellom forkastninger, og lava renner ut av lange sprekker.
   Tida T går i sekunder fra 0 til SLUTT, og alt regnes ut fra den. Da kan animasjonen spilles fram og tilbake og stoppes hvor som helst.
   Høydene er tegnet omtrent fem ganger for store. */
import { THREE } from '../blokk3d/motor.js?v=3';
import { Blokk, bl, klem, myk, ru, rygger } from '../blokk3d/blokk.js?v=3';
import { Dotter, fro } from '../blokk3d/roeyk.js?v=3';
import { GLO, Striper } from './oslofeltet-glod.js?v=3';
export const SLUTT = 18, L = 560, B = 330, DYP = 146; const TAN = 2.5, mobil = innerWidth < 700;
/* En buktet linje fra forkant til bakkant: x = c + a sin(z/b + e) + a2 sin(z/b2 + e2) */
const kurve = ([c, a, b, e, a2, b2, e2]) => z => c + a * Math.sin(z / b + e) + a2 * Math.sin(z / b2 + e2);
/* Forkastningene. side 1: landet vest for sprekken synker. side -1: landet øst for den synker. */
const FORK = [{ k: [-136, 9, 62, .6, 3, 19, 1], side: -1 }, { k: [-60, 11, 71, 2.4, 3, 23, 4], side: 1 }, { k: [20, 10, 66, 5, 3.5, 21, 2], side: 1 }, { k: [122, 12, 82, 3.6, 4, 27, .3], side: 1 }], FX = FORK.map(f => kurve(f.k));
const SYNK = [[0, 0], [6, 18], [8, 32], [13, 56]]; // hvor langt hver blokk synker, i vestkanten og i østkanten
/* Lavastrømmene: start og varighet i sekunder, hvor langt landet har sunket da, og sprekkene de kom fra [kurve, z fra, z til] */
const STROM = [
  { t: 5, v: 3, p: .5, s: [[[88, 5, 50, 1, 1.5, 17, 2], 20, -190], [[100, 5, 60, 2, 1.5, 15, 0], -170, -400]] },
  { t: 7.3, v: 3, p: .68, s: [[[-14, 6, 58, 4, 1.5, 16, 1], 20, -230], [[-30, 5, 47, 1, 1.5, 19, 3], -215, -400]] },
  { t: 9.5, v: 3, p: .82, s: [[[-96, 6, 52, 2, 1.5, 18, 1], 20, -400]] },
  { t: 11.5, v: 2.8, p: .92, s: [[[56, 5, 55, 3, 1.5, 15, 2], -40, -400]] },
  { t: 13.3, v: 3.2, p: 1, s: [[[-2, 6, 49, 0, 1.5, 17, 5], -30, -230], [[72, 5, 63, 2, 1.5, 14, 1], 20, -150]] }];
export const P = (z, T) => { const c = 1.1 + 2.6 * klem(-z / B); return .6 * myk(c + .5, c + 3, T) + .4 * myk(5.5, 14, T); }; // hvor mye landet har sunket ved z
function flytter(x, z) { // full innsynking for bakken i (x, z), og for et lag som lå i dybden y0
  const f = FX.map(g => g(z)), D = b => b === 4 ? -6 * Math.exp(-(x - f[3]) / 55) : b === 0 ? 0 : bl(...SYNK[b], klem((x - f[b - 1]) / (f[b] - f[b - 1]), -.6, 1.6));
  return (y0, p) => { let v = y0; for (let j = 0; j < 4; j++) { const n = y0 - p * D(j + 1), s = FORK[j].side, y = (s < 0 ? f[j] - x : x - f[j]) * TAN; v = s < 0 ? y >= v ? v : Math.max(n, y) : y >= n ? n : Math.max(v, y); } return v; };
}
/* Korteste tid fra sprekkene til hvert punkt, når lava renner fortere noen steder enn andre */
function ankomst(n, m, d, kilder, fart) {
  const A = new Float32Array(n * m).fill(99), H = [], V = [], inn = (v, i) => { let k = H.length; H.push(v); V.push(i); while (k) { const p = k - 1 >> 1; if (H[p] <= v) break; H[k] = H[p]; V[k] = V[p]; k = p; } H[k] = v; V[k] = i; };
  const ut = () => { const i = V[0], v = H.pop(), j = V.pop(), n = H.length; if (n) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= n) break; if (c + 1 < n && H[c + 1] < H[c]) c++; if (H[c] >= v) break; H[k] = H[c]; V[k] = V[c]; k = c; } H[k] = v; V[k] = j; } return i; };
  for (const [i, t] of kilder) if (t < A[i]) { A[i] = t; inn(t, i); } const ferdig = new Uint8Array(n * m);
  while (H.length) { const i = ut(); if (ferdig[i]) continue; ferdig[i] = 1; const x = i % n, z = (i - x) / n; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + a, Z = z + b; if (!a && !b || X < 0 || Z < 0 || X >= n || Z >= m) continue; const j = Z * n + X; if (ferdig[j]) continue; const t = A[i] + d * (a && b ? 1.414 : 1) * 2 / (fart[i] + fart[j]); if (t < A[j] && t < 40) { A[j] = t; inn(t, j); } } } return A;
}
/* Elvene på sletta. Samme formel som i skyggeleggingen. */
const ELV = [[-95, 16, 47, 1], [-235, 20, 58, 3], [-20, 12, 39, 5]], elv = (x, z) => Math.min(...ELV.map(([c, a, b, e]) => Math.abs(z - (c + a * Math.sin(x / b + e) + a * .35 * Math.sin(x / b * 2.7 + e * 3) + x * .22))));

export function rift() {
  const nx = mobil ? 200 : 300, nz = mobil ? 84 : 124, G = new THREE.Group(), C = h => new THREE.Color(h);
  // Lavastrømmene regnes ut én gang på et grovt rutenett
  const d = 3.02, n = Math.round(L / d) + 1, m = Math.round(B / d) + 1, full = new Float32Array(n * m), sum = new Float32Array(n * m), A = [], TY = [];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) full[j * n + i] = -flytter(i * d - L / 2, -j * d)(0, 1);
  STROM.forEach((g, q) => { const ty = new Float32Array(n * m), fart = new Float32Array(n * m), K = [];
    for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++, k++) { const x = i * d - L / 2, z = -j * d, bunn = -g.p * full[k] + sum[k], niva = g.p * bl(-3, -15, klem((x + 130) / 250)), h = klem(niva - bunn, 0, 10), i0 = x > FX[0](z) && x < FX[3](z); ty[k] = i0 ? h + 1.7 * myk(-3, 1, niva - bunn) : 0; fart[k] = (ty[k] > .25 ? 62 : 5) * (.25 + 1.5 * ru(x * .021 + q * 9.3, z * .027 + q * 3.1)); }
    for (const [k, z0, z1] of g.s) { const f = kurve(k); for (let z = Math.min(0, z0); z >= Math.max(-B, z1); z -= d * .5) { const i = Math.round((f(z) + L / 2) / d), j = Math.round(-z / d); if (i >= 0 && i < n && j < m) K.push([j * n + i, .7 * (z0 - z) / 200 * (.8 + .4 * fro(j + q))]); } }
    const a = ankomst(n, m, d, K, fart); for (let k = 0; k < a.length; k++) { a[k] += 3 * (1 - myk(.1, 1.3, ty[k])); ty[k] *= 1 - myk(g.v - .9, g.v, a[k]); sum[k] += ty[k]; a[k] += g.t; } A.push(a); TY.push(ty); });
  const les = (F, x, z) => { const a = klem((x + L / 2) / d, 0, n - 1.001), b = klem(-z / d, 0, m - 1.001), p = a | 0, q = b | 0, u = a - p, v = b - q, k = q * n + p; return (F[k] * (1 - u) + F[k + 1] * u) * (1 - v) + (F[k + n] * (1 - u) + F[k + n + 1] * u) * v; };
  const tekstur = l => { const D = new Uint16Array(n * m * 4), H = THREE.DataUtils.toHalfFloat; for (let k = 0; k < n * m; k++) for (let c = 0; c < 4; c++) D[4 * k + c] = H(l[c] ? l[c][k] : 99); const T = new THREE.DataTexture(D, n, m, THREE.RGBAFormat, THREE.HalfFloatType); T.minFilter = T.magFilter = THREE.LinearFilter; T.needsUpdate = true; return T; };
  // Alt som bare avhenger av stedet, ligger ferdig i tabeller. Blokk spør etter høydene i fast rekkefølge.
  let teller = 0, V = null; const pz = new Float32Array(nz);
  const b = new Blokk({ l: L, b: B, dyp: DYP, nx, nz, foer(s) { teller = 0; V ??= tabell(); for (let j = 0; j < nz; j++) pz[j] = P(b.Z[j], s.T); },
    topp(x, z, s) { const k = teller++; if (k >= nx * nz) { const a = klem((x + L / 2) / L * (nx - 1), 0, nx - 1.001), i = a | 0; return bl(b.h[i], b.h[i + 1], a - i); } let y = V.R[k] - V.D[k] * pz[k / nx | 0]; const T = s.T; for (let g = 0; g < 5; g++) { const u = (T - V.a[g][k]) * 1.7; if (u > 0) y += V.h[g][k] * (u > 1 ? 1 : u * (2 - u)); } return y; },
    lagene: [...['#5b4a4b/#413537', '#4c4045/#382f34', '#604d4b/#473938', '#4f4247/#3a3136', '#57474a/#3e3337'].map((f, i) => ({ a: f.split('/')[0], b: f.split('/')[1], monster: 'basalt', tett: 1.3, skygge: .3 })), { a: '#b5674a', b: '#8f4a36', monster: 'sand' }, { a: '#d8d2bd', b: '#b9b199', monster: 'kalk', tett: 1.1 }, { a: '#3a3b42', b: '#24252b', monster: 'skifer' }, { a: '#b98f83', b: '#8c6a66', monster: 'gneis' }],
    lag(x, s, t, ut) { const p = pz[0], T = s.T, f = flytter(x, 0); let y = ut[0][0], o = 0; for (let j = 0; j < 4; j++) o += x > FX[j](0) ? 41 : 0; for (let g = 4; g >= 0; g--) { const u = klem((T - les(A[g], x, 0)) * 1.7); y -= les(TY[g], x, 0) * u * (2 - u); ut[5 - g][0] = y; ut[5 - g][1] = x + o + g * 23; } const h = -22 + 2 * Math.sin(x * .021); ut[6][0] = Math.min(y, f(h, p)); ut[7][0] = Math.min(y, f(h - 30 + 1.6 * Math.sin(x * .03 + 2), p)); ut[8][0] = Math.min(y, f(h - 36, p)); ut[9][0] = -1e4; for (let i = 6; i < 10; i++) ut[i][1] = x + o; } });
  function tabell() { const N = nx * nz, v = { R: new Float32Array(N), D: new Float32Array(N), a: STROM.map(() => new Float32Array(N)), h: STROM.map(() => new Float32Array(N)) }; for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const x = b.X[i], z = b.Z[j], u = (rygger(x * .03 + 5, z * .05, 3) - .35) * 3; v.D[k] = -flytter(x + u, z)(0, 1); v.R[k] = 7 * ru(x * .012 + 4, z * .014 + 2) - 3.5 + 1.6 * ru(x * .06, z * .06) - 2.6 * Math.exp(-((elv(x, z) / 7) ** 2)); for (let g = 0; g < 5; g++) { v.a[g][k] = les(A[g], x, z); v.h[g][k] = les(TY[g], x, z); } } return v; }
  const T = { value: 0 }, U = { uT: T, uLa: { value: tekstur(A.slice(0, 4)) }, uLb: { value: tekstur([A[4]]) }, uLr: { value: new THREE.Vector4(-L / 2, 1 / L, 1 / B, 0) }, uTg: { value: STROM.map(g => g.t) }, uVg: { value: STROM.map(g => g.v) }, uJ: { value: ['#b97a4e', '#dfb981', '#93613f', '#7f9450', '#b5674a', '#ddceab', '#6fa3b5'].map(C) }, uFa: { value: FORK.map(f => new THREE.Vector4(...f.k)) }, uFb: { value: FORK.map(f => new THREE.Vector3(...f.k.slice(4))) } };
  { const M = b.landM, f0 = M.onBeforeCompile; M.onBeforeCompile = s => { f0(s); Object.assign(s.uniforms, U); s.fragmentShader = s.fragmentShader.replace('float gGlo;', `float gGlo,gLava;vec3 gEm;uniform float uT;uniform sampler2D uLa,uLb;uniform vec4 uLr;uniform float uTg[5],uVg[5];uniform vec3 uJ[7];uniform vec4 uFa[4];uniform vec3 uFb[4];${GLO}
      float elv(vec2 q,float c,float a,float b,float e){return abs(q.y-(c+a*sin(q.x/b+e)+a*.35*sin(q.x/b*2.7+e*3.)+q.x*.22));}
      // Avstanden til nærmeste sprekk mellom flakene i lavaskorpa
      float flak(vec2 p){vec2 g=floor(p),f=fract(p),A=vec2(0),G=vec2(0);float d=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),r=o+.1+.8*vec2(kast(g+o),kast(g+o+7.3))-f;float l=dot(r,r);if(l<d){d=l;A=r;G=o;}}d=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=G+vec2(x,y),r=o+.1+.8*vec2(kast(g+o),kast(g+o+7.3))-f;vec2 w=r-A;if(dot(w,w)>1e-4)d=min(d,dot(.5*(A+r),normalize(w)));}return d;}`).replace('diffuseColor.rgb=f;', `
      { vec2 Q=vW.xz;gEm=vec3(0);gLava=0.;float px=length(fwidth(Q)),fl=ru(Q*.011+3.1),gr=ru(Q*.05+9.),fi=sus(Q*1.3),kl=ru(Q*.27+2.);
        f=mix(uJ[0],uJ[1],smoothstep(.34,.62,fl+.35*(gr-.5)));f=mix(f,uJ[2],smoothstep(.52,.72,gr)*.6);f*=.86+.2*(fi-.5)+.4*(kl-.5);
        float el=min(elv(Q,-95.,16.,47.,1.),min(elv(Q,-235.,20.,58.,3.),elv(Q,-20.,12.,39.,5.)));f=mix(f,uJ[3]*(.6+.6*kl),smoothstep(12.,1.,el+15.*(gr-.5))*.85);f=mix(f,uJ[6],smoothstep(.55+px,.45,el));
        float skr=smoothstep(.1,.32,bratt),bd=y*.34+.8*ru(Q*.05);f=mix(f,mix(uJ[4],uJ[5],smoothstep(.3,.5,abs(fract(bd)-.5))*.5+.3*kast(vec2(floor(bd),2.)))*(.72+.5*(kl-.2)),skr);
        // Sprekker i bakken, fra forkant og innover
        float zf=-uT*130.+110.+26.*(gr-.5),sp=0.;for(int i=0;i<4;i++){float X=uFa[i].x+uFa[i].y*sin(Q.y/uFa[i].z+uFa[i].w)+uFb[i].x*sin(Q.y/uFb[i].y+uFb[i].z),e=abs(Q.x-X+5.*(ru(Q*.13+float(i))-.5)),e2=abs(Q.x-X-7.+9.*(ru(Q*.09+4.+float(i))-.5));sp=max(sp,max(1.-smoothstep(.5,1.5+px,e),(1.-smoothstep(.2,.9+px,e2))*.7*step(.45,ru(Q*.03+float(i)))));}
        f*=1.-.88*sp*smoothstep(0.,14.,Q.y-zf);
        // Lava: den siste strømmen som har nådd fram hit, er den som vises
        vec2 lu=vec2((Q.x-uLr.x)*uLr.y,-Q.y*uLr.z);vec4 la=texture2D(uLa,lu);float a5=texture2D(uLb,lu).x,ja=.5*(ru(Q*.10+1.)-.5)+.25*(ru(Q*.36+7.)-.5),al=-1.,tk=1.,ka=0.;int nr=-1,fr=-1;
        for(int i=0;i<5;i++){float a=i==0?la.x:i==1?la.y:i==2?la.z:i==3?la.w:a5,q=a-uTg[i],g=uT-a-ja*smoothstep(0.,.35,q),w=fwidth(g)*.8;if(q<uVg[i]&&g>-w){if(ka>.99)fr=nr;al=max(g,0.);nr=i;tk=q;ka=smoothstep(-w,w,g);}}
        if(nr>=0){float fn=float(nr),s1=ru(Q*.13+fn*5.);gLava=ka;if(fr>=0)f=vec3(.08,.065,.064);
          vec3 st=mix(vec3(.062,.051,.053),vec3(.165,.135,.128),s1+.25*(fi-.5));st=mix(st,vec3(.17,.095,.070),smoothstep(.42,.7,ru(Q*.022+fn*3.))*.5*smoothstep(2.,6.,al));
          float ry=tk*26.+5.*ru(Q*.05+fn);st*=1.+.38*(sin(ry)*.6+.4*sin(ry*2.3+1.))*(1.-smoothstep(.6,2.4,fwidth(ry)));
          float h=exp(-al*3.4)*.92,pu=.75+.5*ru(Q*.03+vec2(0.,uT*.3));if(al<9.){vec2 w=5.*vec2(ru(Q*.05+3.),ru(Q*.05+19.));float e=min(flak((Q+w)*.046)/.046,flak((Q-w)*.13+fn)/.13*2.1),br=mix(1.5,.28,smoothstep(.2,5.,al));e=(1.-smoothstep(br*.3,br+px*.7,e))*br/(br+px*.4);h=max(h,e*pu*(.28+.62*exp(-al*.42))*smoothstep(8.5,4.5,al));h=max(h,.24*exp(-al*1.1)*(.6+.8*s1));}
          h=max(h,exp(-tk*tk*70.)*1.15*(1.-smoothstep(uTg[nr]+uVg[nr]-.6,uTg[nr]+uVg[nr]+1.5,uT)));
          gEm=glo(h*(.86+.3*fi))*1.4*ka;f=mix(f,st*(1.-.85*clamp(h*1.5,0.,1.)),ka);}
      } diffuseColor.rgb=f;`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.52,gLava);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gEm;'); }; }
  // Snittet: forkastningene fortsetter nedover, og magma stiger i gangene under sprekkene
  const ganger = STROM.flatMap((g, q) => g.s.filter(s => s[1] > 0).map(s => [kurve(s[0])(0), (fro(q + 3) - .5) * .14, g.t, g.t + g.v])); while (ganger.length < 5) ganger.push([0, 0, 1e4, 1e4]);
  { const M = b.foran.material, V2 = THREE.Vector4; Object.assign(M.uniforms, { uT: T, uP: { value: 0 }, uFo: { value: [12, 20, 36, -4] }, uFk: { value: FORK.map(f => new V2(kurve(f.k)(0), f.side, TAN, 0)) }, uGa: { value: ganger.slice(0, 5).map(g => new V2(...g)) } });
    M.fragmentShader = M.fragmentShader.replace('void main(){', `uniform float uT,uP;uniform vec4 uFk[4],uGa[5];uniform float uFo[4];${GLO}\nvoid main(){`).replace('gl_FragColor=vec4(c,1.);', `
      float px=fwidth(y),dy=les(8,x).x-y;if(dy>0.){float k=0.,o=0.;for(int i=0;i<4;i++)if(x>uFk[i].x+uFk[i].y*y/uFk[i].z&&!(i==0&&y<-96.)){k+=1.;o=uFo[i];}if(y<-96.)k+=1.;float s0=smoothstep(0.,5.,dy);c=farge(9,x+41.*k,-y-o*uP+70.,0.,vec2(x,y))*(.84+.16*s0);c=mix(c,c*.42,1.-smoothstep(px*.5,px*1.8,dy));}
      for(int i=0;i<4;i++){vec4 g=uFk[i];float e=abs(x-g.x-g.y*y/g.z-1.4*(sus(vec2(y*.09,float(i)))-.5))*g.z/sqrt(1.+g.z*g.z);if(i==0&&y<-96.)continue;c*=1.-.82*g.w*(1.-smoothstep(.45,.45+px*1.4,e));}
      for(int i=0;i<5;i++){vec4 g=uGa[i];float o=smoothstep(g.z-2.,g.z,uT);if(o<=0.)continue;float tip=mix(-190.,40.,o),e=abs(x-g.x-g.y*y-1.5*sin(y*.045+g.x)-.9*(sus(vec2(y*.11,g.x))-.5))-(1.1+.8*sus(vec2(y*.05,g.x+4.)))*smoothstep(0.,30.,tip-y),v=1.-smoothstep(g.w-.4,g.w+2.6,uT);if(y<tip){float s=ru(vec2(x*.3,y*.09-uT*1.6));c+=vec3(1.,.26,.03)*exp(-max(e,0.)*.15)*.36*v;vec3 k=mix(vec3(.085,.055,.05)*(.8+.5*s),glo(.52+.4*s)*1.2,v);c=mix(c*(1.-.5*(1.-smoothstep(.5,.5+px*2.,e))),k,1.-smoothstep(-.1,px*1.2,e));}}
      gl_FragColor=vec4(c,1.);`); }
  const Gn = new Striper(mobil ? 420 : 900), D = new Dotter(mobil ? 110 : 220); G.add(b.G, Gn.m, D.m); G.visible = false;
  const fontener = STROM.map(g => g.s.map(([k, z0, z1]) => [kurve(k), Math.min(-2, z0), Math.max(-B + 6, z1), z0]));
  return { G, b, hoyde: (x, z) => b.hoyde(x, z), oppdater(s, t, M) {
    T.value = s.T; b.foran.material.uniforms.uP.value = P(0, s.T); for (const [i, f] of b.foran.material.uniforms.uFk.value.entries()) f.w = myk(.9, 2.2, s.T); b.oppdater({ T: s.T }, t); G.scale.x = .96 + .04 * myk(.4, 5, s.T);
    // Glødende fontener langs sprekkene, og gass som driver av. Banene følger T.
    STROM.forEach((g, q) => { const a = s.T - g.t, u = a - g.v; if (a < 0 || u > .9) return; const slutt = 1 - myk(-.5, .5, u);
      for (const [f, z0, z1, zs] of fontener[q]) { const len = z0 - z1, N = Math.round(len / (mobil ? 2 : 1)), tenn = z => myk(.7 * (zs - z) / 200, .7 * (zs - z) / 200 + .35, a) * slutt * (.35 + .95 * ru(z * .045 + q, s.T * .7));
        for (let e = 0; e < N; e++) { const r = fro(e * 3.7 + q * 51), z = z0 - len * ((e + r) / N), fase = s.T * 1.25 + fro(e + q * 77) * 9, k = Math.floor(fase), w = fase - k, liv = tenn(z); if (liv < .08) continue; const h = (8 + 20 * fro(e * 1.9 + k * 3.3) ** 1.6) * liv, vx = (fro(e + k * 5.1) - .5) * 15, x = f(z), y0 = b.hoyde(x, z), y = v => y0 + 4 * h * v * (1 - v), v0 = Math.max(0, w - .07); Gn.legg([x + vx * w, y(w), z], [x + vx * v0, y(v0), z], .55 + .35 * r, 1.05 - .75 * w, .9); }
        for (let z = z0 - 6; z > z1; z -= 13) { const v = tenn(z), x = f(z), y = b.hoyde(x, z) + 3; if (v > .05) Gn.legg([x, y, z], [x, y + 3, z], 17 * (.6 + .5 * v), .42, .34 * v); } }
      const N2 = mobil ? 14 : 30; for (let e = 0; e < N2; e++) { const [f, z0, z1] = fontener[q][e % fontener[q].length], r = fro(e * 7.7 + q * 13), fase = s.T * .34 + r, w = fase - Math.floor(fase), z = z0 + (z1 - z0) * fro(e * 2.3 + q), liv = myk(0, .9, a) * (1 - myk(0, .9, u)), x = f(z) - 34 * w; D.legg(x, b.hoyde(f(z), z) + 7 + 40 * w, z, 9 + 24 * w, .2 * liv * myk(0, .15, w) * (1 - w), [.62, .58, .56], .7, .55 * (1 - myk(0, .35, w)), r); } });
    { const a = myk(.3, 1, s.T) * (1 - myk(5.6, 7, s.T)), u = 26 * myk(.6, 5, s.T); M.piler(a > .01 ? [[-1, -205], [1, 205]].map(([r, x]) => ({ p: [x + r * u, b.hoyde(x, -150) + 3, -150], r: 90 * r, l: 92, b: 19, farge: '#fff', a: a * .94 })) : []); }
    M.kamera(); D.ferdig(M.kam, s.T); Gn.ferdig(M);
  } };
}
