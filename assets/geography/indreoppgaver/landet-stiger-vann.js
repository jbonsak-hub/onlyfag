// En vegg (klippe, pæl eller kai) i levende vann. Mål i centimeter: x mot høyre og y opp. Uten WebGL 2 tegnes det samme enklere.
import { bl, klem } from './figur.js?v=1';
const VERT = `#version 300 es
layout(location=0) in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0.,1.);}`;
/* uRam: venstre, bunn, bredde og høyde av det som synes. uV er veggen, uS er merkene som er hogd inn (uRist 1) eller et skilt (uRist 0).
   Foran veggen speiler vannet den, og litt av berget synes ned gjennom vannet. Bak veggen ligger havet ut til horisonten. */
const FRAG = `#version 300 es
precision highp float;in vec2 v;out vec4 ut;uniform sampler2D uV,uS;uniform vec4 uRam,uVB,uSB;uniform vec3 uHi[3],uFj,uVann,uMerk;uniform vec2 uStr;uniform float uHav,uTid,uHor,uUro,uLoft,uAvst,uRist,uFjell,uFukt;
float kast(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sus(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kast(i),kast(i+vec2(1,0)),f.x),mix(kast(i+vec2(0,1)),kast(i+vec2(1,1)),f.x),f.y);}
float ru(vec2 p){return .55*sus(p)+.3*sus(p*2.1+7.)+.15*sus(p*4.3+13.);}
vec4 vegg(vec2 p,float m){p.y-=uLoft;vec2 q=(p-uVB.xy)*uVB.zw,s=(p-uSB.xy)*uSB.zw;vec4 c=texture(uV,vec2(q.x,1.-q.y),m);c.rgb*=c.rgb;
  if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){vec2 t=vec2(s.x,1.-s.y);
    if(uRist>.5){vec2 e=vec2(.42,-.42)*uSB.zw;float l=dot(texture(uS,t).rgb,uMerk),n=dot(texture(uS,t+e).rgb,uMerk),o=dot(texture(uS,t-e).rgb,uMerk);c.rgb=c.rgb*(1.-.93*l-.05*clamp(l-n,0.,1.))+vec3(.40,.30,.24)*clamp(l-o,0.,1.)*.6;c.rgb+=vec3(.20,.14,.11)*clamp(o-m,0.,1.)*.7;}
    else{vec4 k=texture(uS,t,m*.7);c.rgb=mix(c.rgb,k.rgb*k.rgb*.82,k.a*c.a);}}
  return c;}
vec3 himmel(vec2 p){float y=p.y-uHor,t=y/max(8.,uRam.y+uRam.w-uHor);vec3 c=mix(mix(uHi[0],uHi[1],smoothstep(0.,.55,t)),uHi[2],smoothstep(.4,1.2,t));c=mix(c,vec3(.98,.93,.90),smoothstep(.48,.8,ru(vec2(p.x*.9,y*5.)/uRam.w*3.+3.))*.34*smoothstep(0.,.25,t));
  float k=3.2/uRam.w,px=uRam.w/uStr.y*1.4,f=uFjell*(.22+1.15*ru(vec2(p.x*k+5.,2.))),g=uFjell*.62*(1.5*ru(vec2(p.x*k*1.9+31.,7.))-.38);c=mix(c,mix(uFj,uHi[0],.52),smoothstep(f+px,f-px,y));return mix(c,mix(uFj,uHi[0],.14),smoothstep(g+px,g-px,y));}
vec2 bolge(vec2 w,float s){w/=s;float t=uTid;vec2 n=vec2(0.);vec3 B[5]=vec3[5](vec3(.13,.05,1.1),vec3(-.07,.19,1.5),vec3(.31,.11,2.1),vec3(-.24,-.33,2.7),vec3(.52,-.21,3.3));for(int i=0;i<5;i++){float f=dot(w,B[i].xy)+t*B[i].z+2.2*sus(w*.021+float(i)*3.7);n+=B[i].xy*cos(f)/length(B[i].xy)*.022;}
  return n+(vec2(sus(w*.34+t*.5),sus(w*.34+9.-t*.45))-.5)*.05;}
vec3 sjo(vec2 p){float h=uHor-uHav,D=uAvst*h/max(uHor-p.y,h*.012),s=uRam.w/240.,d=max(uAvst-D,0.);vec2 W=vec2((p.x-uRam.x-uRam.z*.5)*D/uAvst,D);vec2 n=bolge(W,s)*(.55+uUro)/(1.+D*D/(uAvst*uAvst*16.));
  vec4 w=D<uAvst?vegg(vec2(p.x+n.x*(d*2.4+5.*s),2.*uHav-p.y+n.y*(d*2.4+4.*s)),clamp(d/uAvst*5.,0.,3.)):vec4(0.);vec3 hi=himmel(vec2(p.x+n.x*60.*s,uHor+abs(uHor-p.y+n.y*55.*s)*.8)),spe=mix(hi*hi,w.rgb,w.a);
  float c=clamp(h/sqrt(h*h+D*D)+n.y*1.6,0.,1.),F=.05+.95*pow(1.-c,4.2),dyb=d/1.06/s;vec4 b=vegg(vec2(p.x+n.x*9.*s,uHav-d/1.06+n.y*7.*s),clamp(d/uAvst*4.,0.,2.5));vec3 under=mix(uVann,b.rgb*exp(-dyb*vec3(.046,.026,.031))*vec3(.66,.82,.76),b.a*exp(-dyb*.022)*step(D,uAvst));
  return mix(under,spe,clamp(F,0.,1.))+vec3(1.,.95,.86)*pow(clamp(.5+n.x*4.5+n.y*5.,0.,1.),14.)*.5;}
void main(){vec2 p=uRam.xy+v*uRam.zw;float px=uRam.w/uStr.y,s=uRam.w/240.,l=uHav+s*(.5+uUro)*(sin(p.x*.11/s+uTid*1.2)*.7+sin(p.x*.27/s-uTid*1.8)*.35+(sus(vec2(p.x*.07/s,uTid*.45))-.5)*1.6);vec4 w=vegg(p,0.);vec3 c;
  if(p.y>l){vec3 h=himmel(p);c=p.y>uHor?h*h:sjo(p);float t=p.y-l,va=1.-smoothstep(uFukt*.35,uFukt,t+(sus(vec2(p.x*.16/s,3.))-.5)*uFukt*.8);vec3 k=mix(w.rgb,w.rgb*vec3(.50,.50,.53)+.012,va);k*=1.-.35*smoothstep(2.6*s,0.,t);c=mix(c,k,w.a);}
  else c=sjo(p);
  float r=w.a*smoothstep(px*2.2+.5*s,0.,abs(p.y-l+.2*s));c=mix(c,vec3(.72,.82,.83),r*.36);ut=vec4(sqrt(clamp(c,0.,1.)),1.);}`;

export function nyttVann() {
  const lerret = document.createElement('canvas'), gl = lerret.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!gl) return null;
  const p = gl.createProgram(); for (const [t, k] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn('Vannet tegnes enklere:', gl.getShaderInfoLog(s)); return null; } gl.attachShader(p, s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const T = new Map(), sted = new Map(), u = n => { if (!sted.has(n)) sted.set(n, gl.getUniformLocation(p, n)); return sted.get(n); }; gl.uniform1i(u('uV'), 0); gl.uniform1i(u('uS'), 1);
  const tekstur = (bilde, speil) => { if (!T.has(bilde)) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, speil ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bilde); gl.generateMipmap(gl.TEXTURE_2D); T.set(bilde, t); } return T.get(bilde); };
  return {
    lerret,
    tegn(B, H, s) {
      if (gl.isContextLost()) return false; if (lerret.width !== B || lerret.height !== H) { lerret.width = B; lerret.height = H; } gl.viewport(0, 0, B, H); const a = tekstur(s.vegg, s.rist), b = tekstur(s.skilt); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b); gl.activeTexture(gl.TEXTURE0);
      const boks = ([x, y, b, h]) => [x, y, 1 / b, 1 / h], U = { uRam: s.ram, uVB: boks(s.veggboks), uSB: boks(s.skiltboks), uFj: s.fjellfarge, uVann: s.vannfarge, uMerk: s.merk ?? [1, 1, 1], uStr: [B, H], uHav: s.hav, uTid: s.tid, uHor: s.horisont, uUro: s.uro ?? 0, uLoft: s.loft ?? 0, uAvst: s.avstand, uRist: s.rist ? 1 : 0, uFjell: s.fjell, uFukt: s.fukt };
      for (const n in U) { const v = U[n]; if (typeof v === 'number') gl.uniform1f(u(n), v); else gl[`uniform${v.length}fv`](u(n), v); } gl.uniform3fv(u('uHi'), s.himmel.flat()); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true;
    },
    frigi() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
/** Samme bilde uten WebGL: vegg, skilt, speilbilde og en flate med vann. */
export function flattVann(c, x0, B, H, s) {
  const [v, b, br, h] = s.ram, X = x => x0 + (x - v) / br * B, Y = y => H - (y - b) / h * H, hex = f => `rgb(${f.map(t => Math.round(t * 255))})`, legg = (bilde, [x, y, w, t], loft) => c.drawImage(bilde, X(x), Y(y + t + loft), w / br * B, t / h * H), L = s.loft ?? 0; c.save(); c.beginPath(); c.rect(x0, 0, B, H); c.clip();
  const g = c.createLinearGradient(0, 0, 0, Y(s.horisont)); g.addColorStop(0, hex(s.himmel[2])); g.addColorStop(1, hex(s.himmel[0])); c.fillStyle = g; c.fillRect(x0, 0, B, H); const w = c.createLinearGradient(0, Y(s.horisont), 0, H); w.addColorStop(0, '#9db9c4'); w.addColorStop(1, '#1f4d55'); c.fillStyle = w; c.fillRect(x0, Y(s.horisont), B, H); legg(s.vegg, s.veggboks, L);
  if (s.rist) { c.font = `600 ${18 / h * H}px "Times New Roman", serif`; c.textAlign = 'center'; for (const [aar, y, a] of s.merker) { if (a <= 0) continue; c.globalAlpha = a; for (const [d, f] of [[1, 'rgba(255,225,205,.55)'], [0, 'rgba(50,24,18,.85)']]) { c.fillStyle = f; c.fillText(aar, X(287) + d, Y(y + 2.4) + d); c.fillRect(X(262) + d, Y(y) + d, 50 / br * B, 2); } } c.globalAlpha = 1; } else legg(s.skilt, s.skiltboks, L);
  const y = Y(s.hav), d = c.createLinearGradient(0, y, 0, H); d.addColorStop(0, 'rgba(62,118,124,.62)'); d.addColorStop(.35, 'rgba(28,78,86,.86)'); d.addColorStop(1, 'rgba(12,44,52,.97)'); c.fillStyle = d; c.fillRect(x0, y, B, H - y); c.fillStyle = 'rgba(235,246,246,.7)'; c.fillRect(x0, y - 1, B, 2); c.restore();
}
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const lineaer = h => rgb(h).map(v => v * v);
export { bl, klem };
