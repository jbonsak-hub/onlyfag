/* Starten av oldtida: Norge langt mot sør på kloden, havet som flommer over sletta, og livet på havbunnen. */
import { Blokk, bl, klem, myk, ru, rutenett } from '../blokk3d/blokk.js?v=3';
import { THREE } from '../blokk3d/motor.js?v=3';
import { fro } from '../blokk3d/roeyk.js?v=3';
import { engang } from '../trinn/samle.js?v=3';
import { slette } from './slette.js?v=3';
import { lagDyr } from './dyr.js?v=3';
const mobil = innerWidth < 700, L = 560, B = 330;
/* Et stykke havbunn på omtrent ni meter: svart skifer, kalkstein med skall og grunnfjell nederst */
function bunn() {
  const N = [-L / 2, L / 2, -B, 0, mobil ? 180 : 280, mobil ? 90 : 150], form = rutenett((x, z) => 9 * (ru(x * .009, z * .012) - .5) + 2.2 * (ru(x * .05 + 4, z * .05) - .5) + .9 * (ru(x * .16, z * .16) - .5), ...N);
  const b = new Blokk({ l: L, b: B, dyp: 92, nx: N[4], nz: N[5], topp: (x, z) => form(x, z),
    lagene: [{ a: '#c9c3ae', b: '#9d9682', monster: 'kalk', tett: 1.5 }, { a: '#33343b', b: '#1c1d22', monster: 'skifer', kant: 1 }, { a: '#b98f83', b: '#8c6a66', monster: 'gneis', tett: .8, kant: 2 }],
    lag(x, s, t, ut) { const h = ut[0][0]; ut[1][0] = h - 21 - 3 * Math.sin(x * .013) * 0; ut[2][0] = -61 + 2.4 * Math.sin(x * .021) + 1.4 * Math.sin(x * .07); ut[3][0] = -1e4; for (let i = 1; i < 4; i++) ut[i][1] = x; },
    flate: { gress: '#c4b096', skog: '#c4b096', fjell: '#a89680', fjell2: '#85745f', sand: '#cdbb9f', bunn: '#b9a68c', klar: 9 } });
  b.U.uSkog.value = 0; b.U.uSno.value = 1e4; b.U.uSjo.value = -1e4; b.G.visible = false; return b;
}
/* Skall i kalksteinen, slik de ser ut når steinen er kappet: en lang kjegle delt i kamre */
function skall(b) {
  const n = 22, m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v;varying float l;void main(){v=uv;l=length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;varying vec2 v;varying float l;void main(){float y=abs(v.y-.5)*2.,r=v.x*.94,e=fwidth(y)*1.2,k=abs(fract(pow(v.x,.8)*l*.17)-.5),w=fwidth(v.x*l*.17);float a=1.-smoothstep(r-e,r,y);vec3 c=mix(vec3(.93,.90,.82),vec3(.70,.65,.55),y*.6);c=mix(c,vec3(.34,.31,.27),.75*(1.-smoothstep(.03,.03+w*1.6,k))*step(.1,v.x));c=mix(c,vec3(.34,.31,.27),.7*smoothstep(r-e*3.,r-e,y));gl_FragColor=vec4(pow(c,vec3(1.9)),a*.96);\n#include <colorspace_fragment>\n}' }), n), q = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const x = -266 + (i + .5 * fro(i + 9)) / n * 540, l = 16 + 34 * fro(i * 3 + 5) ** 1.4; q.position.set(x, b.hoyde(x, 0) - 4.5 - 13 * fro(i * 7 + 2), .6); q.rotation.set(0, 0, (fro(i + 60) - .5) * .22 + (fro(i + 80) > .5 ? Math.PI : 0)); q.scale.set(l, l * .15, 1); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } m.renderOrder = 3; return m;
}
/* Lysstriper fra overflata, og små fnugg i vannet */
function vann(tid) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1500, 620), new THREE.ShaderMaterial({ uniforms: { uTid: tid }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec2 v;uniform float uTid;float s(float x){return .5+.5*sin(x);}void main(){float x=v.x*9.+(1.-v.y)*2.3,a=s(x*2.1+uTid*.21)*s(x*3.7-uTid*.16+1.3)*s(x*.9+uTid*.07);a+=.5*s(x*7.3+uTid*.3)*s(x*4.1-uTid*.2);gl_FragColor=vec4(vec3(.42,.86,.84)*a*pow(v.y,1.6)*.42*smoothstep(0.,.15,v.x)*smoothstep(1.,.85,v.x),1.);}` })); m.position.set(0, 250, -150); m.renderOrder = 4;
  const n = 320, g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[3 * i] = (fro(i) - .5) * 900; a[3 * i + 1] = fro(i + 400) * 330; a[3 * i + 2] = -fro(i + 900) * 420 + 90; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uTid: tid }, transparent: true, depthWrite: false, vertexShader: 'uniform float uTid;varying float a;void main(){vec3 q=position;q.y=mod(q.y-uTid*3.,330.);q.x+=8.*sin(uTid*.2+position.z*.05);vec4 m=modelViewMatrix*vec4(q,1.);a=.5*smoothstep(0.,24.,q.y)*smoothstep(330.,280.,q.y);gl_PointSize=clamp(1900./-m.z,1.,5.);gl_Position=projectionMatrix*m;}', fragmentShader: 'precision mediump float;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.78,.93,.9,a*smoothstep(.5,.1,d));}' })); p.frustumCulled = false; p.renderOrder = 5; const G = new THREE.Group(); G.add(m, p); return G;
}
export default async function (rigg, ctx, rot) {
  const M = rigg.motor(); let R, H, D, V; const LAST = { 12: async () => { R = await slette(); rot.add(R.G); }, 13: async () => { H = bunn(); D = lagDyr(); V = vann(D.tid); D.G.add(V); H.G.add(D.G); rot.add(H.G); } }, klar = engang(LAST, () => ctx.be());
  const tk = { x: 4, y: -30, z: -128, d: mobil ? 720 : 760, az: -17, el: 26, fov: 30, bredt: 1.58 }, bk = { x: 0, y: 22, z: -78, d: mobil ? 640 : 640, az: -14, el: 13, fov: 30, bredt: 1.4 }, taake = new THREE.Fog('#0f4a5c', 560, 1350);
  const TR = [[-60, -34, 30, .9, 21], [96, -58, 26, -.7, 17], [-150, -92, 34, .6, 24], [30, -128, 30, -.8, 20], [176, -120, 26, .8, 23], [-236, -40, 20, .7, 15], [226, -36, 22, -.9, 16], [-96, -186, 30, .6, 25], [120, -214, 34, -.6, 22], [-20, -262, 30, .5, 26], [232, -232, 26, .7, 20]], spr = { p: null, q: null };
  return {
    s0: { hh: 0, hsl: 0 }, klar,
    steg: [
      { t: 'Opp ned, langt mot sør', p: 'Nå kan vi følge Norge på reisen over kloden. For 500 millioner år siden lå landet omtrent like langt mot <b>sør</b> som New Zealand gjør i dag, og nesten opp ned.\nNorge var en del av kontinentet <b>Baltika</b>, sammen med Sverige, Finland og det vestlige Russland. I dag flytter kontinentene seg omtrent like fort som neglene dine vokser.',
        s: { scene: 14, ma: 500, klode: 1, hh: 0, hsl: 0 }, spor: { klode: [0, 2000, 'ut'], ma: [1200, 3600] }, ms: 5000, k: { az: -17 } },
      { t: 'Havet flommer over landet', p: 'Landet var flatt og lavt. Da havet steg litt, rant det inn over nesten hele Norge.\nPå bunnen var det lite oksygen. Der samlet det seg svart slam, som i dag er <b>alunskifer</b>. I Oslo ligger den rett oppå grunnfjell som er rundt 1600 millioner år gammelt. Alt som lå over, var slitt bort før havet kom.',
        s: { scene: 12, ma: 490, klode: 0, hh: 1, hsl: 1 }, spor: { klode: [0, 1900], ma: [0, 7400, 'lin'], hh: [1700, 4200, 'myk', 0], hsl: [4200, 3600, 'myk', 0] }, ms: 8200, k: tk, mms: 5600,
        m: [{ id: 'sl', t: 'Svart slam', p: () => R && ctx.s.hsl > .25 ? [-150, R.b.hoyde(-150, 0) - 2.6, 1] : null, d: [-6, 76] }, { id: 'gf', t: 'Grunnfjell', p: [96, -58, 1], klasse: 'navn' }] },
      { t: 'Blekkspruter med rette skall', p: 'I havet kryr det av dyr. <b>Trilobitter</b> kryper på bunnen, og <b>blekkspruter</b> med rette skall på flere meter svømmer over dem. På land er det fortsatt nesten helt tomt.\nSkallene havnet i kalken på bunnen, og én centimeter kunne ta flere tusen år. Slik kalkstein er brukt i murene på Akershus festning.',
        s: { scene: 13, ma: 468, klode: 0 }, ms: 7000, k: bk, mms: 3600, igjen: false, inn(c, { hopp, tilbake }) { if (hopp || tilbake || c.rolig.matches) return; Object.assign(c.k, { x: -40, y: 12, z: -60, d: 215, az: -42, el: 10 }); c.flytt(bk, 6200); },
        m: [{ id: 'tr', t: 'Trilobitt', p: () => spr.q, d: [0, -50] }, { id: 'bs', t: 'Blekksprut', p: () => spr.p, d: [20, -52] }, { id: 'ka', t: 'Kalkstein', p: [-196, -12, 1], klasse: 'navn' }, { id: 'al', t: 'Alunskifer', p: [-196, -42, 1], klasse: 'navn' }, { id: 'gf', t: 'Grunnfjell', p: [-196, -77, 1], klasse: 'navn' }] },
    ],
    vis(n) { R?.vis('hav', n === 12); if (H) H.G.visible = n === 13; M.S.fog = n === 13 ? taake : null; },
    scene(S, n, t, dt, K, i) {
      if (n === 14) M.bakgrunn({ topp: '#050b14', midt: '#0b1a2a', bunn: '#03070c', h: .5 });
      if (n === 12 && R) { M.skyggefelt(330, 0, 0, -150); M.lys({ az: -60, el: 32, styrke: 3, farge: '#fff0dc', himmel: 1, hf: '#dbe6f2', jf: '#4b4038' }); M.bakgrunn({ topp: '#4b80a6', midt: '#cfd9dc', bunn: '#101a22', h: .55 }); R.oppdater({ kl: 1, sl: 1, hav: S.hh, slam: S.hsl, is: 0 }, t); }
      if (n === 13 && H) {
        D.tid.value = t; { M.kamera(); const q = M.kam.position, a = Math.hypot(q.x - K.x, q.y - K.y, q.z - K.z); taake.near = a * .88; taake.far = a * 2.1; } M.skyggefelt(330, 0, 0, -140); M.lys({ az: -24, el: 64, styrke: 2.5, farge: '#e6f6ec', himmel: 1.2, hf: '#a4d8de', jf: '#3a4f52' }); M.bakgrunn({ topp: '#3aa0ad', midt: '#14596c', bunn: '#06222e', h: .42 }); if (!H.klar) { H.oppdater({}, t, false); H.klar = true; H.G.add(skall(H)); for (let j = 0; j < D.S.n; j++) { const x = (fro(j * 3 + 1) - .5) * 500, z = -60 - fro(j * 5 + 2) * 250; D.S.sett(j, x, H.hoyde(x, z) - 1, z, 0, j * 2.4, 0, 30 + 26 * fro(j + 31)); } D.S.ferdig(); }
        const h = (x, z) => H.hoyde(x, z);
        for (const [j, [x0, z0, r, f, s]] of TR.entries()) { const a = t * .1 * f + j * 1.7, x = x0 + r * Math.cos(a), z = Math.min(-12, z0 + r * .6 * Math.sin(a)), vx = -Math.sin(a) * f, vz = .6 * Math.cos(a) * f, y = h(x, z), ry = Math.atan2(-vx, -vz), e = 6; D.T.sett(j, x, y + .5, z, Math.atan2(h(x + vx * e, z + vz * e) - y, e * Math.hypot(vx, vz)), ry + .05 * Math.sin(t * 2.3 + j), .03 * Math.sin(t * 3 + j), s); if (!j) spr.q = [x, y + 5, z]; } D.T.ferdig();
        for (const [j, [x0, y0, z0, s, f, ret]] of [[-4, 88, -92, 62, .11, 1], [120, 132, -236, 50, .09, -1], [-120, 150, -290, 42, .1, 1], [250, 58, -170, 30, .13, 1]].entries()) { const a = t * f + j * 2.1, x = x0 + 74 * Math.sin(a), y = y0 + 7 * Math.sin(t * .4 + j), z = z0 + 16 * Math.sin(a * .7), ry = ret > 0 ? .16 * Math.sin(a * .6) : Math.PI + .2 * Math.sin(a * .5), rz = .05 * Math.sin(t * .35 + j) - .04; const c = Math.cos(ry), q = -1.7 * s; D.B.sett(j, x + q * c, y, z - q * Math.sin(ry), 0, ry, rz, s); if (!j) spr.p = [x + 20, y + 11, z]; } D.B.ferdig();
      }
    },
    lever: (S, n) => n === 13,
  };
}
