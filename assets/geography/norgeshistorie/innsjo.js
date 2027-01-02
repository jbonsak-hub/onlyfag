/* Innsjøer og store elver oppå landskapet. Maska er laget av scripts/norgeshistorie/innsjoer.py: hvitt er vann.
   Høydedataene har ikke dyp i innsjøene, så uten maska ser de ut som tørre groper når havet har trukket seg tilbake. */
import * as THREE from '../romlab-vendor/three-0.165.0.module.min.js';
const bytt = (s, a, b) => { if (!s.includes(a)) console.warn('Fant ikke linja i landskapet:', a.slice(0, 40)); return s.replace(a, b); };
/** Gir { styrke, farge }: styrke.value 0–1 er hvor tydelig vannet er. Ligger innsjøen under havet, går fargen gradvis over i havets. */
export async function innsjoer(b, navn, farge) {
  const T = await new THREE.TextureLoader().loadAsync(new URL(`data/${navn}-vann.png?v=1`, import.meta.url).href); T.flipY = false; T.anisotropy = 8; T.needsUpdate = true;
  const U = { uVann: { value: T }, uVannA: { value: 1 }, uVannF: { value: new THREE.Color(farge) } }, M = b.landM, foer = M.onBeforeCompile;
  M.onBeforeCompile = (s, r) => { foer(s, r); Object.assign(s.uniforms, U); let f = s.fragmentShader;
    f = bytt(f, 'float gGlo;', 'float gGlo,gVann;uniform sampler2D uVann;uniform float uVannA;uniform vec3 uVannF;');
    f = bytt(f, 'gGlo=vAux.w;', `gVann=texture2D(uVann,vec2((vW.x-uRute.x)/uRute.z,(vW.z-uRute.y)/uRute.w)).r*uVannA*(dy>0.?exp(-dy/uKlar):1.);
        f=mix(f,uVannF*(.93+.14*sus(vW.xz*vec2(.16,.42)+vec2(uTid*.12,uTid*.2)))*(1.-uMork),gVann);gGlo=vAux.w;`);
    s.fragmentShader = bytt(f, '(dy>0.?.25:1.)', '(dy>0.?.25:1.-.9*gVann)'); };
  M.customProgramCacheKey = () => 'vann'; return { styrke: U.uVannA, farge: U.uVannF };
}
