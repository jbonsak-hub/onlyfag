// Jordkloden i «Hvordan vet vi hva som er inni jorda?». Et plan skjærer seg innover til kloden er åpnet på midten. Det samme lerretet viser turen ned i borehullet.
// Uten WebGL tegnes snittet enklere.
const TAU = Math.PI * 2, GRAD = Math.PI / 180;

// ── Retninger ───────────────────────────────────────────────────────────────
export const vek = ([la, lo]) => [Math.cos(la * GRAD) * Math.cos(lo * GRAD), Math.cos(la * GRAD) * Math.sin(lo * GRAD), Math.sin(la * GRAD)];
export const prikk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kryss = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], enhet = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
// Et blikk på kloden: aksene mot høyre, oppover og mot den som ser.
export const blikkMot = sted => { const z = vek(sted), x = enhet(kryss([0, 0, 1], z)); return [x, kryss(z, x), z]; };
export const blikkSnitt = ([topp, side]) => { const y = vek(topp), b = vek(side), x = enhet(b.map((v, i) => v - y[i] * prikk(b, y))); return [x, y, kryss(x, y)]; };
const kvat = ([x, y, z]) => {
  const m = [[x[0], y[0], z[0]], [x[1], y[1], z[1]], [x[2], y[2], z[2]]], w = Math.sqrt(Math.max(0, 1 + m[0][0] + m[1][1] + m[2][2])) / 2, k = i => { const j = (i + 1) % 3, l = (i + 2) % 3; return Math.sqrt(Math.max(0, 1 + m[i][i] - m[j][j] - m[l][l])) / 2; };
  return [w, ...[0, 1, 2].map(i => { const j = (i + 1) % 3, l = (i + 2) % 3; return Math.abs(k(i)) * Math.sign(m[l][j] - m[j][l] || 1); })];
};
export function mellomBlikk(a, b, u) {
  if (u <= 0) return a; if (u >= 1) return b;
  const p = kvat(a); let q = kvat(b), c = p.reduce((s, v, i) => s + v * q[i], 0); if (c < 0) { q = q.map(v => -v); c = -c; }
  const t = Math.acos(Math.min(1, c)), s = Math.sin(t), [w, x, y, z] = enhet(p.map((v, i) => s < 1e-4 ? v : (v * Math.sin((1 - u) * t) + q[i] * Math.sin(u * t)) / s));
  return [[1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)], [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)], [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)]];
}
// Et sted på kloden sett fra dette blikket: x og y i jordradier, og z > 0 når det er på vår side.
export const paaKloden = (blikk, sted) => { const s = vek(sted); return blikk.map(a => prikk(a, s)); };

// ── Skyggeprogrammet ────────────────────────────────────────────────────────
const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `#version 300 es
precision highp float;
uniform vec2 uB; uniform vec3 uK, uTun; uniform vec4 uProv; uniform mat3 uS; uniform sampler2D uJord, uBerg; uniform float uPx, uTid, uSnitt, uStein, uKule, uKuleA, uFlyt, uIndre, uDemp, uVerden;
out vec4 ut;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float stoy(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*stoy(p);p=mat2(1.6,1.2,-1.2,1.6)*p+17.3;a*=.5;}return s;}
vec3 rom(vec2 f){
  vec2 q=f/uB;vec3 c=mix(vec3(.022,.036,.062),vec3(.045,.075,.118),smoothstep(1.,0.,length(q-vec2(.3,.75))));
  vec2 g=f/uPx/15.,i=floor(g);float s=h1(i+3.7);if(s>.86){vec2 o=vec2(h1(i+9.1),h1(i+1.3))*.7+.15;float d=length(fract(g)-o)*15.;c+=vec3(.75,.85,1.)*smoothstep(1.15,.2,d)*(s-.86)*5.;}
  return c;
}
vec3 flytende(vec2 p,float r){
  float t=uTid*.055;float v=.5*t*(1.-r/uKule*.35);vec2 q=mat2(cos(v),-sin(v),sin(v),cos(v))*p*7.;
  vec2 w=vec2(fbm(q+vec2(0.,t*2.1)),fbm(q+vec2(5.2,1.3)-t*1.7));float n=fbm(q+2.4*w+vec2(t,-t));float k=dot(w,w);
  vec3 c=mix(vec3(.60,.165,.02),vec3(.95,.47,.07),smoothstep(.28,.56,n));c=mix(c,vec3(1.,.82,.42),smoothstep(.5,.82,n*.75+k*.35));
  return c*(.84+.3*smoothstep(uKule,uKule*.35,r));
}
vec3 fast(vec2 p,float r){
  vec2 q=p*26.;vec2 i=floor(q),f=fract(q);float d1=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=vec2(h1(i+g),h1(i+g+7.7));float d=length(g+o-f);if(d<d1){d1=d;id=h1(i+g+3.1);}}
  return mix(vec3(.80,.755,.66),vec3(.97,.935,.85),id)*(.86+.2*smoothstep(.2,0.,r))*(1.-.18*smoothstep(.35,.9,d1));
}
// Stein og væske slik de ser ut i blokka eleven har sendt bølger gjennom.
vec3 steinkorn(vec2 p){
  vec2 q=p*11.,i=floor(q),f=fract(q);float d1=9.,d2=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=vec2(h1(i+g),h1(i+g+7.7));float d=length(g+o-f);if(d<d1){d2=d1;d1=d;id=h1(i+g+3.1);}else d2=min(d2,d);}
  return mix(vec3(.30,.265,.24),vec3(.44,.395,.35),id)*mix(.42,1.,smoothstep(.02,.12,d2-d1));
}
vec3 vaeske(vec2 p){
  float t=uTid*.16;vec2 q=p*3.4,w=vec2(fbm(q+vec2(t,0.)),fbm(q+vec2(3.1,-t)));float n=fbm(q+2.2*w+vec2(-t*.6,t*.4));
  return mix(vec3(.055,.20,.335),vec3(.16,.47,.68),smoothstep(.30,.72,n))+vec3(.20,.30,.34)*smoothstep(.66,.84,n);
}
vec3 inni(vec2 p,float r,float aa){
  float taake=fbm(p*2.6+vec2(uTid*.012,-uTid*.009));
  vec3 c=mix(vec3(.050,.071,.098),vec3(.098,.134,.176),smoothstep(0.,1.,r))+(taake-.5)*vec3(.05,.06,.075);
  if(uStein>0.){
    float stor=fbm(p*4.+3.1),lag=fbm(vec2(atan(p.x,p.y)*3.2,r*17.)),korn=stoy(p*92.)*.5+stoy(p*171.)*.5;
    vec3 s=mix(vec3(.315,.268,.236),vec3(.515,.452,.392),smoothstep(.45,1.,r));s*=.80+.30*stor+.16*(lag-.5)+.22*(korn-.5);
    c=mix(c,s,uStein);
  }
  if(uProv.x>0.)c=mix(c,steinkorn(p),uProv.x);if(uProv.y>0.)c=mix(c,vaeske(p),uProv.y);
  if(uKuleA>0.){
    float m=smoothstep(uKule+aa,uKule-aa,r);vec3 k=mix(vec3(.018,.026,.038),vec3(.040,.056,.078),smoothstep(0.,uKule,r));
    if(r<uKule+aa){if(uProv.z>0.)k=mix(k,steinkorn(p),uProv.z);if(uProv.w>0.)k=mix(k,vaeske(p),uProv.w);}
    if(uFlyt>0.&&r<uKule+aa)k=mix(k,flytende(p,r),uFlyt);
    if(uIndre>0.&&r<.2){float q=.1915;k=mix(k,fast(p,r)*(1.-.35*smoothstep(q*.8,q,r)),smoothstep(q+aa,q-aa,r)*uIndre);}
    c=mix(c,k,m*uKuleA);c*=1.-.28*uKuleA*smoothstep(.045,0.,r-uKule)*step(uKule,r)*uStein;
  }
  return c*uDemp;
}
vec3 berg(vec2 uv,float lod){return textureLod(uBerg,uv,lod).rgb;}
vec3 tunnel(vec2 f){
  vec2 p=(f-.5*uB)/(.31*uB.y);float r=max(length(p),1e-3),a=atan(p.y,p.x)/6.2831853,z=1./r,gulv=smoothstep(uTun.y*1.03,uTun.y*.985,1./r),lod=log2(max(244./(r*.31*uB.y),82./(r*r*.31*uB.y)));vec3 c=vec3(0.);
  for(int i=0;i<7;i++){float d=uTun.x+z+(float(i)/6.-.5)*uTun.z;c+=berg(vec2(a*3.,d*.16),lod)*(.72+.5*stoy(vec2(d*.55,2.))+.16*sin(d*19.));}c/=7.;
  c*=vec3(1.06,.96,.84)*(1.75*exp(-z*.55)+.05)*smoothstep(0.,.5,z);
  vec3 g=berg(p*uTun.y*.3+.31,1.)*1.25*exp(-uTun.y*.3)*smoothstep(1.,.55,r*uTun.y*.97);return mix(g,c,gulv)*(1.-.35*smoothstep(1.2,3.6,r));
}
void main(){
  if(uTun.y>0.){ut=vec4(tunnel(gl_FragCoord.xy),1.);return;}
  vec2 f=gl_FragCoord.xy,p=(f/uPx-vec2(uK.x,uB.y/uPx-uK.y))/uK.z;float r=length(p),aa=.75/uK.z/uPx;vec3 L=normalize(vec3(-.48,.56,.68)),c=rom(f);
  float lim=dot(p/max(r,1e-4),L.xy);c+=vec3(.20,.46,.86)*exp(-max(0.,r-1.)*24.)*(.34+.5*smoothstep(-.7,1.,lim))*step(.99,r);
  if(r<1.+aa){
    float dek=smoothstep(1.+aa,1.-aa,r),z=sqrt(max(0.,1.-r*r)),rs=sqrt(max(0.,1.-uSnitt*uSnitt));vec3 k=vec3(0.);
    if(rs<1.){
      vec3 N=vec3(p,z),e=uS*N;vec2 uv=vec2(atan(e.y,e.x)/6.2831853+.5,.5-asin(clamp(e.z,-1.,1.))/3.14159265),dx=dFdx(uv),dy=dFdy(uv);dx.x=fract(dx.x+.5)-.5;dy.x=fract(dy.x+.5)-.5;
      vec3 t=mix(vec3(.10,.25,.40),textureGrad(uJord,uv,dx,dy).rgb,uVerden);t*=t;float d=max(0.,dot(N,L));vec3 H=normalize(L+vec3(0,0,1));
      k=t*(.10+1.32*d)+vec3(.55,.7,.9)*pow(max(0.,dot(N,H)),46.)*.20*smoothstep(.02,.16,t.b-t.r);k+=vec3(.16,.38,.78)*pow(1.-z,2.6)*(.25+.9*d);k=sqrt(k);
    }
    if(rs>0.){
      float m=smoothstep(rs+aa,rs-aa,r);float ro=length(vec2(r,uSnitt));vec3 s=inni(p*(ro/max(r,1e-4)),ro,aa);s*=(1.+.10*dot(p,L.xy))*(1.-.42*smoothstep(.10,0.,1.-ro)*(1.-.4*uStein));
      k=mix(k,s,m);k+=vec3(.55,.75,1.)*.5*smoothstep(2.2*aa,0.,abs(r-rs))*step(.001,uSnitt)*step(rs,.9995);
    }
    c=mix(c,k,dek);
  }
  ut=vec4(c,1.);
}`;
const NAVN = ['uB', 'uK', 'uS', 'uJord', 'uPx', 'uTid', 'uSnitt', 'uStein', 'uKule', 'uKuleA', 'uFlyt', 'uIndre', 'uDemp', 'uVerden', 'uTun', 'uProv', 'uBerg'];

export class Klode {
  // vedKlar kalles når bildet av overflata er lastet.
  constructor(vedKlar) {
    this.lerret = document.createElement('canvas'); this.lerret.className = 'jordas-gl'; this.lerret.setAttribute('aria-hidden', 'true'); this.verden = 0; this.vedKlar = vedKlar;
    try { this.start(); } catch (feil) { console.warn('Kloden tegnes uten WebGL.', feil); this.gl = null; }
    this.lerret.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; this.vedKlar?.(); });
    this.lerret.addEventListener('webglcontextrestored', () => { try { this.start(); } catch { this.gl = null; } this.vedKlar?.(); });
  }
  start() {
    const gl = this.lerret.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) { this.gl = null; return; }
    const del = (type, kode) => { const s = gl.createShader(type); gl.shaderSource(s, kode); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }, P = gl.createProgram();
    gl.attachShader(P, del(gl.VERTEX_SHADER, VS)); gl.attachShader(P, del(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, 'a'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P));
    gl.useProgram(P); this.u = Object.fromEntries(NAVN.map(n => [n, gl.getUniformLocation(P, n)])); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.gl = gl; this.bilder ??= {}; gl.uniform1i(this.u.uBerg, 1);
    for (const [plass, navn, farge, ferdig] of [[1, 'stein', [98, 89, 80]], [0, 'verden', [26, 64, 102], () => { this.verden = 1; }]]) {
      const x = gl.createTexture(), b = this.bilder[navn] ??= new Image(); gl.activeTexture(gl.TEXTURE0 + plass); gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(farge)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); if (!plass) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const legg = () => { if (this.gl !== gl) return; gl.activeTexture(gl.TEXTURE0 + plass); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); ferdig?.(); this.vedKlar?.(); };
      if (b.complete && b.naturalWidth) legg(); else { b.addEventListener('load', legg, { once: true }); b.src ||= new URL(`./bilder/jordas-indre-${navn}.webp?v=1`, import.meta.url).href; }
    }
  }
  /* j: { x, y, r i CSS-piksler, blikk, snitt: 1 hel klode, 0 åpnet på midten, stein, kule (i jordradier), kuleA, flyt, indre, demp, tid } */
  tegn(c, B, H, j) {
    const { gl, u } = this; if (!gl) { enkel(c, B, H, j); return; } const dpr = this.stille(B, H);
    gl.uniform3f(u.uTun, 0, 0, 0); gl.uniform3f(u.uK, j.x, j.y, j.r); gl.uniformMatrix3fv(u.uS, false, j.blikk.flat()); gl.uniform1f(u.uPx, dpr); gl.uniform1f(u.uVerden, this.verden); gl.uniform4f(u.uProv, ...(j.prov ?? [0, 0, 0, 0]));
    for (const [n, v] of [['uTid', j.tid % 4000], ['uSnitt', j.snitt], ['uStein', j.stein], ['uKule', j.kule], ['uKuleA', j.kuleA], ['uFlyt', j.flyt], ['uIndre', j.indre], ['uDemp', j.demp]]) gl.uniform1f(u[n], v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // Ned i borehullet: hvor langt ned vi er, hvor langt det er igjen til bunnen og farten, alt i hullradier.
  tunnel(B, H, ned, igjen, fart) { const { gl, u } = this; if (!gl) return; this.stille(B, H); gl.uniform3f(u.uTun, ned, igjen, fart); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  // Høyst 1,7 millioner piksler, så også trege maskiner holder følge. Kantene tegnes skarpt i lerretet oppå.
  stille(B, H) { const { gl, u } = this, dpr = Math.min(2, devicePixelRatio || 1, Math.max(.75, Math.sqrt((this.treg ? 4e5 : 1.7e6) / (B * H)))), b = Math.round(B * dpr), h = Math.round(H * dpr); if (this.lerret.width !== b || this.lerret.height !== h) { this.lerret.width = b; this.lerret.height = h; } gl.viewport(0, 0, b, h); gl.uniform2f(u.uB, b, h); return dpr; }
  rydd() { const gl = this.gl; this.gl = null; gl?.getExtension('WEBGL_lose_context')?.loseContext(); }
}

// Det samme bildet med vanlige fargeoverganger, for maskiner uten WebGL.
function enkel(c, B, H, { x, y, r, snitt, stein, kule, kuleA, flyt, indre, demp, prov = [0, 0, 0, 0] }) {
  const blande = (a, b, u) => 'rgb(' + a.map((v, i) => Math.round((v + (b[i] - v) * u) * demp)).join() + ')', runding = (rr, farger, alfa = 1) => { if (rr <= 0 || alfa <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, rr); for (const [s, f] of farger) g.addColorStop(s, f); c.save(); c.globalAlpha *= alfa; c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.restore(); };
  c.fillStyle = '#08111d'; c.fillRect(0, 0, B, H); runding(r, [[0, '#2f6f9e'], [.75, '#1d4f78'], [1, '#0e2c47']]); const rs = r * Math.sqrt(Math.max(0, 1 - snitt * snitt));
  runding(rs, [[0, blande([14, 20, 28], [80, 68, 60], stein)], [.55, blande([20, 28, 38], [92, 80, 70], stein)], [1, blande([27, 37, 49], [130, 114, 99], stein)]]);
  const proev = (rr, [fast, vann]) => { runding(rr, [[0, '#63594f'], [1, '#75695e']], fast); runding(rr, [[0, '#1d5f8d'], [1, '#2b83bd']], vann); }; proev(rs, prov);
  runding(r * kule, [[0, blande([6, 9, 13], [255, 200, 110], flyt)], [.6, blande([8, 12, 17], [240, 130, 30], flyt)], [1, blande([11, 16, 22], [190, 75, 12], flyt)]], kuleA); proev(r * kule, prov.slice(2)); runding(r * .1915, [[0, blande([0, 0, 0], [246, 236, 214], 1)], [1, blande([0, 0, 0], [196, 180, 150], 1)]], kuleA * indre);
}
