/* Ørkenen ved Mjøsa: røde sanddyner vandrer med vinden fra høyre mot venstre. Sand blåser opp langsiden og raser ned lesiden.
   Snittet viser de skrå sandlagene dynene legger igjen etter seg. Eldre lag synker, blir begravd og blir til sandstein over den gamle lavaen.
   Høydene på dynene regnes ut én gang og ligger i en tekstur. Skjermkortet flytter den, så selve bevegelsen koster nesten ingenting. */
import { THREE } from '../blokk3d/motor.js?v=1';
import { STOY, bl, klem, myk, ru } from '../blokk3d/blokk.js?v=1';
import { fro } from '../blokk3d/roeyk.js?v=1';
const L = 560, B = 330, DYP = 116, PX = 720, NR = 5, mobil = innerWidth < 700, TAN = .8, KLATRE = .066; // PX: mønsteret gjentar seg etter så lang strekning. KLATRE: hvor mye landet synker når dynene flytter seg
const RYGG = Array.from({ length: NR }, (_, i) => { const a = 6.283 * fro(i + 3), b = 6.283 * fro(i + 31), c = 6.283 * fro(i * 3 + 8), v = PX / NR; return { x: z => (i + .5) * v + 25 * Math.sin(z / 43 + a) + 9 * Math.sin(z / 18 + b) + 14 * Math.sin(z / 97 + c), h: z => 21 + 8.5 * Math.sin(z / 43 + a + .5) + 2.5 * Math.sin(z / 18 + b), l: 104 + 26 * fro(i + 77) }; });
const mykmaks = (a, b, k) => { const h = klem(.5 + .5 * (a - b) / k); return bl(b, a, h) + k * h * (1 - h); };
function hoyde(x, z, R) { // R: kammen for hver dyne ved z, regnet ut på forhånd
  let y = 1.6 * Math.sin(x * 2 * Math.PI / PX + z / 60) + 1.5; for (const [X, H, l, w] of R) for (let k = -1; k < 2; k++) { const s = (x - X - k * PX) * w; if (s > l || s < -60) continue; let h; if (s >= 0) { const u = s / l; h = H * (.74 * (.5 + .5 * Math.cos(Math.PI * u)) + .26 * (1 - u) ** 1.4) + 1.5 * myk(.04, .2, u) * myk(.95, .6, u) * (1 - Math.abs(((s + 5 * Math.sin(z / 13 + X)) / 21 % 1 + 1) % 1 * 2 - 1.5) % 1); } else h = H + s * TAN; y = mykmaks(y, h, 2.2); } return y;
}
export function orken() {
  const TW = mobil ? 640 : 1152, TH = mobil ? 220 : 420, D = new Uint16Array(TW * TH * 4), Y = new Float32Array(TW * TH), hf = THREE.DataUtils.toHalfFloat, dx = PX / TW, dz = B / (TH - 1), G = new THREE.Group();
  for (let j = 0, k = 0; j < TH; j++) { const z = -j * dz, R = RYGG.map(r => [r.x(z), r.h(z), r.l, 1 / Math.hypot(1, (r.x(z + 1) - r.x(z - 1)) / 2)]); for (let i = 0; i < TW; i++, k++) Y[k] = hoyde(i * dx, z, R); }
  for (let j = 0, k = 0; j < TH; j++) for (let i = 0; i < TW; i++, k++) { const a = j * TW, o = Math.max(0, j - 1), n = Math.min(TH - 1, j + 1); D[4 * k] = hf(Y[k]); D[4 * k + 1] = hf((Y[a + (i + 1) % TW] - Y[a + (i + TW - 1) % TW]) / (2 * dx)); D[4 * k + 2] = hf((Y[n * TW + i] - Y[o * TW + i]) / (-(n - o) * dz)); D[4 * k + 3] = hf(1); }
  const T = new THREE.DataTexture(D, TW, TH, THREE.RGBAFormat, THREE.HalfFloatType); T.wrapS = THREE.RepeatWrapping; T.minFilter = T.magFilter = THREE.LinearFilter; T.needsUpdate = true;
  // Bunnen av hver dyne i snittet: der begynner de skrå lagene
  const bunner = []; for (let i = 0; i < TW; i++) { let l = true; for (let q = -30; q <= 30; q++) if (Y[(i + q + TW) % TW] < Y[i]) { l = false; break; } if (l && (!bunner.length || i * dx - bunner.at(-1)[0] > 40)) bunner.push([i * dx, Y[i]]); } while (bunner.length < NR) bunner.push([1e5, 1e5]); bunner.length = NR;
  const U = { uH: { value: T }, uF: { value: 0 }, uTid: { value: 0 }, uC: { value: ['#d0723f', '#e39a62', '#a8522f', '#f3c79a'].map(h => new THREE.Color(h)) }, uDis: { value: new THREE.Color('#e7b890') }, uBX: { value: bunner.map(b => b[0]) }, uBQ: { value: bunner.map(b => b[1] + KLATRE * b[0]) }, uVind: { value: 1 } }, H = `vec4 dyne(float x,float z){return texture2D(uH,vec2((x+uF)/${PX.toFixed(1)},-z/${B.toFixed(1)}));}`;
  // Sanda
  const nx = mobil ? 240 : 380, nz = mobil ? 110 : 176, g = new THREE.BufferGeometry(), p = new Float32Array(nx * nz * 3), I = new Uint32Array((nx - 1) * (nz - 1) * 6); for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { p[3 * k] = (i / (nx - 1) - .5) * L; p[3 * k + 2] = -B * (1 - (1 - j / (nz - 1))) ** 1.2; } for (let j = 0, k = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, c = a + nx; I.set([a, a + 1, c, a + 1, c + 1, c], k); k += 6; } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nx * nz * 3).fill(0), 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
  const mat = new THREE.MeshStandardMaterial({ roughness: .95, metalness: 0 }); mat.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform sampler2D uH;uniform float uF;varying vec3 vW;${H}`).replace('#include <beginnormal_vertex>', 'vec4 hh=dyne(position.x,position.z);vec3 objectNormal=normalize(vec3(-hh.y,1.,-hh.z));').replace('#include <begin_vertex>', 'vec3 transformed=vec3(position.x,hh.x,position.z);vW=transformed;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uH;uniform float uF,uTid,uVind;uniform vec3 uC[4],uDis;varying vec3 vW;${STOY}${H}\nvec4 hh;float le,stripe,px;`).replace('#include <color_fragment>', `
      hh=dyne(vW.x,vW.z);vec2 Q=vec2(vW.x+uF,vW.z);px=length(fwidth(vW.xz));le=smoothstep(.35,.7,hh.y);float n=ru(Q*.02),m=ru(Q*.09+4.),fi=sus(Q*2.2);
      vec3 f=mix(uC[0],uC[1],smoothstep(.25,.75,n*.6+.4*m));f=mix(f,uC[2],.5*le+.25*smoothstep(6.,-1.,hh.x));f*=.92+.16*(fi-.5)+.16*(m-.5);
      // Sand som fyker langs bakken, i strømmer nedover vinden
      vec2 w=vec2(vW.x*.020+uTid*1.25,vW.z*.13+.7*sin(vW.x*.02+uTid*.3));stripe=smoothstep(.50,.78,ru(w)*.75+.35*ru(w*vec2(3.1,2.2)+5.))*(1.-le)*smoothstep(3.,15.,hh.x)*uVind;f=mix(f,uC[3],stripe*.55);
      diffuseColor.rgb=f;`).replace('#include <normal_fragment_maps>', `
      {float fa=(vW.x+uF*.4)*1.9+5.*ru(vec2(vW.x+uF,vW.z)*.05)+1.2*sin(vW.z*.16),a=.20*(1.-le)*(1.-smoothstep(.25,1.1,px*1.9));vec2 k=vec2(cos(fa)*a,0.)+(.10*(1.-smoothstep(.2,1.2,px)))*(vec2(sus(vec2(vW.x+uF,vW.z)*1.6),sus(vec2(vW.x+uF,vW.z)*1.6+9.))-.5);normal=normalize((viewMatrix*vec4(normalize(vec3(-hh.y+k.x,1.,-hh.z+k.y)),0.)).xyz);}`).replace('#include <dithering_fragment>', `#include <dithering_fragment>\n{float d=smoothstep(40.,${B.toFixed(1)},-vW.z);gl_FragColor.rgb=mix(gl_FragColor.rgb,uDis,.42*d*d+.10*stripe);}`); };
  const sand = new THREE.Mesh(g, mat); sand.castShadow = sand.receiveShadow = true; sand.frustumCulled = false; const dyp = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dyp.onBeforeCompile = s => { Object.assign(s.uniforms, { uH: U.uH, uF: U.uF }); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform sampler2D uH;uniform float uF;${H}`).replace('#include <begin_vertex>', 'vec3 transformed=vec3(position.x,dyne(position.x,position.z).x,position.z);'); }; sand.customDepthMaterial = dyp;
  // Snittet foran og på sidene
  const SN = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `uniform sampler2D uH;uniform float uF;varying vec3 vP;varying float vT;${H}void main(){vT=dyne(position.x,position.z).x;vP=vec3(position.x,position.y>0.?vT:position.y,position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(vP,1.);}`, fragmentShader: `precision highp float;varying vec3 vP;varying float vT;uniform float uF,uBX[${NR}],uBQ[${NR}];uniform sampler2D uH;${STOY}
    #include <common>
    const float R=${KLATRE},PX=${PX.toFixed(1)};
    void main(){float side=step(1.,-vP.z),x=vP.x,y=vP.y,top=vT,px=fwidth(y);if(side>.5)x+=.0;float z=vP.z;
      // Hvert sett av skrå lag ble lagt igjen av én dyne. Nummeret er den nyeste dyna som har rukket fram hit og har bunnen sin under punktet.
      float Y=y+R*uF+side*3.*sin(z*.02),q=Y+R*x,Pq=R*PX,m=floor((q-uBQ[0])/Pq),a=q-m*Pq,i1=m*${NR}.,X=x+uF+side*30.*sin(z*.023),m2=floor((X-uBX[0])/PX),b=X-m2*PX,i2=m2*${NR}.;for(int i=1;i<${NR};i++){if(a>=uBQ[i])i1+=1.;if(b>=uBX[i])i2+=1.;}
      float nr=min(i1,i2),om=floor(nr/${NR}.),r=nr-om*${NR}.,q0=om*Pq;for(int i=0;i<${NR};i++)if(float(i)==r)q0+=uBQ[i];float h=q-q0;
      float k1=kast(vec2(nr,3.)),k2=kast(vec2(nr,9.)),tn=1./(${TAN}*(.84+.3*k1)),lag=x-h*tn+13.*exp(-h*.24)+2.5*(ru(vec2(x,Y)*.035)-.5)+side*(60.+z*.5),gr=kast(floor(vec2(x+z,Y)*1.25));
      float dypt=top-y,stein=smoothstep(5.,26.,dypt);vec3 lo=mix(vec3(.66,.26,.095),vec3(.80,.40,.18),.5*k1+.5*ru(vec2(x,Y)*.06)),st=mix(vec3(.42,.135,.062),vec3(.56,.225,.105),k2);vec3 c=mix(lo,st,stein);
      float w1=lag*.19,w2=lag*.53+3.*k2,s1=abs(fract(w1)-.5),s2=abs(fract(w2)-.5),f1=fwidth(w1),f2=fwidth(w2);c*=1.-.30*smoothstep(.34-f1,.46+f1,s1)*(.55+.45*stein);c=mix(c,c*1.34,.55*(1.-smoothstep(.08,.26+f2,s2))*(1.-smoothstep(.25,.7,f2)));c*=.94+.12*gr;c=mix(c,vec3(.86,.55,.33),step(.965,kast(floor(vec2(x+z,Y)*.9)+7.))*.35);
      c*=1.-.52*(1.-smoothstep(.35,.35+px*1.5,h))*stein;
      // Den gamle lavaen under, med lyse, rombeformede krystaller
      float yl=-78.-R*uF+3.*sin(x*.02+1.)+2.*ru(vec2(x*.05+z*.05,3.)),e=y-yl;if(e<0.){vec2 g=vec2(x+z,y)*.115,o=floor(g),f=fract(g)-.5;float v=6.28*kast(o);f=mat2(cos(v),-sin(v),sin(v),cos(v))*(f-.25*(vec2(kast(o+3.),kast(o+5.))-.5));float d=abs(f.x)*1.0+abs(f.y)*2.1,s=.20+.13*kast(o+8.),n=ru(vec2(x+z,y)*.08);vec3 l=mix(vec3(.090,.060,.066),vec3(.050,.034,.042),n)*(.9+.2*gr);l=mix(l,vec3(.42,.34,.31),(1.-smoothstep(s-.03,s+.03,d))*step(.35,kast(o+11.))*.85);c=mix(l,l*.4,1.-smoothstep(px*.6,px*2.,-e));}
      c*=1.-.45*(1.-smoothstep(px*.7,px*2.,dypt));c*=side>.5?.72:1.;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const stripe = (pkt) => { const g = new THREE.BufferGeometry(), p = new Float32Array(pkt.length * 6), I = []; pkt.forEach(([x, z], i) => { p.set([x, 1, z, x, -DYP, z], 6 * i); if (i) I.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1); }); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(I); const m = new THREE.Mesh(g, SN); m.frustumCulled = false; return m; }, rad = n => Array.from({ length: n }, (_, i) => i / (n - 1));
  const snitt = [stripe(rad(nx).map(u => [(u - .5) * L, 0])), stripe(rad(nz).map(u => [-L / 2, -B * u ** 1.2 - .001])), stripe(rad(nz).map(u => [L / 2, -B * u ** 1.2 - .001]))];
  // Sandfokk fra kammene
  const nf = mobil ? 60 : 130, fg = new THREE.InstancedBufferGeometry(), F = new Float32Array(nf * 4); fg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); fg.setIndex([0, 1, 2, 0, 2, 3]); for (let i = 0; i < nf; i++) { const r = RYGG[i % NR], z = -B * ((i + fro(i)) / nf * .97 + .015); F.set([r.x(z), z, r.h(z), fro(i * 3.3)], 4 * i); } fg.setAttribute('sted', new THREE.InstancedBufferAttribute(F, 4)); fg.instanceCount = nf;
  const fokk = new THREE.Mesh(fg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 sted;uniform float uF,uTid;varying vec2 v;varying vec2 vS;void main(){float x=mod(sted.x-uF+${(L / 2).toFixed(1)},${PX.toFixed(1)})-${(L / 2).toFixed(1)};v=position.xy;float lg=30.+26.*sted.w,hg=5.+5.*sted.w;vec3 p=vec3(x+3.-position.x*lg,sted.z-2.5+position.y*hg+position.x*(1.5+2.*sted.w)-position.x*position.x*6.,sted.y);vS=vec2(sted.w*40.,smoothstep(8.,24.,sted.z)*step(x+3.-position.x*lg*.6,${(L / 2 - 2).toFixed(1)})*step(${(-L / 2 + 30).toFixed(1)},x));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `precision highp float;varying vec2 v,vS;uniform float uTid,uVind;uniform vec3 uC[4];${STOY}
    #include <common>
    void main(){float n=ru(vec2(v.x*3.2-uTid*1.7+vS.x,v.y*2.4+vS.x)),p=.5+.5*sin(uTid*.55+vS.x);float a=smoothstep(.30,.75,n)*smoothstep(0.,.10,v.x)*(1.-smoothstep(.25,1.,v.x))*smoothstep(0.,.25,v.y)*(1.-smoothstep(.35,1.,v.y+.25*v.x))*vS.y*(.35+.65*p)*uVind;gl_FragColor=vec4(mix(uC[3],uC[1],.3),a*.62);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); fokk.frustumCulled = false; fokk.renderOrder = 6;
  G.add(sand, ...snitt, fokk); G.visible = false;
  const les = (x, z) => { const a = ((x / dx) % TW + TW) % TW, b = klem(-z / dz, 0, TH - 1.001), p = a | 0, q = b | 0, n = (p + 1) % TW, u = a - p, v = b - q; return (Y[q * TW + p] * (1 - u) + Y[q * TW + n] * u) * (1 - v) + (Y[(q + 1) * TW + p] * (1 - u) + Y[(q + 1) * TW + n] * u) * v; };
  return { G, hoyde: (x, z) => les(x + U.uF.value, z), /** f: hvor langt dynene har flyttet seg */ oppdater(s, t) { U.uF.value = s.f; U.uTid.value = t; } };
}
