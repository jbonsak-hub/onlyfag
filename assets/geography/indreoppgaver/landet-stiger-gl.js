// Tegner landskap i 3D med snitt, hav og is. Bare WebGL 2, ingen bibliotek. nyttLandskap() gir null når nettleseren ikke har WebGL 2.
// Alt er i kilometer: x mot øst, y mot nord og z opp. z er strukket (ex), så fjell og is synes.
const STOY = `
float kast(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sus(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(kast(i),kast(i+vec2(1,0)),f.x),mix(kast(i+vec2(0,1)),kast(i+vec2(1,1)),f.x),f.y);}
float ru(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*sus(p);p=p*2.03+vec2(17.,31.);a*=.5;}return s;}`;
const FELLES = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D uH,uFelt,uProfil,uFarge;
uniform mat4 uVP;uniform vec4 uBoks,uSnitt,uFB;uniform vec3 uStrekk,uOye,uDis,uKant;uniform vec2 uDisL,uFN;
uniform float uTopp,uEx,uHav,uA,uHeng,uNed,uLod,uKrum;
float les(vec2 uv,float l){float s=textureLod(uH,uv,l).r*2.-1.;return s*abs(s)*uTopp;}
vec2 kart(vec2 xy){return vec2((xy.x-uBoks.x)*uBoks.z,1.-(xy.y-uBoks.y)*uBoks.w);}
// Jevn avlesing av et grovt rutenett: x er plassen i isen (0 i midten, 1 på kanten), y hvor mange meter landet er presset ned
vec2 felt(vec2 xy){vec2 p=clamp((xy-uFB.xy)*uFB.zw,vec2(0.),uFN-1.),i=floor(p),f=p-i,g=1.-f,a=g*g*g/6.,b=(3.*f*f*f-6.*f*f+4.)/6.,d=f*f*f/6.,c=1.-a-b-d,A=a+b,C=c+d,h0=(i-.5+b/A)/uFN,h1=(i+1.5+d/C)/uFN;
  return (texture(uFelt,h0).rg*A.x+texture(uFelt,vec2(h1.x,h0.y)).rg*C.x)*A.y+(texture(uFelt,vec2(h0.x,h1.y)).rg*A.x+texture(uFelt,h1).rg*C.x)*C.y;}
float isflate(vec2 xy,float D){return uA*(D<1.?sqrt(1.-pow(max(D,0.),1.6)):-3.*(D-1.))+uHeng*max(les(kart(xy),5.),-400.);}
${STOY}`;
const NETT = `layout(location=0) in vec2 a;
vec2 plass(out float r){r=uStrekk.y*pow(a.y,1.5);return uSnitt.xy+(a.x*2.-1.)*(uStrekk.x+r*uStrekk.z)*uSnitt.zw+r*vec2(-uSnitt.w,uSnitt.z);}`;
const LANDV = FELLES + NETT + `out vec2 vUV;out vec3 vP;out float vW;
void main(){float r;vec2 xy=plass(r);vUV=kart(xy);vW=felt(xy).y;float h=les(vUV,mix(1.,uLod,smoothstep(0.,70.,r)))*uNed;vP=vec3(xy,max(h-vW,uHav)*uEx-uKrum*r*r);gl_Position=uVP*vec4(vP,1.);}`;
const DIS = `vec3 dis(vec3 c,vec3 p){float r=dot(p.xy-uSnitt.xy,vec2(-uSnitt.w,uSnitt.z));return mix(c,uDis,(1.-exp(-pow(max(0.,r-uDisL.x)/uDisL.y,1.6)))*.96);}`;
// Havfargen etter dybden, lik den i kartbildet
const DYP = `vec3 dyp(float d){vec3 v=mix(vec3(.45,.71,.80),vec3(.28,.58,.71),smoothstep(0.,45.,d));v=mix(v,vec3(.165,.46,.62),smoothstep(30.,200.,d));return mix(v,vec3(.09,.33,.50),smoothstep(180.,900.,d));}`;
const LANDF = FELLES + DIS + DYP + `in vec2 vUV;in vec3 vP;in float vW;out vec4 ut;
void main(){vec3 c=texture(uFarge,vUV).rgb;float h=les(vUV,.4),n=vW+uHav,d=uHav-h+vW,f=smoothstep(0.,4.,d)*smoothstep(3.,20.,n);c=mix(c,dyp(d),f);vec2 k=min(vUV,1.-vUV);c=mix(uKant,c,smoothstep(0.,.02,k.x)*smoothstep(0.,.03,k.y));ut=vec4(dis(c,vP),1.);}`;
// Rett ovenfra (uKart 1) løftes isen klar av landet, og kanten regnes ut for hver piksel. Ellers hadde den fått hakk etter trekantene i nettet.
const ISV = FELLES + NETT + `out vec3 vP,vN;out float vT;out vec2 vUV;uniform float uKart;
float topp(vec2 xy,out float t){vec2 F=felt(xy);float S=isflate(xy,F.x)-F.y,g=les(kart(xy),uLod)-F.y;t=F.x<1.?S-g:-1.;return mix(S,max(S,max(g,uHav))+900.,uKart)*uEx;}
void main(){float r,t,q;vec2 xy=plass(r);float z=topp(xy,vT);const float e=9.;vN=vec3(z-topp(xy+vec2(e,0),q),z-topp(xy+vec2(0,e),q),e);vUV=kart(xy);vP=vec3(xy,z-uKrum*r*r);gl_Position=uVP*vec4(vP,1.);}`;
const ISF = FELLES + DIS + `in vec3 vP,vN;in float vT;in vec2 vUV;out vec4 ut;uniform float uKlar,uKart,uMyk,uTynn;
void main(){float a=smoothstep(0.,110.,vT),inne=1.,kant=0.;
  if(uKart>0.){float D=felt(vP.xy).x,km=.7*length(fwidth(vP.xy)),e=(1.-D)*km/max(length(vec2(dFdx(D),dFdy(D))),1e-6)+(ru(vP.xy*.014)-.47)*42.;inne=clamp(e/km+.5,0.,1.);
    a=mix(a,mix(max(inne,.3*smoothstep(-16.,0.,e)),smoothstep(0.,80.,e),uMyk)*mix(1.,smoothstep(0.,110.,isflate(vP.xy,D)-les(vUV,uLod)),uTynn),uKart);kant=exp(-max(e,0.)/26.)*uKart*(1.-uMyk);inne=mix(1.,inne,uKart*(1.-uMyk));} // e: kilometer inn fra kanten
  if(a<.004)discard;vec2 q=vP.xy*.011;float n=ru(q*vec2(1.,1.5)),m=ru(q*vec2(2.6,3.4)+9.);
  vec3 N=normalize(vN+vec3(n-.47,m-.47,0.)*2.2),L=normalize(vec3(-.55,.35,.76));float l=clamp(dot(N,L),0.,1.),s=pow(1.-clamp(N.z,0.,1.),1.4);
  vec3 c=mix(vec3(.50,.66,.79),vec3(.985,.995,1.),smoothstep(.12,.92,l));c=mix(c,vec3(.45,.68,.83),s*.35)*(.975+.05*m);c=mix(vec3(.02,.09,.16),mix(c,vec3(.60,.77,.89),.6*kant),inne);
  ut=vec4(dis(c,vP),a*uKlar);}`;
const VEGGV = FELLES + `layout(location=0) in vec2 a;out vec2 vS;uniform vec2 uHoyd;
void main(){vS=vec2((a.x*2.-1.)*uStrekk.x,mix(uHoyd.x*6.,uHoyd.y,a.y));gl_Position=uVP*vec4(uSnitt.xy+vS.x*uSnitt.zw,vS.y,1.);}`;
/* Snittet. I havet står isen bare der den er tykk nok til ikke å flyte. uProfil har fire tall for hver plass: hvor langt berget er flyttet ned, summen av det fra midten og utover, dybden til bunnen av skorpa og hvor mye som er slitt bort. */
const VEGGF = FELLES + `in vec2 vS;out vec4 ut;uniform vec2 uHoyd;uniform vec4 uFlyt;uniform vec3 uS1,uS2,uM1,uM2;
vec3 berg(vec2 q){float w=sin(q.y*.15+7.5*ru(q*vec2(.0048,.014))+q.x*.012),n=ru(q*vec2(.03,.07));return mix(uS1,uS2,smoothstep(-.7,.8,w)*.52+.4*n)*(.93+.14*sus(q*vec2(.3,.7)));}
// Fast, grønnlig berg med lyse flekker, så eleven ser at det siger
vec3 dypt(vec2 q){float n=ru(q*vec2(.0042,.012)+ru(q*.005)*.9);vec3 c=mix(uM1,uM2,smoothstep(.28,.68,n))*(.95+.1*sus(q*vec2(.07,.24)));
  vec2 k=q/vec2(112.,46.);k.x+=.5*mod(floor(k.y),2.);vec2 i=floor(k),f=fract(k)-.5;float r=kast(i+3.),v=kast(i.yx+11.);f-=(vec2(r,v)-.5)*vec2(.40,.34);f.y+=.09*sin(f.x*5.+r*6.);
  float e=length(f/vec2(.19+.13*v,.13+.08*r));return mix(c,vec3(.70,.735,.53),(1.-smoothstep(.35,1.,e))*(.36+.3*v));}
void main(){float s=vS.x,z=vS.y;vec2 xy=uSnitt.xy+s*uSnitt.zw,uv=kart(xy);vec4 p=texture(uProfil,vec2(.5+.5*s/uStrekk.x,.5));float w=p.r,g=(les(uv,1.)*uNed-p.a)*uEx-w,hv=uHav*uEx,D=felt(xy).x,S=D<1.05?isflate(xy,D)*uEx-w:-1e5,px=fwidth(z)*1.1;
  bool is=S>g+.5&&S-g>(hv-g)*1.11;float t=max(g,max(hv,is?S:-1e5)),a=clamp((t-z)/px+.5,0.,1.);if(a<=0.)discard;
  float mo=-p.b-w,u=(mo-z)/uFlyt.x;vec3 c=berg(vec2(s,z+w));
  if(z<mo+px){vec2 q=vec2(s-uFlyt.y*p.g*u*exp(-u)/uFlyt.x,z+w*(1.+u)*exp(-max(u,0.)));c=mix(c,dypt(q),clamp((mo-z)/px+.5,0.,1.));}
  c*=1.-.55*(1.-smoothstep(0.,2.2*px,abs(z-mo)));
  c*=mix(1.,.50,smoothstep(.25,1.,(mo-z)/(mo-uHoyd.x)))*(1.-.32*(1.-smoothstep(0.,16.,g-z)));
  float over=clamp((z-g)/px+.5,0.,1.);if(over>0.){vec3 o;
    if(is&&z>hv-2.*px||is){float k=clamp((z-g)/max(S-g,1.),0.,1.),b=sin(k*34.+3.*ru(vec2(s*.012,k*5.)));o=mix(vec3(.50,.70,.84),vec3(.90,.96,1.),smoothstep(0.,.95,k))+b*.022;o=mix(o,vec3(1.),(1.-smoothstep(0.,2.5*px,S-z))*.7);}
    else{o=mix(vec3(.36,.66,.78),vec3(.09,.31,.47),smoothstep(0.,26.,hv-z));o=mix(o,vec3(.72,.90,.95),(1.-smoothstep(0.,1.6*px,hv-z))*.6);}
    c=mix(c,o,over);}
  ut=vec4(c,a);}`;
const HIMV = `#version 300 es
layout(location=0) in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,.9999,1.);}`;
const HIMF = `#version 300 es
precision highp float;in vec2 v;out vec4 ut;uniform vec3 uHi[3];uniform float uHor;void main(){float t=clamp((v.y-uHor)/max(.05,1.-uHor),0.,1.);ut=vec4(mix(mix(uHi[0],uHi[1],smoothstep(0.,.45,t)),uHi[2],smoothstep(.3,1.,t)),1.);}`;

const prikk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* Kameraet ser mot punktet (x, y, z). yaw er retningen i radianer mot venstre for nord, pitch hvor mye det ser ned (π/2 er rett ned).
   bredde er hvor mange kilometer som synes på tvers ved punktet, og sx, sy flytter bildet (i deler av halve flaten). */
export function kamera({ x, y, z = 0, yaw = 0, pitch = Math.PI / 2, bredde, fov = .42, sx = 0, sy = 0 }, B, H) {
  const t = Math.tan(fov / 2), f0 = B / H, d = bredde / f0 / 2 / t, cp = Math.cos(pitch), sp = Math.sin(pitch), f = [-Math.sin(yaw) * cp, Math.cos(yaw) * cp, -sp], h = [Math.cos(yaw), Math.sin(yaw), 0], o = [-Math.sin(yaw) * sp, Math.cos(yaw) * sp, cp], e = [x - d * f[0], y - d * f[1], z - d * f[2]], n = d * .05, fj = d * 8;
  const rad = (v, k) => [...v, k], R = [h.map((v, i) => v / (t * f0) + sx * f[i]), o.map((v, i) => v / t + sy * f[i]), f.map(v => v * (fj + n) / (fj - n)), f].map((v, i) => rad(v, -prikk(v, e) - (i === 2 ? 2 * fj * n / (fj - n) : 0))), vp = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) vp[j * 4 + i] = R[i][j];
  return {
    vp, oye: e, d, B, H,
    pos(X, Y, Z = 0) { const q = R.map(r => r[0] * X + r[1] * Y + r[2] * Z + r[3]); return [(q[0] / q[3] + 1) / 2 * B, (1 - q[1] / q[3]) / 2 * H, q[3]]; },
    bakke(px, py, Z = 0) { const a = (px / B * 2 - 1 - sx) * t * f0, b = (1 - py / H * 2 - sy) * t, r = f.map((v, i) => v + h[i] * a + o[i] * b), k = (Z - e[2]) / r[2]; return k > 0 ? [e[0] + r[0] * k, e[1] + r[1] * k] : null; },
    horisont: cp < .02 ? 1.2 : ((sp / cp) / t + sy + 1) / 2,
  };
}
export const farge = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

export function nyttLandskap() {
  const lerret = document.createElement('canvas'), gl = lerret.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }); if (!gl) return null;
  const lag = (v, f) => { const p = gl.createProgram(); for (const [t, k] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p)); const u = new Map(); return { p, u: n => { if (!u.has(n)) u.set(n, gl.getUniformLocation(p, n)); return u.get(n); } }; };
  let P; try { P = { land: lag(LANDV, LANDF), is: lag(ISV, ISF), vegg: lag(VEGGV, VEGGF), himmel: lag(HIMV, HIMF) }; } catch (e) { console.warn('Landskapet tegnes uten 3D:', e.message); return null; }
  const nett = (n, m) => { const v = new Float32Array(n * m * 2), ix = new Uint32Array((n - 1) * (m - 1) * 6); let k = 0; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { v[k++] = i / (n - 1); v[k++] = j / (m - 1); } k = 0; for (let j = m - 2; j >= 0; j--) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.set([a, a + 1, a + n, a + 1, a + n + 1, a + n], k); k += 6; } const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null); return { vao, n: ix.length }; };
  const fint = nett(320, 240), grovt = nett(150, 120), flat = nett(2, 2), data = new Map();
  const tekstur = (mip, kant = gl.CLAMP_TO_EDGE) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, kant); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, kant); return t; };
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const tynn = gl.getExtension('EXT_texture_filter_anisotropic'), tFelt = tekstur(false), tNabo = tekstur(false), tProfil = tekstur(false), tom = new Float32Array(8); let sistFelt, sistNabo, sistProfil;
  const tall = (p, navn, v) => { const u = p.u(navn); if (u === null || v === undefined) return; if (typeof v === 'number') gl.uniform1f(u, v); else if (v.length === 2) gl.uniform2fv(u, v); else if (v.length === 3) gl.uniform3fv(u, v); else if (v.length === 4) gl.uniform4fv(u, v); else gl.uniformMatrix4fv(u, false, v); };
  return {
    lerret, gl, get tapt() { return gl.isContextLost(); }, har: n => data.has(n),
    // Høyder (én byte per punkt) og kartbilde for et område. boks: { x0, x1, y0, y1, topp }
    last(navn, hoyde, bilde, boks) {
      const h = tekstur(true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, hoyde); gl.generateMipmap(gl.TEXTURE_2D);
      const f = tekstur(true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, bilde); gl.generateMipmap(gl.TEXTURE_2D); if (tynn) gl.texParameterf(gl.TEXTURE_2D, tynn.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      data.set(navn, { h, f, boks });
    },
    /* s: { B, H, data, kam, ex, hav, snitt: [x, y, retning], strekk: [halv bredde, dybde, hvor mye det vider seg ut], felt: { F, n, boks: [x0, y0, 1/dx, 1/dy] } (D og nedpressing), A, heng, ned, lod, himmel: [nederst, midt, øverst], dis: { farge, fra, lengde }, is: dekning, kart: 1 når isen ses rett ovenfra, nabo: { F, n, boks, A, heng, is } (all isen på kartet, også i naboområdene), vegg: { profil, bunn, topp, L, flyt, skorpe, mantel } } */
    tegn(s) {
      if (gl.isContextLost()) return false; const d = data.get(s.data), K = s.kam; if (!d) return false; if (lerret.width !== s.B || lerret.height !== s.H) { lerret.width = s.B; lerret.height = s.H; }
      gl.viewport(0, 0, s.B, s.H); gl.clearColor(...(s.himmel?.[0] ?? [.1, .2, .3]), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      if (s.himmel) { gl.useProgram(P.himmel.p); gl.uniform3fv(P.himmel.u('uHi'), s.himmel.flat()); tall(P.himmel, 'uHor', s.horisont ?? K.horisont); gl.bindVertexArray(flat.vao); gl.drawElements(gl.TRIANGLES, flat.n, gl.UNSIGNED_INT, 0); }
      const sett = (enhet, t) => { gl.activeTexture(gl.TEXTURE0 + enhet); gl.bindTexture(gl.TEXTURE_2D, t); }; sett(0, d.h); sett(1, tFelt);
      if (s.felt && s.felt.F !== sistFelt) { sistFelt = s.felt.F; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, s.felt.n, s.felt.n, 0, gl.RG, gl.FLOAT, s.felt.F); } else if (!s.felt && sistFelt !== tom) { sistFelt = tom; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, 2, 2, 0, gl.RG, gl.FLOAT, new Float32Array([9, 0, 9, 0, 9, 0, 9, 0])); }
      sett(2, tProfil); if (s.vegg && s.vegg.profil !== sistProfil) { sistProfil = s.vegg.profil; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, sistProfil.length / 4, 1, 0, gl.RGBA, gl.FLOAT, sistProfil); } sett(3, d.f);
      const b = d.boks, a = s.snitt?.[2] ?? 0, U = { uVP: K.vp, uBoks: [b.x0, b.y0, 1 / (b.x1 - b.x0), 1 / (b.y1 - b.y0)], uSnitt: [...(s.snitt?.slice(0, 2) ?? [(b.x0 + b.x1) / 2, b.y0]), Math.cos(a), Math.sin(a)], uStrekk: s.strekk ?? [(b.x1 - b.x0) / 2, b.y1 - b.y0, 0], uOye: K.oye, uDis: s.dis?.farge ?? [.8, .9, 1], uDisL: s.dis ? [s.dis.fra, s.dis.lengde] : [1e9, 1], uFN: s.felt ? [s.felt.n, s.felt.n] : [2, 2], uFB: s.felt?.boks ?? [0, 0, 1e-6, 1e-6], uKant: s.kant ?? [.05, .19, .3], uTopp: b.topp, uEx: s.ex / 1000, uHav: s.hav ?? 0, uA: s.A ?? 0, uHeng: s.heng ?? 0, uNed: s.ned ?? 1, uLod: s.lod ?? 2, uKrum: s.krum ?? 0 };
      const bruk = p => { gl.useProgram(p.p); ['uH', 'uFelt', 'uProfil', 'uFarge'].forEach((n, i) => { const u = p.u(n); if (u !== null) gl.uniform1i(u, i); }); for (const n in U) tall(p, n, U[n]); };
      gl.enable(gl.DEPTH_TEST); bruk(P.land); gl.bindVertexArray(fint.vao); gl.drawElements(gl.TRIANGLES, fint.n, gl.UNSIGNED_INT, 0);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);
      const isen = (is, v) => { bruk(P.is); tall(P.is, 'uKlar', is); tall(P.is, 'uKart', s.kart ?? 0); for (const n in v) tall(P.is, n, v[n]); gl.bindVertexArray(grovt.vao); gl.drawElements(gl.TRIANGLES, grovt.n, gl.UNSIGNED_INT, 0); }, q = s.nabo;
      if (q?.is > 0) { sett(1, tNabo); if (q.F !== sistNabo) { sistNabo = q.F; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, q.n, q.n, 0, gl.RG, gl.FLOAT, q.F); } gl.depthMask(false); isen(q.is, { uFN: [q.n, q.n], uFB: q.boks, uA: q.A, uHeng: q.heng, uMyk: 0, uTynn: 0 }); gl.depthMask(true); sett(1, tFelt); }
      if (s.A > 0 && s.is > 0) isen(s.is, { uMyk: q?.is ?? 0, uTynn: 1 });
      if (s.vegg) { const v = s.vegg, p = P.vegg; gl.disable(gl.DEPTH_TEST); bruk(p); if (s.is < .5) for (const n of ['uA', 'uHeng']) tall(p, n, 0); tall(p, 'uHoyd', [v.bunn, v.topp]); tall(p, 'uFlyt', [v.L, v.flyt ?? 1, 0, 0]); ['uS1', 'uS2'].forEach((n, i) => tall(p, n, v.skorpe[i])); ['uM1', 'uM2'].forEach((n, i) => tall(p, n, v.mantel[i])); gl.bindVertexArray(flat.vao); gl.drawElements(gl.TRIANGLES, flat.n, gl.UNSIGNED_INT, 0); }
      gl.bindVertexArray(null); return true;
    },
    frigi() { data.clear(); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
