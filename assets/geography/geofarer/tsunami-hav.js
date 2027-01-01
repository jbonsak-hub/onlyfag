/* Snitt gjennom havet: en vindbølge og en tsunami i det samme vannet. Forkanten er delt i søyler og prikker som følger vannet de sitter i.
   4000 meter er 210 enheter. Bølgene er mye høyere enn i virkeligheten, og tsunamien er klemt sammen på langs (den er egentlig over 400 km lang). */
import { THREE } from '../trinn/rigg.js?v=1';
import { Blokk, ru, rutenett } from '../blokk3d/blokk.js?v=1';
import { Vann, felt, fyllFelt } from './tsunami-vann.js?v=1';
const L = 500, B = 150, H = 210, TAU = Math.PI * 2;
export const BOLGE = { vind: { l: 8.4, a: .62, T: 2.6 }, tsu: { l: 350, a: 15, s: 21, T: 9 } };
// Vannet under en bølge: hvor langt en vannpakke er flyttet bortover og opp, for dyp y (negativt nedover)
const MONSTER = { hode: `uniform vec4 uV,uW;uniform vec2 uPrikk;uniform vec3 uGul;
  vec2 flyttet(vec4 w,float x,float y){if(w.x<=0.)return vec2(0.);float k=w.y,t=k*x-w.z,d=exp(k*y),e=exp(-2.*k*(y+${H}.)),q=1.-exp(-2.*k*${H}.);return vec2(-w.x*w.w*d*(1.+e)/q*sin(t),w.x*d*(1.-e)/q*cos(t));}
  vec2 lang(vec4 w,float x,float y){float t=w.y*x-w.z;return vec2(-w.w*sin(t),w.x*(1.+y/${H}.)*cos(t));}
  vec2 alt2(vec2 p){return flyttet(uV,p.x,p.y)+lang(uW,p.x,p.y);}`,
kropp: `vec2 p0=vec2(vW.x,vW.y-uNiva),m=p0;for(int i=0;i<5;i++)m=p0-alt2(m);
  float bb=36.,sx=m.x/bb,sj=step(.5,fract(sx*.5)),fw=fwidth(sx);c*=1.+.13*uPrikk.y*(sj-.5);float li=abs(fract(sx-.5)-.5);c=mix(c,vec3(.80,.94,1.),(1.-smoothstep(fw*.6,fw*1.7,li))*.38*uPrikk.y);
  for(int j=0;j<2;j++){float r=j==0?18.:1.05,st=j==0?uPrikk.y:uPrikk.x;if(st<.01)continue;vec2 g=m/r,i=floor(g)+.5;vec2 o=i*r;if(o.y>-.2*r)continue;vec2 pk=o+alt2(o);float d=length(p0-pk),w2=fwidth(p0.x),ra=j==0?2.5:.155;float s=1.-smoothstep(ra-w2*.5,ra+w2*.9,d);float k2=1.-smoothstep(ra,ra*1.9+w2,d);c=mix(c,vec3(.02,.12,.22),k2*.35*st);c=mix(c,uGul,s*st);}` };
export function lagHav() {
  const G = new THREE.Group(), g = rutenett((x, z) => -H - 2 + 7 * ru(x * .012 + 3, z * .012, 4) + 3 * ru(x * .05, z * .05 + 7, 3), -L / 2, L / 2, -B, 0, 240, 60);
  const b = new Blokk({ l: L, b: B, dyp: H + 34, nx: 240, nz: 50, ns: 256, topp: g, flate: { gress: '#7d7a68', fjell: '#6b6a60', fjell2: '#57574f' }, lagene: [{ a: '#8f8468', b: '#7c7259', monster: 'sand', tett: .8 }, { a: '#3c5068', b: '#2b3c52', monster: 'basalt', tett: .9 }], lag(x, s, t, u) { u[1][0] = u[0][0] - 9; u[1][1] = x; u[2][0] = -1e4; u[2][1] = x; } }); b.U.uSkog.value = 0; b.oppdater({ a: 0 }, 0, false);
  const h = felt(1024, 1), bunn = felt(64, 32, (u, v) => g((u - .5) * L, (v - 1) * B)), U = { uV: { value: new THREE.Vector4() }, uW: { value: new THREE.Vector4() }, uPrikk: { value: new THREE.Vector2() }, uGul: { value: new THREE.Color('#ffe08a') } };
  const vann = new Vann({ x0: -L / 2, x1: L / 2, z0: -B, z1: 0, nx: 1024, nz: 40, bunn, h, dyp: 190, klar: 26, sikt: 20, tett: .93, grunn: '#2f86a8', dypt: '#0e4472', smaa: .8, glans: .8, skum: 0, sideTett: .97, hor: '#a9cde2', topp: '#5f9dcb', sideA: '#3b9dbd', sideB: '#0a3357', monster: { ...MONSTER, uniforms: U } }); G.add(b.G, vann.G);
  // Skip: skrog, lasterom med containere og styrhus
  const skip = new THREE.Group(), stoff = (f, r = .7) => new THREE.MeshStandardMaterial({ color: f, roughness: r }), boks = (x, y, z, l, hh, d, f) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, hh, d), stoff(f)); m.position.set(x, y + hh / 2, z); m.castShadow = m.receiveShadow = true; skip.add(m); return m; };
  { const s = new THREE.Shape(); s.moveTo(-5, 0); s.lineTo(4.1, 0); s.lineTo(5.6, 1.25); s.lineTo(-5.25, 1.25); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelThickness: .25, bevelSize: .12, bevelSegments: 2 }); e.translate(0, 0, -.75); const m = new THREE.Mesh(e, stoff('#a33a2c')); m.castShadow = true; m.position.y = -.55; skip.add(m); boks(.2, .78, 0, 10.2, .14, 1.9, '#e9e6dd'); boks(-4, .9, 0, 1.3, 1.9, 1.7, '#f3f1ea'); boks(-4, 2.8, 0, 1.0, .35, 2.1, '#dfe6ea'); boks(-4.6, 2.9, 0, .45, .9, .5, '#2e4f78'); const F = ['#2f6f9f', '#d08a2e', '#4d8a57', '#b6483a', '#cfc9ba', '#48657c']; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) if (k === 0 || (i * 7 + j * 5) % 3) boks(-2.6 + i * .78, .92 + k * .52, -.56 + j * .56, .72, .5, .52, F[(i * 5 + j * 3 + k * 7) % 6]); } G.add(skip);
  // Rutefly
  const fly = new THREE.Group(); { const kropp = new THREE.Mesh(new THREE.CapsuleGeometry(.62, 8.4, 6, 14), stoff('#f4f6f8', .4)); kropp.rotation.z = Math.PI / 2; fly.add(kropp); const ving = (P, t, f) => { const s = new THREE.Shape(); P.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g2 = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); return new THREE.Mesh(g2, stoff(f, .5)); }; for (const d of [1, -1]) { const v = ving([[1.1, 0], [-.7, 0], [-2.5, 5.2], [-1.7, 5.2]], .12, '#dfe5ea'); v.rotation.x = d * Math.PI / 2; v.position.y = -.1; fly.add(v); const h2 = ving([[-3.7, 0], [-4.7, 0], [-5.3, 1.9], [-4.8, 1.9]], .08, '#dfe5ea'); h2.rotation.x = d * Math.PI / 2; h2.position.y = .25; fly.add(h2); const m = new THREE.Mesh(new THREE.CylinderGeometry(.3, .26, 1.3, 12), stoff('#8d99a3')); m.rotation.z = Math.PI / 2; m.position.set(.2, -.55, d * 1.9); fly.add(m); } const hale = ving([[-3.4, .4], [-4.9, .4], [-5.5, 2.4], [-4.8, 2.4]], .1, '#c8402f'); hale.position.z = -.05; fly.add(hale); } G.add(fly);
  const tsu = (x, t, a) => a * Math.cos(TAU * x / BOLGE.tsu.l - t), vind = (x, t, a) => a * Math.cos(TAU * x / BOLGE.vind.l - t);
  return { G, b, vann, skip, fly, L, B, H, tsu,
    /** v: andel vindbølge 0–1, w: andel tsunami 0–1, fv og fw: hvor langt bølgene er kommet (radianer) */
    tegn(t, { v = 0, w = 0, fv = 0, fw = 0, pv = v, pw = w }) { const av = BOLGE.vind.a * v, aw = BOLGE.tsu.a * w; U.uV.value.set(av, TAU / BOLGE.vind.l, fv, 1); U.uW.value.set(aw, TAU / BOLGE.tsu.l, fw, BOLGE.tsu.s * w); U.uPrikk.value.set(pv, pw); vann.tid(t); fyllFelt(h, u => { const x = (u - .5) * L; return tsu(x, fw, aw) + vind(x, fv, av); }); },
    hoyde: (x, { v = 0, w = 0, fv = 0, fw = 0 }) => tsu(x, fw, BOLGE.tsu.a * w) + vind(x, fv, BOLGE.vind.a * v) };
}
