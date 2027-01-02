// Kongsøya: ekte høyder fra ArcticDEM. Eleven hever og senker havet og ser at stripene er gamle strender.
import { bl, klem, myk, rolig, skriv, ut } from './figur.js?v=1';
import { bilde, forbered, fram, kartpunkt, Landfigur, mykt, piksler, ramme, tegnKart, underveis } from './landet-stiger-felles.js?v=1';

const OYA = { midt: [29.19, 78.889], km: 7.2, b: 1440, h: 837, k: 12 }, CELLE = OYA.km / OYA.b;
const KART = [{ navn: 'fjern', midt: [17, 69.6], km: [5400, 2900] }, { navn: 'svalbard', midt: OYA.midt, km: [1050, 620], fra: .35, til: .8 }, { navn: 'kongsoya', midt: OYA.midt, km: [62, 37], fra: 2, til: 4.5 }];
let hoyder;
/** Setter sammen de grove og de fine høydene til meter over havet. */
function hentHoyder() {
  return hoyder ??= Promise.all([bilde('oya-grov', 'data'), bilde('oya-fin', 'data')]).then(([g, f]) => {
    const G = piksler(g), F = piksler(f), { b, h, k } = OYA, gb = g.naturalWidth, ut = new Float32Array(b * h), grov = new Float32Array(G.length / 4); for (let i = 0; i < grov.length; i++) grov[i] = (G[i * 4] * 256 + G[i * 4 + 1]) / 400 - 20;
    for (let y = 0; y < h; y++) { const v = (y + .5) / k, j = v | 0, q = v - j; for (let x = 0; x < b; x++) { const u = (x + .5) / k, i = u | 0, p = u - i, n = j * gb + i; ut[y * b + x] = (grov[n] * (1 - p) + grov[n + 1] * p) * (1 - q) + (grov[n + gb] * (1 - p) + grov[n + gb + 1] * p) * q + (F[(y * b + x) * 4] - 128) * .036; } }
    return { H: ut, F, b, h };
  }).catch(e => { hoyder = null; throw e; });
}

const VERT = `#version 300 es
layout(location=0) in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0.,1.);}`;
/* Lyset kommer lavt inn, så selv halvmeterhøye voller kaster skygge. Under vann synes bunnen litt før den blir borte i dypet. */
const FRAG = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec2 v;out vec4 ut;uniform sampler2D uH,uF;uniform vec2 uStr,uMidt;uniform vec3 uSol;uniform float uPpk,uRot,uHav,uTid,uAlfa,uCelle,uEks,uSkum,uGl,uKant;
float kast(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sus(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kast(i),kast(i+vec2(1,0)),f.x),mix(kast(i+vec2(0,1)),kast(i+vec2(1,1)),f.x),f.y);}
float ru(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*sus(p);p=p*2.03+vec2(17.,31.);a*=.5;}return s;}
ivec2 N;float hh(ivec2 p){return texelFetch(uH,clamp(p,ivec2(0),N-1),0).r;}
float H(vec2 g){vec2 i=floor(g-.5),f=g-.5-i;ivec2 p=ivec2(i);return mix(mix(hh(p),hh(p+ivec2(1,0)),f.x),mix(hh(p+ivec2(0,1)),hh(p+1),f.x),f.y);}
void main(){N=textureSize(uH,0);vec2 q=(v-.5)*uStr/uPpk,p=uMidt+vec2(q.x*cos(uRot)-q.y*sin(uRot),q.x*sin(uRot)+q.y*cos(uRot)),g=vec2(float(N.x)*.5+p.x/uCelle,float(N.y)*.5-p.y/uCelle);
  float e=max(1.,1./(uPpk*uCelle)),h=H(g),x=H(g+vec2(e,0))-H(g-vec2(e,0)),y=H(g-vec2(0,e))-H(g+vec2(0,e));vec2 d=vec2(x,y)/(2.*e*uCelle*1000.);float bratt=length(d),f=(texture(uF,g/vec2(N)).r-.5)*9.2;
  vec3 n=normalize(vec3(-d*uEks,1.));float l=max(dot(n,uSol),0.)/uSol.z,k=ru(g*.35),m=ru(g*.021+4.);
  vec3 grus=mix(vec3(.585,.55,.485),vec3(.71,.675,.60),k),mose=mix(vec3(.385,.375,.30),vec3(.475,.455,.36),k*.6+m*.5),berg=vec3(.47,.435,.40);
  float t=smoothstep(-1.1,.9,f+(m-.5)*1.3);vec3 c=mix(mose,grus,t);c=mix(c,vec3(.66,.60,.50),smoothstep(6.,.5,h)*.7);c=mix(c,berg,smoothstep(.22,.5,bratt));
  float lys=.30+.74*pow(min(l,1.9),1.15);c*=mix(vec3(.80,.90,1.14),vec3(1.09,1.02,.90),clamp(l*.8,0.,1.))*lys;
  float dyp=uHav-h,px=1./(uPpk*1000.),str=max(bratt,.012),av=dyp/str; // meter til vannkanten
  c*=1.-.34*smoothstep(-1.1,-.05,dyp)*step(dyp,0.);
  if(dyp>0.){float w=ru(p*vec2(9.,11.)+uTid*.05)*.6+ru(p*23.-uTid*.08)*.4;vec3 grunt=vec3(.43,.69,.755),dypt=vec3(.115,.37,.515),b=c*vec3(.66,.90,.95);
    c=mix(b,grunt*(.72+.22*min(l,1.3)),smoothstep(0.,3.2,dyp)*.80);c=mix(c,dypt,smoothstep(1.5,22.,dyp)*.94);c+=(w-.47)*.05*smoothstep(.5,6.,dyp);}
  float bo=.5+.5*sin(uTid*.9+ru(p*2.3)*9.),kant=max(1.5*px,1.6)*(1.+.5*bo);float s=smoothstep(kant*2.2,kant*.5,abs(av-kant*.4))*(.62+.38*sus(g*.55+uTid*.12));
  float s2=smoothstep(kant*1.2,kant*.3,abs(av-kant*(4.2-1.8*bo)))*.34*sus(g*.3-uTid*.1)*step(0.,dyp);
  c=mix(c,vec3(.96,.985,.99),clamp(max(s*step(-kant*.5,av),s2)*uSkum,0.,1.)*.92);
  c=mix(c,c*vec3(1.16,1.03,.82),uGl);
  vec2 r=smoothstep(vec2(0.),vec2(uKant),min(g,vec2(N)-g));ut=vec4(c,uAlfa*r.x*r.y);}`;

/** Tegner øya i sitt eget lille lerret. Gir null uten WebGL 2. */
function nyOy({ H, F, b, h }) {
  const lerret = document.createElement('canvas'), gl = lerret.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true }); if (!gl) return null;
  const p = gl.createProgram(); for (const [t, k] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); gl.attachShader(p, s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('Øya tegnes uten 3D-lys'); return null; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const tek = (n, filter, ...a) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, ...a); };
  tek(0, gl.NEAREST, gl.R32F, b, h, 0, gl.RED, gl.FLOAT, H); const f = new Uint8Array(b * h); for (let i = 0; i < f.length; i++) f[i] = F[i * 4]; tek(1, gl.LINEAR, gl.R8, b, h, 0, gl.RED, gl.UNSIGNED_BYTE, f);
  const u = n => gl.getUniformLocation(p, n), U = Object.fromEntries(['uStr', 'uMidt', 'uSol', 'uPpk', 'uRot', 'uHav', 'uTid', 'uAlfa', 'uCelle', 'uEks', 'uSkum', 'uGl', 'uKant'].map(n => [n, u(n)])); gl.uniform1i(u('uH'), 0); gl.uniform1i(u('uF'), 1); gl.uniform1f(U.uCelle, CELLE);
  return { lerret, tegn(B, Hh, { midt, ppk, rot, hav, tid, sol, eks, skum, glo, kant }) { if (gl.isContextLost()) return false; if (lerret.width !== B || lerret.height !== Hh) { lerret.width = B; lerret.height = Hh; } gl.viewport(0, 0, B, Hh); gl.uniform2f(U.uStr, B, Hh); gl.uniform2f(U.uMidt, ...midt); gl.uniform1f(U.uPpk, ppk); gl.uniform1f(U.uRot, rot); gl.uniform1f(U.uHav, hav); gl.uniform1f(U.uTid, tid); gl.uniform1f(U.uAlfa, 1); gl.uniform3f(U.uSol, ...sol); gl.uniform1f(U.uEks, eks); gl.uniform1f(U.uSkum, skum); gl.uniform1f(U.uGl, glo); gl.uniform1f(U.uKant, kant); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true; }, frigi() { gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
/** Uten WebGL: samme lys regnet ut én gang, og havet lagt på for hver ny høyde. */
function flatOy({ H, F, b, h }) {
  const lerret = document.createElement('canvas'); lerret.width = b; lerret.height = h; const c = lerret.getContext('2d'), I = c.createImageData(b, h), D = I.data, land = new Uint8ClampedArray(b * h * 3), sol = solvektor(-42, 24); let sist;
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const i = y * b + x, dx = (H[y * b + Math.min(b - 1, x + 1)] - H[y * b + Math.max(0, x - 1)]) / 10, dy = (H[Math.max(0, y - 1) * b + x] - H[Math.min(h - 1, y + 1) * b + x]) / 10, nx = -dx * 5, ny = -dy * 5, l = Math.max(0, (nx * sol[0] + ny * sol[1] + sol[2]) / Math.sqrt(nx * nx + ny * ny + 1) / sol[2]), t = klem((F[i * 4] - 107) / 36, 0, 1), s = .3 + .74 * Math.min(l, 1.9); land[i * 3] = bl(98, 172, t) * s; land[i * 3 + 1] = bl(96, 158, t) * s; land[i * 3 + 2] = bl(66, 132, t) * s; }
  return { lerret, hav(z) { z = Math.round(z * 4) / 4; if (z === sist) return; sist = z; for (let i = 0, j = 0; i < H.length; i++, j += 4) { const d = z - H[i]; D[j + 3] = 255; if (d < 0) { const k = d > -.3 ? 1.5 : 1; D[j] = land[i * 3] * k; D[j + 1] = land[i * 3 + 1] * k; D[j + 2] = land[i * 3 + 2] * k; } else { const a = Math.min(1, d / 14), g = d < 2.5 ? .45 : 0; D[j] = bl(74, 15, a) * (1 - g) + land[i * 3] * g; D[j + 1] = bl(128, 54, a) * (1 - g) + land[i * 3 + 1] * g; D[j + 2] = bl(140, 80, a) * (1 - g) + land[i * 3 + 2] * g; } } c.putImageData(I, 0, 0); } };
}
const solvektor = (az, el) => [Math.sin(az * Math.PI / 180) * Math.cos(el * Math.PI / 180), Math.cos(az * Math.PI / 180) * Math.cos(el * Math.PI / 180), Math.sin(el * Math.PI / 180)];

export const havglider = { navn: 'Havet', min: 0, maks: 100, steg: .5, start: 0, les: v => v < .25 ? 'som i dag' : `${Math.round(v)} m høyere`, ved: (f, v) => f.settHav?.(v) };
export class Oyfigur extends Landfigur {
  constructor(spec) {
    super({ alt: 'Kart over Kongsøya øst på Svalbard. Langs stranda ligger det mange buede striper etter hverandre.', kilde: 'Høyder: ArcticDEM. Kilder', glider: havglider, ...spec, v: { reise: 1, hav: 0, sol: 1, ramme: 0, glo: 0 } });
    this.lag = KART.map(l => ({ ...l })); this.klar = Promise.all([...this.lag.map(async l => { l.img = await (l.fra ? mykt : bilde)(l.navn); this.be(); }), hentHoyder().then(d => { this.oy = nyOy(d); if (!this.oy) this.flat = flatOy(d); this.be(); })]); this.klar.catch(() => this.feil()); forbered(this.klar, 'norden', 'roslagen', 'graso', 'klippe');
  }
  settHav(v) { if (!this.v) return; if (this.viser) this.stans(); this.v.hav = v; this.be(); }
  // Langt ute: hele Norge og Svalbard. Inne: stripene langs stranda.
  langt() { const { B, H } = this; return { sted: B / H > 1.5 ? [17.5, 70.1] : [19, 70], s: Math.max(H / 2790, B / 5350), rot: 0 }; }
  inne() { const { B, H } = this; return { sted: OYA.midt, s: Math.max(B / 6.9, H / 4.0), rot: 0 }; }
  get kam() { return underveis(this.langt(), this.inne(), this.v.reise); }
  visUte() { Object.assign(this.v, { reise: 0, ramme: 1, hav: 0, sol: 0, glo: 0 }); this.glider.sett(0); }
  async reis() { this.til({ ramme: 0 }, 900); const a = await this.til({ reise: 1 }, 4600, u => myk(myk(u) * .35 + u * .65)); this.til({ sol: 1 }, 1500, ut); return a; }
  deloppgave(del, state) { const ny = this.del !== del; this.del = del; this.state = state; if (this.langtUte) return; if (ny || !this.viser) Object.assign(this.v, { reise: 1, ramme: 0, sol: this.v.sol || 1, glo: 0 }); this.be(); }
  // Etter svaret synker havet fra hundre meter og ned til i dag, strand for strand.
  async vedFasit(vis) {
    const r = ++this.runde; this.stans(); this.glider.stopp(); if (!vis) { this.glider.sett(0); this.v.glo = 0; this.be(); return; }
    if (rolig.matches) { this.glider.sett(0); this.v.glo = 0; this.be(); return; }
    this.fasitgar = true; const folg = () => { if (r === this.runde && this.spor.has('hav')) { this.glider.felt.value = this.v.hav; this.glider.ut.textContent = havglider.les(this.v.hav); requestAnimationFrame(folg); } };
    const opp = this.til({ hav: 100 }, 1700, myk); folg(); if (!await opp || r !== this.runde) return; const ned = this.til({ hav: 0 }, 9000, u => u); folg(); if (await ned && r === this.runde) this.glider.sett(0);
  }
  tegn(c, B, H, na) {
    const k = this.kam, { v } = this, dpr = this.lerret.width / B; c.fillStyle = '#2b76a0'; c.fillRect(0, 0, B, H); tegnKart(c, B, H, this.lag, k);
    const mellom = (fra, til) => myk(klem(Math.log(k.s * fra / B) / Math.log(fra / til), 0, 1)), a = mellom(26, 11); // fra og til: kilometer i bredden
    if (a > 0 && (this.oy || this.flat)) {
      const [x, y] = fram(...k.sted, OYA.midt); c.save(); c.globalAlpha = a;
      if (this.oy) { const sol = solvektor(bl(-100, -38, v.sol), bl(62, 21, myk(v.sol))); if (this.oy.tegn(this.lerret.width, this.lerret.height, { midt: [x, y], ppk: k.s * dpr, rot: k.rot, hav: v.hav, tid: rolig.matches ? 0 : na / 1000, sol, eks: bl(1.6, 5.2, v.sol), skum: 1, glo: v.glo, kant: bl(340, 14, mellom(10, 7.1)) })) c.drawImage(this.oy.lerret, 0, 0, B, H); }
      else { this.flat.hav(v.hav); const w = OYA.km * k.s, h = w * OYA.h / OYA.b; c.drawImage(this.flat.lerret, B / 2 - w / 2 - x * k.s, H / 2 - h / 2 + y * k.s, w, h); } c.restore();
    }
    if (v.ramme > 0 && this.lag[0].img) { const [x, y] = kartpunkt(B, H, k, ...OYA.midt); ramme(c, x, y, 6.9 * k.s, 4 * k.s, v.ramme, 30); const p = this.px(15); skriv(c, 'Norge', ...kartpunkt(B, H, k, 9.3, 61.3), { px: p, just: 'center' }); skriv(c, 'Svalbard', ...kartpunkt(B, H, k, 12, 78.4), { px: p, just: 'right' }); }
  }
  dispose() { super.dispose(); this.oy?.frigi(); this.oy = null; }
}
