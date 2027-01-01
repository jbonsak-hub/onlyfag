/* Kloden etter utbruddet på Tambora i 1815: svoveldråpene brer seg høyt over skyene og stanser litt av sollyset. */
import { klem, myk } from '../blokk3d/blokk.js?v=1';
import { F, RAD, THREE } from './vulkan-farer-land.js?v=1';
const R = 150, RS = R * 1.045, { sin, cos, sqrt, max } = Math, L = new THREE.Vector3(-.80, .30, .52).normalize();
const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
/** m: måneder etter utbruddet 10. april 1815 */
export const DATO = m => { const n = 3 + Math.floor(m + .33); return `${MND[n % 12]} ${1815 + Math.floor(n / 12)}`; };
export const TAMBORA = [-8.25, 118];
export async function klode() {
  const G = new THREE.Group(), J = new THREE.Group(), T = await new THREE.TextureLoader().loadAsync(new URL('../global-circulation/data/' + (innerWidth < 700 ? 'earth-small' : 'earth') + '.webp', import.meta.url).href); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8;
  const punkt = (la, lo, r = R) => [r * cos(la * RAD) * cos(lo * RAD), r * sin(la * RAD), -r * cos(la * RAD) * sin(lo * RAD)], kule = (r, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64), m);
  const jord = kule(R, new THREE.MeshStandardMaterial({ map: T, roughness: .85 })); J.add(jord); const U = { uT: { value: 0 }, uL: { value: L }, uTid: { value: 0 } };
  // Sløret: først en flekk over Tambora, så et belte rundt ekvator, og til slutt hele kloden
  const slor = kule(RS, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vO,vN,vW;void main(){vO=position;vN=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `precision highp float;varying vec3 vO,vN,vW;uniform float uT,uTid;uniform vec3 uL;
    float ka(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float su(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ka(i),ka(i+vec3(1,0,0)),f.x),mix(ka(i+vec3(0,1,0)),ka(i+vec3(1,1,0)),f.x),f.y),mix(mix(ka(i+vec3(0,0,1)),ka(i+vec3(1,0,1)),f.x),mix(ka(i+vec3(0,1,1)),ka(i+vec3(1,1,1)),f.x),f.y),f.z);}float rr(vec3 p){return .5*su(p)+.25*su(p*2.1)+.13*su(p*4.3)+.07*su(p*8.9);}
    #include <common>
    void main(){vec3 o=normalize(vO);float la=asin(o.y)*57.2958,lo=atan(-o.z,o.x)*57.2958,t=uT,w=mod(118.-lo,360.),sp=430.*t/.75;
    float a=uTid*.012+t*.5;mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a));vec3 q=o;q.xz=m*q.xz;float n=rr(vec3(q.x*3.2,q.y*11.,q.z*3.2)+2.*rr(q*2.5));
    float bred=5.+15.*sqrt(min(t,.75)/.75)+75.*smoothstep(.6,12.,t),band=1.-smoothstep(bred*.55,bred*1.35,abs(la+8.*(1.-smoothstep(1.,8.,t))+18.*(n-.47)));
    float rundt=max(1.-smoothstep(sp-70.,sp+6.,w),1.-smoothstep(4.,16.+40.*t,min(w,360.-w)));rundt=mix(rundt,1.,smoothstep(.7,1.1,t));
    vec3 V=normalize(cameraPosition-vW);float c=max(dot(vN,V),0.),kant=1./(c*.9+.22),d=band*rundt*smoothstep(.0,.05,t)*(.25+1.1*smoothstep(.22,.72,n));
    float al=1.-exp(-d*.42*kant),lys=smoothstep(-.18,.45,dot(vN,uL));gl_FragColor=vec4(mix(vec3(.93,.90,.80),vec3(.98,.99,1.),.4)*(.03+.95*lys),al*.92);
    #include <colorspace_fragment>
    }` })); slor.renderOrder = 3; J.add(slor);
  const luft = kule(R * 1.09, new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `precision highp float;varying vec3 vN,vW;uniform vec3 uL;void main(){vec3 V=normalize(cameraPosition-vW);float r=clamp(-dot(vN,V)/.40,0.,1.),l=smoothstep(-.35,.6,dot(vN,uL));gl_FragColor=vec4(vec3(.30,.55,1.)*pow(r,2.6)*l*.9,1.);}` })); J.add(luft); G.add(J);
  const fjell = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5, 12), new THREE.MeshBasicMaterial({ color: '#ff4a2e', toneMapped: false })); { const p = new THREE.Vector3(...punkt(...TAMBORA, R + 1.5)); fjell.position.copy(p); fjell.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize()); J.add(fjell); }
  // Sollyset: sju parallelle stråler med like tynn kjerne på alle skjermer. Ved sløret kastes litt av lyset tilbake
  const e1 = new THREE.Vector3(0, 1, 0).cross(L).normalize(), e2 = L.clone().cross(e1), A = [], Bb = [], S = [], D = [], I = []; let n = 0; const strek = (a, b, slag, fro) => { for (const [s, u] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { A.push(...a.toArray()); Bb.push(...b.toArray()); S.push(s, u); D.push(slag, fro); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; }, treff = [];
  for (let j = -3; j <= 3; j++) { const u = (j & 1 ? -26 : 22) - 10, v = j * 37; const q = e1.clone().multiplyScalar(u).addScaledVector(e2, v), i0 = q.clone().addScaledVector(L, sqrt(R * R - u * u - v * v)), i1 = q.clone().addScaledVector(L, sqrt(RS * RS - u * u - v * v)), N = i1.clone().normalize(), ut = N.multiplyScalar(2 * N.dot(L)).sub(L).normalize(), f = Math.abs(sin(j * 13 + 2)); strek(q.clone().addScaledVector(L, 470), i1, 0, f); strek(i1, i0, 1, f); strek(i1, i1.clone().addScaledVector(ut, 88), 2, f); treff.push(i1); }
  const sg = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', A, 3], ['til', Bb, 3], ['side', S, 2], ['slag', D, 2]]) sg.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); sg.setIndex(I); const SU = { uTid: U.uTid, uA: { value: 0 }, uD: { value: 0 }, uB: { value: 1 } };
  const straaler = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: SU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 til;attribute vec2 side,slag;uniform float uB;varying vec2 vS,vK;varying float vL;void main(){vS=side;vK=slag;vec3 p=mix(position,til,side.y),d=normalize(til-position),V=normalize(cameraPosition-p),n=normalize(cross(d,V));vL=length(til-position);p+=n*side.x*uB*distance(cameraPosition,p);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: `precision highp float;varying vec2 vS,vK;varying float vL;uniform float uTid,uA,uD;
    #include <common>
    void main(){float s=vS.y*vL,x=abs(vS.x),f=fract((vK.x>1.5?s:s-vL)/120.-uTid*.42+vK.y),puls=exp(-pow((f-.5)*5.5,2.)),a=exp(-x*x*70.)*(.50+.55*puls)+exp(-x*x*7.)*(1.-x)*(.10+.22*puls);if(vK.x<.5)a*=smoothstep(0.,.45,vS.y);else if(vK.x<1.5)a*=1.-.45*uD;else a*=uD*.8*(1.-vS.y)*(1.-vS.y);gl_FragColor=vec4((vK.x>1.5?vec3(.74,.87,1.):vec3(1.,.90,.68))*a*uA,1.);
    #include <colorspace_fragment>
    }` })); straaler.renderOrder = 4; straaler.frustumCulled = false; G.add(straaler);
  const v = new THREE.Vector3(), ut = (la, lo, r = R) => { v.set(...punkt(la, lo, r)).applyMatrix4(J.matrixWorld); return [v.x, v.y, v.z]; };
  return { G, ut, L, RS, sol: e1.clone().multiplyScalar(-36).addScaledVector(e2, 111).addScaledVector(L, 215).toArray(), oppdater(S, t, M) { J.rotation.y = -Math.PI / 2 - S.fLon * RAD; J.updateMatrixWorld(); U.uT.value = S.fMnd; U.uTid.value = t; const d = myk(.3, 9, S.fMnd); SU.uA.value = S.fStr; SU.uD.value = d; SU.uB.value = 9 * Math.tan(M.k.fov * RAD / 2) / (M.H || 600) * 2; M.skyggefelt(300); M.sol.castShadow = false; M.lys({ styrke: 3.1 * (1 - .1 * d), farge: '#fff4e2', himmel: .16, hf: '#9db8e0', jf: '#0c1420' }); M.sol.position.copy(M.sol.target.position).addScaledVector(L, 800); M.bakgrunn({ topp: '#03060d', midt: '#081222', bunn: '#03060d', h: .5, stjerner: .8 }); }, ferdig(M) { M.sol.castShadow = true; } };
}
