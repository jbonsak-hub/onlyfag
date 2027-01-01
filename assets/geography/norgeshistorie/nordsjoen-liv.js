/* Det som lever, synker og stiger i Nordsjøen: vannet i snittet med lys og mørke, plankton som dør og daler ned, og dråper av olje. */
import { klem, STOY } from '../blokk3d/blokk.js?v=1';
import { THREE } from '../blokk3d/motor.js?v=1';
import { fro } from '../blokk3d/roeyk.js?v=1';
const C = h => new THREE.Color(h), SLUTT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';

/** Vannet i snittet: lyst øverst og helt mørkt i dypet når mork er 1. Små fnugg daler ned når sno er over 0. */
export function vannsnitt(b) {
  const m = b.vM, U = { uTid: b.tid, uMork: { value: 0 }, uSno: { value: 0 }, uTett: { value: .84 }, uA: { value: C('#7ccbd6') }, uB: { value: C('#1f6f96') }, uM1: { value: C('#4fb4c6') }, uM2: { value: C('#12557a') }, uM3: { value: C('#06111d') } }; m.uniforms = U;
  m.vertexShader = 'attribute float hoy;varying float vD;varying vec3 vP;void main(){vD=hoy;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  m.fragmentShader = `precision highp float;varying float vD;varying vec3 vP;uniform float uTid,uMork,uSno,uTett;uniform vec3 uA,uB,uM1,uM2,uM3;${STOY}
  #include <common>
  float fnugg(vec2 p,float q,float fart,float r){p.y+=uTid*fart;p.x+=sin(p.y*.3+q)*.5;vec2 g=p/q,i=floor(g),h=fract(g)-.5,o=(vec2(kast(i+3.1),kast(i+7.7))-.5)*.72;return step(.38,kast(i))*(1.-smoothstep(r*.35,r,length(h-o)))*(.45+.55*kast(i+1.3));}
  void main(){float y=max(-vP.y,0.),x=vP.x+vP.z*.7,w=fwidth(vD);vec3 c=mix(uA,uB,clamp(y/34.,0.,1.));
    if(uMork>0.){vec3 k=mix(uM1,uM2,smoothstep(0.,15.,y));k=mix(k,uM3,smoothstep(9.,27.,y+1.6*sin(x*.06+uTid*.15)));float s=ru(vec2((x+y*.42)*.075+uTid*.015,uTid*.05+3.));k+=vec3(.20,.34,.30)*smoothstep(.5,.78,s)*exp(-y*.11);
      if(uSno>0.){float f=fnugg(vP.xy,2.6,1.5,.11)+.8*fnugg(vP.xy+40.,1.7,1.05,.1)+.6*fnugg(vP.xy+90.,1.05,.7,.1);k+=vec3(.62,.60,.50)*f*uSno*smoothstep(2.,12.,y)*.55;}c=mix(c,k,uMork);}
    c=mix(c,vec3(.85,.96,1.),1.-smoothstep(w,w*2.4,vD));gl_FragColor=vec4(c,mix(uTett,.985,uMork*smoothstep(1.,14.,y)));
  ${SLUTT}
  }`; m.needsUpdate = true; return U;
}

/** Plankton som svever i lyset, dør og daler ned til bunnen. Alt regnes ut i skjermkortet. */
export class Plankton {
  constructor(b, maks = 1500) {
    const g = new THREE.InstancedBufferGeometry(), A = new Float32Array(maks * 4), E = new Float32Array(maks * 4); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (let i = 0; i < maks; i++) { const q = fro(i + 3), midt = i % 5 < 3; A[4 * i] = midt ? -92 + 156 * q : -278 + 556 * q; A[4 * i + 1] = fro(i * 1.7 + 9); A[4 * i + 2] = .5 + 3.2 * fro(i * 2.3 + 1); A[4 * i + 3] = fro(i * 3.1 + 5); E[4 * i] = i % 7 ? .26 + .36 * fro(i + 71) ** 2 : .75 + .5 * fro(i + 13); E[4 * i + 1] = fro(i * 5.3 + 2); E[4 * i + 2] = fro(i + 501); E[4 * i + 3] = .7 + .6 * fro(i + 91); }
    g.setAttribute('sted', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('egen', new THREE.InstancedBufferAttribute(E, 4)); const u = b.Us; this.U = { uLag: u.uLag, uN: u.uN, uX0: u.uX0, uX1: u.uX1, uTid: b.tid, uMengde: { value: 0 }, uFall: { value: 0 } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, vertexShader: `precision highp sampler2D;attribute vec4 sted,egen;uniform sampler2D uLag;uniform float uN,uX0,uX1,uTid,uMengde,uFall;varying vec2 vU;varying vec4 vI;varying float vA;
      void main(){float f=fract(sted.y+uTid/(15.*egen.w)),x=sted.x,a=egen.z*6.283,dod=smoothstep(.40,.47,f)*uFall,s=clamp((f-.44)/.53,0.,1.)*uFall;x+=sin(uTid*.45*egen.w+a)*1.5*(1.-s)+sin(s*13.+a)*1.1*dod;
        float k=clamp((x-uX0)/(uX1-uX0),0.,1.)*(uN-1.),bunn=texelFetch(uLag,ivec2(int(k),0),0).x,y0=-2.2-sted.w*sted.w*10.5,y=mix(y0+sin(uTid*.7*egen.w+a*3.)*.7,bunn+.25,s);
        vI=vec4(egen.y,egen.z,dod,0.);vA=uMengde*smoothstep(5.,13.,-bunn)*smoothstep(0.,.05,f)*(1.-smoothstep(.965,1.,f))*mix(1.,.9,dod)*step(bunn+.1,y);float v=a+uTid*.3*(egen.z-.5)+s*3.,c=cos(v),q=sin(v);vU=position.xy;vec4 p=modelViewMatrix*vec4(x,y,sted.z,1.);p.xy+=mat2(c,q,-q,c)*position.xy*egen.x*mix(1.15,1.45,dod);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `precision highp float;varying vec2 vU;varying vec4 vI;varying float vA;${STOY}
      #include <common>
      void main(){if(vA<.01)discard;float r=length(vU),n=ru(vU*1.5+vI.y*40.);vec3 l=vI.x<.55?mix(vec3(.25,.62,.10),vec3(.70,.90,.28),vI.y):vI.x<.8?vec3(1.,.90,.55):vec3(1.,.62,.42);float a=mix(1.-smoothstep(.45,.75,r),(1.-smoothstep(.25,.85,r+.75*(n-.47)))*.85,vI.z);gl_FragColor=vec4(mix(l*(1.1-.5*r),vec3(.80,.74,.60)*(.62+.5*n),vI.z),a*vA);
      ${SLUTT}
      }` })); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false;
  }
  sett(mengde, fall) { this.m.visible = mengde > .01; this.U.uMengde.value = mengde; this.U.uFall.value = fall; }
}

/** Blanke dråper. Legg til med legg(x, y, z, radius, dekk, gass) i hvert bilde, og avslutt med ferdig(). */
export class Draaper {
  constructor(maks = 400) { this.maks = maks; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('sted', this.P = new THREE.InstancedBufferAttribute(new Float32Array(maks * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('egen', this.E = new THREE.InstancedBufferAttribute(new Float32Array(maks * 2), 2).setUsage(THREE.DynamicDrawUsage)); this.n = 0;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 sted;attribute vec2 egen;varying vec2 vU,vE;void main(){vU=position.xy;vE=egen;vec4 p=modelViewMatrix*vec4(sted.xyz,1.);p.xy+=position.xy*sted.w*1.15;gl_Position=projectionMatrix*p;}', fragmentShader: `precision highp float;varying vec2 vU,vE;
      #include <common>
      void main(){vec2 u=vU*1.15;u.x*=1.+.34*max(0.,u.y);float r=length(u),e=fwidth(r)*1.2;float a=1.-smoothstep(1.-e,1.,r);if(a<.01)discard;float l=clamp(dot(vec3(u,sqrt(max(0.,1.-r*r))),normalize(vec3(-.5,.65,.6))),0.,1.),h=pow(l,16.);vec3 o=mix(vec3(.07,.022,.004),vec3(.78,.27,.03),smoothstep(.1,.95,l)*.9);o+=vec3(.9,.42,.08)*pow(clamp(1.-length(u-vec2(.3,-.42))*1.3,0.,1.),2.)*.8;o+=vec3(1.,.92,.75)*h*.95;vec3 g=mix(vec3(.98,.80,.66),vec3(1.,.96,.92),l);float ga=mix(.35,.95,smoothstep(.55,.95,r));gl_FragColor=vec4(mix(o,g+h,vE.y),a*vE.x*mix(1.,ga,vE.y));
      ${SLUTT}
      }` })); this.m.frustumCulled = false; this.m.renderOrder = 8; }
  legg(x, y, z, r, dekk = 1, gass = 0) { const i = this.n; if (i >= this.maks || dekk < .01) return; this.P.array.set([x, y, z, r], 4 * i); this.E.array[2 * i] = klem(dekk); this.E.array[2 * i + 1] = gass; this.n++; }
  ferdig() { this.g.instanceCount = this.n; this.m.visible = this.n > 0; if (this.n) this.P.needsUpdate = this.E.needsUpdate = true; this.n = 0; }
}
