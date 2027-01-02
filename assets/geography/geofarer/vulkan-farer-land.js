/* Felles for landskapene i denne delen: hav som speiler himmelen, skygge fra skyene, dis mot horisonten, og lys og himmel som glir jevnt fra dag til kveld. */
import * as THREE from '../romlab-vendor/three-0.165.0.module.min.js';
import { Blokk, STOY, bl, klem, myk } from '../blokk3d/blokk.js?v=3';
import { hentSted } from '../blokk3d/steder.js?v=3';
import { SKYGGE, himmel } from './vulkan-farer-sky.js?v=3';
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
export const verdier = P => ({ uTaake: { value: new THREE.Vector4(.7, .8, .88, .8) }, uTaakeD: { value: .0006 }, uSkyT: { value: P?.S || hvit }, uSkyA: { value: P?.sA || new THREE.Vector4() }, uSkyB: { value: P?.sB || new THREE.Vector4() }, uSkyS: { value: P ? 1 : 0 }, uHimF: { value: F('#9db9d0') }, uTidH: { value: 0 }, uSolH: { value: F('#fff') } });
let lappNr = 0;
/** GLSL: fargen på omlandet. w er bildet, v er stedet i det, og hv er hvor mye som er hav. */
const OMLAND = (farge, lys, hav) => `uniform vec3 uSolH;vec3 omlandet(vec4 w,vec2 v){vec3 c=w.rgb;float hv=${hav};${farge}c*=uSolH*mix(.34,1.,skySk(vW));{vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(V.y,0.,1.),4.);c=mix(c,uHimF,hv*(.05+.62*fr));}${lys}return iDis(c,vW);}`;
/** Legger til hav, skygge, dis og egne farger (GLSL der f er fargen, y høyden og vW stedet) i landskapet til en blokk.
    kant: { om, A, farge, lys, bredde } lar blokka gå over i omlandet ytterst. Der regnes begge fargene ut, og den siste blir helt lik omlandet, så man ikke ser hvor blokka slutter. */
export function lapp(b, U, { felles = '', farge = '', lys = '', hav = true, kant = null } = {}) {
  let KANT = '', BLAND = ''; if (kant) { const { A: { L, B }, om, bredde = 30 } = kant, n = v => v.toFixed(2); U = { ...U, uOmT: { value: om.bilde } }; felles += `uniform sampler2D uOmT;float kantAv(vec2 p){return min(min(${n(L / 2)}-abs(p.x),-p.y),p.y+${n(B)});}${OMLAND(kant.farge || '', kant.lys || '', om.hav)}`; KANT = `,${n(om.grov)}*(1.-smoothstep(4.,${n(bredde * 2.4)},kantAv(vW.xz)))`; BLAND = `{vec2 v=vec2(vW.x/${n(om.S)}+.5,.5-(vW.z+${n(B / 2)})/${n(om.S)});vec4 w=texture2D(uOmT,v);float k=smoothstep(0.,${n(bredde)},kantAv(vW.xz));if(k<1.)outgoingLight=mix(omlandet(w,v),outgoingLight,k);}`; }
  const f0 = b.landM.onBeforeCompile, nr = ++lappNr; b.landM.customProgramCacheKey = () => 'farer' + nr; /* ellers deler stedene samme ferdige program */ b.landM.onBeforeCompile = s => { f0(s); Object.assign(s.uniforms, U); s.fragmentShader = s.fragmentShader.replace('float gGlo;', 'float gGlo,gHav;' + FELLES + felles).replace('(vW.z-uRute.y)/uRute.w)', '(vW.z-uRute.y)/uRute.w)' + KANT)
    .replace('diffuseColor.rgb=f;', `gHav=${hav ? '1.-smoothstep(.006,.035,y)' : '0.'};${farge}diffuseColor.rgb=f;`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,gHav);')
    .replace('#include <clearcoat_normal_fragment_begin>', `if(gHav>0.){vec2 p=vW.xz;float pi=length(fwidth(p)),e=.5;vec2 t=vec2(uTidH*.6,uTidH*.35);float h0=sus(p*.55+t)+.5*sus(p*1.3-t*1.4),h1=sus((p+vec2(e,0.))*.55+t)+.5*sus((p+vec2(e,0.))*1.3-t*1.4),h2=sus((p+vec2(0.,e))*.55+t)+.5*sus((p+vec2(0.,e))*1.3-t*1.4);vec3 g=normalize(vec3((h0-h1)*.22,1.,(h0-h2)*.22)/vec3(1.+pi*2.,1.,1.+pi*2.));normal=normalize(mix(normal,(viewMatrix*vec4(g,0.)).xyz,gHav));}
      #include <clearcoat_normal_fragment_begin>`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + lys)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {float sk=skySk(vW);reflectedLight.directDiffuse*=sk;reflectedLight.directSpecular*=sk;reflectedLight.indirectDiffuse*=mix(.55,1.,sk);}`)
    .replace('#include <opaque_fragment>', `if(gHav>0.){vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(V.y,0.,1.),4.);outgoingLight=mix(outgoingLight,uHimF,gHav*(.05+.62*fr));}outgoingLight=iDis(outgoingLight,vW);${BLAND}
      #include <opaque_fragment>`); };
}
/** Omlandet får samme farger, skygge og dis som blokka. farge er GLSL der c er fargen og vW stedet. */
export function lappOmland(om, U, { felles = '', farge = '', lys = '' } = {}) {
  const { uA } = om.mesh.material.uniforms; om.mesh.material = new THREE.ShaderMaterial({ uniforms: { ...U, uA, uOmT: { value: om.bilde } }, transparent: true, side: THREE.DoubleSide, vertexShader: 'varying vec2 v;varying vec3 vW;void main(){v=uv;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}', fragmentShader: `varying vec2 v;varying vec3 vW;uniform sampler2D uOmT;uniform float uA;
    #include <common>
    ${FELLES}${felles}${OMLAND(farge, lys, om.hav)}
    void main(){float r=length(v-.5)*${(2 / om.speil).toFixed(3)};if(r>1.)discard;gl_FragColor=vec4(omlandet(texture2D(uOmT,v),v),uA*(1.-smoothstep(.72,1.,r)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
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
export function lagLys(M, Hi, U, { P } = {}) {
  return (v, til) => { const i = til ? 0 : klem(v | 0, 0, LYS.length - 2), u = til ? klem(v / til) : v - i, p = LYS[i], r = LYS[til || i + 1], tall = k => bl(p[k], r[k], u), tre = k => p[k].map((c, j) => bl(c, r[k][j], u)), fa = k => p[k].clone().lerp(r[k], u), midt = fa('midt'), topp = fa('topp'), S = fa('farge'), baand = (p.baand || F('#000')).clone().lerp(r.baand || F('#000'), u); M.lys({ az: tall('az'), el: tall('el'), styrke: tall('styrke'), farge: S, himmel: tall('himmel'), hf: fa('hf'), jf: fa('jf') }); Hi.sett(M, topp, midt, fa('sky'), fa('glod'), tre('d'), baand, bl(p.stj || 0, r.stj || 0, u)); if (U.uBaandF) { U.uBaandF.value.copy(baand); U.uBaandR.value.copy(M.sol.position).sub(M.sol.target.position).setY(0).normalize(); }
    const dis = tall('tett') * (1 - .95 * myk(28, 72, M.k.el)); // rett ned er det nesten ingen dis, så overgangen fra kartet blir jevn
    for (const q of P || []) { q.U.uHim.value.setRGB(...tre('him')); q.U.uJord.value.setRGB(...tre('jord')); q.U.uTaake.value.set(midt.r, midt.g, midt.b, tall('taake')); q.U.uTaakeD.value = dis; } U.uTaake.value.set(midt.r, midt.g, midt.b, tall('taake')); U.uTaakeD.value = dis; U.uHimF.value.copy(midt).lerp(topp, .5); const so = tall('styrke') * .32 * Math.sin(tall('el') * RAD), hi = tall('himmel'), h = fa('hf'); U.uSolH.value.setRGB(...['r', 'g', 'b'].map(k => S[k] * Math.max(0, so) + h[k] * hi * .318)); /* nøyaktig det lyset flat bakke får i blokka */ };
}
/** Skjær på noen få ruter blir bare mørke streker i havet. De tas bort. */
function utenSkjaer({ n: [n, m], H }, minst) { const sett = new Uint8Array(n * m), ko = new Int32Array(n * m); for (let s = 0; s < n * m; s++) { if (sett[s] || H[s] <= 0) continue; let a = 0, b = 1; ko[0] = s; sett[s] = 1; while (a < b) { const k = ko[a++], x = k % n; for (const q of [x ? k - 1 : -1, x < n - 1 ? k + 1 : -1, k - n, k + n]) if (q >= 0 && q < n * m && !sett[q] && H[q] > 0) { sett[q] = 1; ko[b++] = q; } } if (b < minst) for (let i = 0; i < b; i++) H[ko[i]] = 0; } }
/** Bildet og de pakkede høydene i data/<navn>.webp og .bin */
const hentFiler = navn => { const fil = e => new URL(`data/${navn}${e}?v=2`, import.meta.url).href; return Promise.all([new THREE.TextureLoader().loadAsync(fil('.webp')), fetch(fil('.bin')).then(async r => new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()))]); };
/** Jevne verdier mellom rutene i et høydekart på n ganger m ruter. u og v går fra 0 til 1, og rad 0 er bakerst. */
const mellom = (D, n, m) => (u, v) => { const a = klem(u, 0, 1) * (n - 1.001), c = klem(v, 0, 1) * (m - 1.001), p = a | 0, q = c | 0, f = a - p, g = c - q, i = q * n + p; return (D[i] * (1 - f) + D[i + 1] * f) * (1 - g) + (D[i + n] * (1 - f) + D[i + n + 1] * f) * g; };
/** Et sted som bare brukes her, pakket på samme måte som stedene i blokk3d/steder. o: { navn, lat, lon, l, b, n, retning } */
async function hentEget(o) { const [n, m] = o.n, k = n * m, [bilde, D] = await hentFiler(o.navn), H = new Float32Array(k); for (let j = 0, i = 0; j < m; j++) for (let x = 0, s = 0; x < n; x++, i++) H[i] = s = (s + (D[i] | D[i + k] << 8) << 16) >> 16; return { ...o, H, bilde, h: mellom(H, n, m) }; }
/** Omlandet med ekte høyder: et bilde og et grovt høydekart (data/<navn>.webp og .bin) over et større område rundt blokka. trinn er hvor mange meter hvert tall i høydekartet står for. Er det hav der, ligger det i alfakanalen: land er 1 og hav under .5. speil over 1 lar landet fortsette speilvendt så mange ganger lenger ut enn bildet rekker. Nettet begynner inne under blokka, følger kanten av den og blir grovere utover. */
async function hentRelieff(T, navn, K, hy, { trinn = 8, hav = true, speil = 1 } = {}) {
  const [bilde, D] = await hentFiler(navn), N = Math.sqrt(D.length), S = T.om * K, L = T.l * K, B = T.b * K, cz = -B / 2; bilde.colorSpace = THREE.SRGBColorSpace; bilde.anisotropy = 8; bilde.wrapS = bilde.wrapT = THREE.MirroredRepeatWrapping;
  for (let j = 0, i = 0; j < N; j++) for (let x = 0, s = 0; x < N; x++, i++) D[i] = s = s + D[i] & 255;
  const h = mellom(D, N, N), sp = a => 1 - Math.abs(Math.abs(a) % 2 - 1), H = (x, z) => h(sp(x / S + .5), sp((z - cz) / S + .5)) * trinn * hy;
  const n = mobil ? 340 : 680, m = mobil ? 34 : 62, W = n + 1, ut = S * speil / Math.min(L, B), e = speil > 1 ? 2.1 : 1.8, p = [], uv = [], I = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { let s = i / n * 2 * (L + B); const [px, pz] = s < L ? [-L / 2 + s, 0] : (s -= L) < B ? [L / 2, -s] : (s -= B) < L ? [L / 2 - s, -B] : [-L / 2, -B + s - L], q = j > 1 ? 1 + (ut - 1) * ((j - 2) / (m - 2)) ** e : j ? .984 : .9, x = px * q, z = cz + (pz - cz) * q; p.push(x, H(x, z) - (j > 1 ? 0 : j ? .05 : 14), z); uv.push(x / S + .5, .5 - (z - cz) / S); if (j && i) { const k = j * W + i; I.push(k - W - 1, k - 1, k - W, k - W, k - 1, k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); const M = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uA: { value: 1 } } })); M.renderOrder = -1; M.frustumCulled = false;
  return { mesh: M, bilde, S, H, speil, hav: hav ? 'smoothstep(.86,.56,w.a)' : '0.', grov: Math.log2(S / bilde.image.width / (L / T.bilde.image.width)), /* så mye grovere er bildet enn det på blokka */ vis(a, _, y = 0) { M.visible = a > .004; M.material.uniforms.uA.value = a; M.position.y = y; } };
}
/** Ekte terreng med alt dette på plass. navn er et sted i blokk3d/steder, eller et eget sted som i hentEget. ov er hvor mye høydene er forstørret. omland er navnet på filene med landet rundt, og om er valgene i hentRelieff. */
export async function terreng(navn, { L = 560, ov = 2, omland = '', om: valg, rute = 1, flat = true, hav = 0, kant = 0, skjaer = 0 } = {}) {
  const T = typeof navn === 'string' ? await hentSted(navn) : await hentEget(navn); if (skjaer) utenSkjaer(T, skjaer); const K = L / T.l, B = T.b * K, hy = K * ov / 1000, ned = (x, z) => { const u = klem(Math.min(L / 2 - Math.abs(x), -z, z + B) / kant, 0, 1); return u * u * (3 - 2 * u); }, om = omland ? await hentRelieff(T, omland, K, hy, valg) : null, // mot kanten går høyden over i den omlandet har, så det ikke blir stup. Landet holdes så vidt over det som males som hav
    H = (x, z) => { const h = T.h((x + L / 2) / L, 1 + z / B); if (flat && h <= 0) return hav; const n = kant ? ned(x, z) : 1; return n < 1 ? h * hy * n + (om ? om.H(x, z) + .06 * klem(h / 1.5) : hav) * (1 - n) : h * hy; }, a = T.retning * RAD, c = Math.cos(T.lat * RAD), f = mobil ? .55 : rute;
  const xz = (lat, lon) => { const o = (lon - T.lon) * 111.32 * c, n = (lat - T.lat) * 111.2; return [(o * Math.sin(a) + n * Math.cos(a)) * K, (o * Math.sin(a + Math.PI / 2) + n * Math.cos(a + Math.PI / 2)) * K - B / 2]; };
  const b = new Blokk({ l: L, b: B, dyp: 60, nx: Math.round(T.n[0] * f), nz: Math.round(T.n[1] * f), teppe: T.bilde, topp: H, lagene: [{ a: '#b59c84', b: '#8f7863', monster: 'lag', tett: 1.1 }, { a: '#b08a72', b: '#8a6a58', monster: 'gneis' }], lag: (x, s, t, ut) => { const h = ut[0][0]; ut[1][0] = h * .5 - 12 + 3 * Math.sin(x * .03); ut[2][0] = -1e4; ut[1][1] = ut[2][1] = x; } }); b.U.uSno.value = 900; b.U.uSkog.value = 0; if (kant) for (const k of ['foran', 'bak', 'hoyre', 'venstre']) b[k].visible = false;
  // Høydene som tekstur, så skyene legger seg mykt mot bakken
  const [n, m] = T.n, hT = new THREE.DataTexture(Uint16Array.from(T.H, v => THREE.DataUtils.toHalfFloat((flat && v < 0 ? 0 : v) * hy)), n, m, THREE.RedFormat, THREE.HalfFloatType); hT.minFilter = hT.magFilter = THREE.LinearFilter; hT.unpackAlignment = 1; hT.needsUpdate = true;
  return { T, K, B, L, H, hy, xz, b, om, grunn: { T: hT, x: -L / 2, z: -B, l: L, b: B }, blokk: { lat: T.lat, lon: T.lon, b: T.b, K, retning: T.retning } };
}
/** Et lavt skylag ute på havet, tegnet i fire høyder. Det er en åpning rundt (x, z) og foran. */
export function skylag(U, { x = 0, z = 0, aapen = 300, y = 5, mellom = 3.2 } = {}) {
  const G = new THREE.Group(), syn = G.syn = { value: 1 }; for (let i = 0; i < 4; i++) { const g = new THREE.CircleGeometry(4400, 72); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uI: { value: i / 3 }, uSyn: syn }, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `precision highp float;varying vec3 vW;uniform float uI,uSyn;${STOY}${FELLES}
    #include <common>
    void main(){vec2 p=vW.xz-vec2(${x.toFixed(1)},${z.toFixed(1)});float n=ru(p*.0062+vec2(uTidH*.004,3.))*.62+ru(p*.024+vec2(uTidH*.008,7.))*.38,aap=smoothstep(${aapen.toFixed(1)},${(aapen * 1.7).toFixed(1)},length(p)+300.*(n-.47))*smoothstep(70.,-130.,vW.z);
    float t=smoothstep(.30+.11*uI,.46+.11*uI,n*(.5+.5*aap))*aap;if(t<.01)discard;float l=clamp(.42+.48*uI+.9*(n-.47),0.,1.);vec3 c=mix(vec3(.42,.53,.68),vec3(1.,.97,.93),l);gl_FragColor=vec4(iDis(c,vW),t*.82*uSyn);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); m.position.y = y + mellom * i; m.renderOrder = 3 + i * .1; m.frustumCulled = false; G.add(m); } return G;
}
export { THREE, himmel };
