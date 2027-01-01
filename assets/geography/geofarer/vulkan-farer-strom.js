/* Den tette delen av den pyroklastiske strømmen: et tykt teppe av rullende aske som følger terrenget nedover fra krateret.
   Et kart sier når strømmen når hvert sted (ank). Teppet er lavt og bratt i fronten og tykkere bakover. Skyene som løfter seg fra det, tegnes av Puff. */
import { THREE, mobil } from './vulkan-farer-land.js?v=1';
const { sin, cos, sqrt, max, min, floor, PI } = Math;
/* Et bilde av blomkålformede topper som går i hverandre kant i kant: høyden i rødt, stigningen i grønt og blått */
function knoller(N = 320) {
  const ka = (x, y, n, f) => { const s = Math.sin((((x % n) + n) % n) * 127.1 + (((y % n) + n) % n) * 311.7 + n * 7.7 + f) * 43758.5453; return s - floor(s); }, h = new Float32Array(N * N); for (const [n, v] of [[7, .55], [16, .29], [37, .16]]) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N * n, y = j / N * n, a = floor(x), b = floor(y); let d = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const u = a + p + .5 + .9 * (ka(a + p, b + q, n, 0) - .5) - x, w = b + q + .5 + .9 * (ka(a + p, b + q, n, 5) - .5) - y, r = .72 + .5 * ka(a + p, b + q, n, 9), e = (u * u + w * w) / (r * r); if (e < d) d = e; } h[j * N + i] += v * sqrt(max(0, 1 - d * .8)); }
  const D = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, dx = h[j * N + (i + 1) % N] - h[j * N + (i + N - 1) % N], dy = h[((j + 1) % N) * N + i] - h[((j + N - 1) % N) * N + i]; D[4 * k] = 255 * h[k]; D[4 * k + 1] = 128 + max(-127, min(127, dx * 900)); D[4 * k + 2] = 128 + max(-127, min(127, dy * 900)); D[4 * k + 3] = 255; }
  const t = new THREE.DataTexture(D, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** ank er tida strømmen kommer fram (minutter) som tekstur, grunn høydene, P skyene (for lys og farge), U verdiene som deles med landskapet. */
export function teppe({ ank, grunn, P, U, C, K, felles }) {
  const NS = mobil ? 150 : 270, NR = mobil ? 62 : 112, p = [], I = []; for (let j = 0; j <= NR; j++) for (let i = 0; i <= NS; i++) { const a = i / NS * PI * 2, r = 2 + 13.6 * K * (j / NR) ** .92; p.push(C[0] + sin(a) * r, 0, C[1] + cos(a) * r); } const W = NS + 1; for (let j = 0; j < NR; j++) for (let i = 0; i < NS; i++) { const k = j * W + i; I.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); const u = { ...U, uKn: { value: knoller() }, uAn: { value: ank }, uGr: { value: grunn.T }, uGrR: { value: new THREE.Vector4(grunn.x, grunn.z, grunn.l, grunn.b) }, uC: { value: new THREE.Vector2(...C) }, uTi: { value: 0 }, uMi: { value: -1 }, uSol: P.U.uSol, uSolF: P.U.uSolF, uHim: P.U.uHim, uJord: P.U.uJord };
  const HODE = `uniform sampler2D uKn,uAn,uGr;uniform vec4 uGrR;uniform vec2 uC;uniform float uTi,uMi;
    vec3 kn(vec2 p){vec2 d=p-uC;float r=length(d)+.01;d/=r;float v=17.*(1.-.55*smoothstep(30.,110.,r)),f=uTi,a=fract(f),b=fract(f+.5),w=abs(2.*a-1.);vec2 o=vec2(floor(f)*.37,floor(f)*.61),q=vec2(floor(f+.5)*.37+.5,floor(f+.5)*.61+.3);return mix(texture2D(uKn,(p-d*v*(a-.5))/58.+o).rgb,texture2D(uKn,(p-d*v*(b-.5))/58.+q).rgb,w);}
    float bunn(vec2 p){return texture2D(uGr,clamp((p-uGrR.xy)/uGrR.zw,0.,1.)).r;}
    float alder(vec2 p){return uMi-texture2D(uAn,clamp((p-uGrR.xy)/uGrR.zw,0.,1.)).r;}
    float tykk(vec2 p){float a=alder(p),r=length(p-uC);if(a<=0.)return 0.;return(2.7*sqrt(min(a/.13,1.))+13.5*(1.-exp(-max(a-.05,0.)/1.15))*smoothstep(6.,52.,r))*(1.-.35*smoothstep(4.,8.,a));}
    float topp(vec2 p){float h=tykk(p);return bunn(p)+h*(.42+.95*kn(p).r);}`;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, vertexShader: `varying vec3 vW,vN;varying float vA,vH;${HODE}
    void main(){vec2 p=position.xz;float a=alder(p);vA=a;if(a<-.02){gl_Position=vec4(2.,2.,2.,1.);vW=vec3(0.);vN=vec3(0.,1.,0.);vH=0.;return;}float y=topp(p),e=1.3;vN=normalize(vec3(y-topp(p+vec2(e,0.)),e,y-topp(p+vec2(0.,e))));vH=y-bunn(p);vW=vec3(p.x,y-.25,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: `precision highp float;varying vec3 vW,vN;varying float vA,vH;uniform vec3 uSol,uSolF,uHim,uJord;${felles}${HODE}
    #include <common>
    void main(){if(vA<0.)discard;vec3 k=kn(vW.xz),k2=texture2D(uKn,vW.xz/21.+vec2(uTi*.05,0.)).rgb;vec2 g=(k.yz-.5)*2.1+(k2.yz-.5)*1.1;vec3 N=normalize(vN+vec3(-g.x,0.,-g.y)*.9);float hull=smoothstep(.1,.75,k.r)*(.6+.4*smoothstep(.1,.7,k2.r)),l=max(dot(N,uSol),0.)*.95+.10,sk=skySk(vW),h=vH;
    vec3 f=mix(vec3(.15,.147,.147),vec3(.46,.457,.46),.05+.34*smoothstep(3.,20.,h)),c=f*(uSolF*l*sk*.60*(.35+.65*hull)+uHim*(.35+.65*N.y)*(.18+.82*hull)*.85+uJord*.3);c*=mix(.34,1.,smoothstep(0.,8.,h));c=iDis(c,vW);gl_FragColor=vec4(c,smoothstep(0.,.05,vA));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = 3; m.visible = false; return { m, vis(mi, t) { m.visible = mi > 0; u.uMi.value = mi; u.uTi.value = mi * .62 + t * .035; } };
}
