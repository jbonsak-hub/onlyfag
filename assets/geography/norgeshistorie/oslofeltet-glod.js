/* Farger og småting som gløder, felles for scenene i Oslofeltet. */
import { THREE } from '../blokk3d/motor.js?v=3';
/* Fargen på smeltet stein: fra mørkerødt, via oransje, til gulhvitt */
export const GLO = `vec3 glo(float v){v=clamp(v,0.,1.25);return vec3(.62,.035,.002)*smoothstep(.03,.5,v)+vec3(1.15,.40,.03)*smoothstep(.25,.9,v)+vec3(.9,.75,.42)*smoothstep(.8,1.25,v);}`;
/** Glødende dråper med hale, og myke lysflekker. legg(fra, til, radius, varme, styrke) for hver. */
export class Striper {
  constructor(maks = 500) {
    this.maks = maks; this.n = 0; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const b = n => new THREE.InstancedBufferAttribute(new Float32Array(maks * n), n).setUsage(THREE.DynamicDrawUsage); g.setAttribute('a', this.A = b(3)); g.setAttribute('b', this.B = b(3)); g.setAttribute('v', this.V = b(3)); this.U = { uAsp: { value: 1 } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: `attribute vec3 a,b,v;uniform float uAsp;varying vec2 vU;varying vec3 vV;
      void main(){mat4 K=projectionMatrix*modelViewMatrix;vec4 P=K*vec4(b,1.),Q=K*vec4(a,1.);vec2 d=(P.xy/P.w-Q.xy/Q.w)*vec2(uAsp,1.);float l=length(d);d=l>1e-5?d/l:vec2(0.,1.);vec2 n=vec2(-d.y,d.x);float w=v.x*projectionMatrix[1][1]/P.w;vec4 C=position.y>0.?P:Q;C.xy+=(n*position.x*w+d*position.y*w)*vec2(1./uAsp,1.)*C.w;vU=position.xy;vV=vec3(1.+l/(2.*w),v.yz);gl_Position=C;}`, fragmentShader: `varying vec2 vU;varying vec3 vV;${GLO}
      void main(){vec2 u=vec2(vU.x,max(0.,abs(vU.y)*vV.x-(vV.x-1.)));float r=dot(u,u),a=exp(-r*3.4)-.033;if(a<=0.)discard;gl_FragColor=vec4(glo(vV.y*(.65+.5*a)),a*vV.z);
      #include <colorspace_fragment>
      }` })); this.m.frustumCulled = false; this.m.renderOrder = 7;
  }
  legg(a, b, r, varme, styrke = 1) { const i = this.n; if (i >= this.maks || styrke < .01) return; this.A.array.set(a, 3 * i); this.B.array.set(b, 3 * i); this.V.array[3 * i] = r; this.V.array[3 * i + 1] = varme; this.V.array[3 * i + 2] = styrke; this.n++; }
  ferdig(M) { this.U.uAsp.value = M.W / M.H; for (const a of [this.A, this.B, this.V]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 3); a.needsUpdate = true; } this.g.instanceCount = this.n; this.m.visible = this.n > 0; this.n = 0; }
}
