/* Vann som regnes ut på skjermkortet. Høyden på flata ligger i små felt (r = høyde, g = skum eller grums), og skyggeleggeren glir mellom to av dem.
   Da kan store bølger gå over hele blokka uten at JavaScript må flytte på tusenvis av punkter. */
import { THREE } from '../blokk3d/motor.js?v=3';
import { STOY } from '../blokk3d/blokk.js?v=3';
const C = h => new THREE.Color(h), halv = THREE.DataUtils.toHalfFloat;
/** Et felt med n × m punkter. Rad 0 er bakerst. f(u, v) gir tallet, eller [høyde, skum]. */
export function felt(n, m, f) {
  const T = new THREE.DataTexture(new Uint16Array(n * m * 2), n, m, THREE.RGFormat, THREE.HalfFloatType); T.internalFormat = 'RG16F'; T.minFilter = T.magFilter = THREE.LinearFilter; T.wrapS = T.wrapT = THREE.ClampToEdgeWrapping; T.generateMipmaps = false; T.unpackAlignment = 1;
  if (f) fyllFelt(T, f); T.needsUpdate = true; return T;
}
export function fyllFelt(T, f) { const { width: n, height: m, data: d } = T.image; for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++, k += 2) { const v = f(n > 1 ? i / (n - 1) : 0, m > 1 ? j / (m - 1) : 0, i, j); if (typeof v === 'number') d[k] = halv(v); else { d[k] = halv(v[0]); d[k + 1] = halv(v[1]); } } T.needsUpdate = true; }

/* Med SJO er det hav overalt der bakken ligger under null når havet er i ro, uansett hvor mye bølgen og havbunnen er forstørret.
   uK sier hvor mye av bølgen som er igjen (r: 0 i strandkanten, 1 et stykke ute) og hvor dypt en bølgedal kan gå (g). Flata kommer derfor aldri under bunnen, og strandlinja ligger fast. */
const FELLES = `
uniform sampler2D uH0,uH1,uB;uniform vec2 uHn,uBn;uniform float uMix,uAmp,uNiva,uDef;uniform vec4 uR;
vec2 teks(vec2 q,vec2 n){return (q*(n-1.)+.5)/n;}
vec2 utslag(vec2 q){vec2 p=teks(q,uHn),a=mix(texture2D(uH0,p).rg,texture2D(uH1,p).rg,uMix);return vec2(a.x*uAmp,a.y);}
#ifdef SJO
uniform sampler2D uK;
vec2 flate(vec2 q){vec2 a=utslag(q),g=texture2D(uK,teks(q,uBn)).rg;float v=a.x*g.x;return vec2(uNiva+(v<0.?g.y*(exp(v/g.y)-1.):v),a.y);}
float bunn(vec2 q){vec2 a=texture2D(uB,teks(q,uBn)).rg;return a.x+(a.y>0.?uDef:min(uDef,0.))*a.y;}
#else
vec2 flate(vec2 q){vec2 a=utslag(q);return vec2(uNiva+a.x,a.y);}
float bunn(vec2 q){vec2 a=texture2D(uB,teks(q,uBn)).rg;return a.x+uDef*a.y;}
#endif
`;
const TOPP_V = `varying vec3 vW,vN;varying vec2 vQ;varying float vS,vR;${FELLES}
void main(){vQ=uv;vec2 e=1.5/max(uHn,vec2(2.)),f=flate(uv);vec3 p=vec3(uR.x+uv.x*uR.z,f.x,uR.y+uv.y*uR.w);
float gx=(flate(uv+vec2(e.x,0.)).x-flate(uv-vec2(e.x,0.)).x)/(2.*e.x*uR.z),gz=uHn.y<2.?0.:(flate(uv+vec2(0.,e.y)).x-flate(uv-vec2(0.,e.y)).x)/(2.*e.y*uR.w);
vN=normalize(vec3(-gx,1.,-gz));vW=p;vS=f.y;vR=utslag(uv).x;
#ifdef UTE
p.y=bunn(uv);
#endif
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const TOPP_F = `precision highp float;varying vec3 vW,vN;varying vec2 vQ;varying float vS,vR;${FELLES}${STOY}
uniform float uTid,uTynt,uTett,uKlar,uSikt,uSmaa,uGlans,uSkum,uSkala,uRygg,uGrums,uFart,uTone,uToneH,uStrom,uLuft;uniform vec4 uLand;uniform float uUte;uniform vec3 uBunnF;uniform vec3 uGrunn,uDypt,uSol,uTopp,uHor,uGrumsF,uRyggF;uniform vec2 uGrumsX;
vec3 tone(float q,float s){return q>0.?mix(vec3(.95,.30,.06),vec3(.74,.035,.03),smoothstep(.2,1.,s)):mix(vec3(.05,.24,.66),vec3(.008,.045,.36),smoothstep(.15,.9,s));}
float krus(vec2 q,float pi){vec2 t=uTid*uFart*vec2(.9,.6);return sus(q*.07+t*.23)*(1.-smoothstep(5.,14.,pi))+.55*sus(q*.17-t*.31)*(1.-smoothstep(2.,6.,pi))+.3*sus(q*.41+t.yx*.5)*(1.-smoothstep(.8,2.4,pi))+.16*sus(q*.97-t*.8)*(1.-smoothstep(.35,1.1,pi));}
#include <common>
void main(){
  #ifdef SJO
  vec2 bo=teks(vQ,uBn),be=1./uBn;float d=-texture2D(uB,bo).r,re=1.;if(d<=0.)discard;{float a=texture2D(uB,bo-vec2(be.x,0.)).r-texture2D(uB,bo+vec2(be.x,0.)).r,b=texture2D(uB,bo-vec2(0.,be.y)).r-texture2D(uB,bo+vec2(0.,be.y)).r;re=1.+clamp((b*.5-a*.8)*.16,-.3,.34);}
  #else
  float d=vW.y-bunn(vQ);if(d<=0.)discard;
  #endif
  float skum=vS;
  #ifdef UTE
  float ute=-vQ.x*uR.z;d+=ute*.07;skum*=exp(-ute/26.);
  #endif
  vec2 p=vW.xz*uSkala-vec2(uStrom,0.);float pi=length(fwidth(p)),e=.9+pi;float b=krus(p,pi);vec2 g=vec2(b-krus(p+vec2(e,0.),pi),b-krus(p+vec2(0.,e),pi))/e*uSmaa*2.6*smoothstep(0.,1.2,d);
  vec3 N=normalize(vN+vec3(g.x,0.,g.y)),V=normalize(cameraPosition-vW),L=normalize(uSol);float nv=max(dot(N,V),0.),F=.02+.72*pow(1.-nv,4.5);
  vec3 R=reflect(-V,N),himmel=mix(uHor,uTopp,smoothstep(0.,.75,R.y));float sp=pow(max(dot(normalize(L+V),N),0.),160.)*uGlans;
  float k=1.-exp(-d/uKlar);vec3 c=mix(uGrunn,uDypt,k);
  #ifdef SJO
  c*=re;
  #endif
  float gr=uGrums*clamp(smoothstep(uGrumsX.x,uGrumsX.y,vW.x+70.*(sus(vW.xz*.018+uTid*.03)-.5))*(.82+.3*b),0.,1.);float la=uLand.z>0.?uLand.z*smoothstep(uLand.x,uLand.y,bunn(vQ)-uNiva+1.1*(sus(vW.xz*.09)-.5)):0.,ta=gr;gr=max(gr,la);c=mix(c,uGrumsF*(.8+.45*b),gr*.94);c*=.58+.52*max(dot(N,L),0.);c+=uRyggF*uRygg*clamp((vW.y-uNiva)*.09,-.1,1.)*(1.-.85*gr);float to=0.;if(uTone>0.){float q=vR/uToneH,s=pow(clamp(abs(q),0.,1.),.75);to=smoothstep(.04,.34,s-1.3*(1.-uTone));c=mix(c,tone(q,s)*(.66+.55*max(dot(N,L),0.)),to*.9);}
  float a=mix(uTynt,uTett,1.-exp(-d/uSikt));a=mix(a,.97,ta);a=mix(a,uLand.w*smoothstep(-.1,.8,d),la);a=mix(a,.96,to*.8);c=mix(c,himmel,F*(1.-.78*to));a=mix(a,1.,F);
  float sk=uSkum*(1.-smoothstep(.0,1.1,d+1.5*(b-.62)+.25*sin(uTid*.9+vW.z*.11)))*smoothstep(.0,.12,d);vec2 r=p*vec2(.62,1.);float g2=1.-smoothstep(.7,2.2,pi),s2=sus(r*.16+uTid*.12)*.5+sus(r*.52-uTid*.3)*.34+(sus(r*1.5+uTid*.5)*g2+.5*(1.-g2))*.16,s3=smoothstep(0.,.34,skum*1.42+s2*1.15-1.02);
  if(uLuft>0.&&skum>.05){vec2 q=p*vec2(.8,1.);float n=abs(sus(q*.1+uTid*vec2(.06,.04))-.5)+.6*abs(sus(q*.27-uTid*vec2(.1,.03))-.5)+.3*abs(sus(q*.7+uTid*.12)-.5)*g2;s3*=1.-uLuft*smoothstep(.1,.24,n)*smoothstep(.5,4.5,d+2.*(s2-.5));}
  sk=max(sk,s3*min(1.,skum*2.4));
  c=mix(c,mix(vec3(.97,.985,1.),mix(vec3(.66,.79,.85),uGrumsF*1.9,gr*.75),smoothstep(.62,.3,s2)*.8)*(.74+.3*max(dot(N,L),0.)),sk*.9);gl_FragColor=vec4(c+vec3(1.,.95,.84)*sp,clamp(a+sp+sk*.85,0.,1.));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #ifdef UTE
  gl_FragColor=vec4(mix(uBunnF,gl_FragColor.rgb,gl_FragColor.a),uUte*(1.-smoothstep(.5,1.,ute/(UTE*uR.z))));
  #endif
}`;
const SIDE_V = `attribute vec2 q;attribute float o;varying vec2 vQ;varying float vH,vD;varying vec3 vW;${FELLES}
void main(){vQ=q;float h=flate(q).x,b=min(bunn(q),h);vH=h-b;vD=o*vH;vec3 p=vec3(uR.x+q.x*uR.z,mix(h,b,o),uR.y+q.y*uR.w);vW=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p+position,1.);}`;
const SIDE_F = monster => `precision highp float;varying vec2 vQ;varying float vH,vD;varying vec3 vW;${FELLES}${STOY}
uniform float uTid,uDyp,uSideTett,uFast,uGrums,uTone,uToneH;uniform vec3 uA,uC,uGrumsF;uniform vec2 uGrumsX;
vec3 tone(float q,float s){return q>0.?mix(vec3(.95,.30,.06),vec3(.74,.035,.03),smoothstep(.2,1.,s)):mix(vec3(.05,.24,.66),vec3(.008,.045,.36),smoothstep(.15,.9,s));}
${monster ? monster.hode || '' : ''}
#include <common>
void main(){if(vH<.02)discard;float w=fwidth(vD);vec3 c=mix(uA,uC,1.-exp(-vD/uDyp*2.2));c*=.97+.06*sus(vec2(vW.x+vW.z,vW.y)*.05+uTid*.04);float a=uSideTett;
  float gr=uGrums*smoothstep(uGrumsX.x,uGrumsX.y,vW.x+70.*(sus(vW.xz*.018+uTid*.03)-.5));c=mix(c,uGrumsF*(.72+.2*sus(vW.xy*.12+uTid*.2)),gr*.9);a=mix(a,.96,gr);
  if(uTone>0.){float e=flate(vQ).x-uNiva,q=utslag(vQ).x/uToneH,s=pow(clamp(abs(q),0.,1.),.75),k=smoothstep(.04,.34,s-1.3*(1.-uTone))*exp(-max(0.,vD-max(0.,e))/9.);c=mix(c,tone(q,s),k*.82);}
  ${monster ? monster.kropp : ''}
  c*=uFast>.5?.78:1.;c=mix(c,vec3(.86,.96,1.),(1.-smoothstep(w*.9,w*2.3,vD))*.92);gl_FragColor=vec4(c,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** v: { x0, x1, z0, z1, nx, nz, bunn: felt, h: felt, niva, amp, dyp, farger … , land: [fra, til, hvor grumsete, hvor tett] for vann som skyller inn over land som ligger så høyt, luft: 0–1 (hvor mye vann som synes gjennom et bredt skumbelte, så det ikke ligner snø), kyst: felt (slår på SJO), monster: { hode, kropp, uniforms } } */
export class Vann {
  constructor(v) {
    const defines = v.kyst ? { SJO: 1 } : {};
    const { x0, x1, z0, z1, nx = 320, nz = 90 } = v; this.G = new THREE.Group(); const n = T => new THREE.Vector2(T.image.width, T.image.height);
    const U = this.U = { uTid: { value: 0 }, uH0: { value: v.h }, uH1: { value: v.h }, uHn: { value: n(v.h) }, uB: { value: v.bunn }, uBn: { value: n(v.bunn) }, uMix: { value: 0 }, uAmp: { value: v.amp ?? 1 }, uNiva: { value: v.niva ?? 0 }, uDef: { value: 0 }, uR: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) },
      uTett: { value: v.tett ?? .8 }, uTynt: { value: v.tynt ?? .12 }, uK: { value: v.kyst || null }, uKlar: { value: v.klar ?? 14 }, uSikt: { value: v.sikt ?? 10 }, uSmaa: { value: v.smaa ?? 1 }, uGlans: { value: v.glans ?? .9 }, uSkum: { value: v.skum ?? 1 }, uLuft: { value: v.luft ?? 0 }, uSkala: { value: v.skala ?? 1 }, uRygg: { value: v.rygg ?? 0 }, uGrums: { value: v.grums ?? 0 }, uLand: { value: new THREE.Vector4(...(v.land || [0, 1, 0, 0])) }, uFart: { value: v.fart ?? 1 }, uTone: { value: v.tone ?? 0 }, uStrom: { value: 0 }, uToneH: { value: v.toneH ?? 12 },
      uGrunn: { value: C(v.grunn || '#3fa7b5') }, uDypt: { value: C(v.dypt || '#0d3d66') }, uSol: { value: new THREE.Vector3(...(v.sol || [-.55, .62, .38])) }, uTopp: { value: C(v.topp || '#6fa6d2') }, uHor: { value: C(v.hor || '#d6e7ef') }, uGrumsF: { value: C(v.grumsF || '#6f5b40') }, uRyggF: { value: C(v.ryggF || '#7fd0dc') }, uGrumsX: { value: new THREE.Vector2(...(v.grumsX || [-1e4, -9e3])) },
      uDyp: { value: v.dyp || 60 }, uSideTett: { value: v.sideTett ?? .82 }, uA: { value: C(v.sideA || '#57aec9') }, uC: { value: C(v.sideB || '#0e426f') }, ...v.monster?.uniforms };
    const g = new THREE.BufferGeometry(), P = new Float32Array(nx * nz * 3), Q = new Float32Array(nx * nz * 2), I = new Uint32Array((nx - 1) * (nz - 1) * 6); for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { Q[2 * k] = i / (nx - 1); Q[2 * k + 1] = j / (nz - 1); } for (let j = 0, k = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + nx; I[k++] = a; I[k++] = b; I[k++] = a + 1; I[k++] = a + 1; I[k++] = b; I[k++] = b + 1; } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(Q, 2)); g.setIndex(new THREE.BufferAttribute(I, 1));
    this.topp = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines, uniforms: U, vertexShader: TOPP_V, fragmentShader: TOPP_F, transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.topp.frustumCulled = false; this.topp.renderOrder = 4; this.G.add(this.topp);
    const side = (k, q, ut, fast, orden) => { const g = new THREE.BufferGeometry(), p = new Float32Array(k * 6), Q = new Float32Array(k * 4), o = new Float32Array(k * 2), I = []; for (let i = 0; i < k; i++) { const [a, b] = q(i / (k - 1)); Q.set([a, b, a, b], 4 * i); o[2 * i + 1] = 1; p.set([...ut, ...ut], 6 * i); if (i < k - 1) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('q', new THREE.BufferAttribute(Q, 2)); g.setAttribute('o', new THREE.BufferAttribute(o, 1)); g.setIndex(I); const M = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines, uniforms: { ...U, uFast: { value: fast } }, vertexShader: SIDE_V, fragmentShader: SIDE_F(v.monster && !fast ? v.monster : null), transparent: true, depthWrite: false, side: THREE.DoubleSide })); M.frustumCulled = false; M.renderOrder = orden; this.G.add(M); return M; };
    this.foran = side(nx, u => [u, 1], [0, 0, .12], 0, 5); this.hoyre = side(nz, u => [1, u], [.12, 0, 0], 1, 3); this.venstre = side(nz, u => [0, u], [-.12, 0, 0], 1, 3); this.bak = side(nx, u => [u, 0], [0, 0, 0], 1, 2);
  }
  /** Havet fortsetter utenfor blokka til venstre, så den ikke slutter i en rett kant når man ser rett ned. Det ligger i bunnhøyde, så det også synes under det ytterste vannet. bunnfarge er [r, g, b] slik bunnen ser ut på skjermen, bredde er i blokklengder. Gir en funksjon som toner det inn og ut. */
  utenfor(bunnfarge, bredde = 1.5) {
    const g = new THREE.PlaneGeometry(1, 1, 30, 60), q = g.attributes.uv, U = this.topp.material.uniforms; for (let i = 0; i < q.count; i++) q.setXY(i, (q.getX(i) - 1) * bredde, q.getY(i) * 3 - 1); U.uUte = { value: 0 }; U.uBunnF = { value: new THREE.Vector3(...bunnfarge.map(v => v / 255)) };
    const M = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines: { ...this.topp.material.defines, UTE: bredde.toFixed(2) }, uniforms: U, vertexShader: TOPP_V, fragmentShader: TOPP_F, transparent: true, depthWrite: false, side: THREE.DoubleSide })); M.frustumCulled = false; M.renderOrder = 1; this.G.add(M);
    return a => { M.visible = a > .01; U.uUte.value = a; this.venstre.visible = a < .5; };
  }
  /** Glir mellom to bilder av vannflata. */
  flate(a, b = a, mix = 0) { const U = this.U; U.uH0.value = a; U.uH1.value = b; U.uMix.value = mix; U.uHn.value.set(a.image.width, a.image.height); }
  tid(t) { this.U.uTid.value = t; }
}
