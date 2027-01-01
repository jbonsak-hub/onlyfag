/* Tegner beregnede felt oppå kartet: bølgen over havet, og hevingen av havbunnen. Hvert skjermpunkt regnes om til bredde og lengde på globusen.
   Feltene ligger i gråtonebilder (se scripts/geofarer/tsunami.py). 128 er null, og verdien er roten av høyden, så små bølger også synes. */
const fil = f => new URL('data/' + f, import.meta.url), RAD = Math.PI / 180;
const V = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const F = `#version 300 es
precision highp float;precision highp sampler2D;out vec4 ut;
uniform sampler2D uT,uLand;uniform vec2 uS,uC;uniform float uR,uTid,uMaks,uStyrke,uA,uSlag,uFart,uD;uniform vec4 uM,uN,uFlis,uRute,uLandR;uniform vec2 uAtlas;uniform vec2 uStart;
// Myk kurve gjennom punktene (B-spline) ut fra fire oppslag
float prov(float n,vec2 g){vec2 r=uFlis.xy;g=clamp(g,vec2(1.5),r-1.5)-.5;vec2 i=floor(g),f=g-i,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w2=(1.+3.*f+3.*f*f-3.*f*f*f)/6.,w3=f*f*f/6.,s0=w0+w1,s1=w2+w3,a=i-1.+w1/s0,b=i+1.+w3/s1;vec2 o=vec2(mod(n,uFlis.z),floor(n/uFlis.z))*r;
  #define H(q) texture(uT,(o+(q)+.5)/uAtlas).r
  a=clamp(a,vec2(0.),r-1.);b=clamp(b,vec2(0.),r-1.);return s0.y*(s0.x*H(a)+s1.x*H(vec2(b.x,a.y)))+s1.y*(s0.x*H(vec2(a.x,b.y))+s1.x*H(b));}
float kode(float n,vec2 g){float v=(prov(n,g)-.50098)*2.;v=sign(v)*max(0.,abs(v)-.012);return v;}
float felt(vec2 g){if(uSlag>.5)return kode(0.,g);float n=uTid,i=floor(n),f=n-i,m=uFlis.w-1.;float a=kode(clamp(i-1.,0.,m),g),b=kode(clamp(i,0.,m),g),c=kode(clamp(i+1.,0.,m),g),d=kode(clamp(i+2.,0.,m),g);return b+.5*f*(c-a+f*(2.*a-5.*b+4.*c-d+f*(3.*(b-c)+d-a)));}
void main(){vec2 q=vec2(gl_FragCoord.x,uS.y-gl_FragCoord.y)/uD;q=vec2(q.x-uC.x,uC.y-q.y)/uR;float r2=dot(q,q);if(r2>.999){ut=vec4(0.);return;}float z=sqrt(1.-r2);
  vec3 e=vec3(uM.x*q.x+uM.z*q.y+uN.y*z,uM.y*q.x+uM.w*q.y+uN.z*z,uN.x*q.y+uN.w*z);float la=degrees(asin(clamp(e.z,-1.,1.))),lo=degrees(atan(e.y,e.x));
  vec2 f=vec2((lo-uRute.x)/uRute.z,(uRute.y-la)/uRute.w);if(f.x<0.||f.y<0.||f.x>1.||f.y>1.){ut=vec4(0.);return;}
  vec2 g=f*uFlis.xy;float kd=min(min(f.x,1.-f.x),min(f.y,1.-f.y));
  float v=felt(g),k=1.;vec2 d=vec2(felt(g+vec2(.7,0.))-v,felt(g+vec2(0.,.7))-v);
  if(uSlag>.5){vec2 w=vec2((lo-uStart.y)*cos(radians((la+uStart.x)*.5)),la-uStart.x)*111.2;float t=uTid-length(w)/uFart;k=smoothstep(0.,40.,t);}
  float h=v*abs(v)*uMaks*k;float s=clamp(abs(h)*uStyrke,0.,1.);s=pow(s,.62);
  float lys=clamp(.5+dot(d,vec2(-.62,-.78))*(uSlag>.5?5.:11.)*k,0.,1.);
  vec3 c=h>0.?mix(vec3(1.,.52,.18),vec3(.86,.07,.07),smoothstep(.1,.95,s)):mix(vec3(.25,.66,1.),vec3(.03,.13,.62),smoothstep(.1,.95,s));c=c*(.55+.75*lys)+vec3(1.,.96,.9)*pow(lys,6.)*.55*s;
  float hav=1.;if(uSlag<.5){vec2 l=vec2((lo-uLandR.x)/uLandR.z,(uLandR.y-la)/uLandR.w);hav=smoothstep(.42,.62,texture(uLand,l).r);}
  float a=s*.94*hav*uA*smoothstep(0.,.06,kd)*smoothstep(.0,.25,z);ut=vec4(c*a,a);}`;
// navn: [bredde, høyde, kolonner, antall], [lengde vest, bredde nord, grader bort, grader ned], største høyde og kystfelt
export const SLAG = { brudd: { flis: [200, 320, 1, 1], rute: [89, 16, 10, 16], maks: 6 }, hav: { flis: [360, 264, 11, 97], rute: [30, 26, 90, 66], maks: 4, land: 'kyst' }, storegga: { flis: [288, 138, 7, 49], rute: [-26, 76, 48, 23], maks: 8, land: 'kyst2' } };
const bilde = async f => createImageBitmap(await (await fetch(fil(f))).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
export class Felt {
  constructor() { const c = this.c = document.createElement('canvas'), g = this.g = c.getContext('webgl2', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!g) return; const s = (t, k) => { const o = g.createShader(t); g.shaderSource(o, k); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; }, p = this.p = g.createProgram(); g.attachShader(p, s(g.VERTEX_SHADER, V)); g.attachShader(p, s(g.FRAGMENT_SHADER, F)); g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); this.u = new Proxy({}, { get: (o, n) => o[n] ??= g.getUniformLocation(p, n) }); this.T = {}; this.nokkel = ''; }
  async hent(navn, f) { if (!this.g) return; const b = await bilde(f), g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, b); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); this.T[navn] = { t, w: b.width, h: b.height }; b.close(); }
  /** Tegner feltet på lerretet k. o: { slag: navn fra SLAG, tid: nummer på bildet (sekunder for bruddet), styrke, a } */
  tegn(k, K, o) {
    const { g, u, T } = this, brudd = o.slag === 'brudd', A = T[o.slag], s = SLAG[o.slag], land = T[s.land]; if (!g || !A || s.land && !land) return false; const W = K.el.clientWidth, H = K.el.clientHeight, d = Math.min(1, Math.min(devicePixelRatio || 1, 2) * .62), w = Math.round(W * d), h = Math.round(H * d), nok = [w, h, K.lat, K.lon, K.zoom, K.cx, K.cy, o.slag, o.tid, o.styrke].join();
    if (nok !== this.nokkel) { this.nokkel = nok; if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; } g.viewport(0, 0, w, h); const a = K.lat * RAD, b = K.lon * RAD, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A.t); g.uniform1i(u.uT, 0); if (land) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, land.t); } g.uniform1i(u.uLand, 1);
      g.uniform2f(u.uS, w, h); g.uniform1f(u.uD, d); g.uniform2f(u.uC, K.cx, K.cy); g.uniform1f(u.uR, K.R0 * K.zoom); g.uniform4f(u.uM, -sb, cb, -sa * cb, -sa * sb); g.uniform4f(u.uN, ca, ca * cb, ca * sb, sa); g.uniform2f(u.uAtlas, A.w, A.h); g.uniform1f(u.uSlag, brudd ? 1 : 0); g.uniform1f(u.uTid, o.tid); g.uniform1f(u.uStyrke, o.styrke ?? 1); g.uniform1f(u.uA, 1);
      g.uniform4f(u.uFlis, ...s.flis); g.uniform4f(u.uRute, ...s.rute); g.uniform4f(u.uLandR, ...s.rute); g.uniform1f(u.uMaks, s.maks); g.uniform2f(u.uStart, 3.316, 95.854); g.uniform1f(u.uFart, 2.5);
      g.drawArrays(g.TRIANGLES, 0, 3); }
    k.save(); k.globalAlpha = o.a ?? 1; k.imageSmoothingQuality = 'high'; k.drawImage(this.c, 0, 0, w, h, 0, 0, W, H); k.restore(); return true;
  }
}
