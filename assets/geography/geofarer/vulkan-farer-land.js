/* Felles for landskapene i denne delen: hav som speiler himmelen, skygge fra skyene, dis mot horisonten, og lys og himmel som glir jevnt fra dag til kveld. */
import * as THREE from '../romlab-vendor/three-0.165.0.module.min.js';
import { Blokk, STOY, bl, klem } from '../blokk3d/blokk.js?v=1';
import { hentOmland, hentSted } from '../blokk3d/steder.js?v=1';
import { SKYGGE, himmel } from './vulkan-farer-sky.js?v=1';
export const mobil = innerWidth < 700, RAD = Math.PI / 180, F = h => new THREE.Color(h);
/* Lyset: 0 vanlig dag, 1 mørk morgen under aska, 2 kveld, 3 måneskinn, 4 blå time rett før sola står opp */
export const LYS = [
  { az: -62, el: 33, styrke: 2.9, farge: F('#fff0da'), himmel: 1.05, hf: F('#cfe2f7'), jf: F('#6f6350'), topp: F('#1f5fa8'), midt: F('#c3d8e6'), sky: F('#ffffff'), glod: F('#ffe9c4'), d: [.5, .22, .25, .3], him: [.42, .53, .68], jord: [.2, .18, .13], tett: .00062, taake: .8 },
  { az: -58, el: 19, styrke: 4.3, farge: F('#ffe4cb'), himmel: .72, hf: F('#93a7c2'), jf: F('#54483e'), topp: F('#141a24'), midt: F('#7d8288'), sky: F('#2b2d33'), glod: F('#ffb56b'), d: [.8, .22, .7, .62], him: [.25, .29, .37], jord: [.14, .115, .09], tett: .0008, taake: .85 },
  { az: -95, el: 5, styrke: .9, farge: F('#ff9a66'), himmel: .5, hf: F('#5f7aa6'), jf: F('#2a2a33'), topp: F('#060d1f'), midt: F('#4b5a86'), sky: F('#1a2136'), glod: F('#ff8a50'), d: [.5, .4, .9, .3], him: [.1, .13, .2], jord: [.04, .04, .05], tett: .0007, taake: .8 },
  { az: -48, el: 42, styrke: 1.15, farge: F('#b9cdf2'), himmel: .62, hf: F('#6f86b4'), jf: F('#23262f'), topp: F('#050a18'), midt: F('#2a3a5c'), sky: F('#141c30'), glod: F('#8fa6d8'), d: [.5, .3, .12, .35], him: [.12, .15, .23], jord: [.04, .04, .05], tett: .0006, taake: .8 },
  { az: 126, el: -4, styrke: .12, farge: F('#ffb48a'), himmel: .62, hf: F('#5f86d0'), jf: F('#1b2030'), topp: F('#071f5c'), midt: F('#4672c0'), sky: F('#7f92c4'), glod: F('#ff9a5a'), d: [.25, .2, .12, .8], him: [.1, .13, .2], jord: [.04, .04, .05], tett: .00055, taake: .9, baand: F('#ff8240'), stj: .7 },
];
export const FELLES = `uniform vec4 uTaake;uniform float uTaakeD,uTidH;uniform vec3 uHimF;${SKYGGE.u}${SKYGGE.f}
vec3 iDis(vec3 c,vec3 p){float d=distance(cameraPosition,p);return mix(c,uTaake.rgb,(1.-exp(-pow(d*uTaakeD,2.)))*uTaake.a);}`;
const hvit = (() => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; })();
/** Verdiene som deles av landet, omlandet og skyene. P er skyene som kaster skygge, hvis det er noen. */
export const verdier = P => ({ uTaake: { value: new THREE.Vector4(.7, .8, .88, .8) }, uTaakeD: { value: .0006 }, uSkyT: { value: P?.S || hvit }, uSkyA: { value: P?.sA || new THREE.Vector4() }, uSkyB: { value: P?.sB || new THREE.Vector4() }, uSkyS: { value: P ? 1 : 0 }, uHimF: { value: F('#9db9d0') }, uTidH: { value: 0 } });
let lappNr = 0;
/** Legger til hav, skygge, dis og egne farger (GLSL der f er fargen, y høyden og vW stedet) i landskapet til en blokk. */
export function lapp(b, U, { felles = '', farge = '', lys = '', hav = true } = {}) {
  const f0 = b.landM.onBeforeCompile, nr = ++lappNr; b.landM.customProgramCacheKey = () => 'farer' + nr; /* ellers deler stedene samme ferdige program */ b.landM.onBeforeCompile = s => { f0(s); Object.assign(s.uniforms, U); s.fragmentShader = s.fragmentShader.replace('float gGlo;', 'float gGlo,gHav;' + FELLES + felles)
    .replace('diffuseColor.rgb=f;', `gHav=${hav ? '1.-smoothstep(.006,.035,y)' : '0.'};${farge}diffuseColor.rgb=f;`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,gHav);')
    .replace('#include <clearcoat_normal_fragment_begin>', `if(gHav>0.){vec2 p=vW.xz;float pi=length(fwidth(p)),e=.5;vec2 t=vec2(uTidH*.6,uTidH*.35);float h0=sus(p*.55+t)+.5*sus(p*1.3-t*1.4),h1=sus((p+vec2(e,0.))*.55+t)+.5*sus((p+vec2(e,0.))*1.3-t*1.4),h2=sus((p+vec2(0.,e))*.55+t)+.5*sus((p+vec2(0.,e))*1.3-t*1.4);vec3 g=normalize(vec3((h0-h1)*.22,1.,(h0-h2)*.22)/vec3(1.+pi*2.,1.,1.+pi*2.));normal=normalize(mix(normal,(viewMatrix*vec4(g,0.)).xyz,gHav));}
      #include <clearcoat_normal_fragment_begin>`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + lys)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {float sk=skySk(vW);reflectedLight.directDiffuse*=sk;reflectedLight.directSpecular*=sk;reflectedLight.indirectDiffuse*=mix(.55,1.,sk);}`)
    .replace('#include <opaque_fragment>', `if(gHav>0.){vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(V.y,0.,1.),4.);outgoingLight=mix(outgoingLight,uHimF,gHav*(.05+.62*fr));}outgoingLight=iDis(outgoingLight,vW);
      #include <opaque_fragment>`); };
}
/** Omlandet får samme farger, skygge og dis som blokka. farge er GLSL der c er fargen og vW stedet. */
export function lappOmland(om, U, { felles = '', farge = '', lys = '' } = {}) {
  const o = om.mesh.material; Object.assign(o.uniforms, U, { uSolH: { value: F('#fff') } }); o.uniforms.uHull.value.multiplyScalar(.945); // litt overlapp, ellers vises skjøten som en stiplet strek
  o.vertexShader = 'varying vec2 v;varying vec3 vW;void main(){v=uv;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}';
  o.fragmentShader = o.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform vec3 uSolH;${FELLES}${felles}`).replace('vec3 c=texture2D(uT,v).rgb;', `vec3 c=texture2D(uT,v).rgb;float hv=smoothstep(1.15,1.7,(c.b+.008)/(c.r+.008));${farge}c*=uSolH*mix(.34,1.,skySk(vW));{vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(V.y,0.,1.),4.);c=mix(c,uHimF,hv*(.05+.62*fr));}${lys}c=iDis(c,vW);`).replace('#include <colorspace_fragment>', '#include <tonemapping_fragment>\n#include <colorspace_fragment>'); return o;
}
/** Åpent hav rundt ei øy, med samme farge, bølger og dis som havet i de andre landskapene. */
export function havflate(U, r = 5200) {
  const g = new THREE.CircleGeometry(r, 64); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uSolD: { value: new THREE.Vector3(-.6, .5, .5) }, uSolG: { value: F('#fff') } }, vertexShader: 'varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `precision highp float;varying vec3 vW;uniform vec3 uSolD,uSolG;${STOY}${FELLES}
    #include <common>
    void main(){vec2 p=vW.xz;float pi=length(fwidth(p)),e=.5;vec2 t=vec2(uTidH*.6,uTidH*.35);float h0=sus(p*.55+t)+.5*sus(p*1.3-t*1.4),h1=sus((p+vec2(e,0.))*.55+t)+.5*sus((p+vec2(e,0.))*1.3-t*1.4),h2=sus((p+vec2(0.,e))*.55+t)+.5*sus((p+vec2(0.,e))*1.3-t*1.4);vec3 N=normalize(vec3((h0-h1)*.3,1.,(h0-h2)*.3)/vec3(1.+pi*2.,1.,1.+pi*2.)),V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(dot(N,V),0.,1.),4.);
    vec3 c=vec3(.012,.055,.085)*(1.1+.5*ru(p*.02));c=mix(c,uHimF,.06+.62*fr);c+=uSolG*pow(max(dot(reflect(-uSolD,N),V),0.),60.)*.35;gl_FragColor=vec4(iDis(c*mix(1.,skySk(vW),.5),vW),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); m.renderOrder = -2; return m;
}
/** Setter sola, himmelen og disen. v er et tall i LYS, og mellomverdier gir en jevn overgang. */
export function lagLys(M, Hi, U, { P, om } = {}) {
  return v => { const i = klem(v | 0, 0, LYS.length - 2), u = v - i, p = LYS[i], r = LYS[i + 1], tall = k => bl(p[k], r[k], u), tre = k => p[k].map((c, j) => bl(c, r[k][j], u)), fa = k => p[k].clone().lerp(r[k], u), midt = fa('midt'), topp = fa('topp'), S = fa('farge'), baand = (p.baand || F('#000')).clone().lerp(r.baand || F('#000'), u); M.lys({ az: tall('az'), el: tall('el'), styrke: tall('styrke'), farge: S, himmel: tall('himmel'), hf: fa('hf'), jf: fa('jf') }); Hi.sett(M, topp, midt, fa('sky'), fa('glod'), tre('d'), baand, bl(p.stj || 0, r.stj || 0, u)); if (U.uBaandF) { U.uBaandF.value.copy(baand); U.uBaandR.value.copy(M.sol.position).sub(M.sol.target.position).setY(0).normalize(); }
    for (const q of P || []) { q.U.uHim.value.setRGB(...tre('him')); q.U.uJord.value.setRGB(...tre('jord')); q.U.uTaake.value.set(midt.r, midt.g, midt.b, tall('taake')); q.U.uTaakeD.value = tall('tett'); } U.uTaake.value.set(midt.r, midt.g, midt.b, tall('taake')); U.uTaakeD.value = tall('tett'); U.uHimF.value.copy(midt).lerp(topp, .5); if (om) om.uniforms.uSolH.value.copy(S).multiplyScalar(tall('styrke') * .32 * Math.sin(tall('el') * RAD) + tall('himmel') * .3); };
}
/** Ekte terreng med alt dette på plass. ov er hvor mye høydene er forstørret. */
export async function terreng(navn, { L = 560, ov = 2, omland = false, rute = 1, flat = true, hav = 0, kant = 0 } = {}) {
  const T = await hentSted(navn), K = L / T.l, B = T.b * K, hy = K * ov / 1000, ned = (x, z) => { const u = klem(Math.min(L / 2 - Math.abs(x), -z, z + B) / kant, 0, 1); return u * u * (3 - 2 * u); }, // landet senkes mot kanten, så det går over i omlandet uten stup
    H = (x, z) => { const h = T.h((x + L / 2) / L, 1 + z / B); return flat && h <= 0 ? hav : h * hy * (kant ? ned(x, z) : 1); }, om = omland ? await hentOmland(T, navn, K) : null, a = T.retning * RAD, c = Math.cos(T.lat * RAD), f = mobil ? .55 : rute;
  const xz = (lat, lon) => { const o = (lon - T.lon) * 111.32 * c, n = (lat - T.lat) * 111.2; return [(o * Math.sin(a) + n * Math.cos(a)) * K, (o * Math.sin(a + Math.PI / 2) + n * Math.cos(a + Math.PI / 2)) * K - B / 2]; };
  const b = new Blokk({ l: L, b: B, dyp: 60, nx: Math.round(T.n[0] * f), nz: Math.round(T.n[1] * f), teppe: T.bilde, topp: H, lagene: [{ a: '#b59c84', b: '#8f7863', monster: 'lag', tett: 1.1 }, { a: '#b08a72', b: '#8a6a58', monster: 'gneis' }], lag: (x, s, t, ut) => { const h = ut[0][0]; ut[1][0] = h * .5 - 12 + 3 * Math.sin(x * .03); ut[2][0] = -1e4; ut[1][1] = ut[2][1] = x; } }); b.U.uSno.value = 900; b.U.uSkog.value = 0; if (kant) for (const k of ['foran', 'bak', 'hoyre', 'venstre']) b[k].visible = false;
  // Høydene som tekstur, så skyene legger seg mykt mot bakken
  const [n, m] = T.n, hT = new THREE.DataTexture(Uint16Array.from(T.H, v => THREE.DataUtils.toHalfFloat((flat && v < 0 ? 0 : v) * hy)), n, m, THREE.RedFormat, THREE.HalfFloatType); hT.minFilter = hT.magFilter = THREE.LinearFilter; hT.unpackAlignment = 1; hT.needsUpdate = true;
  return { T, K, B, L, H, hy, xz, b, om, grunn: { T: hT, x: -L / 2, z: -B, l: L, b: B }, blokk: { lat: T.lat, lon: T.lon, b: T.b, K, retning: T.retning } };
}
export { THREE, himmel };
