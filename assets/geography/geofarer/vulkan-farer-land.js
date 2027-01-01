/* Felles for landskapene i denne delen: hav som speiler himmelen, skygge fra skyene, dis mot horisonten, og lys og himmel som glir jevnt fra dag til kveld. */
import * as THREE from '../romlab-vendor/three-0.165.0.module.min.js';
import { Blokk, STOY, bl, klem, myk, ru } from '../blokk3d/blokk.js?v=1';
import { hentOmland, hentSted } from '../blokk3d/steder.js?v=1';
import { SKYGGE, himmel } from './vulkan-farer-sky.js?v=1';
export const mobil = innerWidth < 700, RAD = Math.PI / 180, F = h => new THREE.Color(h);
/* Lyset: 0 vanlig dag, 1 mørk morgen under aska, 2 kveld, 3 måneskinn, 4 blå time rett før sola står opp, 5 klar, kald dag */
export const LYS = [
  { az: -62, el: 33, styrke: 2.9, farge: F('#fff0da'), himmel: 1.05, hf: F('#cfe2f7'), jf: F('#6f6350'), topp: F('#1f5fa8'), midt: F('#c3d8e6'), sky: F('#ffffff'), glod: F('#ffe9c4'), d: [.5, .22, .25, .3], him: [.42, .53, .68], jord: [.2, .18, .13], tett: .00062, taake: .8 },
  { az: -66, el: 22, styrke: 3.1, farge: F('#ffe4cb'), himmel: .72, hf: F('#93a7c2'), jf: F('#54483e'), topp: F('#141a24'), midt: F('#7d8288'), sky: F('#2b2d33'), glod: F('#ffb56b'), d: [.8, .22, .7, .62], him: [.25, .29, .37], jord: [.14, .115, .09], tett: .0008, taake: .85 },
  { az: -95, el: 5, styrke: .9, farge: F('#ff9a66'), himmel: .5, hf: F('#5f7aa6'), jf: F('#2a2a33'), topp: F('#060d1f'), midt: F('#4b5a86'), sky: F('#1a2136'), glod: F('#ff8a50'), d: [.5, .4, .9, .3], him: [.1, .13, .2], jord: [.04, .04, .05], tett: .0007, taake: .8 },
  { az: -112, el: 27, styrke: 2.7, farge: F('#c4d6f8'), himmel: .72, hf: F('#6f8cc4'), jf: F('#1b2130'), topp: F('#040816'), midt: F('#31466e'), sky: F('#141c30'), glod: F('#8fa6d8'), d: [.5, .3, .12, .3], him: [.12, .15, .23], jord: [.04, .04, .05], tett: .00078, taake: .92, stj: 1 },
  { az: 126, el: -4, styrke: .12, farge: F('#ffb48a'), himmel: .62, hf: F('#5f86d0'), jf: F('#1b2030'), topp: F('#071f5c'), midt: F('#4672c0'), sky: F('#7f92c4'), glod: F('#ff9a5a'), d: [.25, .2, .12, .8], him: [.1, .13, .2], jord: [.04, .04, .05], tett: .00055, taake: .9, baand: F('#ff8240'), stj: .7 },
  { az: -74, el: 23, styrke: 3.5, farge: F('#ffeccf'), himmel: .78, hf: F('#a4c6f0'), jf: F('#586a7c'), topp: F('#1a5cae'), midt: F('#b4d2ea'), sky: F('#ffffff'), glod: F('#ffe6c0'), d: [.3, .2, .3, .42], him: [.4, .52, .7], jord: [.2, .22, .25], tett: .0005, taake: 1 },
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
export function lappOmland(om, U, { felles = '', farge = '', lys = '', fyll = '' } = {}) {
  const { uT, uA, uHull } = om.mesh.material.uniforms; uHull.value.multiplyScalar(.945); // litt overlapp, ellers vises skjøten som en stiplet strek
  if (fyll) { om.mesh.scale.set(5, 1, 5); farge = `c=mix(c,${fyll},smoothstep(1.3,2.6,length(v-.5)*2.));` + farge; } // utenfor bildet speiles det, så fjellene fortsetter, og lenger ute tar fyllfargen over
  return om.mesh.material = new THREE.ShaderMaterial({ uniforms: { ...U, uT, uA, uHull, uSolH: { value: F('#fff') } }, transparent: true, depthWrite: false, vertexShader: `varying vec2 v;varying vec3 vW;void main(){v=${fyll ? '(uv-.5)*5.+.5' : 'uv'};vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: `varying vec2 v;varying vec3 vW;uniform sampler2D uT;uniform float uA;uniform vec4 uHull;uniform vec3 uSolH;
    #include <common>
    ${FELLES}${felles}
    void main(){vec2 q=abs(v-.5);if(q.x<uHull.x&&q.y<uHull.y)discard;vec3 c=texture2D(uT,1.-abs(mod(v,2.)-1.)).rgb;float hv=smoothstep(1.15,1.7,(c.b+.008)/(c.r+.008));${farge}c*=uSolH*mix(.34,1.,skySk(vW));{vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(V.y,0.,1.),4.);c=mix(c,uHimF,hv*(.05+.62*fr));}${lys}c=iDis(c,vW);
    gl_FragColor=vec4(c,uA${fyll ? '' : '*(1.-smoothstep(.72,1.,length(v-.5)*2.))'});
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
}
/** Fjellene rundt blokka: høydene langs kanten fortsetter utover med nye rygger og synker sakte, farget med bildet av omlandet. Da har landskapet ingen kant. tone(x, z) retter opp at bildene er ulikt lyse. */
export function skjort(A, U, { til = 2.6, ringer = 20, felles = '', farge = '', tone = () => 1, rygg = .5 } = {}) {
  const { L, B, H, om } = A, S = om.mesh.geometry.parameters.width, cz = -B / 2, n = mobil ? 320 : 640, W = n + 1, p = [], uv = [], co = [], I = [];
  for (let j = 0; j <= ringer; j++) for (let i = 0; i <= n; i++) { let s = i / n * 2 * (L + B); const [px, pz] = s < L ? [-L / 2 + s, 0] : (s -= L) < B ? [L / 2, -s] : (s -= B) < L ? [L / 2 - s, -B] : [-L / 2, -B + s - L], q = 1 + (til - 1) * (j / ringer) ** 1.7, x = px * q, z = cz + (pz - cz) * q, h0 = H(px * .999, cz + (pz - cz) * .999), ry = 1 - Math.abs(2 * ru(x * .011 + 3.7, z * .011 + 1.3) - 1), h = (bl(h0, h0 * .5, klem((q - 1.05) / 1.2)) + rygg * h0 * (ry - .72) * klem((q - 1) * 5)) * (1 - myk(til - .9, til, q)), t = bl(tone(px, pz), 1.15, klem((q - 1) * 2.2));
    p.push(x, j ? h : h0 - .25, z); uv.push(x / S + .5, .5 - (z - cz) / S); co.push(t, t, t); if (j && i) { const k = j * W + i; I.push(k - W - 1, k - 1, k - W, k - W, k - 1, k); } }
  const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['uv', uv, 2], ['color', co, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i));
  const T = om.mesh.material.uniforms.uT.value, m = new THREE.MeshStandardMaterial({ map: T, roughness: 1, vertexColors: true }), nr = ++lappNr; m.customProgramCacheKey = () => 'skjort' + nr;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;' + FELLES + felles).replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 f=diffuseColor.rgb;${farge}diffuseColor.rgb=f;}`).replace('#include <opaque_fragment>', 'outgoingLight=iDis(outgoingLight,vW);\n#include <opaque_fragment>'); };
  m.side = THREE.DoubleSide; const M = new THREE.Mesh(g, m); M.frustumCulled = false; return M;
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
/** lys(v) går gjennom lysene i rekkefølge. lys(v, 3) går rett fra dag til nummer 3, uten å gå innom de andre. */
export function lagLys(M, Hi, U, { P, om } = {}) {
  return (v, til) => { const i = til ? 0 : klem(v | 0, 0, LYS.length - 2), u = til ? klem(v / til) : v - i, p = LYS[i], r = LYS[til || i + 1], tall = k => bl(p[k], r[k], u), tre = k => p[k].map((c, j) => bl(c, r[k][j], u)), fa = k => p[k].clone().lerp(r[k], u), midt = fa('midt'), topp = fa('topp'), S = fa('farge'), baand = (p.baand || F('#000')).clone().lerp(r.baand || F('#000'), u); M.lys({ az: tall('az'), el: tall('el'), styrke: tall('styrke'), farge: S, himmel: tall('himmel'), hf: fa('hf'), jf: fa('jf') }); Hi.sett(M, topp, midt, fa('sky'), fa('glod'), tre('d'), baand, bl(p.stj || 0, r.stj || 0, u)); if (U.uBaandF) { U.uBaandF.value.copy(baand); U.uBaandR.value.copy(M.sol.position).sub(M.sol.target.position).setY(0).normalize(); }
    const dis = tall('tett') * (1 - .95 * myk(28, 72, M.k.el)); // rett ned er det nesten ingen dis, så overgangen fra kartet blir jevn
    for (const q of P || []) { q.U.uHim.value.setRGB(...tre('him')); q.U.uJord.value.setRGB(...tre('jord')); q.U.uTaake.value.set(midt.r, midt.g, midt.b, tall('taake')); q.U.uTaakeD.value = dis; } U.uTaake.value.set(midt.r, midt.g, midt.b, tall('taake')); U.uTaakeD.value = dis; U.uHimF.value.copy(midt).lerp(topp, .5); if (om) om.uniforms.uSolH.value.copy(S).multiplyScalar(tall('styrke') * .32 * Math.sin(tall('el') * RAD) + tall('himmel') * .3); };
}
/** Beholder bare den største sammenhengende landflaten over en høyde. Resten er støy i målingene og blir hav. */
function storst(T, over) { const [n, m] = T.n, H = T.H, hvem = new Int32Array(n * m), ko = new Int32Array(n * m); let nr = 0, best = 0, mest = 0; for (let s = 0; s < n * m; s++) { if (hvem[s] || H[s] <= over) continue; let a = 0, b = 1; ko[0] = s; hvem[s] = ++nr; while (a < b) { const k = ko[a++], x = k % n; for (const q of [x ? k - 1 : -1, x < n - 1 ? k + 1 : -1, k - n, k + n]) if (q >= 0 && q < n * m && !hvem[q] && H[q] > over) { hvem[q] = nr; ko[b++] = q; } } if (b > mest) { mest = b; best = nr; } } for (let i = 0; i < n * m; i++) if (hvem[i] !== best) H[i] = 0;
  // Enkelte målinger er tårn av støy. De får samme høyde som midten av naboene, og kysten jevnes litt
  for (let g = 0; g < 2; g++) { const G = H.slice(), a = []; for (let y = 2; y < m - 2; y++) for (let x = 2; x < n - 2; x++) { const k = y * n + x, h = G[k]; if (h <= 0) continue; a.length = 0; for (let q = -2; q < 3; q++) for (let p = -2; p < 3; p++) a.push(G[k + q * n + p]); a.sort((u, v) => u - v); const midt = a[12]; if (Math.abs(h - midt) > 55) H[k] = midt; else if (h < 120) H[k] = (G[k] * 2 + G[k - 1] + G[k + 1] + G[k - n] + G[k + n]) / 6; } } }
/** Ekte terreng med alt dette på plass. ov er hvor mye høydene er forstørret. */
export async function terreng(navn, { L = 560, ov = 2, omland = false, rute = 1, flat = true, hav = 0, kant = 0, rens = 0 } = {}) {
  const T = await hentSted(navn); if (rens) storst(T, rens); const K = L / T.l, B = T.b * K, hy = K * ov / 1000, ned = (x, z) => { const u = klem(Math.min(L / 2 - Math.abs(x), -z, z + B) / kant, 0, 1); return u * u * (3 - 2 * u); }, // landet senkes mot kanten, så det går over i omlandet uten stup
    H = (x, z) => { const h = T.h((x + L / 2) / L, 1 + z / B); if (flat && h <= 0) return hav; const n = kant ? ned(x, z) : 1; return h * hy * n + hav * (1 - n); }, om = omland ? await hentOmland(T, navn, K) : null, a = T.retning * RAD, c = Math.cos(T.lat * RAD), f = mobil ? .55 : rute;
  const xz = (lat, lon) => { const o = (lon - T.lon) * 111.32 * c, n = (lat - T.lat) * 111.2; return [(o * Math.sin(a) + n * Math.cos(a)) * K, (o * Math.sin(a + Math.PI / 2) + n * Math.cos(a + Math.PI / 2)) * K - B / 2]; };
  const b = new Blokk({ l: L, b: B, dyp: 60, nx: Math.round(T.n[0] * f), nz: Math.round(T.n[1] * f), teppe: T.bilde, topp: H, lagene: [{ a: '#b59c84', b: '#8f7863', monster: 'lag', tett: 1.1 }, { a: '#b08a72', b: '#8a6a58', monster: 'gneis' }], lag: (x, s, t, ut) => { const h = ut[0][0]; ut[1][0] = h * .5 - 12 + 3 * Math.sin(x * .03); ut[2][0] = -1e4; ut[1][1] = ut[2][1] = x; } }); b.U.uSno.value = 900; b.U.uSkog.value = 0; if (kant) for (const k of ['foran', 'bak', 'hoyre', 'venstre']) b[k].visible = false;
  // Høydene som tekstur, så skyene legger seg mykt mot bakken
  const [n, m] = T.n, hT = new THREE.DataTexture(Uint16Array.from(T.H, v => THREE.DataUtils.toHalfFloat((flat && v < 0 ? 0 : v) * hy)), n, m, THREE.RedFormat, THREE.HalfFloatType); hT.minFilter = hT.magFilter = THREE.LinearFilter; hT.unpackAlignment = 1; hT.needsUpdate = true;
  return { T, K, B, L, H, hy, xz, b, om, grunn: { T: hT, x: -L / 2, z: -B, l: L, b: B }, blokk: { lat: T.lat, lon: T.lon, b: T.b, K, retning: T.retning } };
}
/** Et lavt skylag ute på havet, tegnet i fire høyder. Det er en åpning rundt (x, z) og foran. */
export function skylag(U, { z = 0, aapen = 300, y = 5, mellom = 3.2 } = {}) {
  const G = new THREE.Group(), syn = G.syn = { value: 1 }; for (let i = 0; i < 4; i++) { const g = new THREE.CircleGeometry(4400, 72); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uI: { value: i / 3 }, uSyn: syn }, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `precision highp float;varying vec3 vW;uniform float uI,uSyn;${STOY}${FELLES}
    #include <common>
    void main(){vec2 p=vW.xz-vec2(0.,${z.toFixed(1)});float n=ru(p*.0062+vec2(uTidH*.004,3.))*.62+ru(p*.024+vec2(uTidH*.008,7.))*.38,aap=smoothstep(${aapen.toFixed(1)},${(aapen * 1.7).toFixed(1)},length(p)+300.*(n-.47))*smoothstep(70.,-130.,vW.z);
    float t=smoothstep(.30+.11*uI,.46+.11*uI,n*(.5+.5*aap))*aap;if(t<.01)discard;float l=clamp(.42+.48*uI+.9*(n-.47),0.,1.);vec3 c=mix(vec3(.42,.53,.68),vec3(1.,.97,.93),l);gl_FragColor=vec4(iDis(c,vW),t*.82*uSyn);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); m.position.y = y + mellom * i; m.renderOrder = 3 + i * .1; m.frustumCulled = false; G.add(m); } return G;
}
export { THREE, himmel };
