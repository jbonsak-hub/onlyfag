/* Et stykke av jorda fra Øst-Grønland til Sverige, mens Atlanterhavet åpner seg. Snittet går gjennom Kapp Brewster og Stad.
   Kystene er ekte. Norge står fast, og Grønland flyttes rett vestover etter avstandene i TAB. Ny havbunn kommer til midt imellom.
   Plasseringen av hvert punkt regnes ut på skjermkortet (ATL), og tvillingen i hoyde() brukes til snittet og merkelappene.
   Vannrett: 0,25 enheter per km. Loddrett: 6 per km ned til 4 km dyp, 1,75 per km under det. Se scripts/norgeshistorie/atlanteren-terreng.py. */
import { Blokk, bl, klem, myk, ru, rygger } from '../blokk3d/blokk.js?v=3';
import { THREE } from '../blokk3d/motor.js?v=3';
const mobil = innerWidth < 700, C = h => new THREE.Color(h), e2 = x => Math.exp(-x * x);
export const K = .25, V = 6, Z0 = 12, BAK = -760, B = (Z0 - BAK) * K, DYP = 104, VEST = -640, OST = 400, KYST = -384;
/* Avstanden fra Stad til Kapp Brewster i km (Zahirovic m.fl. 2022) */
const TAB = [[56, 384], [54, 429], [50, 585], [48, 650], [40, 812], [30, 994], [20, 1135], [10, 1314], [0, 1489]];
export const avstand = ma => { for (let i = 1; i < TAB.length; i++) { const [a, p] = TAB[i - 1], [b, q] = TAB[i]; if (ma >= b) return bl(p, q, klem((ma - a) / (b - a))); } return 1489; };
/* Når havbunnen e km fra kanten av kontinentet ble til */
const fodt = e => { for (let i = 1; i < TAB.length; i++) { const a = (TAB[i - 1][1] - 384) / 2, b = (TAB[i][1] - 384) / 2; if (e < b) return bl(TAB[i - 1][0], TAB[i][0], klem((e - a) / (b - a))); } return 0; };
/* Delet mellom kontinentene: rette stykker med sprang mellom */
const SPRANG = [[-150, -75], [-262, -75], [-480, 40], [-620, 22]];
export const delet = z => { let x = -255; for (const [a, d] of SPRANG) x += d * myk(a + 7, a - 7, z); return x; };
const glatt = z => { let v = 0; for (let i = -6; i <= 6; i++) v += delet(z + i * 14); return v / 13; };
/* Hvor mye bakken løfter seg før den revner (0–1), og hvor dypt den synker etterpå. Litt ujevnt, så kystene blir naturlige. X og z i km. */
const kupF = (X, z) => { const u = X - glatt(z); return Math.max(0, e2(u / 108) * (1 - .45 * myk(-540, -720, z)) - .1) * (.8 + .7 * ru(X * .017 + 9, z * .017 + 3, 3)) + .2 * (ru(X * .05 + 2, z * .05, 3) - .5) * e2(u / 120); }, gravF = (X, z, t) => e2((X - delet(z)) / (17 + 30 * ru(z * .026 + t * 9 + 20, 4.2, 3)));
const spr = z => Math.max(...SPRANG.map(([a]) => e2((z - a) / 7)));
const kurve = P => x => { let i = 1; while (i < P.length - 1 && x < P[i][0]) i++; const [a, p] = P[i - 1], [b, q] = P[i]; return bl(p, q, klem((x - a) / (b - a))); };
const kystN = kurve([[12, -40], [-250, -45], [-420, -78], [-560, -135], [-660, -290], [-760, -326]]), kystG = kurve([[12, -350], [-121, -382], [-205, -440], [-324, -474], [-395, -456], [-569, -456], [-650, -500], [-760, -545]]);
const AX = 10;
/* Forkastningene der kontinentene ble strukket, i km. De heller mot delet, og blokkene mellom dem har veltet. */
const FN = [-46, -94, -142, -192, -240], FG = [-352, -314, -276];
/** 1 rett utenfor en forkastning, 0 på toppen av neste blokk. */
const velt = (F, d, X) => { if ((X - F[0]) * d <= 0) return 0; for (let i = 0; i < F.length - 1; i++) if ((X - F[i + 1]) * d <= 0) { const u = (X - F[i]) / (F[i + 1] - F[i]); return u < .1 ? u / .1 : 1 - (u - .1) / .9; } return .25; };

/* Felles for landskapet, skyggen og vannet: hvor et punkt er nå (P), hellingen (N) og hva slags bunn det er (O: avstand til delet eller ryggen, alder, side, 1 for ny havbunn) */
const ATL = `
attribute vec4 aH,aG,aO,aKg;attribute vec2 aK;uniform float uFlytt,uMa,uW1,uW2;uniform vec4 uKup,uHv;
float fodt(float e){const float E[9]=float[9](${TAB.map(t => ((t[1] - 384) / 2).toFixed(1)).join()}),T[9]=float[9](${TAB.map(t => t[0].toFixed(1)).join()});for(int i=0;i<8;i++)if(e<E[i+1])return mix(T[i],T[i+1],clamp((e-E[i])/(E[i+1]-E[i]),0.,1.));return 0.;}
vec3 rift(float z){float g=uKup.y*smoothstep(0.,1.,uKup.z*1.7-.7*(1.+z/${B.toFixed(1)}));return vec3(uKup.x*aK.x-g*aK.y,uKup.x*aKg.xy-g*aKg.zw);}
float hoc(float e,float F,float hk,float bakke,float tr){float d=F-e,a=max(0.,fodt(e/${K})-uMa),h=uHv.x-1.29*sqrt(a)+1.2*exp(-pow((d-6.5)/4.2,2.))-2.4*exp(-pow(d/2.2,2.))+(bakke*(1.-.7*smoothstep(8.,40.,a))-1.6*tr)*smoothstep(8.,20.,d);return mix(hk,h,smoothstep(0.,uHv.z,e)*uHv.y);}
void atl(out vec3 P,out vec3 N,out vec4 O,out float X){float s=aO.x,r0=aO.z,z=position.z;
  if(aH.w<.5){float w=mix(uW1,uW2,aH.z),h=mix(aH.x,aH.y,w),q=position.x-r0;vec2 g=mix(aG.xy,aG.zw,w);vec3 k=rift(z);h+=k.x;g+=k.yz;X=position.x;P=vec3(X-(s<0.?uFlytt:0.),h,z);N=normalize(vec3(-g.x,1.,-g.y));O=vec4(abs(q),56.,s,0.);return;}
  float F=uFlytt*.5,e,d;if(aH.w>1.5){d=aO.y*min(1.,F/${AX}.);e=F-d;}else{e=min(aO.y,max(0.,F-${AX}.));d=F-e;}
  float hk=mix(aH.x,aH.y,uW1)+rift(z).x,h=hoc(e,F,hk,aG.x,aO.w),g=(hoc(e+.3,F,hk,aG.x,aO.w)-hoc(e-.3,F,hk,aG.x,aO.w))/.6*(d<.4?0.:1.)*-s,m=smoothstep(8.,20.,d)*uHv.y*smoothstep(0.,uHv.z,e)*(1.-.7*smoothstep(8.,40.,fodt(e/${K})-uMa));
  X=r0-s*e;P=vec3(s>0.?r0-e:r0-uFlytt+e,h,z);N=normalize(vec3(-g-aG.y*m,1.,-aG.z*m));O=vec4(d,fodt(e/${K}),s,1.+.9*aO.w);}
`;
const ATL_U = ['uFlytt', 'uMa', 'uW1', 'uW2', 'uKup', 'uHv'];

const fil = f => new URL(f, import.meta.url);
/* Dagens fjell er tegnet mange ganger høyere enn de er brede. Da blir toppene spisse som grantrær. Her jevnes de ut og trykkes sammen, mest forrest, så snittet ikke får sagtenner. Kystlinja og dypene er som før. */
function mildne(H, n, m) {
  const L = Float32Array.from(H, h => Math.max(0, h)), T = new Float32Array(n * m), R = 2;
  for (let r = 0; r < 2; r++) { for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let s = 0; for (let q = -R; q <= R; q++) s += L[j * n + klem(i + q, 0, n - 1)]; T[j * n + i] = s / (2 * R + 1); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let s = 0; for (let q = -R; q <= R; q++) s += T[klem(j + q, 0, m - 1) * n + i]; L[j * n + i] = s / (2 * R + 1); } }
  for (let i = 0; i < H.length; i++) { const h = H[i]; if (h > 0) H[i] = 9 * (1 - Math.exp(-bl(h, bl(L[i], h, bl(.08, .35, myk(0, 12, m - 1 - (i / n | 0)))), myk(0, .9, h)) / 13)); }
}
/* Leser to rutenett etter hverandre: Grønland og Norge. Se pakk() i utsnitt.py */
async function hent(navn, deler, mild) {
  const r = await fetch(fil(navn)); if (!r.ok) throw Error('Terrenget kunne ikke hentes'); const b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); let p = 0;
  return deler.map(({ n, m, x0, x1 }) => { const H = new Float32Array(n * m), k = n * m; for (let j = 0, i = 0; j < m; j++) { let s = 0; for (let x = 0; x < n; x++, i++) { s = (s + (b[p + i] | b[p + i + k] << 8) << 16) >> 16; H[i] = s * V / 1000; } } p += 2 * k; if (mild) mildne(H, n, m);
    return (x, z) => { const a = klem((x - x0) / (x1 - x0)) * (n - 1), c = klem((z - BAK) / (Z0 - BAK)) * (m - 1), q = Math.min(n - 2, a | 0), w = Math.min(m - 2, c | 0), f = a - q, g = c - w, i = w * n + q; return (H[i] * (1 - f) + H[i + 1] * f) * (1 - g) + (H[i + n] * (1 - f) + H[i + n + 1] * f) * g; }; });
}

export async function atlanter() {
  const G = { x0: VEST, x1: -230 }, N = { x0: -500, x1: OST }, [[nG, nN], [fG, fN], bilde] = await Promise.all([hent('atlanteren-land.bin', [{ n: 147, m: 258, ...G }, { n: 322, m: 258, ...N }], true), hent('atlanteren-foer.bin', [{ n: 35, m: 65, ...G }, { n: 76, m: 65, ...N }]), new THREE.TextureLoader().loadAsync(fil('atlanteren-land.webp').href)]);
  const foer = s => { const f = s < 0 ? fG : fN, g = s < 0 ? fN : fG; return (x, z) => { const h = f(x, z); return h > 0 ? h * (.74 + .6 * ru(x * .021 + 4, z * .021, 3)) : Math.max(h, Math.min(g(x, z), -.12)); }; }, hA = { '-1': foer(-1), 1: foer(1) }, hB = { '-1': nG, 1: nN };

  /* Kolonnene fra vest til øst: Grønland, sokkelen, havbunn, ryggen, havbunn, sokkelen, Norge. Havbunnen sitter fast i plata si og dukker opp ved ryggen. */
  const f = mobil ? .5 : 1, nL = Math.round(92 * f), nS = Math.round(26 * f), nH = Math.round(92 * f), nT = Math.round(54 * f), nR = Math.round(138 * f), nz = Math.round(206 * f), D = [0, .35, .8, 1.5, 2.3, 3.3, 4.5, 6, 8, AX], dE = 552.5 / nH;
  const kol = []; for (let i = 0; i <= nL; i++) kol.push([-1, 0, i / nL, 0]); for (let i = 1; i <= nS; i++) kol.push([-1, 0, i / nS, 1]); for (let i = 1; i <= nH; i++) kol.push([-1, 1, i * dE * K]); for (let i = D.length - 1; i >= 0; i--) kol.push([-1, 2, D[i]]);
  for (let i = 1; i < D.length; i++) kol.push([1, 2, D[i]]); for (let i = nH; i > 0; i--) kol.push([1, 1, i * dE * K]); for (let i = 0; i <= nT; i++) kol.push([1, 0, i / nT, 1]); for (let i = 1; i <= nR; i++) kol.push([1, 0, i / nR, 0]);
  const nx = kol.length, b = new Blokk({ l: (OST - VEST) * K, b: B, dyp: DYP, nx, nz, ns: 1024, topp: () => 0,
    lagene: [{ a: '#a3aba8', b: '#838e8f', monster: 'lag', tett: 1.7 }, { a: '#54464a', b: '#3c3136', monster: 'basalt', tett: 1.4 }, { a: '#b9b6a2', b: '#9b9a85', monster: 'lag', tett: 1.5 }, { a: '#a89a80', b: '#877b63', monster: 'sand' }, { a: '#8f9a86', b: '#6d7a70', monster: 'gneis', tett: 1.2 }, { a: '#b98f83', b: '#8c6a66', monster: 'gneis' }, { a: '#5a6672', b: '#434d58', monster: 'basalt' }, { a: '#8e5d4b', b: '#6d4336', monster: 'mantel', kant: 1.4 }],
    hav: { dyp: 19, farge: '#1c5b98', snitt: .82, tett: .2 }, flate: { gress: '#7d8f56', skog: '#3c6340', sand: '#cdbb8a', bunn: '#8f8f78', skala: 1.7 } });
  const rad = Float32Array.from({ length: nz }, (_, j) => Z0 - (Z0 - BAK) * (j / (nz - 1)) ** 1.12), R0 = rad.map(z => delet(z) * K), nv = nx * nz, pos = b.landG.attributes.position.array, H = new Float32Array(nv * 4), Gr = new Float32Array(nv * 4), O = new Float32Array(nv * 4), Kf = new Float32Array(nv * 2), Kg = new Float32Array(nv * 4);
  const bakke = (x, z) => V * (.5 * (rygger(x * .021 + 60, z * .007 + 8, 2) - .3) + .1 * (ru(x * .04, z * .03, 2) - .4));
  for (let j = 0, k = 0; j < nz; j++) { const z = rad[j], r0 = R0[j] / K, tr = spr(z), kN = Math.max(kystN(z), r0 + 12), kG = Math.min(kystG(z), r0 - 12);
    for (let i = 0; i < nx; i++, k++) { const [s, t, u, v] = kol[i]; pos[3 * k + 1] = 0; pos[3 * k + 2] = (z - Z0) * K; O.set([s, t ? u : 0, R0[j], tr], 4 * k);
      const x = t ? r0 : s < 0 ? (v ? bl(kG, r0, u) : bl(VEST, kG, u)) : v ? bl(r0, kN, u) : bl(kN, OST, u); pos[3 * k] = x * K; const A = hA[s], Nn = hB[s], a = A(x, z), c = Nn(x, z); H.set([a, c, a > 0 || c > 0 ? 1 : 0, t], 4 * k); Kf.set([kupF(x, z), gravF(x, z, s)], 2 * k); if (!t && Math.abs(x - r0) < 300) { const q = 2, w = 2 * q * K; Kg.set([(kupF(x + q, z) - kupF(x - q, z)) / w, (kupF(x, z + q) - kupF(x, z - q)) / w, (gravF(x + q, z, s) - gravF(x - q, z, s)) / w, (gravF(x, z + q, s) - gravF(x, z - q, s)) / w], 4 * k); }
      if (!t) { const q = 1.7, w = 2 * q * K; Gr.set([(A(x + q, z) - A(x - q, z)) / w, (A(x, z + q) - A(x, z - q)) / w, (Nn(x + q, z) - Nn(x - q, z)) / w, (Nn(x, z + q) - Nn(x, z - q)) / w], 4 * k); }
      else if (t === 1) { const X = r0 - s * u / K, q = 2.5, w = 2 * q * K, h = bakke(X, z); Gr.set([h, (bakke(X + q, z) - bakke(X - q, z)) / w, (bakke(X, z + q) - bakke(X, z - q)) / w, 0], 4 * k); } } }
  const at = { aH: new THREE.BufferAttribute(H, 4), aG: new THREE.BufferAttribute(Gr, 4), aO: new THREE.BufferAttribute(O, 4), aK: new THREE.BufferAttribute(Kf, 2), aKg: new THREE.BufferAttribute(Kg, 4) };
  for (const g of [b.landG, b.havG]) { for (const n of ['aux', 'mat', 'dyb', 'normal']) g.deleteAttribute(n); g.setAttribute('position', b.landG.attributes.position); for (const n in at) g.setAttribute(n, at[n]); g.boundingSphere.radius = 1e5; }

  /* Skjermkortet: plassering, farger på gammel og ny havbunn, og lava */
  const U = { uFlytt: { value: 0 }, uMa: { value: 56 }, uW1: { value: 0 }, uW2: { value: 0 }, uKup: { value: new THREE.Vector4(0, 0, 0, 0) }, uHv: { value: new THREE.Vector4(0, 0, 1, 0) }, uSt: { value: ['#ff9f55', '#ef8c62', '#c4757c', '#8a6b99', '#566aa6', '#31569a'].map(C) }, uNaa: { value: 56 }, uStr: { value: 0 }, uLava: { value: new THREE.Vector4(0, 0, 0, 0) }, uRygg: { value: 0 }, uSokk: { value: 0 } }, lm = b.landM, f0 = lm.onBeforeCompile;
  // Fargen følger alderen: varm og lys ved ryggen, kald og mørk ytterst. Strekene sitter fast i havbunnen og skiller hver tiende million år
  const STRIPE = `uniform vec3 uSt[6];uniform float uNaa,uStr;vec3 stripe(float b){float a=clamp((b-uNaa)/10.,0.,4.999);int i=int(a);vec3 c=mix(uSt[i],uSt[i+1],fract(a));float p=b/10.,w=fwidth(p),k=abs(fract(p+.5)-.5);c=mix(vec3(.17,.16,.165),c,uStr);return c*(mod(floor(p),2.)<.5?1.07:.9)*(1.-.3*(1.-smoothstep(w*.6,w*1.6+.008,k))*step(b,55.));}`;
  lm.onBeforeCompile = (s, r) => { f0(s, r); Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ATL + 'varying vec4 vO;').replace('#include <beginnormal_vertex>', 'vec3 aP,aN;vec4 aQ;float aX;atl(aP,aN,aQ,aX);vec3 objectNormal=aN;').replace('#include <begin_vertex>', 'vec3 transformed=aP;').replace('vW=vec3(mat.x,position.y,mat.y);vAux=aux;vNo=normal;', 'vW=vec3(aX,aP.y,aP.z);vAux=vec4(0.);vNo=aN;vO=aQ;');
    s.fragmentShader = s.fragmentShader.replace('float gGlo;', `float gGlo;varying vec4 vO;uniform vec4 uLava;uniform float uRygg,uSokk,uMa,uFlytt;${STRIPE}`)
      .replace('smoothstep(1.,3.6,y-uSjo+2.*(n2-.5))', 'smoothstep(.03,.26,y-uSjo+.2*(n2-.5))')
      .replace(/f\*=1\.-uMork;float dy=uSjo-y;if\(dy>0\.\)\{.*?\*\.75\);\}/, `float dy=uSjo-y,ny=step(.5,vO.w),lv=0.,gl=0.,qa=vO.x*(1.-ny),ak=vO.x+uFlytt*.5*(1.-ny),tor=1.-smoothstep(0.,.5,dy);
        if(uLava.x>0.){float sd=vO.z,lz=smoothstep(0.,1.,clamp(uLava.y*2.+vW.z/${B.toFixed(1)},0.,1.)),rekk=uLava.x*lz*(.42+1.05*ru(vec2(vW.z*.05+sd*31.,5.))+.3*(ru(vW.xz*.16)-.5)),inn=rekk-qa+1.8*(n2-.5);lv=max(smoothstep(0.,.5,inn),ny)*step(.001,lz)*uLava.w;
          float w1=vW.z*.12+1.7*ru(vec2(qa*.07+sd*7.,vW.z*.05)),kan=(1.-smoothstep(.0,.10,abs(sus(vec2(w1,sd*5.+2.))-.5)))*(1.-.75*clamp(qa/max(rekk,1.),0.,1.))*(.55+.6*sus(vec2(qa*.45-uTid*.7,w1*3.)));
          gl=uLava.z*lv*max(max(exp(-max(inn,0.)*.8)*(1.-ny)*.95,kan*.85)*tor,exp(-ak*.9)*(.35+.65*tor));
          f=mix(f,mix(vec3(.030,.026,.027),vec3(.10,.085,.08),n3*.5+.5*n1),lv);}
        if(dy>0.){vec3 bu=mix(uBunnF*(.82+.3*n2),stripe(vO.y)*(.86+.22*n2),ny);bu=mix(bu,vec3(.05,.045,.046)*(.8+.6*n3),lv*.8);float k=exp(-dy/2.6);vec3 va=mix(uDypt,uGrunt,clamp(k*1.1,0.,1.));f=mix(va,bu*mix(vec3(.66,.86,1.),vec3(1.),max(k,ny*.75)),mix(.2+.5*k*k,.9,ny));f=mix(f,vec3(.30,.78,.80)*(.9+.2*n2),uSokk*(1.-ny)*(1.-smoothstep(2.6,3.4,dy))*.55);}`)
      .replace('gGlo=vAux.w;', `gGlo=gl;if(ny>.5&&uRygg>0.){float t=smoothstep(1.05,1.25,vO.w);gGlo=max(gGlo,uRygg*(1.-t)*exp(-pow(vO.x/(1.+1.3*n2),2.))*1.3);}`)
      .replace('{float s=ru(vW.xz*.3-vec2(uTid*.05,0.));', `if(uLava.z>0.)totalEmissiveRadiance+=vec3(1.,.34,.07)*uLava.z*.34*exp(-ak*.11)*smoothstep(0.,.4,uLava.y*2.+vW.z/${B.toFixed(1)})*(.25+1.6*diffuseColor.rgb);{float s=ru(vW.xz*.3-vec2(uTid*.05,0.));`); };
  lm.customProgramCacheKey = () => 'atlanteren';
  const dm = b.landMesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dm.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ATL).replace('#include <begin_vertex>', 'vec3 aP,aN;vec4 aQ;float aX;atl(aP,aN,aQ,aX);vec3 transformed=aP;'); };
  const vm = b.havMesh.material; for (const n of ATL_U) vm.uniforms[n] = U[n]; vm.vertexShader = ATL + 'varying vec3 vW,vN;varying float vD;void main(){vec3 P,N;vec4 O;float X;atl(P,N,O,X);vW=vec3(P.x,0.,P.z);vN=vec3(0.,1.,0.);vD=-P.y*13.;gl_Position=projectionMatrix*modelViewMatrix*vec4(vW,1.);}';
  b.teppe(bilde); b.U.uTeppeA.value = 0; b.U.uRute.value.set(VEST * K, -B, (OST - VEST) * K, B); b.U.uTeppeMin.value.set(-.1, .15); b.U.uSjo.value = 0; b.U.uSno.value = 15; b.bak.visible = false;

  /* Snittet: striper i den nye havbunnen, forkastninger, og magma som stiger der kontinentene skilles.
     uMag: x og høyden under sprekken, hvor høyt magmaen har kommet, styrke. uFk: x øverst, retning, høyde øverst */
  const nF = FN.length + FG.length, Us = { uSt: U.uSt, uNaa: U.uNaa, uStr: U.uStr, uMag: { value: new THREE.Vector4(0, -50, -50, 0) }, uFk: { value: Array.from({ length: nF }, () => new THREE.Vector4(0, 1, 0, 0)) } };
  for (const m of [b.foran, b.hoyre, b.venstre]) { Object.assign(m.material.uniforms, Us); m.material.fragmentShader = m.material.fragmentShader.replace('void main(){', `${STRIPE}float gI=0.;uniform vec4 uMag,uFk[${nF}];
    float fod(float x){float f=clamp((x-uX0)/(uX1-uX0),0.,1.)*(uN-1.);int a=int(floor(f));return mix(texelFetch(uLag,ivec2(a,0),0).z,texelFetch(uLag,ivec2(min(a+1,int(uN)-1),0),0).z,f-float(a));}
    vec3 atlan(vec3 c,vec2 p){
      if(gI>6.5&&gI<7.5){vec3 s=stripe(fod(p.x));c=mix(c,s*(.45+1.7*dot(c,vec3(.33))),.7);}
      if(uFast<.5&&gI>2.5&&gI<6.5)for(int i=0;i<${nF};i++){vec4 k=uFk[i];float d=k.z-p.y;if(k.w>0.&&d>-.5&&d<26.){float xf=k.x+k.y*(d/1.7+d*d/110.),w=fwidth(p.x)+fwidth(p.y);c*=1.-k.w*.62*(1.-smoothstep(w*.5,w*1.3,abs(p.x-xf)))*(1.-smoothstep(10.,26.,d));}}
      if(uFast<.5&&uMag.w>0.){float dx=abs(p.x-uMag.x),d=uMag.y-p.y;
        if(gI>7.5&&d>-2.){float a=dx/(2.5+max(d,0.)*.66),t=(1.-smoothstep(.5,1.,a))*(1.-smoothstep(20.,58.,d)),l=log(max(d,0.)+6.);vec2 h=vec2((p.x-uMag.x)/(2.5+max(d,0.)*.66)*8.,l*17.+uTid*.8);float dr=smoothstep(.60,.76,sus(h*vec2(1.3,.5))*.72+.28*sus(h*vec2(2.6,1.2)+4.));c=mix(c,c*vec3(1.5,1.,.8)+vec3(.20,.045,.008),t*uMag.w);c=mix(c,vec3(1.75,.42,.05),dr*t*uMag.w*(1.-smoothstep(8.,46.,d))*.85);}
        float top=uMag.z,w=.5+2.*(1.-smoothstep(uMag.y-3.,mix(uMag.y,top,.7),p.y)),ka=1.-smoothstep(w*.7,w*1.15,dx+.35*(sus(vec2(p.y*.35,uTid*.3))-.5));ka*=step(p.y,top)*step(uMag.y-7.,p.y);c=mix(c,mix(vec3(1.7,.38,.04),vec3(2.5,.86,.14),sus(vec2(p.x*.8,p.y*.3-uTid*1.1))),ka*uMag.w);}
      return c;}
    void main(){`).replace('fr=uFram[i];', 'fr=uFram[i];gI=float(i);').replace('c=mix(c,c*.42,kant);', 'c=mix(c,c*.42,kant);c=atlan(c,vec2(x,y));'); }

  const s = { F: 0, ma: 56, w1: 0, w2: 0, kup: 0, grav: 0, gz: 0, zr: 0, mod: 0, kb: 1, strekk: 0, lava: 0 };
  const rift = (X, z, t) => s.kup * kupF(X, z) - s.grav * myk(0, 1, s.gz * 1.7 - .7 * (1 + (z - Z0) * K / B)) * gravF(X, z, t), hoc = (e, F, hk, bk, tr) => { const d = F - e, a = Math.max(0, fodt(e / K) - s.ma), h = s.zr - 1.29 * Math.sqrt(a) + 1.2 * e2((d - 6.5) / 4.2) - 2.4 * e2(d / 2.2) + (bk * (1 - .7 * myk(8, 40, a)) - 1.6 * tr) * myk(8, 20, d); return bl(hk, h, myk(0, s.kb, e) * s.mod); };
  /** Høyden i enheter og hva slags sted det er. x er hvor det er nå, i km fra Stad, og z i km. */
  const ut = { h: 0, side: 1, X: 0, q: 0, e: 0, d: 0, hav: false };
  const hoyde = (x, z) => { const r0 = delet(z), F = s.F / K; if (x >= r0 || x <= r0 - F) { const t = x >= r0 ? 1 : -1, X = t > 0 ? x : x + F, a = hA[t](X, z), c = hB[t](X, z); ut.side = t; ut.X = X; ut.q = Math.abs(X - r0); ut.hav = false; ut.h = bl(a, c, a > 0 || c > 0 ? s.w2 : s.w1) + rift(X, z, t); return ut; }
    const t = x > r0 - F / 2 ? 1 : -1, e = t > 0 ? r0 - x : x - (r0 - F), a = hA[t](r0, z), c = hB[t](r0, z), X = r0 - t * e; ut.side = t; ut.X = X; ut.e = e; ut.d = F / 2 - e; ut.hav = true; ut.h = hoc(e * K, s.F / 2, bl(a, c, s.w1) + rift(r0, z, t), ut.d * K > 8 ? bakke(X, z) : 0, spr(z)); return ut; };

  /* Lagene ved x (km), som undersider i enheter. Tykkelsene i de øverste lagene er gitt i enheter, skorpa i km. */
  const yk = d => d > -4 ? d * V : -4 * V + (d + 4) * 1.75, lag = (x, u) => {
    const o = hoyde(x, Z0), h = o.h, hk = h / V, v = (i, y) => { u[i][0] = Math.min(u[i - 1][0], y); u[i][1] = o.X * K; }; u[0][0] = h; u[0][1] = o.X * K; u[8][0] = -1e4; u[8][1] = x * K; const alder = klem(1 - s.ma / 54);
    if (o.hav) { const a = Math.max(0, fodt(o.e) - s.ma), leire = (.2 + 2 * myk(4, 50, a) * (.5 + .9 * e2(o.e / 110))) * myk(.5, 4, a), tykk = 8 + 7 * Math.exp(-o.e / 45); v(1, h - leire); for (let i = 2; i < 7; i++) v(i, u[1][0]); v(7, yk(hk - bl(tykk, 5.5 + 6 * (1 - s.mod), e2(o.d / 16)))); return fodt(o.e); }
    const n = o.side > 0, c = n ? o.X : KYST - o.X, q = o.q, mot = myk(0, 26, q); // c: km innover land fra kysten, negativ ute i havet
    const sag = n ? velt(FN, -1, o.X) : velt(FG, 1, o.X), dyp = myk(8, 90, -c), str = .35 + .65 * s.strekk, leire = alder ** .7 * 6.4 * myk(0, 60, -c) * (1 - .55 * myk(140, 250, -c)), lava = s.lava * 5.6 * e2(q / 76);
    v(1, h - leire); v(2, u[1][0] - lava); v(3, u[2][0] - dyp * (7.6 + 2.2 * str * sag)); v(4, u[3][0] - (dyp * (.8 + 5.2 * str * sag)) * (.4 + .6 * mot)); v(5, u[4][0] - (c > 0 ? 5.6 * myk(2, 40, c) * (1 - myk(150, n ? 236 : 330, c)) * (.75 + .5 * ru(o.X * .03, 2)) : 0));
    const skorpe = c > 0 ? bl(30, n ? 39 : 36, myk(0, 150, c)) - 2 * myk(200, 400, c) : bl(30, bl(26, 17, s.strekk), myk(0, 200, -c)), moho = yk(hk - skorpe); v(6, s.F > .5 ? bl(Math.min(u[5][0], -24), moho, mot) : moho); v(7, s.F > .5 ? bl(Math.min(moho, yk(hk - 15)), moho, mot) : moho); return 56; };
  const fyllF = (M, i, x, z, y, bunn) => { const a = M.geometry.attributes.position.array; a[6 * i] = a[6 * i + 3] = x; a[6 * i + 1] = y; a[6 * i + 4] = bunn; a[6 * i + 2] = a[6 * i + 5] = z; }, vannF = (M, i, x, z, h) => { const q = M.geometry.attributes.hoy.array, y = Math.min(0, h); fyllF(M, i, x, z, 0, y); q[2 * i] = 0; q[2 * i + 1] = -y; };
  // x for hver kolonne i en rad
  const kolX = (i, j = 0) => { const [t, k, u] = kol[i], r0 = R0[j], F = s.F / 2; if (!k) return (pos[3 * (j * nx + i)] - (t < 0 ? s.F : 0)) / K; const e = k > 1 ? F - u * Math.min(1, F / AX) : Math.min(u, Math.max(0, F - AX)); return (t > 0 ? r0 - e : r0 - s.F + e) / K; };
  const sett = []; let forste = true;
  return { b, G: b.G, s, U, Us, hoyde,
    /** Punkt på overflata i enheter. x og z i km, lof i enheter. gr: x er i Grønlands eget system. */
    pa(x, z, lof = 0, gr = false) { const w = gr ? x - s.F / K : x; return [w * K, Math.max(0, hoyde(w, z).h) + lof, (z - Z0) * K]; },
    /** x-verdien til sprekken eller ryggen i enheter */
    midt: z => delet(z) * K - s.F / 2,
    oppdater(ny, t, mag) {
      b.tid.value = t; Object.assign(s, ny); let i = 0, endret = forste; for (const k in s) { if (sett[i] !== s[k]) { sett[i] = s[k]; endret = true; } i++; }
      if (mag) { const x = this.midt(Z0), top = hoyde(x / K, Z0).h, c = s.F > .5 ? yk(top / V - 5.5 - 6 * (1 - s.mod)) : yk(top / V - bl(26, 17, s.strekk)); Us.uMag.value.set(x, c, bl(c - 8, top, mag.opp), mag.styrke); }
      if (!endret) return false; forste = false;
      U.uFlytt.value = s.F; U.uMa.value = U.uNaa.value = s.ma; U.uW1.value = s.w1; U.uW2.value = s.w2; U.uKup.value.set(s.kup, s.grav, s.gz, 0); U.uHv.value.set(s.zr, s.mod, s.kb, 0); b.U.uTeppeA.value = s.w2;
      const x0 = (VEST - s.F / K), x1 = OST, { N, n, data } = b; b.Us.uX0.value = x0 * K; b.Us.uX1.value = x1 * K;
      for (let i = 0; i < N; i++) { const a = lag(x0 + (x1 - x0) * i / (N - 1), b.ut); for (let k = 0; k < n; k++) { const q = 4 * (k * N + i); data[q] = b.ut[k][0]; data[q + 1] = b.ut[k][1]; } data[4 * i + 2] = a; } b.T.needsUpdate = true;
      [...FN, ...FG].forEach((X, i) => { const nn = i < FN.length, x = nn ? X : X - s.F / K; lag(x + (nn ? 1 : -1) * 2, b.ut); Us.uFk.value[i].set(x * K, nn ? -1 : 1, b.ut[3][0] + .5, s.strekk); });
      for (let i = 0; i < nx; i++) { const x = kolX(i), h = hoyde(x, Z0).h; fyllF(b.foran, i, x * K, 0, h, -DYP); vannF(b.havF, i, x * K, .05, h); const xb = kolX(i, nz - 1); vannF(b.havB, i, xb * K, -B, hoyde(xb, BAK).h); }
      for (let j = 0; j < nz; j++) { const z = (rad[j] - Z0) * K, h = hoyde(x1, rad[j]).h, g = hoyde(x0, rad[j]).h; fyllF(b.hoyre, j, x1 * K, z, h, -DYP); vannF(b.havH, j, x1 * K + .05, z, h); fyllF(b.venstre, j, x0 * K, z, g, -DYP); vannF(b.havV, j, x0 * K - .05, z, g); }
      for (const M of [b.foran, b.hoyre, b.venstre]) M.geometry.attributes.position.needsUpdate = true; for (const M of [b.havF, b.havH, b.havV, b.havB]) M.geometry.attributes.position.needsUpdate = M.geometry.attributes.hoy.needsUpdate = true; return true;
    } };
}
