/* Vesuv i ekte terreng: ringene, steinene, lavaen, askesøyla og den pyroklastiske strømmen. Høydene er tegnet dobbelt så store som de er. */
import * as THREE from '../romlab-vendor/three-0.165.0.module.min.js';
import { Blokk, bl, klem, myk, ru, rutenett } from '../blokk3d/blokk.js?v=1';
import { hentOmland, hentSted } from '../blokk3d/steder.js?v=1';
import { Puff, SKYGGE, fro, himmel } from './vulkan-farer-sky.js?v=1';
export const mobil = innerWidth < 700; const L = 560, OV = 2, RAD = Math.PI / 180, { sin, cos, sqrt, exp, hypot, max, min, PI } = Math;
const F = h => new THREE.Color(h), blF = (a, b, u) => a.clone().lerp(b, u);
/* Lyset: 0 vanlig dag, 1 mørk morgen under aska, 2 kveld */
const LYS = [
  { az: -62, el: 33, styrke: 2.9, farge: F('#fff0da'), himmel: 1.05, hf: F('#cfe2f7'), jf: F('#6f6350'), topp: F('#1f5fa8'), midt: F('#c3d8e6'), sky: F('#ffffff'), glod: F('#ffe9c4'), d: [.5, .22, .25, .3], him: [.42, .53, .68], jord: [.2, .18, .13], tett: .00062, taake: .8 },
  { az: -58, el: 19, styrke: 4.3, farge: F('#ffe4cb'), himmel: .72, hf: F('#93a7c2'), jf: F('#54483e'), topp: F('#141a24'), midt: F('#7d8288'), sky: F('#2b2d33'), glod: F('#ffb56b'), d: [.8, .22, .7, .62], him: [.25, .29, .37], jord: [.14, .115, .09], tett: .0008, taake: .85 },
  { az: -95, el: 5, styrke: .9, farge: F('#ff9a66'), himmel: .5, hf: F('#5f7aa6'), jf: F('#2a2a33'), topp: F('#060d1f'), midt: F('#4b5a86'), sky: F('#1a2136'), glod: F('#ff8a50'), d: [.5, .4, .9, .3], him: [.1, .13, .2], jord: [.04, .04, .05], tett: .0007, taake: .8 },
];
export async function vesuv(M) {
  const T = await hentSted('vesuv'), K = L / T.l, B = T.b * K, om = await hentOmland(T, 'vesuv', K), G = new THREE.Group(), hy = K * OV / 1000, H = (x, z) => T.h((x + L / 2) / L, 1 + z / B) * hy;
  const a = T.retning * RAD, xz = (lat, lon) => { const o = (lon - T.lon) * 111.32 * cos(T.lat * RAD), n = (lat - T.lat) * 111.2; return [(o * sin(a) + n * cos(a)) * K, (o * sin(a + PI / 2) + n * cos(a + PI / 2)) * K - B / 2]; }, C = xz(40.8213, 14.426), cy = H(...C);
  const sted = { pompeii: xz(40.7505, 14.489), herculaneum: xz(40.806, 14.348), napoli: xz(40.846, 14.262), stabiae: xz(40.703, 14.498) };
  const b = new Blokk({ l: L, b: B, dyp: 60, nx: mobil ? 200 : 369, nz: mobil ? 150 : 289, teppe: T.bilde, topp: H, lagene: [{ a: '#b59c84', b: '#8f7863', monster: 'lag', tett: 1.1 }, { a: '#b08a72', b: '#8a6a58', monster: 'gneis' }], lag: (x, s, t, ut) => { const h = ut[0][0]; ut[1][0] = h * .5 - 12 + 3 * sin(x * .03); ut[2][0] = -1e4; ut[1][1] = ut[2][1] = x; } });
  b.U.uSno.value = 900; b.U.uSkog.value = 0; G.add(b.G, om.mesh);
  // Høydene som tekstur, så skyene legger seg mykt mot bakken
  const [n, m] = T.n, hT = new THREE.DataTexture(Uint16Array.from(T.H, v => THREE.DataUtils.toHalfFloat(v * hy)), n, m, THREE.RedFormat, THREE.HalfFloatType); hT.minFilter = hT.magFilter = THREE.LinearFilter; hT.unpackAlignment = 1; hT.needsUpdate = true;
  const P = await Puff.lag({ maks: mobil ? 1600 : 3000, felt: { x: 0, y: 30, z: -B * .5, r: 300 }, grunn: { T: hT, x: -L / 2, z: -B, l: L, b: B } }); G.add(P.m); const Hi = himmel(); G.add(Hi.m);

  /* ---- Den pyroklastiske strømmen: først banene nedover det ekte terrenget. Kilometer og minutter. ---- */
  const hel = (x, z, e = .22) => [(T.h((x + e * K + L / 2) / L, 1 + z / B) - T.h((x - e * K + L / 2) / L, 1 + z / B)) / (2000 * e), (T.h((x + L / 2) / L, 1 + (z + e * K) / B) - T.h((x + L / 2) / L, 1 + (z - e * K) / B)) / (2000 * e)], DT = .05, TM = 9, NB = mobil ? 130 : 240, NT = TM / DT + 1 | 0;
  const baner = Array.from({ length: NB }, (_, i) => { // vinkel 0 er rett mot den som ser
    const q = (i + .5) / NB * 2 - 1, v = PI * (q * .62 + .38 * q * q * q), r0 = (.25 + .5 * fro(i + 5)) * K; let x = C[0] + sin(v) * r0, z = C[1] + cos(v) * r0, kraft = .72 + .62 * ru(v * 3.1 + 20, 5.5), vx = sin(v) * 3 * kraft, vz = cos(v) * 3 * kraft, D = new Float32Array(NT * 3), s = 0; const mot = (fro(i * 3.3 + 1) - .5) * .8;
    const ut = 9.6 + 3.6 * exp(-(((v - 1.35) / .55) ** 2)) - .8 * exp(-(((v + 1.1) / .5) ** 2)) + 2.4 * (ru(v * 3.1 + 20, 5.5) - .5) * 2;
    for (let k = 0; k < NT; k++) { D[3 * k] = x; D[3 * k + 1] = z; D[3 * k + 2] = s; const [gx, gz] = hel(x, z), rx = x - C[0], rz = z - C[1], r = hypot(rx, rz) || 1, skyv = 3.3 * kraft * exp(-r / K / 5), f = hypot(vx, vz), br = .62 * f + .25 + 14 * myk(ut - 2.4, ut + .6, r / K); let ax = -gx * 38 + rx / r * skyv - vx * br, az = -gz * 38 + rz / r * skyv - vz * br; const sv = mot * 1.3 * sin(k * .11 + i); ax += -vz * sv; az += vx * sv; vx += ax * DT; vz += az * DT; x += vx * K * DT; z += vz * K * DT; s += hypot(vx, vz) * DT; }
    return { D, v }; });
  const paaBane = (D, t, ut) => { const k = klem(t / DT, 0, NT - 1.01), i = k | 0, u = k - i, j = 3 * i; ut[0] = D[j] * (1 - u) + D[j + 3] * u; ut[1] = D[j + 1] * (1 - u) + D[j + 4] * u; ut[2] = D[j + 2] * (1 - u) + D[j + 5] * u; ut[3] = (D[j + 3] - D[j]) / DT; ut[4] = (D[j + 4] - D[j + 1]) / DT; return ut; };
  // Hver dott følger bakken en stund og løfter seg så: fart, høyde og størrelse videre er gitt av hvor den slapp taket
  const q = [0, 0, 0, 0, 0], ND = mobil ? 760 : 1700, dotter = Array.from({ length: ND }, (_, i) => { const front = i < ND * .26, B0 = baner[(front ? i * 7.3 + fro(i) * 3 : fro(i * 1.3 + 50) * NB) % NB | 0], f = fro(i + 900), e = front ? .03 + .32 * f * f : 2.9 * fro(i * 2.1 + 7) ** 1.9, lop = front ? 20 : .22 + 4.2 * fro(i * 1.9 + 31) ** 1.1; paaBane(B0.D, lop, q); return { D: B0.D, e, lop, front, x: q[0], z: q[1], s: q[2], vx: q[3], vz: q[4], a: fro(i + 11), b: fro(i + 222), c: fro(i + 3333), sky: front ? i % 6 : fro(i + 77) < .9 ? i * 5 % 6 : 6 + i % 2 }; });
  const strom = t => { if (t <= 0) return; for (const o of dotter) { const u = t - o.e; if (u <= 0) continue; const W = u - o.lop; paaBane(o.D, u, q); const g = o.front ? 1 : .8 + .5 * o.a; let x, z, y, r, dekk, tone, tynn, rot;
      const r0 = (3.4 + .8 * min(q[2], 11)) * (o.front ? .85 + .35 * o.a : g);
      if (W <= 0) { x = q[0]; z = q[1]; const f = hypot(q[3], q[4]) / K; r = r0; y = r * (.42 + .5 * o.b) + (o.front ? 0 : r * .5 * o.c); tone = .2 + .16 * o.b; tynn = .04 + .3 * o.c * o.c; dekk = myk(0, .12, u); rot = o.a * 6.28 - (q[3] > 0 ? 1 : -1) * q[2] * 1.1; y += H(x, z); if (o.front) { const e = u - 6.2; dekk *= 1 - myk(0, 2.6, e); } }
      else { const w = 1 - exp(-W * 1.5), R = 1 + 1.15 * (1 - exp(-W * .9)) + .22 * W; x = o.x + o.vx * .5 * w + 3.5 * W; z = o.z + o.vz * .5 * w; r = (3.4 + .8 * min(o.s, 11)) * g * R; y = H(x, z) + r * .6 + (10 + 26 * o.b) * (1 - exp(-W * .75)) * (.55 + .09 * o.s) + W * 3.4 * o.b; tone = .28 + .14 * o.b + .42 * (1 - exp(-W * .8)); tynn = .08 + .32 * o.c + .4 * myk(1.6, 4.6, W); dekk = 1 - myk(2.2, 5.4, W); rot = o.a * 6.28 + (o.c - .5) * W * .7; }
      P.legg(x, y, z, r, dekk, tone, 0, rot, o.sky, tynn); } };
  /* ---- Søyla som faller sammen: dotter som kastes opp, mister farten og velter ned igjen på alle kanter ---- */
  const fontene = (t, st) => { if (st <= .01) return; const N = mobil ? 190 : 420; for (let i = 0; i < N; i++) { const a = fro(i + 1.5), c = fro(i + 77.5), d = fro(i * 2.7 + 9), opp = i % 2 < 1, liv = opp ? .62 : .85 + .3 * d, f = t / liv + a, u = f - Math.floor(f), nr = Math.floor(f), v = fro(i * 5.1 + nr * 13.7) * 6.283; if (c > st) continue; let R, y, r, tone = .2 + .12 * d;
      if (opp) { R = (4 + 17 * u) * sqrt(c); y = cy + 150 * (1 - (1 - u) ** 1.5); r = 6.5 + 17 * u; tone = .1 + .25 * u; } else { const top = 58 + 46 * d, g = u < .3 ? 1 - (1 - u / .3) ** 2 : 1 - ((u - .3) / .7) ** 2; R = 6 + 7 * myk(0, .3, u) + (10 + 14 * c) * max(0, u - .2) ** 1.3 * 1.6; y = cy * (u < .3 ? 1 : 0) + top * g * (u < .3 ? .9 : 1); r = 5 + 5 * u + 3 * c; }
      const x = C[0] + sin(v) * R, z = C[1] + cos(v) * R; P.legg(x, max(y, H(x, z) + r * .55), z, r, myk(0, .06, u) * (1 - myk(.88, 1, u)), tone, 0, v + u * 2, i % 6, .08); } };

  /* ---- Det som legges oppå landskapet: ringer, aske, skygge, hav og dis ---- */
  const U = { uRm: { value: new THREE.Vector4(C[0], C[1], K, 0) }, uRa: { value: new THREE.Vector4(0, 0, 0, 0) }, uRod: { value: 0 }, uTaake: { value: new THREE.Vector4(.7, .8, .88, .8) }, uTaakeD: { value: .0006 }, uSkyT: { value: P.S }, uSkyA: { value: P.sA }, uSkyB: { value: P.sB }, uSkyS: { value: 1 }, uHimF: { value: F('#9db9d0') }, uGraa: { value: 1 }, uBy: { value: 0 }, uTidH: { value: 0 } };
  const FELLES = `uniform vec4 uRm,uRa,uTaake;uniform float uRod,uTaakeD,uGraa,uBy,uTidH;uniform vec3 uHimF;${SKYGGE.u}${SKYGGE.f}
    vec3 landfarge(vec3 c,float st){float by=clamp((c.r-c.g*.93)*9.,0.,1.)*uGraa;vec3 aaker=mix(vec3(.105,.135,.045),vec3(.21,.19,.085),st);return mix(c,aaker*(.65+.7*st),by*.8)*vec3(1.08,1.04,.92);}
    vec3 iDis(vec3 c,vec3 p){float d=distance(cameraPosition,p);return mix(c,uTaake.rgb,(1.-exp(-pow(d*uTaakeD,2.)))*uTaake.a);}
    float ring(float r,float R,float w){return 1.-smoothstep(w*.5,w*.5+fwidth(r)*1.2,abs(r-R));}
    vec3 ringer(vec3 c,vec2 p){float r=length(p-uRm.xy)/uRm.z,w=.07+fwidth(r)*1.1;c=mix(c,vec3(.72,.05,.02),uRod*.34*(1.-smoothstep(4.9,5.,r)));float a=max(ring(r,5.,w)*uRa.x,ring(r,15.,w)*uRa.y),m=max(ring(r,5.,w*2.2)*uRa.x,ring(r,15.,w*2.2)*uRa.y);c=mix(c,c*.35,m*.6);return mix(c,vec3(1.),a);}`;
  const f0 = b.landM.onBeforeCompile; b.landM.onBeforeCompile = s => { f0(s); Object.assign(s.uniforms, U); s.fragmentShader = s.fragmentShader.replace('float gGlo;', 'float gGlo,gHav;' + FELLES)
    .replace('diffuseColor.rgb=f;', `gHav=1.-smoothstep(.006,.035,y);f=mix(landfarge(f,n2),vec3(.012,.055,.085),gHav);f=ringer(f,vW.xz);diffuseColor.rgb=f;`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,gHav);')
    .replace('#include <clearcoat_normal_fragment_begin>', `if(gHav>0.){vec2 p=vW.xz;float pi=length(fwidth(p)),e=.5;vec2 t=vec2(uTidH*.6,uTidH*.35);float h0=sus(p*.55+t)+.5*sus(p*1.3-t*1.4),h1=sus((p+vec2(e,0.))*.55+t)+.5*sus((p+vec2(e,0.))*1.3-t*1.4),h2=sus((p+vec2(0.,e))*.55+t)+.5*sus((p+vec2(0.,e))*1.3-t*1.4);vec3 g=normalize(vec3((h0-h1)*.22,1.,(h0-h2)*.22)/vec3(1.+pi*2.,1.,1.+pi*2.));normal=normalize(mix(normal,(viewMatrix*vec4(g,0.)).xyz,gHav));}
      #include <clearcoat_normal_fragment_begin>`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {float sk=skySk(vW);reflectedLight.directDiffuse*=sk;reflectedLight.directSpecular*=sk;reflectedLight.indirectDiffuse*=mix(.55,1.,sk);}`)
    .replace('#include <opaque_fragment>', `if(gHav>0.){vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(V.y,0.,1.),4.);outgoingLight=mix(outgoingLight,uHimF,gHav*(.05+.62*fr));}outgoingLight=iDis(outgoingLight,vW);
      #include <opaque_fragment>`); };
  { const o = om.mesh.material; Object.assign(o.uniforms, U, { uSolH: { value: F('#fff') } }); o.vertexShader = 'varying vec2 v;varying vec3 vW;void main(){v=uv;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}'; o.fragmentShader = o.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform vec3 uSolH;${FELLES}`).replace('vec3 c=texture2D(uT,v).rgb;', 'vec3 c=texture2D(uT,v).rgb;float hv=smoothstep(.0,.16,c.b-c.r);c=mix(landfarge(c,.5),vec3(.012,.055,.085),hv);c=ringer(c,vW.xz);c*=uSolH*skySk(vW);{vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(V.y,0.,1.),4.);c=mix(c,uHimF,hv*(.05+.62*fr));}c=iDis(c,vW);').replace('#include <colorspace_fragment>', '#include <tonemapping_fragment>\n#include <colorspace_fragment>'); }

  /* ---- Lyset og himmelen ---- */
  const lys = v => { const i = min(LYS.length - 2, v | 0), u = v - i, p = LYS[i], r = LYS[i + 1], tall = k => bl(p[k], r[k], u), tre = k => p[k].map((c, j) => bl(c, r[k][j], u)), fa = k => blF(p[k], r[k], u), midt = fa('midt'); M.lys({ az: tall('az'), el: tall('el'), styrke: tall('styrke'), farge: fa('farge'), himmel: tall('himmel'), hf: fa('hf'), jf: fa('jf') });
    const topp = fa('topp'); Hi.sett(M, topp, midt, fa('sky'), fa('glod'), tre('d'));
    P.U.uHim.value.setRGB(...tre('him')); P.U.uJord.value.setRGB(...tre('jord')); for (const t of [U.uTaake, P.U.uTaake]) t.value.set(midt.r, midt.g, midt.b, tall('taake')); U.uTaakeD.value = P.U.uTaakeD.value = tall('tett'); U.uHimF.value.copy(midt).lerp(topp, .5); const S = fa('farge'); om.mesh.material.uniforms.uSolH.value.copy(S).multiplyScalar(tall('styrke') * .32 * sin(tall('el') * RAD) + tall('himmel') * .3); };
  let sist = null;
  return { G, b, K, B, T, C, cy, H, xz, sted, baner, paaBane, P, om, pos: (x, z, o = 2) => [x, H(x, z) + o, z], blokk: { lat: T.lat, lon: T.lon, b: T.b, K, retning: T.retning },
    oppdater(S, t) { M.skyggefelt(250, 0, 0, -B * .5); lys(S.fLys); om.vis(S.fOm, 0, -.02); b.oppdater({ a: 1 }, 0); U.uTidH.value = t; U.uRa.value.set(S.fR5, S.fR15, 0, 0); U.uRod.value = S.fRod; U.uGraa.value = S.fGammel;
      fontene(S.fMin, S.fFall); strom(S.fMin); P.ferdig(M); } };
}
