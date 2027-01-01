/* Et stykke av jorda fra Øst-Grønland til Sverige, mens Atlanterhavet åpner seg. Snittet går gjennom Kapp Brewster og Stad.
   Kystene er ekte. Norge står fast, og Grønland flyttes rett vestover etter avstandene i TAB. Ny havbunn kommer til midt imellom.
   Plasseringen av hvert punkt regnes ut på skjermkortet (ATL), og tvillingen i hoyde() brukes til snittet og merkelappene.
   Vannrett: 0,25 enheter per km. Loddrett: 6 per km ned til 4 km dyp, 1,75 per km under det. Se scripts/norgeshistorie/atlanteren-terreng.py. */
import { Blokk, bl, klem, myk, ru, rygger, STOY } from '../blokk3d/blokk.js?v=1';
import { THREE } from '../blokk3d/motor.js?v=1';
const mobil = innerWidth < 700, C = h => new THREE.Color(h);
export const K = .25, V = 6, Z0 = 12, BAK = -760, B = (Z0 - BAK) * K, DYP = 104, VEST = -640, OST = 400;
/* Avstanden fra Stad til Kapp Brewster i km (Zahirovic m.fl. 2022) */
const TAB = [[56, 384], [54, 429], [50, 585], [48, 650], [40, 812], [30, 994], [20, 1135], [10, 1314], [0, 1489]];
export const avstand = ma => { for (let i = 1; i < TAB.length; i++) { const [a, p] = TAB[i - 1], [b, q] = TAB[i]; if (ma >= b) return bl(p, q, klem((ma - a) / (b - a))); } return 1489; };
/* Når havbunnen e km fra kanten av kontinentet ble til */
const fodt = e => { for (let i = 1; i < TAB.length; i++) { const a = (TAB[i - 1][1] - 384) / 2, b = (TAB[i][1] - 384) / 2; if (e < b) return bl(TAB[i - 1][0], TAB[i][0], klem((e - a) / (b - a))); } return 0; };
/* Delet mellom kontinentene: korte rette stykker med sprang mellom */
const SPRANG = [[-150, -75], [-262, -75], [-480, 40], [-620, 22]];
export const delet = z => { let x = -255; for (const [a, d] of SPRANG) x += d * myk(a + 7, a - 7, z); return x; };
const kurve = P => x => { let i = 1; while (i < P.length - 1 && x < P[i][0]) i++; const [a, p] = P[i - 1], [b, q] = P[i]; return bl(p, q, klem((x - a) / (b - a))); };
const kystN = kurve([[12, -40], [-250, -45], [-420, -78], [-560, -135], [-660, -290], [-760, -326]]), kystG = kurve([[12, -350], [-121, -382], [-205, -440], [-324, -474], [-395, -456], [-569, -456], [-650, -500], [-760, -545]]);
const AX = 10, e2 = x => Math.exp(-x * x);

/* Felles for landskapet, skyggen og vannet: hvor et punkt er nå (P), hellingen (N) og hva slags bunn det er (O) */
const ATL = `
attribute vec4 aH,aG,aO;uniform float uFlytt,uMa,uW1,uW2;uniform vec4 uKup,uHv;
float fodt(float e){const float E[9]=float[9](${TAB.map(t => ((t[1] - 384) / 2).toFixed(1)).join()}),T[9]=float[9](${TAB.map(t => t[0].toFixed(1)).join()});for(int i=0;i<8;i++)if(e<E[i+1])return mix(T[i],T[i+1],clamp((e-E[i])/(E[i+1]-E[i]),0.,1.));return 0.;}
vec2 rift(float q,float z){float g=smoothstep(0.,1.,uKup.z*1.7-.7*(1.+z/${B.toFixed(1)})),a=q/32.,b=q/uKup.w,k=uKup.x*exp(-a*a),v=uKup.y*g*exp(-b*b);return vec2(k-v,-.0625*a*k+2.*b/uKup.w*v);}
float hoc(float e,float F,float hk,float bakke,float tr){float d=F-e,a=max(0.,fodt(e/${K})-uMa),h=uHv.x-1.29*sqrt(a)+uHv.y*(1.5*exp(-pow((d-6.5)/4.2,2.))-2.6*exp(-pow(d/2.4,2.)))+(bakke-2.*tr)*smoothstep(8.,20.,d)*uHv.y;return mix(hk,h,smoothstep(0.,uHv.z,e));}
void atl(out vec3 P,out vec3 N,out vec4 O,out float X){float s=aO.x,r0=aO.z,z=position.z;
  if(aH.w<.5){float w=mix(uW1,uW2,aH.z),h=mix(aH.x,aH.y,w),q=position.x-r0;vec2 g=mix(aG.xy,aG.zw,w),k=rift(abs(q),z);h+=k.x;g.x+=k.y*sign(q);X=position.x;P=vec3(X-(s<0.?uFlytt:0.),h,z);N=normalize(vec3(-g.x,1.,-g.y));O=vec4(abs(q),56.,s,0.);return;}
  float F=uFlytt*.5,e,d;if(aH.w>1.5){d=aO.y*min(1.,F/${AX}.);e=F-d;}else{e=min(aO.y,max(0.,F-${AX}.));d=F-e;}
  float hk=mix(aH.x,aH.y,uW1)+rift(0.,z).x,h=hoc(e,F,hk,aG.x,aO.w),g=(hoc(e+.3,F,hk,aG.x,aO.w)-hoc(e-.3,F,hk,aG.x,aO.w))/.6*(d<.4?0.:1.)*-s,m=smoothstep(8.,20.,d)*uHv.y*smoothstep(0.,uHv.z,e);
  X=r0-s*e;P=vec3(s>0.?r0-e:r0-uFlytt+e,h,z);N=normalize(vec3(-g-aG.y*m,1.,-aG.z*m));O=vec4(d,fodt(e/${K}),s,1.+.9*aO.w);}
`;
const ATL_U = ['uFlytt', 'uMa', 'uW1', 'uW2', 'uKup', 'uHv'];

const fil = f => new URL(f, import.meta.url);
/* Leser to rutenett etter hverandre: Grønland og Norge. Se pakk() i utsnitt.py */
async function hent(navn, deler) {
  const r = await fetch(fil(navn)); if (!r.ok) throw Error('Terrenget kunne ikke hentes'); const b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); let p = 0;
  return deler.map(({ n, m, x0, x1 }) => { const H = new Float32Array(n * m), k = n * m; for (let j = 0, i = 0; j < m; j++) { let s = 0; for (let x = 0; x < n; x++, i++) { s = (s + (b[p + i] | b[p + i + k] << 8) << 16) >> 16; H[i] = s * V / 1000; } } p += 2 * k;
    return (x, z) => { const a = klem((x - x0) / (x1 - x0)) * (n - 1), c = klem((z - BAK) / (Z0 - BAK)) * (m - 1), q = Math.min(n - 2, a | 0), w = Math.min(m - 2, c | 0), f = a - q, g = c - w, i = w * n + q; return (H[i] * (1 - f) + H[i + 1] * f) * (1 - g) + (H[i + n] * (1 - f) + H[i + n + 1] * f) * g; }; });
}

export async function atlanter() {
  const G = { x0: VEST, x1: -230 }, N = { x0: -500, x1: OST }, [[nG, nN], [fG, fN], bilde] = await Promise.all([hent('atlanteren-land.bin', [{ n: 147, m: 258, ...G }, { n: 322, m: 258, ...N }]), hent('atlanteren-foer.bin', [{ n: 35, m: 65, ...G }, { n: 76, m: 65, ...N }]), new THREE.TextureLoader().loadAsync(fil('atlanteren-land.webp').href)]);
  const foer = s => { const f = s < 0 ? fG : fN; return (x, z) => { const h = f(x, z); return h > 0 ? h * (.74 + .6 * ru(x * .021 + 4, z * .021, 3)) : h; }; }, naa = s => s < 0 ? nG : nN, hA = { '-1': foer(-1), 1: foer(1) };

  /* Kolonnene fra vest til øst: Grønland, sokkelen, havbunn, ryggen, havbunn, sokkelen, Norge */
  const f = mobil ? .5 : 1, nL = Math.round(92 * f), nS = Math.round(22 * f), nH = Math.round(92 * f), nT = Math.round(48 * f), nR = Math.round(138 * f), nz = Math.round(206 * f), D = [0, .35, .8, 1.5, 2.3, 3.3, 4.5, 6, 8, AX], dE = 552.5 / nH;
  const kol = []; for (let i = 0; i <= nL; i++) kol.push([-1, 0, i / nL, 0]); for (let i = 1; i <= nS; i++) kol.push([-1, 0, i / nS, 1]); for (let i = 1; i <= nH; i++) kol.push([-1, 1, i * dE * K]); for (let i = D.length - 1; i >= 0; i--) kol.push([-1, 2, D[i]]);
  for (let i = 1; i < D.length; i++) kol.push([1, 2, D[i]]); for (let i = nH; i > 0; i--) kol.push([1, 1, i * dE * K]); for (let i = 0; i <= nT; i++) kol.push([1, 0, i / nT, 1]); for (let i = 1; i <= nR; i++) kol.push([1, 0, i / nR, 0]);
  const nx = kol.length, b = new Blokk({ l: (OST - VEST) * K, b: B, dyp: DYP, nx, nz, ns: 1024, topp: () => 0,
    lagene: [{ a: '#a3aba8', b: '#838e8f', monster: 'lag', tett: 1.7 }, { a: '#54464a', b: '#3c3136', monster: 'basalt' }, { a: '#b3b3a2', b: '#949684', monster: 'lag', tett: 1.3 }, { a: '#b5674a', b: '#8f4a36', monster: 'sand' }, { a: '#8f9a86', b: '#6d7a70', monster: 'gneis', tett: 1.2 }, { a: '#b98f83', b: '#8c6a66', monster: 'gneis' }, { a: '#5a6672', b: '#434d58', monster: 'basalt' }, { a: '#8e5d4b', b: '#6d4336', monster: 'mantel', kant: 1.4 }],
    hav: { dyp: 19, farge: '#14608a', snitt: .8, tett: .34 }, flate: { gress: '#7d8f56', skog: '#3c6340', sand: '#cdbb8a', bunn: '#8f8f78', skala: 1.7 } });
  const rad = Float32Array.from({ length: nz }, (_, j) => Z0 - (Z0 - BAK) * (j / (nz - 1)) ** 1.12), R0 = rad.map(z => delet(z) * K), nv = nx * nz, pos = b.landG.attributes.position.array, H = new Float32Array(nv * 4), Gr = new Float32Array(nv * 4), O = new Float32Array(nv * 4);
  const spr = z => Math.max(...SPRANG.map(([a]) => e2((z - a) / 7))), bakke = (x, z) => V * (.62 * (rygger(x * .034 + 60, z * .011 + 8, 4) - .42) + .16 * (ru(x * .05, z * .05) - .5)), slope = V / 1000 / K; void slope;
  for (let j = 0, k = 0; j < nz; j++) { const z = rad[j], r0 = R0[j] / K, tr = spr(z), kN = Math.max(kystN(z), r0 + 12), kG = Math.min(kystG(z), r0 - 12);
    for (let i = 0; i < nx; i++, k++) { const [s, t, u, v] = kol[i]; pos[3 * k + 1] = 0; pos[3 * k + 2] = (z - Z0) * K; O.set([s, t ? u : 0, R0[j], tr], 4 * k);
      const x = t ? r0 : s < 0 ? (v ? bl(kG, r0, u) : bl(VEST, kG, u)) : v ? bl(r0, kN, u) : bl(kN, OST, u); pos[3 * k] = x * K; const A = hA[s], Nn = naa(s), a = A(x, z), c = Nn(x, z); H.set([a, c, a > 0 || c > 0 ? 1 : 0, t], 4 * k);
      if (!t) { const q = 1.5, w = 2 * q * K; Gr.set([(A(x + q, z) - A(x - q, z)) / w, (A(x, z + q) - A(x, z - q)) / w, (Nn(x + q, z) - Nn(x - q, z)) / w, (Nn(x, z + q) - Nn(x, z - q)) / w], 4 * k); }
      else if (t === 1) { const X = r0 - s * u / K, q = 1.5, w = 2 * q * K, h = bakke(X, z); Gr.set([h, (bakke(X + q, z) - bakke(X - q, z)) / w, (bakke(X, z + q) - bakke(X, z - q)) / w, 0], 4 * k); } } }
  const at = { aH: new THREE.BufferAttribute(H, 4), aG: new THREE.BufferAttribute(Gr, 4), aO: new THREE.BufferAttribute(O, 4) };
  for (const g of [b.landG, b.havG]) { for (const n of ['aux', 'mat', 'dyb', 'normal']) g.deleteAttribute(n); g.setAttribute('position', b.landG.attributes.position); for (const n in at) g.setAttribute(n, at[n]); g.boundingSphere.radius = 1e5; }

  /* Skjermkortet: plassering, farger på gammel og ny havbunn, og lava */
  const U = { uFlytt: { value: 0 }, uMa: { value: 56 }, uW1: { value: 0 }, uW2: { value: 0 }, uKup: { value: new THREE.Vector4(0, 0, 0, 7) }, uHv: { value: new THREE.Vector4(0, 1, 1, 0) }, uSt: { value: ['#f0b57a', '#d79a78', '#b08880', '#87808a', '#656f84', '#4a5872'].map(C) }, uLava: { value: new THREE.Vector4(0, 0, 0, 0) }, uRygg: { value: 0 }, uNaa: { value: 56 }, uSokk: { value: 0 } }, lm = b.landM, f0 = lm.onBeforeCompile;
  // Fargen følger alderen: varm og lys ved ryggen, kald og mørk ytterst. Strekene sitter fast i havbunnen og skiller hver tiende million år
  const STRIPE = `uniform vec3 uSt[6];uniform float uNaa;vec3 stripe(float b){float a=clamp((b-uNaa)/10.,0.,4.999);int i=int(a);vec3 c=mix(uSt[i],uSt[i+1],fract(a));float p=b/10.,w=fwidth(p),k=abs(fract(p+.5)-.5);return c*(mod(floor(p),2.)<.5?1.06:.92)*(1.-.35*(1.-smoothstep(w*.6,w*1.6+.008,k))*step(b,55.));}`;
  lm.onBeforeCompile = (s, r) => { f0(s, r); Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ATL + 'varying vec4 vO;').replace('#include <beginnormal_vertex>', 'vec3 aP,aN;vec4 aQ;float aX;atl(aP,aN,aQ,aX);vec3 objectNormal=aN;').replace('#include <begin_vertex>', 'vec3 transformed=aP;').replace('vW=vec3(mat.x,position.y,mat.y);vAux=aux;vNo=normal;', 'vW=vec3(aX,aP.y,aP.z);vAux=vec4(0.);vNo=aN;vO=aQ;');
    s.fragmentShader = s.fragmentShader.replace('float gGlo;', `float gGlo;varying vec4 vO;uniform vec4 uLava;uniform float uRygg,uSokk,uMa;${STRIPE}`)
      .replace('smoothstep(1.,3.6,y-uSjo+2.*(n2-.5))', 'smoothstep(.03,.28,y-uSjo+.22*(n2-.5))')
      .replace(/f\*=1\.-uMork;float dy=uSjo-y;if\(dy>0\.\)\{.*?\*\.75\);\}/, `float dy=uSjo-y,ny=step(.5,vO.w),lv=0.,gl=0.;
        if(uLava.x>0.){float sd=vO.z,lz=clamp(uLava.y*2.-1.*(-vW.z/${B.toFixed(1)}),0.,1.),rekk=uLava.x*smoothstep(0.,1.,lz)*(.42+1.05*ru(vec2(vW.z*.05+sd*31.,5.))+.3*(ru(vW.xz*.16)-.5));float q=vO.x*(1.-ny),inn=(rekk-q)+2.2*(n2-.5);lv=max(smoothstep(0.,.5,inn),ny)*step(.001,lz)*uLava.w;
          float net=abs(ru(vW.xz*.42+3.)-.5)*2.;gl=uLava.z*lv*(exp(-max(inn,0.)*.55)*(1.-ny)+.95*exp(-q*.34)*smoothstep(.2,.75,n2+.25)+.75*(1.-smoothstep(.0,.07,net))*exp(-q*.07));
          f=mix(f,mix(vec3(.030,.026,.027),vec3(.085,.072,.07),n3*.6+.4*n2),lv);}
        if(dy>0.){vec3 bu=mix(uBunnF*(.82+.3*n2),stripe(vO.y)*(.84+.26*n2),ny);bu=mix(bu,vec3(.05,.045,.046)*(.8+.6*n3),lv*.8);float k=exp(-dy/2.6);vec3 va=mix(uDypt,uGrunt,clamp(k*1.1,0.,1.));f=mix(va,bu*mix(vec3(.62,.86,1.),vec3(1.),k),mix(.2+.5*k*k,.66,ny));f=mix(f,vec3(.30,.78,.80)*(.9+.2*n2),uSokk*(1.-ny)*(1.-smoothstep(2.6,3.4,dy))*.55);}`)
      .replace('gGlo=vAux.w;', `gGlo=gl;if(ny>.5&&uRygg>0.){float d=vO.x,t=smoothstep(1.05,1.25,vO.w);gGlo=max(gGlo,uRygg*(1.-t)*exp(-pow(d/(.55+.5*n2),2.))*1.1);}`); };
  lm.customProgramCacheKey = () => 'atlanteren';
  const dm = b.landMesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dm.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ATL).replace('#include <begin_vertex>', 'vec3 aP,aN;vec4 aQ;float aX;atl(aP,aN,aQ,aX);vec3 transformed=aP;'); };
  const vm = b.havMesh.material; for (const n of ATL_U) vm.uniforms[n] = U[n]; vm.vertexShader = ATL + 'varying vec3 vW,vN;varying float vD;void main(){vec3 P,N;vec4 O;float X;atl(P,N,O,X);vW=vec3(P.x,0.,P.z);vN=vec3(0.,1.,0.);vD=-P.y*5.;gl_Position=projectionMatrix*modelViewMatrix*vec4(vW,1.);}';
  b.teppe(bilde); b.U.uTeppeA.value = 0; b.U.uRute.value.set(VEST * K, -B, (OST - VEST) * K, B); b.U.uTeppeMin.value.set(-.1, .15); b.U.uSjo.value = 0; b.U.uSno.value = 15; b.bak.visible = b.havB.visible = false;

  /* Snittet: striper i den nye havbunnen, og magma som stiger der kontinentene skilles */
  const Us = { uSt: U.uSt, uNaa: U.uNaa, uMag: { value: new THREE.Vector4(0, 0, 0, 0) }, uMagF: { value: C('#ff7a2a') } };
  for (const m of [b.foran, b.hoyre, b.venstre]) { Object.assign(m.material.uniforms, Us); m.material.fragmentShader = m.material.fragmentShader.replace('void main(){', `${STRIPE}float gI=0.;uniform vec4 uMag;uniform vec3 uMagF;
    float fod(float x){float f=clamp((x-uX0)/(uX1-uX0),0.,1.)*(uN-1.);int a=int(floor(f));return mix(texelFetch(uLag,ivec2(a,0),0).z,texelFetch(uLag,ivec2(min(a+1,int(uN)-1),0),0).z,f-float(a));}
    vec3 atlan(vec3 c,vec2 p){if(gI>6.5&&gI<7.5){vec3 s=stripe(fod(p.x));c=mix(c,s*(.5+1.5*dot(c,vec3(.33))),.62);}return c;}
    void main(){`).replace('fr=uFram[i];', 'fr=uFram[i];gI=float(i);').replace('c=mix(c,c*.42,kant);', 'c=mix(c,c*.42,kant);c=atlan(c,vec2(x,y));'); }

  const s = { F: 0, ma: 56, w1: 0, w2: 0, kup: 0, grav: 0, gz: 0, gb: 7, zr: 0, ax: 1, kb: 1, strekk: 0, lava: 0 };
  const rift = (q, z) => s.kup * e2(q / 32) - s.grav * myk(0, 1, s.gz * 1.7 - .7 * (1 + z / B)) * e2(q / s.gb), hoc = (e, F, hk, bk, tr) => { const d = F - e, a = Math.max(0, fodt(e / K) - s.ma), h = s.zr - 1.29 * Math.sqrt(a) + s.ax * (1.5 * e2((d - 6.5) / 4.2) - 2.6 * e2(d / 2.4)) + (bk - 2 * tr) * myk(8, 20, d) * s.ax; return bl(hk, h, myk(0, s.kb, e)); };
  /** Høyden i enheter og hva slags sted det er. x er hvor det er nå, i km fra Stad, og z i km. */
  const ut = { h: 0, side: 1, X: 0, q: 0, e: 0, d: 0, hav: false };
  const hoyde = (x, z) => { const r0 = delet(z), F = s.F / K, zu = (z - Z0) * K; if (x >= r0 || x <= r0 - F) { const t = x >= r0 ? 1 : -1, X = t > 0 ? x : x + F, a = hA[t](X, z), c = naa(t)(X, z); ut.side = t; ut.X = X; ut.q = Math.abs(X - r0); ut.hav = false; ut.h = bl(a, c, a > 0 || c > 0 ? s.w2 : s.w1) + rift(ut.q * K, zu); return ut; }
    const t = x > r0 - F / 2 ? 1 : -1, e = t > 0 ? r0 - x : x - (r0 - F), a = hA[t](r0, z), c = naa(t)(r0, z), X = r0 - t * e; ut.side = t; ut.X = X; ut.e = e; ut.d = F / 2 - e; ut.hav = true; ut.h = hoc(e * K, s.F / 2, bl(a, c, s.w1) + rift(0, zu), ut.d * K > 8 ? bakke(X, z) : 0, spr(z)); return ut; };

  /* Lagene ved x (km), som undersider i enheter. Tykkelsene i de øverste lagene er gitt i enheter, skorpa i km. */
  const yk = d => d > -4 ? d * V : -4 * V + (d + 4) * 1.75, lag = (x, ut2) => {
    const o = hoyde(x, Z0), h = o.h, v = (i, y) => { ut2[i][0] = Math.min(ut2[i - 1][0], y); ut2[i][1] = o.X * K; }; ut2[0][0] = h; ut2[0][1] = o.X * K; const alder = klem(1 - s.ma / 54), hk = h / V;
    if (o.hav) { const a = Math.max(0, fodt(o.e) - s.ma), leire = .25 + 2.1 * myk(4, 50, a) * (.5 + .9 * e2(o.e / 110)), tykk = 8 + 7 * Math.exp(-o.e / 45); v(1, a > 1 ? h - leire : h); for (let i = 2; i < 7; i++) v(i, ut2[1][0]); v(7, yk(hk - Math.min(tykk, 1.5 + tykk * myk(0, 24, o.d) + 4))); ut2[8][0] = -1e4; ut2[8][1] = o.X * K; return fodt(o.e); }
    const n = o.side > 0, c = n ? o.X : -384 - o.X, sj = klem(-c / 255, 0, 1), q = o.q; // c: km innover land fra kysten, negativ ute i havet
    const leire = alder ** .7 * 6.4 * myk(0, 60, -c) * (1 - .55 * myk(140, 250, -c)), lava = s.lava * 6.2 * e2(q / 74), sag = (() => { const u = (o.X + 300) / 34, i = Math.floor(u), f = u - i; return n ? (f < .86 ? 1 - f / .86 : (f - .86) / .14) : (f > .14 ? (f - .14) / .86 : 1 - f / .14); })(), dyp = myk(8, 90, -c);
    v(1, h - leire); v(2, ut2[1][0] - lava); v(3, ut2[2][0] - dyp * (7.5 + 3.4 * sag)); v(4, ut2[3][0] - dyp * (3.2 + 1.2 * sag)); v(5, ut2[4][0] - (c > 0 ? 5.6 * myk(2, 40, c) * (1 - myk(150, n ? 236 : 330, c)) * (.75 + .5 * ru(o.X * .03, 2)) : 0));
    const skorpe = c > 0 ? bl(30, n ? 39 : 36, myk(0, 150, c)) - 2 * myk(200, 400, c) : bl(30, 17, myk(0, 200, -c)), moho = yk(hk - skorpe * (1 - .34 * s.strekk * e2(q / 60)) ); v(6, bl(ut2[5][0] - 2, moho, s.F > .5 ? myk(0, 16, q) : 1)); v(7, moho); ut2[8][0] = -1e4; ut2[8][1] = o.X * K; return 56; };
  const fyllF = (M, i, x, z, y, bunn) => { const a = M.geometry.attributes.position.array; a[6 * i] = a[6 * i + 3] = x; a[6 * i + 1] = y; a[6 * i + 4] = bunn; a[6 * i + 2] = a[6 * i + 5] = z; }, vannF = (M, i, x, z, h) => { const q = M.geometry.attributes.hoy.array, y = Math.min(0, h); fyllF(M, i, x, z, 0, y); q[2 * i] = 0; q[2 * i + 1] = -y; };
  // x for hver kolonne i forreste rad, og høyden langs sidene
  const kolX = i => { const [t, k, u] = kol[i], r0 = R0[0], F = s.F / 2; if (!k) return (pos[3 * i] - (t < 0 ? s.F : 0)) / K; const e = k > 1 ? F - u * Math.min(1, F / AX) : Math.min(u, Math.max(0, F - AX)); return (t > 0 ? r0 - e : r0 - s.F + e) / K; };
  const sett = []; let forste = true;
  return { b, G: b.G, s, U, Us, hoyde, K,
    /** Punkt på overflata i enheter. x og z i km, lof i enheter. gr: x er i Grønlands eget system. */
    pa(x, z, lof = 0, gr = false) { const w = gr ? x - s.F / K : x; return [w * K, Math.max(0, hoyde(w, z).h) + lof, (z - Z0) * K]; },
    oppdater(ny, t) {
      b.tid.value = t; Object.assign(s, ny); let i = 0, endret = forste; for (const k in s) { if (sett[i] !== s[k]) { sett[i] = s[k]; endret = true; } i++; } if (!endret) return false; forste = false;
      U.uFlytt.value = s.F; U.uMa.value = U.uNaa.value = s.ma; U.uW1.value = s.w1; U.uW2.value = s.w2; U.uKup.value.set(s.kup, s.grav, s.gz, s.gb); U.uHv.value.set(s.zr, s.ax, s.kb, 0); b.U.uTeppeA.value = s.w2;
      const x0 = (VEST - s.F / K), x1 = OST, { N, n, data } = b; b.Us.uX0.value = x0 * K; b.Us.uX1.value = x1 * K;
      for (let i = 0; i < N; i++) { const a = lag(x0 + (x1 - x0) * i / (N - 1), b.ut); for (let k = 0; k < n; k++) { const q = 4 * (k * N + i); data[q] = b.ut[k][0]; data[q + 1] = b.ut[k][1]; } data[4 * i + 2] = a; } b.T.needsUpdate = true;
      for (let i = 0; i < nx; i++) { const x = kolX(i), h = hoyde(x, Z0).h; fyllF(b.foran, i, x * K, 0, h, -DYP); vannF(b.havF, i, x * K, .05, h); }
      for (let j = 0; j < nz; j++) { const z = (rad[j] - Z0) * K, h = hoyde(x1, rad[j]).h, g = hoyde(x0, rad[j]).h; fyllF(b.hoyre, j, x1 * K, z, h, -DYP); vannF(b.havH, j, x1 * K + .05, z, h); fyllF(b.venstre, j, x0 * K, z, g, -DYP); vannF(b.havV, j, x0 * K - .05, z, g); }
      for (const M of [b.foran, b.hoyre, b.venstre]) M.geometry.attributes.position.needsUpdate = true; for (const M of [b.havF, b.havH, b.havV]) M.geometry.attributes.position.needsUpdate = M.geometry.attributes.hoy.needsUpdate = true; return true;
    } };
}
