/* Det som hører til den høye askesøyla over Vesuv: forhenget av pimpstein som faller ned over Pompeii, og en målestrek med kilometer og et passasjerfly til sammenligning. */
import { THREE } from './vulkan-farer-land.js?v=3';
const { min, max } = Math, FARGE = '#0f2537';
/** Forhenget: sju flater bak hverandre, med striper som siger nedover og skrår med vinden. topp er høyden på undersiden av skya. */
export function forheng({ x0 = 2, x1 = 330, z = -222, topp = 318 } = {}) {
  const N = 7, U = { uT: { value: 0 }, uA: { value: 0 }, uF: { value: new THREE.Color('#605d5b') } }, P = [], V = [], I = []; for (let i = 0; i < N; i++) { const s = (i / (N - 1) - .5) * 2, b = (x1 - x0) * (1 - .28 * s * s), a = x0 + 14 * s * s, e = P.length / 3; P.push(a, -2, z + s * 62, a + b, -2, z + s * 62, a + b, topp, z + s * 62, a, topp, z + s * 62); V.push(0, 0, i, 1, 0, i, 1, 1, i, 0, 1, i); I.push(e, e + 1, e + 2, e, e + 2, e + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('v', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec3 v;varying vec3 w;void main(){w=v;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec3 w;uniform float uT,uA;uniform vec3 uF;
    float k(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float s(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(k(i),k(i+vec2(1,0)),f.x),mix(k(i+vec2(0,1)),k(i+vec2(1,1)),f.x),f.y);}
    void main(){float y=w.y,x=w.x-.10*(1.-y),n=w.z*17.3,a=s(vec2(x*7.+n,y*1.1+uT*.10)),b=s(vec2(x*19.+n,y*1.9+uT*.17)),c=s(vec2(x*52.-n,y*3.2+uT*.26));
    float f=.40*a+.34*b+.26*c,d=smoothstep(.0,.13,x)*(1.-smoothstep(.36,.9+.1*a,x+.06*(1.-y)))*(1.-smoothstep(.80,1.,y+.06*a));d*=smoothstep(-.02,.10,y-(1.-uA*1.16)+.12*(a-.5));d*=mix(.9,1.,y);
    float q=d*smoothstep(.16,.72,f)*.40;if(q<.004)discard;gl_FragColor=vec4(uF*(.72+.5*c)*(1.25-.45*smoothstep(0.,.6,x)),q);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; return { m, vis(a, t) { m.visible = a > .01; U.uA.value = a; U.uT.value = t; } };
}
/** Målestreken: én strek for hver tiende kilometer, og et fly i 11 kilometers høyde. */
export function linjal({ x = -92, z = -236, km, hoy = 30, fly = 11 }) {
  const G = new THREE.Group(), q = [], rute = (a, b, c, d) => q.push(a, b, 0, c, b, 0, c, d, 0, a, b, 0, c, d, 0, a, d, 0), h = hoy * km, yf = fly * km; rute(-1, 0, 1, h); for (let i = 0; i <= hoy; i += 10) rute(-9, i * km - 1, 9, i * km + 1); for (let i = 5; i < hoy; i += 10) rute(-5, i * km - .8, 5, i * km + .8); for (let u = 10; u < 62; u += 8) rute(u, yf - .7, u + 4.6, yf + .7);
  const mat = new THREE.MeshBasicMaterial({ color: FARGE, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); G.add(new THREE.Mesh(g, mat));
  // Flyet sett fra siden
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const k = c.getContext('2d'); k.fillStyle = FARGE; k.beginPath(); k.moveTo(250, 57); k.bezierCurveTo(238, 44, 222, 41, 198, 41); k.lineTo(58, 41); k.lineTo(30, 10); k.lineTo(10, 10); k.lineTo(24, 46); k.bezierCurveTo(30, 62, 52, 67, 80, 67); k.lineTo(214, 67); k.bezierCurveTo(232, 67, 244, 64, 250, 57); k.fill(); k.beginPath(); k.moveTo(146, 56); k.lineTo(92, 90); k.lineTo(76, 90); k.lineTo(106, 56); k.fill(); k.beginPath(); k.roundRect(118, 68, 26, 11, 5); k.fill(); k.fillStyle = '#dbe9f2'; for (let i = 0; i < 12; i++) k.fillRect(72 + i * 10.6, 48, 4.6, 5); k.beginPath(); k.moveTo(218, 47); k.lineTo(229, 49); k.lineTo(233, 53); k.lineTo(218, 53); k.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const mf = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), f = new THREE.Mesh(new THREE.PlaneGeometry(44, 16.5), mf); f.position.set(-34, yf, 0); G.add(f); G.position.set(x, 0, z); for (const e of G.children) { e.renderOrder = 9; e.frustumCulled = false; } G.visible = false;
  return { G, topp: [x, h + 6, z], fly: [x - 34, yf - 11, z], vis(a) { G.visible = a > .01; mat.opacity = min(1, a) * .9; mf.opacity = max(0, min(1, a * 1.5 - .5)); } };
}
