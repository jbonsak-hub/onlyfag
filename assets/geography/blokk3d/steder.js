/* Henter ekte terreng og satellittbilde til en blokk. Se scripts/geofarer/utsnitt.py. */
import * as THREE from '../romlab-vendor/three-0.165.0.module.min.js';
import { klem } from './blokk.js?v=1';
const fil = f => new URL('steder/' + f, import.meta.url); let liste;
const pakkUt = async r => new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
/** { h(u, v): meter over havet, bilde: tekstur, l, b, lat, lon, retning }. u går fra 0 til 1 langs blokka, v fra 0 bakerst til 1 foran. */
export async function hentSted(navn, { bilde = true } = {}) {
  liste ??= fetch(fil('steder.json')).then(r => r.json()); const o = (await liste)[navn], [n, m] = o.n;
  const [b, B] = await Promise.all([fetch(fil(navn + '.bin')).then(r => { if (!r.ok) throw Error('Terrenget kunne ikke hentes'); return pakkUt(r); }), bilde ? new THREE.TextureLoader().loadAsync(fil(navn + '.webp').href) : null]);
  const H = new Float32Array(n * m), k = n * m; for (let j = 0, i = 0; j < m; j++) { let s = 0; for (let x = 0; x < n; x++, i++) { s = (s + (b[i] | b[i + k] << 8) << 16) >> 16; H[i] = s; } }
  return { ...o, H, bilde: B, h: (u, v) => { const a = klem(u, 0, 1) * (n - 1), c = klem(v, 0, 1) * (m - 1), p = Math.min(n - 2, a | 0), q = Math.min(m - 2, c | 0), f = a - p, g = c - q, i = q * n + p; return (H[i] * (1 - f) + H[i + 1] * f) * (1 - g) + (H[i + n] * (1 - f) + H[i + n + 1] * f) * g; } };
}
/** Landet rundt blokka som et flatt bilde. Det ligger der når man ser rett ned, og tones bort når blokka vippes opp.
    vidde: hvor mye lenger ut enn bildet flaten går. Der fortsetter fargene fra kanten av bildet, uten detaljer. */
export async function hentOmland(o, navn, K, { vidde = 1 } = {}) {
  const T = await new THREE.TextureLoader().loadAsync(fil(navn + '-om.webp').href); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const S = o.om * K, B = o.b * K, L = o.l * K;
  const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: T }, uA: { value: 1 }, uMork: { value: 0 }, uV: { value: vidde }, uHull: { value: new THREE.Vector4(L / S / 2, B / S / 2, 0, 0) } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D uT;uniform float uA,uMork,uV;uniform vec4 uHull;
    #include <common>
    void main(){vec2 w=(v-.5)*uV+.5,q=abs(w-.5);if(q.x<uHull.x&&q.y<uHull.y)discard;float r=length(v-.5)*2.;vec3 c=texture2D(uT,w).rgb;if(uV>1.)c=mix(c,textureLod(uT,clamp(w,.05,.95),5.5).rgb,smoothstep(.8,.99,max(q.x,q.y)*2.));gl_FragColor=vec4(c*(1.-uMork),uA*(1.-smoothstep(.72,1.,r)));
    #include <colorspace_fragment>
    }` });
  const g = new THREE.PlaneGeometry(S * vidde, S * vidde); g.rotateX(-Math.PI / 2); const M = new THREE.Mesh(g, m); M.position.set(0, 0, -B / 2); M.renderOrder = -1; return { mesh: M, vis(a, mork = 0, y = 0) { M.visible = a > .004; m.uniforms.uA.value = a; m.uniforms.uMork.value = mork; M.position.y = y; } };
}
