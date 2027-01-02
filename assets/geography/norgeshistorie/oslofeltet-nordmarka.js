/* Nordmarka: en vulkan over et stort rom med magma. Magmaen stivner til stein, og så slites fire kilometer berg bort til steinen ligger i dagen.
   Landet, satellittbildet og kanten av den størknede magmaen er ekte (Terrain Tiles, Sentinel-2, NGU). Vulkanen og lagene over dagens land er tegnet.
   Snittet går langs 60,04° nord. Høydene er tegnet 2,4 ganger for store. */
import { THREE } from '../blokk3d/motor.js?v=3';
import { Blokk, bl, klem, klokke, myk, ru, rygger, sus } from '../blokk3d/blokk.js?v=3';
import { hentSted } from '../blokk3d/steder.js?v=3';
import { Dotter, fro } from '../blokk3d/roeyk.js?v=3';
import { GLO } from './oslofeltet-glod.js?v=3';
export const L = 560, KM = 4, DYP = 92; const mobil = innerWidth < 700, OV = 2.4, SLETTE = 74, CX = -6, CZ = -14, TAN = 3; // SLETTE: landet rundt vulkanen før det ble slitt ned
const bildeData = async f => { const b = await createImageBitmap(await (await fetch(new URL(f, import.meta.url))).blob()), c = new OffscreenCanvas(b.width, b.height), k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(b, 0, 0); return k.getImageData(0, 0, b.width, b.height); };
/* Glatter et rutenett med en bred, myk utjevning */
const glatt = (A, n, m, r) => { let F = A; for (let g = 0; g < 2; g++) { const U = new Float32Array(n * m), V = new Float32Array(n * m); for (let j = 0; j < m; j++) { let s = 0, w = 0; for (let i = -r; i < n; i++) { if (i + r < n) { s += F[j * n + i + r]; w++; } if (i - r > 0) { s -= F[j * n + i - r - 1]; w--; } if (i >= 0) U[j * n + i] = s / w; } } for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let j = -r; j < m; j++) { if (j + r < m) { s += U[(j + r) * n + i]; w++; } if (j - r > 0) { s -= U[(j - r - 1) * n + i]; w--; } if (j >= 0) V[j * n + i] = s / w; } } F = V; } return F; };
/* Undersiden av lava, rød sandstein og kalkstein. Lagene heller ned mot øst, og er forskjøvet langs en forkastning i øst. */
const vest = (x, x0) => 5 - 74 * (1 - Math.exp(-Math.max(x - x0, -200) / 150)) * (x > x0 ? 1 : .9), ost = myk.bind(null, -114, -66);
function lagene(x, z) { const u = x + z * .5, o = ost(x), f = 178 + 5 * Math.sin(z * .03), y = (x - f) * TAN, sk = [64, 52, 11], ut = []; for (let i = 0; i < 3; i++) { const h = bl(vest(u, [-169, -201, -285][i]), [34, 20, -25][i], o) + 1.6 * Math.sin(x * .031 + i * 2), n = sk[i] + 1.4 * Math.sin(x * .05 + i); ut.push(y >= n ? n : Math.max(h, y)); } return ut; }

export async function nordmarka() {
  const [T, D, vinter] = await Promise.all([hentSted('nordmarka', { bilde: false }), bildeData('data/oslofeltet-magma.png?v=1'), new THREE.TextureLoader().loadAsync(new URL('data/oslofeltet-vinter.webp?v=1', import.meta.url).href)]), K = L / T.l, B = T.b * K, m = K * OV / 1000, G = new THREE.Group(), [n, k] = T.n;
  const les = (A, n, m) => (x, z) => { const a = klem(x / L + .5) * (n - 1), c = klem(1 + z / B) * (m - 1), p = Math.min(n - 2, a | 0), q = Math.min(m - 2, c | 0), f = a - p, w = c - q, i = q * n + p; return (A[i] * (1 - f) + A[i + 1] * f) * (1 - w) + (A[i + n] * (1 - f) + A[i + n + 1] * f) * w; };
  const H = Float32Array.from(T.H, v => v * m), naa = les(H, n, k), jevn = les(glatt(H, n, k, 16), n, k), rolig = les(glatt(H, n, k, 2), n, k), av = les(Float32Array.from({ length: D.width * D.height }, (_, i) => (D.data[4 * i] - 128) / 12), D.width, D.height); // av: km inn i den størknede magmaen
  // Vulkanen med en stor innsynkning på toppen, en kaldera
  const gammel = (x, z) => { const r = Math.hypot(x - CX, (z - CZ) * 1.04), v = Math.atan2(z - CZ, x - CX), R = 50 + 4 * Math.sin(v * 3 + 1) + 2 * Math.sin(v * 5), u = r - R, kant = u > 0 ? 46 * Math.exp(-((u / 60) ** 1.2)) : 46 - 34 * myk(0, 15, -u); return SLETTE + kant + 4 * (ru(x * .03, z * .03) - .5) + (u > 0 ? -15 * Math.abs(sus(7 + 4.2 * v, r * .02) - .5) * 2 * klokke(u, 34, 26) + 5 * klokke(u, 0, 5) * (ru(v * 5, 3) - .3) : 5 * klokke(r, 6, 15) * ru(x * .07, z * .07) - 3 * myk(-14, 0, u) * rygger(v * 7, 2, 3)); };
  // Taket og bunnen av magmakammeret. Der taket møter dagens land, går kanten på berggrunnskartet.
  const profil = d => Math.sqrt(Math.max(0, 1 - (1 - klem(d / 4.6)) ** 2)), tak = (x, z) => { const d = av(x, z); return naa(x, z) + (d > 0 ? 36 * profil(d) * (.82 + .36 * ru(x * .018 + 3, z * .018)) : d * K * 4); }, bunn = x => { const d = av(x, 0) + .55; return d <= 0 ? 1e3 : -14 - 52 * profil(d * .9) * (.9 + .2 * ru(x * .02, 7)); };
  const nx = mobil ? 220 : 360, nz = mobil ? 90 : 136; let teller = 0, V = null;
  const b = new Blokk({ l: L, b: B, dyp: DYP, nx, nz, teppe: vinter, foer() { teller = 0; },
    topp(x, z, s) { const q = teller++; if (q >= nx * nz) { const a = klem((x + L / 2) / L * (nx - 1), 0, nx - 1.001), i = a | 0; return bl(b.h[i], b.h[i + 1], a - i); } const e = s.e; return V.g[q] * (1 - e) + V.j[q] * e + V.r[q] * V.a + V.q[q] * V.b; },
    lagene: [{ a: '#54464a', b: '#3c3136', monster: 'lag', tett: 1.5 }, { a: '#b5674a', b: '#8f4a36', monster: 'sand' }, { a: '#d8d2bd', b: '#b9b199', monster: 'kalk', tett: 1.1 }, { a: '#b98f83', b: '#8c6a66', monster: 'gneis' }],
    lag(x, s, t, ut) { const g = lagene(x, 0), o = x > 176 ? 60 : 0; for (let i = 0; i < 3; i++) ut[i + 1][0] = Math.min(ut[i][0], g[i]); ut[4][0] = -1e4; for (let i = 1; i < 5; i++) ut[i][1] = x + o; } });
  { const N = nx * nz; V = { g: new Float32Array(N), j: new Float32Array(N), r: new Float32Array(N), q: new Float32Array(N), a: 0, b: 0 }; const geo = new Float32Array(N * 4); for (let j = 0, q = 0; j < nz; j++) for (let i = 0; i < nx; i++, q++) { const x = b.X[i], z = b.Z[j]; V.g[q] = gammel(x, z); V.j[q] = jevn(x, z); V.r[q] = naa(x, z) - V.j[q]; V.q[q] = rolig(x, z) - V.j[q]; geo[4 * q] = tak(x, z); geo.set(lagene(x, z), 4 * q + 1); } b.landG.setAttribute('geo', new THREE.BufferAttribute(geo, 4)); }
  const C = h => new THREE.Color(h), U = { uSt: { value: ['#5b4b4e', '#b0654a', '#cfc6ac', '#a58a80', '#cf8f7c', '#8f6f68', '#a9835f'].map(C) } };
  { const M = b.landM, f0 = M.onBeforeCompile; M.onBeforeCompile = s => { f0(s); Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('attribute vec4 aux;', 'attribute vec4 aux,geo;varying vec4 vGeo;').replace('vAux=aux;', 'vAux=aux;vGeo=geo;');
    s.fragmentShader = s.fragmentShader.replace('float gGlo;', 'float gGlo;varying vec4 vGeo;uniform vec3 uSt[7];').replace('if(uTeppeA>0.){vec4 w=texture2D(uTeppe,vec2((vW.x-uRute.x)/uRute.z,(vW.z-uRute.y)/uRute.w));f=mix(f,w.rgb*(.93+.14*n3),w.a*uTeppeA*smoothstep(uTeppeMin.x,uTeppeMin.x+uTeppeMin.y,y));}', `
      { // Bart berg: fargen på laget som ligger i dagen akkurat her
        vec2 Q=vW.xz;float kl=ru(Q*.16),fi=sus(Q*.9),w=max(fwidth(y),.3),j=y+3.*(kl-.5);vec3 st=mix(uSt[3],uSt[2]*(.82+.3*sin(j*1.7)*.5),smoothstep(-w,w,j-vGeo.w));st=mix(st,uSt[1]*(.9+.16*sin(j*2.3)),smoothstep(-w,w,j-vGeo.z));st=mix(st,uSt[0]*(.86+.3*kl),smoothstep(-w,w,j-vGeo.y));
        float i=vGeo.x-y;st=mix(st*mix(.62,1.,smoothstep(-6.,-1.,i)*0.+smoothstep(0.,7.,-i)),mix(uSt[4],uSt[5],.55*smoothstep(.35,.75,kl)+.25*fi),smoothstep(-w,w,i));st*=.78+.42*kl;
        float flat_=smoothstep(.10,.02,bratt);st=mix(st,uSt[6]*(.8+.3*kl),flat_*smoothstep(.40,.62,ru(Q*.021+5.)+.25*(kl-.5))*.62*(1.-smoothstep(-w,w,i)*.5));
        f=st;if(uTeppeA>0.)f=mix(f,mix(texture2D(uTeppe,vec2((Q.x-uRute.x)/uRute.z,(Q.y-uRute.y)/uRute.w)).rgb*(.95+.1*n3),vec3(.80,.87,.95),.5*smoothstep(.5,.8,bratt)),uTeppeA);
      }`); }; }
  // Snittet: magmakammeret ligger over lagene. uFast er fast stein, fra kanten og innover.
  const N = 512, kd = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const x = (i / (N - 1) - .5) * L; kd[4 * i] = tak(x, 0); kd[4 * i + 1] = bunn(x); kd[4 * i + 2] = (av(x, 0) + .55) * K; } const KT = new THREE.DataTexture(kd, N, 1, THREE.RGBAFormat, THREE.FloatType); KT.needsUpdate = true; const US = { uKa: { value: KT }, uFs: { value: 0 }, uMf: { value: [C('#cd8f7c'), C('#a5665a')] }, uRor: { value: 0 } };
  { const M = b.foran.material; Object.assign(M.uniforms, US); M.fragmentShader = M.fragmentShader.replace('void main(){', `uniform sampler2D uKa;uniform float uFs,uRor;uniform vec3 uMf[2];${GLO}
      vec3 kam(float x){float f=clamp((x-uX0)/(uX1-uX0),0.,1.)*511.;int a=int(f);return mix(texelFetch(uKa,ivec2(a,0),0).xyz,texelFetch(uKa,ivec2(min(a+1,511),0),0).xyz,fract(f));}
      vec3 krystall(vec2 p,out float e){vec2 g=floor(p),f=fract(p);float d=9.,d2=9.;vec2 h=vec2(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),r=o+vec2(kast(g+o),kast(g+o+7.3))-f;float l=dot(r,r);if(l<d){d2=d;d=l;h=g+o;}else if(l<d2)d2=l;}e=sqrt(d2)-sqrt(d);return vec3(kast(h+3.),kast(h+5.),kast(h+9.));}
      void main(){`).replace('gl_FragColor=vec4(c,1.);', `
      float px=fwidth(y);vec2 kp=vec2(x,y)+4.*(vec2(ru(vec2(x,y)*.06),ru(vec2(x,y)*.06+9.))-.5);vec3 k=kam(kp.x);float h=k.x-k.y,inn=k.z>0.&&h>0.?min(kp.y-k.y,k.x-kp.y):-length(vec2(min(k.z,0.),max(0.,abs(kp.y+14.)-3.)));if(inn>0.)inn*=min(1.,.25+h*.012);
      { // Gangene opp til vulkanen: langs kanten av kalderaen og rett opp
        float r=1e3;for(int i=0;i<3;i++){float X=i==0?${(CX - 50).toFixed(1)}:i==1?${(CX + 50).toFixed(1)}:${(CX + 2).toFixed(1)};float e=abs(x-X-(i==0?-.10:i==1?.10:.03)*(y-60.)*-1.-1.5*(sus(vec2(y*.09,float(i)*3.))-.5))-(i==2?1.1:1.7);r=min(r,e);}
        if(y>k.x-3.&&h>20.)inn=max(inn,min(-r*1.2,2.4));}
      float varme=1.-smoothstep(-.06,.10,uFs*1.08-clamp(inn/36.,0.,1.));
      if(inn<0.){float b=exp(inn*.16);c=mix(c,c*vec3(.60,.56,.58),b*.75);c+=vec3(1.,.27,.03)*exp(inn*.13)*.30*(1.-uFs)*step(-60.,inn);}
      if(inn>-px){float e;vec3 q=krystall(vec2(x,y)*.30,e);vec3 st=mix(uMf[0],uMf[1],q.x*.9)*(.86+.24*q.y)*mix(.72,1.,smoothstep(.0,.16,e));st=mix(st,vec3(.16,.12,.12),step(.86,q.z)*.75);
        float s=ru(vec2(x,y)*.045+vec2(uRor*.05,-uRor*.03)),s2=ru(vec2(x,y)*.13-vec2(0.,uRor*.05)),g=.20+.62*s+.34*(s2-.5)+.16*smoothstep(0.,26.,inn)-.34*(1.-varme);vec3 gl=glo(g)*1.05;gl=mix(gl,st*vec3(1.05,.50,.30)*(.5+.9*g),.70*step(mix(.80,.42,uFs),q.x)*smoothstep(.04,.16,e));
        vec3 m=mix(st,gl,varme);c=mix(c,m,smoothstep(-px,px*.3,inn));c=mix(c,c*.35,(1.-smoothstep(px*.6,px*1.9,abs(inn)))*.9);}
      gl_FragColor=vec4(c,1.);`); }
  // Stiplet strek der bakken lå, langs forkant
  const stiplet = (() => { const q = 240, p = new Float32Array(q * 6), u = new Float32Array(q * 4), I = []; for (let i = 0; i < q; i++) { const x = (i / (q - 1) - .5) * L, y = gammel(x, 0); p.set([x, y - .9, .6, x, y + .9, .6], 6 * i); u.set([x, 0, x, 1], 4 * i); if (i) I.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setIndex(I); const M = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float uA;void main(){float d=abs(fract(v.x/13.)-.5),w=fwidth(v.x/13.);gl_FragColor=vec4(1.,1.,1.,uA*(1.-smoothstep(.30-w,.30+w,d)));}' })); M.renderOrder = 5; M.frustumCulled = false; return M; })();
  const S = new Dotter(mobil ? 60 : 120); G.add(b.G, stiplet, S.m); G.visible = false;
  return { G, b, B, hoyde: (x, z) => b.hoyde(x, z), gammel, naa, sted: (lat, lon) => [(lon - T.lon) * 111.32 * Math.cos(lat * Math.PI / 180) * K, -B / 2 - (lat - T.lat) * 111.2 * K],
    /** s: fast 0–1 (hvor mye av magmaen som har stivnet), km 0–4 (berg som er slitt bort), vinter 0–1 */
    oppdater(s, t, M) {
      const e = klem(s.km / KM), ro = b.Us; V.a = myk(0, .25, e); V.b = 2.1 * myk(.02, .3, e) * (1 - myk(.55, 1, e)); US.uFs.value = s.fast; US.uRor.value = t; b.U.uTeppeA.value = s.vinter; stiplet.material.uniforms.uA.value = .95 * myk(.06, .2, e); b.oppdater({ e }, t);
      const d = (1 - s.fast) * (1 - myk(0, .1, e)); if (d > .02) for (let i = 0; i < (mobil ? 40 : 90); i++) { const r = fro(i * 3.1), w = (t * .09 + r) % 1, a = fro(i * 7.7) * 6.283, q = 34 * Math.sqrt(fro(i * 1.7)), x = CX + q * Math.cos(a) + 46 * w * w, z = CZ + q * Math.sin(a) - 10; S.legg(x, SLETTE + 12 + 72 * w, z, 6 + 20 * w, .34 * d * myk(0, .12, w) * (1 - w), [.92, .93, .95], .9, 0, r); } M.kamera(); S.ferdig(M.kam, t);
    } };
}
