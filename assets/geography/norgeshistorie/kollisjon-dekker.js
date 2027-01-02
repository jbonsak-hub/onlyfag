/* Skyvedekkene sett nært: tre store flak av stein glir inn oppå det gamle, flate landet, som kort i en kortstokk som skyves.
   Landet er en vanlig blokk og ligger stille. Hvert flak er sin egen figur med sin egen stein, egne fjell og en bratt kant foran.
   Alt på et flak er regnet ut i flakets egne mål: u er langs flaket (0 ved fronten, minus bakover), h er høyden over undersiden, og z er innover i bildet.
   Fargen følger (u, h, z). Derfor går mønsteret rett over fra snittet til kanten og oversiden, og alt følger med når flaket glir.
   Flakene flyttes på skjermkortet. topp(i, x, z) er den samme regningen i JavaScript, til steiner, merkelapper og venstre side. */
import { Blokk, STOY, bl, klem, myk, ru, rygger, sus } from '../blokk3d/blokk.js?v=3';
import { THREE } from '../blokk3d/motor.js?v=3';
const mobil = innerWidth < 700, C = h => new THREE.Color(h), V = h => `vec3(${C(h).toArray().map(v => v.toFixed(4))})`, d1 = v => v.toFixed(3);
const L = 580, B = 310, X0 = -L / 2, DYP = 62, NED = .34, SMOR = 2; // blokka, hvor mye landet gir etter, og hvor tykt det ligger svart skifer under et flak
/* Nederst lys sandstein, så grågrønn gneis, øverst gammel havbunn. T: tykkelse, f: der fronten ender, d: hvor langt flaket skyves (km), len: hvor mye av oversiden som kan ses. */
const FLAK = [{ T: 17, f: 146, d: 208, len: 225 }, { T: 23, f: 62, d: 300, len: 190 }, { T: 17, f: -40, d: 410 }];
const GALD = 32 - FLAK[1].f; // Galdhøpiggen på det midterste flaket
const RAS = 26, DEL = 34, XF = -102, BW = 92; // hvor langt alt glir tilbake, hvor langt stykket i vest glir videre, der bruddet kommer opp i dagen, og bredden på det
/* Formen på flakene */
const KANT = [11, 47, 83].map(f => z => 30 * (ru(z * .017 + f, f * .31) - .47) + 6 * (ru(z * .085 + f, 3.3) - .47) + 2.6 * (sus(z * .42 + f, 1.5) - .5));
const RUHET = [[2.4, .055, 3, 0], [3.6, .06, 9, 4], [4, .07, 5, 8]].map(([a, k, p, q]) => (u, z) => a * (ru(u * k + p, z * k + q) - .47));
const FJELL = [(u, z) => 9 * (rygger(u * .015 + 2, z * .012 + 5, 4) - .34), (u, z) => 21 * (rygger(u * .019 + 7, z * .0145 + 3) - .36), (u, z) => 46 * (rygger(u * .0165 + 4, z * .0125 + 9) - .3)];
const fjell = (i, u, z) => FJELL[i](u, z) * myk(1, 34, KANT[i](z) - u), BRUDD = z => XF + 24 * (ru(z * .02 + 5, 2.2) - .47);
const flat = (h, v) => h * myk(-1, h < 0 ? 18 : 7, v); // rett foran det neste flaket er terrenget jevnet ut
/* Det øverste flaket er utenfor blokka fra starten. Det kommer inn som en lav tunge og blir bratt foran etter hvert. Ellers ville overhenget kommet inn først og hengt i lufta. D: avstand bak fronten, F: der fronten er */
const kile = (D, F) => bl(1 - (1 - klem(D / 26)) ** 2, 1, myk(0, 70, F - X0));
const nz = mobil ? 90 : 166, ZR = Float32Array.from({ length: nz }, (_, j) => -B * (j / (nz - 1)) ** 1.16);
/* Kanten foran: litt utover øverst, en hulkehl nederst, og knatter og kløfter */
const VR = [1, .94, .86, .76, .64, .5, .36, .23, .11, 0, -.08], HENG = [[-.08, 1.4], [0, .2], [.12, -1.6], [.3, -3], [.55, -.6], [.84, 1.8], [1, 0]];
const heng = v => { let k = 1; while (k < HENG.length - 1 && v > HENG[k][0]) k++; const [a, p] = HENG[k - 1], [b, q] = HENG[k]; return bl(p, q, myk(a, b, v)); };
const framspring = (i, v, z) => v >= 1 ? 0 : heng(v) * (.6 + .8 * sus(z * .07 + i * 9, 2.5)) + (1 - v) * 7 * (ru(z * .1 + i * 31, v * .7 + 4) - .47) + 1.6 * (sus(z * .6 + i * 7, v * 9) - .5) * myk(1, .9, v);

/* Felles for skyggeprogrammene. uX: frontene, uT: tykkelsene, uA: hvor høye fjellene er, uS: hvor langt alt er glidd tilbake, uDel: hvor langt stykket i vest er glidd videre.
   ned: så mye gir landet etter for vekten. bue: bruddet i vest, bratt øverst og flatt nederst. kile: fronten på det øverste flaket når det kommer inn. */
const akse = 'xyz', BUNN = ['0.', 'uT.x', '(uT.x+uT.y)'], HEL = '(uT.x+uT.y+uT.z)', FELLES = `uniform vec3 uX,uT;uniform float uA,uS,uDel;
float ned(float x){return ${d1(NED)}*dot(uT,smoothstep(vec3(-55.),vec3(135.),uX-x));}
float kile(float D,float F){float q=1.-clamp(D/26.,0.,1.);return mix(1.-q*q,1.,smoothstep(0.,70.,F-(${d1(X0)})));}
float bue(float d,float H){float q=clamp(d/${d1(BW)}+1.,0.,1.);return H*q*q;}
vec2 flat2(float h,float v){float b=h<0.?19.:8.,t=clamp((v+1.)/b,0.,1.);return vec2(t*t*(3.-2.*t),6.*t*(1.-t)/b);}`;
/* Steinen i flakene, som funksjon av (u, h, z) */
const STEIN = `${STOY}
float strek(float v,float b){float w=fwidth(v),k=abs(fract(v-.5)-.5);return (1.-smoothstep(b-w,b+w,k))*(1.-smoothstep(.2,.55,w));}
vec3 skifer(vec3 m){vec2 q=vec2(m.x+.7*m.z,m.y);float n=ru(q*.09),w=m.y*.5+.8*sus(q*vec2(.05,.2));return mix(${V('#3a3b42')},${V('#24252b')},strek(w,.16)*.7+.3*n);}`;
const FARGE = [['#d8c9a6', '#b7a27b'], ['#98a58e', '#68776d'], ['#62768a', '#414f5f']], BERG = [
  `float n=ru(m.xz*.045+3.),w=m.y*.34+1.3*n+.3*ru(vec2(m.x+m.z,m.y*2.)*.11),s=sus(vec2(m.x+.6*m.z,m.y*2.2)*.7);vec3 c=mix(fA,fB,.15+.7*kast(vec2(floor(w),3.)));c=mix(c,fB*.7,strek(w,.05)*.5);return c*(.9+.2*s);`,
  `float n=ru((m.xz+m.y)*.07),w=sin(m.y*.36+5.*ru(vec2(m.x*.018+m.z*.012,m.y*.05+m.z*.02))+m.x*.014+m.z*.02);vec3 c=mix(fA,fB,smoothstep(-.5,.7,w)*.8+.2*n);return c*(.92+.16*sus(vec2(m.x+m.z,m.y*2.)*.6));`,
  `float n=ru((m.xz+m.y)*.08+5.),v=sus(vec2(m.x+.4*m.z,m.y*1.6-m.z)*.07),w=(m.x+.3*m.z)*.13+1.5*v+.5*sus(vec2(m.x+m.z,m.y)*.14);vec3 c=mix(fA,fB,n);c=mix(c,fB*.7,strek(w,.05)*.42*smoothstep(.2,.55,sus(vec2(m.x-m.z,m.y+m.z)*.045+9.)));return c*(.92+.16*sus(vec2(m.x+m.z,m.y*1.5)*.8));`].map((t, i) => `vec3 berg${i}(vec3 m){vec3 fA=${V(FARGE[i][0])},fB=${V(FARGE[i][1])};${t}}`);
/* Steinen på et sted i bruddet: y er høyden over landet, x er målt fra midten av blokka slik flakene lå før de gled tilbake */
const LAGENE = `vec3 lagene(vec3 m){vec3 c=m.y<uT.x?berg0(m-vec3(${d1(FLAK[0].f)},0.,0.)):m.y<uT.x+uT.y?berg1(m-vec3(${d1(FLAK[1].f)},uT.x,0.)):berg2(m-vec3(${d1(FLAK[2].f)},uT.x+uT.y,0.));float a=m.y-uT.x,b=a-uT.y;return mix(c,skifer(m),max(step(0.,a)*step(a,${d1(SMOR)}),step(0.,b)*step(b,${d1(SMOR)})));}`;
const SANDF = `vec3 sand(float lag,vec2 q){return mix(${V('#a36a53')},${V('#7d4a3b')},.15+.7*kast(vec2(floor(lag),5.)))*(.9+.2*sus(q*.9));}`;

const nett = (n, m, snu) => { const I = new Uint32Array((n - 1) * (m - 1) * 6); for (let j = 0, q = 0; j < m - 1; j++) for (let k = 0; k < n - 1; k++) { const a = j * n + k, b = a + n; for (const v of snu ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1]) I[q++] = v; } return new THREE.BufferAttribute(I, 1); };
const geo = (at, indeks) => { const g = new THREE.BufferGeometry(); for (const [n, [d, s]] of Object.entries(at)) g.setAttribute(n, new THREE.BufferAttribute(d, s)); g.setIndex(indeks); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -B / 2), 1e5); return g; };

/** Lager flakene. pust() gir andre bevegelser plass mellom delene, så bildet som står framme, ikke hakker mens dette lages. */
export async function dekker(pust = () => {}) {
  const G = new THREE.Group(), v3 = () => new THREE.Vector3(), U = { uX: { value: v3() }, uT: { value: v3() }, uA: { value: 1 }, uS: { value: 0 }, uDel: { value: 0 }, uSno: { value: 60 }, uHt: { value: 57 } }; let T = null, brudd;
  const mesh = (g, m, d) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; if (d) { o.castShadow = o.receiveShadow = true; o.customDepthMaterial = d; } G.add(o); return o; };
  /* Materialet til det som får lys og skygge. plass() setter P (stedet), N (retningen), vM (stedet i flaket) og vQ (x og y i blokka, høyde i kanten, avstand fram til det neste flaket). */
  const stoff = (navn, berg, plass, farge) => {
    const hode = `${FELLES}varying vec3 vM,vNo;centroid varying vec4 vQ;${plass}`, kutt = `if(vQ.x<${d1(X0)}||vQ.w<-4.)discard;`, m = new THREE.MeshStandardMaterial({ roughness: .96, metalness: 0 }), d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + hode).replace('#include <beginnormal_vertex>', 'vec3 P,N;plass(P,N);vNo=N;vec3 objectNormal=N;').replace('#include <begin_vertex>', 'vec3 transformed=P;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uSno,uA;uniform vec3 uT;varying vec3 vM,vNo;centroid varying vec4 vQ;${STEIN}${berg}float gSno,gRu,gLys;`)
        .replace('#include <color_fragment>', `${kutt}vec3 N=normalize(vNo);float n1=ru(vM.xz*.05),n2=ru(vM.xz*.22+7.);gSno=0.;gRu=1.;gLys=0.;vec3 f;${farge}diffuseColor.rgb=f;`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          {float e=.35;vec2 q=vec2(vM.x+vM.y*.6,vM.z);float a=ru(q*.55)+.5*sus(q*1.9),bx=ru((q+vec2(e,0.))*.55)+.5*sus((q+vec2(e,0.))*1.9),bz=ru((q+vec2(0.,e))*.55)+.5*sus((q+vec2(0.,e))*1.9);float sol=1.;
          #if NUM_DIR_LIGHTS>0
          sol=smoothstep(-.05,.3,dot(normal,directionalLights[0].direction));
          #endif
          normal=normalize(normal+(viewMatrix*vec4(vec3(a-bx,0.,a-bz)*gRu*(1.-.6*gSno)*mix(.25,1.,sol),0.)).xyz);}`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*gLys;'); };
    d.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + hode).replace('#include <begin_vertex>', 'vec3 P,N;plass(P,N);vec3 transformed=P;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\ncentroid varying vec4 vQ;').replace('#include <clipping_planes_fragment>', kutt); };
    m.customProgramCacheKey = d.customProgramCacheKey = () => 'dekke-' + navn; return [m, d];
  };
  const fram = i => d1(.05 * (i + 1)); // flakene står et knepp foran snittet i landet

  /* Oversiden. kol(k, z, e, uf) gir u for kolonne k, fra høyre mot venstre: e er kanten foran og uf er bruddet i vest. Det øverste flaket er delt i to der bruddet kommer. */
  const KOL = [[], [], []], overside = (i, n, kol, vest) => {
    const N = n * nz, P = new Float32Array(3 * N), H = [new Float32Array(3 * N), new Float32Array(3 * N)], ne = new Float32Array(N), br = new Float32Array(3 * N), form = [RUHET[i], (u, z) => fjell(i, u, z)];
    for (let j = 0, q = 0; j < nz; j++) { const z = ZR[j], e = KANT[i](z), nk = KANT[Math.min(i + 1, 2)](z), uf = BRUDD(z) - FLAK[2].f, b0 = i > 1 ? RUHET[2](uf, z) : 0, b1 = i > 1 ? fjell(2, uf, z) : 0;
      for (let k = 0; k < n; k++, q++) { const u = kol(k, z, e, uf); if (!j) KOL[i].push(u); P.set([u, 0, z], 3 * q); for (const h of [0, 1]) H[h][3 * q] = form[h](u, z); ne[q] = nk; br.set([uf, b0, b1], 3 * q); } }
    for (const [hn, h] of H.entries()) for (let j = 0, q = 0; j < nz; j++) { const a = j ? -n : 0, b = j < nz - 1 ? n : 0;
      for (let k = 0; k < n; k++, q++) { const u = P[3 * q], z = ZR[j], kant = i > 1 && k === (vest ? 0 : n - 1), c = k ? -1 : 0, d = k < n - 1 ? 1 : 0, uj = P[3 * (q + b)] - P[3 * (q + a)], zj = P[3 * (q + b) + 2] - P[3 * (q + a) + 2];
        const hu = kant ? (form[hn](u + 2, z) - form[hn](u - 2, z)) / 4 : (h[3 * (q + d)] - h[3 * (q + c)]) / (P[3 * (q + d)] - P[3 * (q + c)]); h[3 * q + 1] = hu; h[3 * q + 2] = (h[3 * (q + b)] - h[3 * (q + a)] - hu * uj) / zj; } }
    const [m, d] = stoff('topp' + i + (vest ? 'v' : ''), BERG[i], `attribute vec3 h0,h1,brudd;attribute float neste;void plass(out vec3 P,out vec3 N){
      float u=position.x,z=position.z,x=u+uX.${akse[i]},vn=1e3,s=0.,fall=0.,H=h0.x+uA*h1.x;vec2 e=vec2(1.,0.);${i < 2 ? `vn=x-uX.${akse[i + 1]}-neste;e=flat2(H,vn);` : ''}
      ${vest ? `float Ht=${HEL}+brudd.y+uA*brudd.z,w=u-brudd.x;x-=uDel;fall=bue(w,Ht)-bue(w-uDel,Ht);s-=(bue(w+1.,Ht)-bue(w+1.-uDel,Ht)-bue(w-1.,Ht)+bue(w-1.-uDel,Ht))*.5;` : ''}
      float t=uT.${akse[i]}+H*e.x;vec2 g=(h0.yz+uA*h1.yz)*e.x;s+=g.x+H*e.y-(ned(x+1.5)-ned(x-1.5))/3.;${i > 1 && !vest ? 'float F=uX.z+neste,D=neste-u,w=kile(D,F);s+=g.x*(w-1.)+t*(kile(D-.5,F)-kile(D+.5,F));g*=w;t*=w;' : ''}
      P=vec3(x,${BUNN[i]}+t-ned(x)-fall,z+${fram(i)});N=normalize(vec3(-s,1.,-g.y));vM=vec3(u,t,z);vQ=vec4(x,P.y,1.,vn);}`,
      `float bratt=1.-N.y;f=berg${i}(vM);f*=.9+.2*n1;f=mix(f,f*.72,smoothstep(.12,.5,bratt+.2*(n2-.5)));
       ${i > 0 ? `float sno=smoothstep(-4.,4.,vQ.y-uSno+12.*(n2-.5)-26.*max(0.,bratt-.3))*(1.-.5*smoothstep(.45,.75,bratt));f=mix(f,vec3(.93,.96,1.),sno);gSno=sno;` : ''}
       f*=mix(.5,1.,smoothstep(0.,13.,vQ.w));gRu=.7+.9*smoothstep(.05,.4,bratt);`);
    return mesh(geo({ position: [P, 3], h0: [H[0], 3], h1: [H[1], 3], neste: [ne, 1], brudd: [br, 3] }, nett(n, nz)), m, d);
  };
  const jevn = n => (k, z, e, _, len = n.len) => { const d = len * (k / (n.n - 1)) ** 1.25; return e * (1 - myk(0, 70, d)) - d; }, n1 = mobil ? 66 : 124, n3 = mobil ? 34 : 62, n4 = mobil ? 60 : 110;
  for (const i of [0, 1]) { overside(i, n1, jevn({ n: n1, len: FLAK[i].len })); await pust(); }
  overside(2, n3, (k, z, e, uf) => bl(e, uf, (k / (n3 - 1)) ** 1.15)); await pust(); overside(2, n4, (k, z, e, uf) => uf - (FLAK[2].f - X0 + 6 + uf) * k / (n4 - 1), true);

  /* Kanten foran */
  for (const [i, F] of FLAK.entries()) { await pust();
    const n = VR.length, N = n * nz, P = new Float32Array(3 * N), No = new Float32Array(3 * N), hk = new Float32Array(2 * N), [a, b, c, d] = [v3(), v3(), v3(), v3()];
    for (let j = 0, q = 0; j < nz; j++) { const z = ZR[j], e = KANT[i](z), h = RUHET[i](e, z); for (let k = 0; k < n; k++, q++) { P.set([e + framspring(i, VR[k], z), VR[k], z], 3 * q); hk.set([h, e], 2 * q); } }
    const pk = (q, v) => v.set(P[3 * q], P[3 * q + 1] * (F.T + hk[2 * q]), P[3 * q + 2]);
    for (let j = 0, q = 0; j < nz; j++) for (let k = 0; k < n; k++, q++) { pk(q + (k < n - 1 ? 1 : 0), a).sub(pk(q - (k ? 1 : 0), c)); pk(q + (j < nz - 1 ? n : 0), b).sub(pk(q - (j ? n : 0), d)); a.cross(b).normalize(); No.set([a.x, a.y, a.z], 3 * q); }
    const [m, dy] = stoff('kant' + i, BERG[i], `attribute vec2 hk;void plass(out vec3 P,out vec3 N){float x=position.x+uX.${akse[i]},h=position.y*(uT.${akse[i]}+hk.x)${i > 1 ? '*kile(0.,hk.y+uX.z)' : ''};P=vec3(x,${BUNN[i]}+h-ned(x),position.z+${fram(i)});N=normal;vM=vec3(position.x,h,position.z);vQ=vec4(x,P.y,position.y,1e3);}`,
      `f=berg${i}(vM);${i ? `f=mix(skifer(vM),f,smoothstep(${d1(SMOR - .4)},${d1(SMOR + .6)},vM.y+.8*(n2-.5)));` : ''}f*=.86+.3*n2;f*=mix(.6,1.,smoothstep(-.05,.45,vQ.z));f=mix(f,f*1.2,smoothstep(.93,1.,vQ.z));gRu=1.5;gLys=.3*smoothstep(-.1,.6,vQ.z);`);
    mesh(geo({ position: [P, 3], normal: [No, 3], hk: [hk, 2] }, nett(n, nz, true)), m, dy);
  }
  await pust();

  /* Snittet i forkant har de samme kolonnene som oversiden, så alle grensene møtes. sol gir det samme varme lyset som på oversiden, så fargen er lik. Når fjellene raser, er hvert flak to stykker, ett på hver side av bruddet. */
  const UF = BRUDD(0) - FLAK[2].f, sol = i => `vec3(1.,.88,.77)*${d1([1, .86, 1.15][i])}`, snitt = (kode, vert, uni = U) => new THREE.ShaderMaterial({ uniforms: uni, side: THREE.DoubleSide, vertexShader: vert, fragmentShader: `precision highp float;varying vec3 vM;centroid varying vec4 vE;uniform float uDel;uniform vec3 uT;
    #include <common>
    ${STEIN}${kode}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  FLAK.forEach((F, i) => {
    const e = KANT[i](0), u0 = X0 - F.f - 4, K = [...new Set(KOL[i])]; while (K.at(-1) > u0) K.push(K.at(-1) - 6); const n = K.length, m = VR.length - 1, a = new Float32Array(4 * n * m), o = new Float32Array(n * m);
    for (let j = 0, q = 0; j < m; j++) for (let k = 0; k < n; k++, q++) { const u = K[k]; a.set([u, VR[j], RUHET[i](u, 0), fjell(i, u, 0)], 4 * q); o[q] = framspring(i, VR[j], 0) * myk(-16, 0, u - e); }
    const g = geo({ position: [new Float32Array(3 * n * m), 3], a: [a, 4], o: [o, 1] }, nett(n, m)), farge = `${BERG[i]}
      void main(){if(vE.z<${d1(X0)})discard;vec3 c=berg${i}(vM)*${sol(i)};${i ? `c=mix(skifer(vM),c,step(${d1(SMOR)},vM.y));` : ''}
      float w=fwidth(vM.y)*1.3,br=mix(1.,smoothstep(0.,5.,uDel),smoothstep(0.,.5,vE.w)),k=(1.-smoothstep(w*.4,w*1.4,vE.x))*br;${i ? `k=max(k,1.-smoothstep(w*.4,w*1.4,abs(vM.y-${d1(SMOR)})));` : ''}c*=1.-.16*(1.-smoothstep(0.,5.,vE.x))*br;c=mix(c,c*.42,k);`;
    for (const vest of [0, 1]) mesh(g, snitt(farge, `${FELLES}uniform float uHt;attribute vec4 a;attribute float o;varying vec3 vM;centroid varying vec4 vE;void main(){
      float u=a.x,x=u+uX.${akse[i]},H=a.z+uA*a.w,b=0.,fall=0.,kl=0.;${i < 2 ? `H*=flat2(H,x-uX.${akse[i + 1]}-(${d1(KANT[i + 1](0))})).x;` : ''}float t=(uT.${akse[i]}+H)${i > 1 ? `*kile(${d1(e)}-u,${d1(e)}+uX.z)` : ''},d=x+uS-(${d1(BRUDD(0))}),y=bue(d,uHt)-${BUNN[i]};
      ${vest ? `b=clamp(y,0.,t);fall=bue(d,uHt)-bue(d-uDel,uHt);x-=uDel;` : `if(uDel>0.&&d<0.&&y<t){t=max(y,0.);kl=1.;}`}
      float h=mix(b,t,a.y);vM=vec3(u,h,0.);vE=vec4(t-h,h-b,x,kl);x+=o;gl_Position=projectionMatrix*modelViewMatrix*vec4(x,${BUNN[i]}+h-ned(x)-fall,${fram(i)},1.);${vest ? 'if(uDel<=0.)gl_Position=vec4(2.,2.,2.,1.);' : ''}}`));
  });

  /* Venstre side av flakene, for den som drar blokka rundt */
  const side = FLAK.map((F, i) => { const P = new Float32Array(6 * nz), M = new Float32Array(6 * nz), E = new Float32Array(8 * nz), g = geo({ position: [P, 3], m: [M, 3], e: [E, 4] }, nett(nz, 2)); mesh(g, snitt(`${BERG[i]}void main(){vec3 c=berg${i}(vM)*${sol(i)};${i ? `c=mix(skifer(vM),c,step(${d1(SMOR)},vM.y));` : ''}float w=fwidth(vM.y)*1.3,k=1.-smoothstep(w*.4,w*1.4,vE.x);c=mix(c,c*.42,k)*.74;`, 'attribute vec3 m;attribute vec4 e;varying vec3 vM;centroid varying vec4 vE;void main(){vM=m;vE=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}')); return { g, P, M, E }; });
  const settSide = () => side.forEach(({ g, P, M, E }, i) => { const u = X0 + T.del - T.X[i], y0 = T.b[i] - T.ned(X0); for (let j = 0; j < nz; j++) { const z = ZR[j], h = T.X[i] + KANT[i](z) > X0 ? (T.t[i] + (i < 2 ? 0 : RUHET[i](u, z) + T.A * fjell(i, u, z))) * (i < 2 ? 1 : kile(KANT[2](z) - u, KANT[2](z) + T.X[2])) : 0, h1 = i < 2 && h ? topp(i, X0, z) - y0 : h; for (const r of [0, 1]) { const q = r * nz + j, y = r ? 0 : h1; P.set([X0 - .03 * (i + 1), y0 + y, z], 3 * q); M.set([u, y, z], 3 * q); E.set([h1 - y, y, 0, 0], 4 * q); } } for (const a of Object.values(g.attributes)) a.needsUpdate = true; });

  /* Det gamle landet: en flat slette av svart skifer med noen grunne vannpytter. Den ligger i ro. */
  await pust();
  const b = new Blokk({ l: L, b: B, dyp: DYP, nx: mobil ? 120 : 200, nz: mobil ? 60 : 90, ns: 640, topp: x => -T.ned(x), lagene: [{ a: '#3a3b42', b: '#24252b', monster: 'skifer' }, { a: '#b98f83', b: '#8c6a66', monster: 'gneis' }],
    lag(x, s, t, ut) { const y = -T.ned(x); ut[1][0] = y - 4.6; ut[1][1] = ut[2][1] = x; ut[2][0] = -1e4; }, flate: { gress: '#565b64', skog: '#565b64', fjell: '#454951', fjell2: '#373a42', sand: '#565b64' } });
  b.U.uSkog.value = 0; G.add(b.G);
  { const k0 = new Float32Array(b.nx * b.nz); for (let j = 0, q = 0; j < b.nz; j++) { const v = KANT[0](b.Z[j]); for (let k = 0; k < b.nx; k++) k0[q++] = v; } b.landG.setAttribute('kant0', new THREE.BufferAttribute(k0, 1));
    const m = b.landM, for1 = m.onBeforeCompile; m.onBeforeCompile = s => { for1(s); s.uniforms.uX = U.uX; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kant0;uniform vec3 uX;varying float vFor;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFor=mat.x-uX.x-kant0;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFor;float gVann;').replace('diffuseColor.rgb=f;', `{vec2 k=vW.xz*vec2(.021,.03)+vec2(3.,1.);float p=.7*sus(k)+.24*sus(k*2.3+7.)+.06*sus(k*6.1);gVann=1.-smoothstep(.2,.212,p);f=mix(f,f*1.3+.008,(1.-smoothstep(.212,.33,p))*.7);f=mix(f,${V('#6f8794')}*(.9+.2*n1),gVann);}f*=mix(.5,1.,smoothstep(0.,13.,vFor));diffuseColor.rgb=f;`).replace('#include <emissivemap_fragment>', 'normal=normalize(mix(normal,normalize(vNormal),.5+.5*gVann));\n#include <emissivemap_fragment>'); }; }

  /* Bruddet i vest: bergveggen som blir stående igjen når stykket i vest glir ned. Mens sprekken er trang, ligger flakene under i skygge. */
  await pust();
  { const n = 12, N = n * nz, P = new Float32Array(3 * N), br = new Float32Array(3 * N), bd = new Float32Array(3 * N), v = z => { const x = BRUDD(z), u = x - FLAK[2].f; return [x, RUHET[2](u, z), fjell(2, u, z)]; };
    for (let j = 0, q = 0; j < nz; j++) { const z = ZR[j], a = v(z), b = v(z + 1), c = v(z - 1); for (let k = 0; k < n; k++, q++) { P.set([k / (n - 1), 0, z], 3 * q); br.set(a, 3 * q); bd.set(a.map((_, i) => (b[i] - c[i]) / 2), 3 * q); } }
    const [m, d] = stoff('brudd', 'uniform float uDel;' + BERG.join('') + LAGENE, `attribute vec3 brudd,bd;void plass(out vec3 P,out vec3 N){float d=-1.03*uDel*position.x,H=${HEL}+brudd.y+uA*brudd.z,q=1.+d/${d1(BW)},y=H*q*q,x=brudd.x-uS+d,s=2.*H*q/${d1(BW)};P=vec3(x,y-ned(x),position.z+.15);N=normalize(vec3(-s,1.,s*bd.x-(bd.y+uA*bd.z)*q*q));vM=vec3(brudd.x+d,y,position.z);vQ=vec4(x,P.y,1.,1e3);}`,
      `float g=ru(vec2(vM.z*.55+.6*n2,vM.x*.07));f=lagene(vM)*(.7+.5*g);float trang=(1.-smoothstep(6.,26.,uDel))*(1.-step(uT.x+uT.y+${d1(SMOR)},vM.y));f=mix(f,${V('#1d2530')},trang);gRu=1.8;gLys=.12*(1.-trang);`); brudd = mesh(geo({ position: [P, 3], brudd: [br, 3], bd: [bd, 3] }, nett(n, nz)), m, d); }
  /* Dalen i vest fylles med rød sand og grus. Lagene heller mot bruddet, for dalbunnen synker mens elvene fyller på. */
  const fn = mobil ? 30 : 48, fB = Float32Array.from(ZR, z => BRUDD(z)), fV = Float32Array.from(ZR, z => ru(z * .05 + 3, 8.1)), fP = new Float32Array(3 * fn * nz), fN = new Float32Array(3 * fn * nz), fQ = new Float32Array(2 * fn * nz), fyllG = geo({ position: [fP, 3], normal: [fN, 3], m: [fQ, 2] }, nett(fn, nz)), sP = new Float32Array(6 * fn), sM = new Float32Array(6 * fn), sG = geo({ position: [sP, 3], m: [sM, 3] }, nett(fn, 2));
  const fyll = mesh(fyllG, stoff('fyll', SANDF, 'attribute vec2 m;void plass(out vec3 P,out vec3 N){P=position;N=normal;vM=vec3(m.x,0.,P.z);vQ=vec4(P.x,P.y,m.y,1e3);}',
    `vec2 q=vec2(vM.x*.1+1.2*n1,vM.z*.026);float s=ru(q*1.6+3.),v=abs(vQ.z-9.*(ru(vec2(vM.z*.016,4.))-.47)*2.),e=(1.-smoothstep(.01,.03,abs(ru(q)-.47)))*(1.-smoothstep(7.,15.,v));f=sand(1.,vM.xz)*(.8+.42*s);f=mix(f,f*1.25,1.-smoothstep(6.,16.,v));f=mix(f,${V('#7e8c96')},e*.85);gRu=.6*(1.-.7*e);`)[0]); fyll.receiveShadow = true;
  const fyllS = mesh(sG, snitt(`${SANDF}void main(){float lag=vM.z*vM.y*8.+.25*ru(vM.xx*.05),w=fwidth(lag);vec3 c=sand(lag,vM.xy*vec2(1.,20.));c*=1.-.3*strek(lag,.06);float k=1.-smoothstep(.0,.05,(1.-vM.y));c=mix(c,c*.55,k*.6);`, 'attribute vec3 m;varying vec3 vM;centroid varying vec4 vE;void main(){vM=m;vE=vec4(0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'));
  const gulv = x => { const d = x + T.S + T.del - BRUDD(0), u = d + UF, H = U.uHt.value, q = v => H * klem(v / BW + 1) ** 2; return d <= 0 ? T.b[3] + RUHET[2](u, 0) + T.A * fjell(2, u, 0) - q(d) + q(d - T.del) : q(x + T.S - BRUDD(0)); }; // bunnen av dalen i forkant
  const settFyll = s => { brudd.visible = fyll.visible = fyllS.visible = s.ras > 0; if (!s.ras) return; const H = T.b[3] - 1, hj = H * (1 - T.del / BW) ** 2, nivaa = hj + (H - hj) * .6 - 19 * (1 - myk(0, .6, s.ras)), W = T.del + 74; // begynner under de dypeste dalene og stiger
    for (let j = 0, q = 0; j < nz; j++) for (let k = 0; k < fn; k++, q++) { const r = k / (fn - 1), xr = fB[j] - T.S + 3, x = xr - W * r, m = x - (xr - T.del - 12), y = nivaa + .0022 * m * m * (m > 0 ? 1.2 : .6) + s.ras * 7 * (fV[j] - .36) * Math.exp(-W * r / 11) - 16 * myk(.74, 1, r); fP[3 * q] = x; fP[3 * q + 1] = y - T.ned(x); fP[3 * q + 2] = ZR[j] + .02; fQ[2 * q] = x + T.S; fQ[2 * q + 1] = m; }
    for (let j = 0, q = 0; j < nz; j++) for (let k = 0; k < fn; k++, q++) { const a = q + (k < fn - 1 ? 1 : 0), b = q - (k ? 1 : 0), c = q + (j < nz - 1 ? fn : 0), d = q - (j ? fn : 0), hx = (fP[3 * a + 1] - fP[3 * b + 1]) / (fP[3 * a] - fP[3 * b]), hz = (fP[3 * c + 1] - fP[3 * d + 1] - hx * (fP[3 * c] - fP[3 * d])) / (fP[3 * c + 2] - fP[3 * d + 2]), n = Math.hypot(hx, 1, hz); fN[3 * q] = -hx / n; fN[3 * q + 1] = 1 / n; fN[3 * q + 2] = -hz / n; }
    for (let k = 0; k < fn; k++) { const x = fP[3 * k], y1 = fP[3 * k + 1] + T.ned(x), g = gulv(x), y0 = Math.min(g, y1) - 3; for (const r of [0, 1]) { const q = r * fn + k, y = r ? y0 : y1; sP.set([x, y - T.ned(x), .02], 3 * q); sM.set([x + T.S, (y - g) / Math.max(y1 - g, .5), s.ras], 3 * q); } }
    for (const g of [fyllG, sG]) for (const a of Object.values(g.attributes)) a.needsUpdate = true; };

  /* Knust stein som skyves foran hvert flak */
  await pust();
  const nS = mobil ? 70 : 170, stein = new THREE.IcosahedronGeometry(1, 0), steiner = new THREE.InstancedMesh(stein, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 3 * nS), SS = [], tall = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  { const p = stein.attributes.position; for (let k = 0; k < p.count; k++) { const s = 1 + .5 * (tall(Math.round(p.getX(k) * 9) + 3 * Math.round(p.getY(k) * 9), Math.round(p.getZ(k) * 9)) - .5); p.setXYZ(k, p.getX(k) * s, p.getY(k) * s * .8, p.getZ(k) * s); } stein.computeVertexNormals(); }
  for (let k = 0; k < 3 * nS; k++) { const i = k / nS | 0, r = n => tall(k, n), z = -B * r(1) ** 1.1, a = r(2) ** 2; SS.push({ i, z: Math.min(z, -1.5), a: .5 + 11 * a, s: (.55 + 1.9 * r(3) ** 2) * (1 - .45 * a), v: r(4) * 6.28, akse: new THREE.Vector3(r(5) - .5, .2 * (r(6) - .5), -.5 - r(7)).normalize(), k: KANT[i](Math.min(z, -1.5)) }); steiner.setColorAt(k, C(FARGE[i][0]).lerp(C(FARGE[i][1]), r(8)).multiplyScalar(.75 + .4 * r(9))); }
  steiner.castShadow = steiner.receiveShadow = true; steiner.frustumCulled = false; G.add(steiner);
  const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), p3 = v3(), s3 = v3(), settSteiner = s => { SS.forEach((e, k) => { const gaatt = FLAK[e.i].d * s.skyv, x = T.X[e.i] + (e.i ? 0 : RAS * s.ras) + e.k + e.a, r = e.s * bl(.45, 1, myk(0, .6, s.skyv)); p3.set(x, (e.i ? topp(e.i - 1, x, e.z) : -T.ned(x)) + r * .4, e.z); steiner.setMatrixAt(k, Mx.compose(p3, Q.setFromAxisAngle(e.akse, e.v + gaatt * .05 / e.s), x < X0 + 2 ? s3.setScalar(0) : s3.setScalar(r))); }); steiner.instanceMatrix.needsUpdate = true; };

  const topp = (i, x, z) => { const u = x - T.X[i], h = RUHET[i](u, z) + T.A * fjell(i, u, z); return (i < 2 ? T.b[i + 1] + flat(h, x - T.X[i + 1] - KANT[i + 1](z)) : T.b[2] + (T.t[2] + h) * kile(KANT[2](z) - u, KANT[2](z) + T.X[2])) - T.ned(x); };
  const tilstand = s => { const X = FLAK.map(F => F.f - F.d * (1 - s.skyv) - RAS * s.ras), t = [FLAK[0].T, FLAK[1].T, FLAK[2].T * (1 - .3 * s.ras)]; return { X, t, S: RAS * s.ras, b: [0, t[0], t[0] + t[1], t[0] + t[1] + t[2]], del: DEL * s.ras, A: bl(.5, 1, s.skyv) * (1 - .66 * s.ras), ned: x => NED * t.reduce((a, v, i) => a + v * myk(-55, 135, X[i] - x), 0) }; };
  let sist = '';
  return { G, b, oppdater(s, t) { const n = s.skyv + ' ' + s.ras; if (n === sist) return; sist = n; T = tilstand(s); U.uX.value.set(...T.X); U.uT.value.set(...T.t); U.uA.value = T.A; U.uS.value = T.S; U.uDel.value = T.del; U.uHt.value = T.b[3] + RUHET[2](UF, 0) + T.A * fjell(2, UF, 0); b.oppdater({ skyv: s.skyv, ras: s.ras }, t, false); settSteiner(s); settSide(); settFyll(s); },
    /** Steinen på Galdhøpiggen følger det midterste flaket. */
    gald: () => T && [T.X[1] + GALD, topp(1, T.X[1] + GALD, 0) + .3, .6], /** Midt i grusen i forkant, når det er kommet noe der */
    grus: () => { if (!T?.del) return null; const k = fn * .42 | 0, x = fP[3 * k], y = gulv(x) - T.ned(x), h = fP[3 * k + 1] - y; return h > 1.5 ? [x, y + h / 2, 1] : null; }, sno: U.uSno, ned: x => T ? T.ned(x) : 0, tilstand: () => T, topp, U };
}
