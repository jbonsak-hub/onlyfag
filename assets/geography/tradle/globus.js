/* Globusen: ekte terreng, med land fargelagt fra et landraster (id.png, verdi = landnummer + 1).
   WebGL2 tegner kula. Uten WebGL2 regnes bildet ut i JavaScript med færre bildepunkter.
   Et 2D-lerret oppå tegner tall, små land, handelsruter og navn. */
const RAD = Math.PI / 180, klem = (v, a, b) => Math.max(a, Math.min(b, v)), glatt = t => t * t * (3 - 2 * t);
const VS = '#version 300 es\nin vec2 p;out vec2 q;void main(){q=p;gl_Position=vec4(p,0,1);}';
const FS = `#version 300 es
precision highp float;precision highp int;in vec2 q;out vec4 ut;
uniform sampler2D relieff,id,farge;uniform vec2 stl;uniform float R,lod,mork;uniform vec2 sen;uniform float peker;uniform vec3 himmel;
const float PI=3.14159265;
vec2 lonlat(vec2 p,out float z){float r2=dot(p,p);z=sqrt(max(0.,1.-r2));float sl=sin(sen.y),cl=cos(sen.y);float y=p.y*cl+z*sl,zz=z*cl-p.y*sl;return vec2(sen.x+atan(p.x,zz),asin(clamp(y,-1.,1.)));}
float land(vec2 ll){vec2 u=vec2(fract(ll.x/(2.*PI)+.5),.5-ll.y/PI);ivec2 s=textureSize(id,0);return floor(texelFetch(id,min(ivec2(u*vec2(s)),s-1),0).r*255.+.5);}
void main(){
 vec2 p=q*stl/R;float r=length(p);float kant=1.5/R;
 float la=exp(-max(0.,r-1.)*16.)*mix(.42,.6,mork)*smoothstep(1.3,1.,r);
 if(r>1.+kant){ut=vec4(himmel,la);return;}
 float z;vec2 pp=r>.9995?p*.9995/r:p;vec2 ll=lonlat(pp,z);
 vec2 uv=vec2(fract(ll.x/(2.*PI)+.5),.5-ll.y/PI);
 vec3 f=textureLod(relieff,uv,lod+max(0.,-log2(max(z,.12)))*.6).rgb;
 float lys=dot(f,vec3(.3,.59,.11));f=mix(vec3(lys),f,1.12);
 vec4 sum=vec4(0);float id0=land(ll),grense=0.,hv=0.;float zz;
 for(int i=0;i<4;i++){vec2 d=vec2(i==0||i==3?-.3:.3,i<2?-.3:.3)/R;float L=land(lonlat(pp+d,zz));vec4 c=texelFetch(farge,ivec2(int(L),0),0);sum+=vec4(c.rgb*c.a,c.a);if(peker>0.&&L==peker)hv+=.25;
  float M=land(lonlat(pp+d*3.4,zz));if(M!=L)grense+=(M>0.&&L>0.)?.25:.13;}
 sum/=4.;
 f=f*(1.-sum.a)+sum.rgb*(.62+.75*lys);
 f=mix(f,vec3(1),hv*.28);
 f=mix(f,mix(vec3(1),vec3(.06,.12,.12),step(.01,sum.a)*.0),grense*.55*smoothstep(.05,.3,z));
 float sol=clamp(dot(vec3(pp,z),normalize(vec3(-.42,.5,.78))),0.,1.);f*=.62+.5*sol;
 f=mix(f,himmel,pow(1.-z,3.2)*.62);f*=1.-.12*mork;
 float a=smoothstep(1.+kant,1.-kant,r);ut=vec4(mix(himmel,f,a),max(a,la));
}`;

export class Globus {
  constructor(el, { midt, km2, navn, bilde, id, klikk }) {
    Object.assign(this, { el, midt, km2, navn, klikk, lon: 15, lat: 30, zoom: 1, farger: new Map(), vist: new Float32Array(256 * 4), ruter: [], merker: [], pil: null, hviler: 0 });
    this.gl0 = document.createElement('canvas'); this.lag = document.createElement('canvas'); this.lag.tabIndex = 0; this.lag.setAttribute('role', 'img');
    this.skilt = document.createElement('div'); this.skilt.className = 'gl-navn'; this.skilt.hidden = true; el.append(this.gl0, this.lag, this.skilt); this.c = this.lag.getContext('2d');
    this.rolig = matchMedia('(prefers-reduced-motion: reduce)'); this.klar = this.last(bilde, id); this.styring(); this.vakt = new ResizeObserver(() => this.maal()); this.vakt.observe(el);
  }
  async last(bilde, id) {
    const hent = u => new Promise((ok, nei) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nei; i.src = u; });
    const [rel, idb] = await Promise.all([hent(bilde), hent(id)]);
    const k = document.createElement('canvas'); k.width = idb.width; k.height = idb.height; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(idb, 0, 0); const d = x.getImageData(0, 0, k.width, k.height).data;
    this.iw = k.width; this.ih = k.height; this.id = new Uint8Array(this.iw * this.ih); for (let i = 0; i < this.id.length; i++) this.id[i] = d[i * 4];
    if (!this.webgl(rel)) { this.jsb = document.createElement('canvas'); this.jsb.width = 1024; this.jsb.height = 512; const y = this.jsb.getContext('2d', { willReadFrequently: true }); y.drawImage(rel, 0, 0, 1024, 512); this.rel = y.getImageData(0, 0, 1024, 512).data; this.g2 = this.gl0.getContext('2d'); }
    this.maal();
  }
  webgl(rel) {
    if (new URLSearchParams(location.search).has('utengl')) return false;
    const gl = this.gl0.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false }); if (!gl) return false;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    try {
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const tex = (n, f) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); f(); };
      const par = (mi, ma, s) => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mi); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, ma); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, s); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
      tex(0, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, rel); gl.generateMipmap(gl.TEXTURE_2D); par(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.REPEAT); });
      tex(1, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, this.iw, this.ih, 0, gl.RED, gl.UNSIGNED_BYTE, this.id); par(gl.NEAREST, gl.NEAREST, gl.REPEAT); });
      tex(2, () => { par(gl.NEAREST, gl.NEAREST, gl.CLAMP_TO_EDGE); });
      this.u = Object.fromEntries(['relieff', 'id', 'farge', 'stl', 'R', 'lod', 'mork', 'sen', 'peker', 'himmel'].map(n => [n, gl.getUniformLocation(pr, n)])); gl.uniform1i(this.u.relieff, 0); gl.uniform1i(this.u.id, 1); gl.uniform1i(this.u.farge, 2); this.rw = rel.width; this.gl = gl;
      this.gl0.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; }); this.gl0.addEventListener('webglcontextrestored', () => { this.webgl(rel); this.be(); }); return true;
    } catch (e) { console.warn('Globus uten WebGL', e); return false; }
  }
  maal() { const b = this.el.clientWidth, h = this.el.clientHeight; if (!b || !h) return; this.b = b; this.h = h; this.dpr = Math.min(2, devicePixelRatio || 1); for (const k of [this.gl0, this.lag]) { k.width = Math.round(b * this.dpr); k.height = Math.round(h * this.dpr); } this.R0 = Math.min(b, h) / 2 - 7; this.be(); }
  be() { if (this.paa) return; this.paa = requestAnimationFrame(t => { this.paa = 0; this.bilde(t); }); }
  // ---- det spillet styrer ----
  farg(kart) { this.farger = kart; this.be(); }                    // Map(landnummer → [r,g,b,a] 0–1)
  merk(liste) { this.merker = liste; this.be(); }                  // [{ land, tekst, farge }]
  handel(fra, liste, inn) { this.ruter = liste.map((r, i) => ({ ...r, fra, inn, f: .13 * i })); this.rutet = performance.now(); this.be(); }
  fly(land, { zoom = this.zoom, ms = 1100 } = {}) { const [lo, la] = this.midt[land]; this.flyTil(lo, la, zoom, ms); }
  flyTil(lo, la, zoom, ms = 1100) {
    let d = ((lo - this.lon + 540) % 360) - 180; const f = { lon: this.lon, lat: this.lat, z: this.zoom, d, dl: klem(la, -62, 66) - this.lat, zz: zoom / this.zoom, t0: performance.now(), ms: this.rolig.matches ? 1 : ms }; this.reise = f; this.fart = null; this.be();
  }
  // ---- geometri ----
  pro([lo, la]) { const a = (lo - this.lon) * RAD, b = la * RAD, c = this.lat * RAD, x = Math.cos(b) * Math.sin(a), y0 = Math.sin(b), z0 = Math.cos(b) * Math.cos(a), y = y0 * Math.cos(c) - z0 * Math.sin(c), z = y0 * Math.sin(c) + z0 * Math.cos(c), R = this.R0 * this.zoom; return [this.b / 2 + x * R, this.h / 2 - y * R, z]; }
  inv(px, py) { const R = this.R0 * this.zoom, x = (px - this.b / 2) / R, y = (this.h / 2 - py) / R, r2 = x * x + y * y; if (r2 > 1) return null; const z = Math.sqrt(1 - r2), c = this.lat * RAD, yy = y * Math.cos(c) + z * Math.sin(c), zz = z * Math.cos(c) - y * Math.sin(c); return [((this.lon + Math.atan2(x, zz) / RAD + 540) % 360) - 180, Math.asin(klem(yy, -1, 1)) / RAD]; }
  landVed(px, py) {
    const p = this.inv(px, py); if (!p || !this.id) return -1;
    // Små land er vanskelige å treffe. Nærmeste midtpunkt innen 11 px teller.
    let best = -1, bd = 121; for (let i = 0; i < this.midt.length; i++) if (this.km2[i] < 3000) { const q = this.pro(this.midt[i]); if (q[2] > .05) { const d = (q[0] - px) ** 2 + (q[1] - py) ** 2; if (d < bd) { bd = d; best = i; } } }
    if (best >= 0) return best;
    const v = this.id[Math.min(this.ih - 1, Math.floor((90 - p[1]) / 180 * this.ih)) * this.iw + Math.min(this.iw - 1, Math.floor((p[0] + 180) / 360 * this.iw))]; return v && v < 255 ? v - 1 : -1;
  }
  styring() {
    const l = this.lag, pk = new Map(); let sist = null, flyttet = 0, av = 0;
    const pos = e => { const r = l.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    l.addEventListener('pointerdown', e => { pk.set(e.pointerId, pos(e)); l.setPointerCapture(e.pointerId); sist = pos(e); flyttet = 0; av = 0; this.reise = null; this.fart = null; });
    l.addEventListener('pointermove', e => {
      const p = pos(e); if (!pk.has(e.pointerId)) { this.pek(p); return; }
      if (pk.size === 2) { const [a, b] = [...pk.values()], f = Math.hypot(a[0] - b[0], a[1] - b[1]); pk.set(e.pointerId, p); const [c, d] = [...pk.values()], n = Math.hypot(c[0] - d[0], c[1] - d[1]); if (f) this.zoom = klem(this.zoom * n / f, 1, 7); flyttet = 99; this.be(); return; }
      pk.set(e.pointerId, p); const dx = p[0] - sist[0], dy = p[1] - sist[1]; flyttet += Math.abs(dx) + Math.abs(dy); const k = 57.3 / (this.R0 * this.zoom); this.lon -= dx * k; this.lat = klem(this.lat + dy * k, -80, 80); this.fart = [-dx * k, dy * k, performance.now()]; sist = p; this.pek(null); this.be();
    });
    const opp = e => { const p = pk.get(e.pointerId); if (!p) return; pk.delete(e.pointerId); if (e.type === 'pointerup' && flyttet < 7) { const i = this.landVed(...p); if (i >= 0) { this.pek(p); this.klikk?.(i, e); } else this.pek(null); this.fart = null; } else if (this.fart && performance.now() - this.fart[2] > 60) this.fart = null; this.be(); };
    l.addEventListener('pointerup', opp); l.addEventListener('pointercancel', opp); l.addEventListener('pointerleave', () => this.pek(null));
    l.addEventListener('wheel', e => { e.preventDefault(); this.reise = null; this.zoom = klem(this.zoom * Math.exp(-e.deltaY * .0016), 1, 7); this.be(); }, { passive: false });
    l.addEventListener('keydown', e => { const s = 12 / this.zoom, d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key]; if (d) { e.preventDefault(); this.lon += d[0]; this.lat = klem(this.lat + d[1], -80, 80); } else if (e.key === '+' || e.key === '-') this.zoom = klem(this.zoom * (e.key === '+' ? 1.3 : 1 / 1.3), 1, 7); else return; this.reise = null; this.be(); });
  }
  pek(p) {
    const i = p ? this.landVed(...p) : -1; if (i !== this.peker) { this.peker = i; this.lag.style.cursor = i >= 0 ? 'pointer' : 'grab'; this.be(); }
    this.skilt.hidden = i < 0; if (i >= 0) { this.skilt.textContent = this.navn(i); const b = this.skilt.offsetWidth; this.skilt.style.transform = `translate(${klem(p[0] - b / 2, 2, this.b - b - 2)}px,${p[1] < 44 ? p[1] + 18 : p[1] - 32}px)`; }
  }
  // ---- tegning ----
  bilde(t) {
    if (!this.b || !this.id) return; let mer = false;
    if (this.reise) { const f = this.reise, u = klem((t - f.t0) / f.ms, 0, 1), s = glatt(u), lang = Math.min(1, Math.hypot(f.d, f.dl) / 90); this.lon = f.lon + f.d * s; this.lat = f.lat + f.dl * s; this.zoom = f.z * Math.pow(f.zz, s) * (1 - Math.sin(Math.PI * u) * .22 * lang * (Math.max(f.z, f.z * f.zz) > 1.25 ? 1 : 0)); if (u < 1) mer = true; else this.reise = null; }
    else if (this.fart && !this.rolig.matches) { this.fart[0] *= .94; this.fart[1] *= .94; this.lon += this.fart[0]; this.lat = klem(this.lat + this.fart[1], -80, 80); if (Math.hypot(this.fart[0], this.fart[1]) > .02) mer = true; else this.fart = null; }
    this.lon = ((this.lon + 540) % 360) - 180;
    for (let i = 0; i < 199; i++) { const m = this.farger.get(i), o = (i + 1) * 4; for (let k = 0; k < 4; k++) { const v = m ? m[k] : k < 3 ? this.vist[o + k] : 0; const d = v - this.vist[o + k]; if (Math.abs(d) > .004) { this.vist[o + k] += (m && this.vist[o + 3] < .02 && k < 3) || this.rolig.matches ? d : d * .16; mer = true; } else this.vist[o + k] = v; } }
    const mork = document.body.classList.contains('dark-mode') ? 1 : 0;
    if (this.gl) this.medGl(mork); else if (this.g2) this.utenGl(mork);
    if (this.overlegg(t)) mer = true; if (mer) this.be();
  }
  medGl(mork) {
    const gl = this.gl, k = this.dpr, R = this.R0 * this.zoom * k; if (!this.pal) this.pal = new Uint8Array(1024); for (let i = 0; i < 1024; i++) this.pal[i] = this.vist[i] * 255;
    gl.viewport(0, 0, this.gl0.width, this.gl0.height); gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.pal);
    gl.uniform2f(this.u.stl, this.gl0.width / 2, this.gl0.height / 2); gl.uniform1f(this.u.R, R); gl.uniform1f(this.u.lod, Math.max(0, Math.log2(this.rw / (2 * Math.PI * R)))); gl.uniform1f(this.u.mork, mork); gl.uniform2f(this.u.sen, this.lon * RAD, this.lat * RAD); gl.uniform1f(this.u.peker, (this.peker ?? -1) + 1); gl.uniform3f(this.u.himmel, .55, .78, .95);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  utenGl() {
    const W = Math.min(420, Math.round(this.b)), H = Math.round(W * this.h / this.b), s = this.b / W, R = this.R0 * this.zoom / s, im = this.bf?.width === W && this.bf.height === H ? this.bf : (this.bf = new ImageData(W, H)), d = im.data, cl = Math.cos(this.lat * RAD), sl = Math.sin(this.lat * RAD); d.fill(0);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + .5 - W / 2) / R, y = (H / 2 - j - .5) / R, r = x * x + y * y; if (r >= 1) continue; const z = Math.sqrt(1 - r), lo = this.lon + Math.atan2(x, z * cl - y * sl) / RAD, la = Math.asin(klem(y * cl + z * sl, -1, 1)) / RAD, u = ((lo + 180) % 360 + 360) % 360 / 360, v = (90 - la) / 180, q = (Math.min(511, v * 512 | 0) * 1024 + (u * 1024 | 0)) * 4, L = this.id[Math.min(this.ih - 1, v * this.ih | 0) * this.iw + (u * this.iw | 0)] * 4, a = this.vist[L + 3], o = (j * W + i) * 4, lys = .62 + .5 * klem(-.42 * x + .5 * y + .78 * z, 0, 1), g = (this.rel[q] * .3 + this.rel[q + 1] * .59 + this.rel[q + 2] * .11) / 255 * .75 + .62; for (let k = 0; k < 3; k++) d[o + k] = (this.rel[q + k] * (1 - a) + this.vist[L + k] * 255 * a * g) * lys; d[o + 3] = 255; }
    if (this.gl0.width !== W) { this.gl0.width = W; this.gl0.height = H; } this.g2.putImageData(im, 0, 0);
  }
  storsirkel(a, b, n = 48) { const v = ([lo, la]) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)], A = v(a), B = v(b), w = Math.acos(klem(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)) || 1e-6, ut = []; for (let i = 0; i <= n; i++) { const t = i / n, p = Math.sin((1 - t) * w) / Math.sin(w), q = Math.sin(t * w) / Math.sin(w), c = [0, 1, 2].map(k => A[k] * p + B[k] * q); ut.push([Math.atan2(c[1], c[0]) / RAD, Math.asin(klem(c[2], -1, 1)) / RAD, 1 + Math.sin(Math.PI * t) * Math.min(.22, w * .16)]); } return ut; }
  // Punkt løftet over bakken, så ruta buer over kula.
  loft([lo, la, h]) { const [x, y, z] = this.pro([lo, la]), cx = this.b / 2, cy = this.h / 2, X = cx + (x - cx) * h, Y = cy + (y - cy) * h; return [X, Y, z * h > 0 || Math.hypot(X - cx, Y - cy) > this.R0 * this.zoom]; }
  overlegg(t) {
    const c = this.c, k = this.dpr; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, this.b, this.h); let mer = false; c.lineCap = 'round';
    if (this.ruter.length) {
      const alder = (t - this.rutet) / 1000;
      for (const r of this.ruter) {
        r.p ||= this.storsirkel(this.midt[r.fra], this.midt[r.til]); const u = this.rolig.matches ? 1 : klem((alder - r.f) / .9, 0, 1), n = Math.floor(u * (r.p.length - 1)), pk = r.p.map(q => this.loft(q)); if (u < 1) mer = true;
        for (const [lw, st] of [[r.b + 2.4, 'rgba(8,24,30,.45)'], [r.b, r.farge]]) { c.lineWidth = lw; c.strokeStyle = st; c.beginPath(); let paa = false; for (let i = 0; i <= n; i++) { if (!pk[i][2]) { paa = false; continue; } paa ? c.lineTo(pk[i][0], pk[i][1]) : c.moveTo(pk[i][0], pk[i][1]); paa = true; } c.stroke(); }
        if (u === 1 && !this.rolig.matches) { mer = true; for (let j = 0; j < 3; j++) { let s = (alder * .22 + j / 3 + r.f) % 1; if (r.inn) s = 1 - s; const q = s * (r.p.length - 1), i = Math.floor(q), a = pk[i], b = pk[Math.min(i + 1, pk.length - 1)], w = q - i; if (a[2] && b[2]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, Math.max(1.6, r.b * .62), 0, 7); c.fill(); } } }
      }
    }
    for (const m of this.merker) {
      const [x, y, z] = this.pro(this.midt[m.land]); if (z < .03) continue; const liten = this.km2[m.land] < 30000;
      if (m.tekst == null && !liten) continue;
      if (liten) { c.beginPath(); c.arc(x, y, 11, 0, 7); c.lineWidth = 3; c.strokeStyle = m.farge; c.stroke(); }
      if (m.tekst != null) { c.beginPath(); c.arc(x, y, 8.5, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(15,35,35,.75)'; c.stroke(); c.fillStyle = '#17302a'; c.font = '700 11px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(m.tekst, x, y + .5); }
    }
    // Retningspila går fra det siste forslaget mot fasit, men bare et lite stykke.
    if (this.pil) { const P = this.pil, [lo, la] = this.midt[P.land], br = P.grader * RAD, p0 = this.pro([lo, la]), maks = Math.min(.3, 34 / (this.R0 * this.zoom)), sl = Math.sin(la * RAD), cl = Math.cos(la * RAD), l2 = Math.asin(sl * Math.cos(maks) + cl * Math.sin(maks) * Math.cos(br)), o2 = lo * RAD + Math.atan2(Math.sin(br) * Math.sin(maks) * cl, Math.cos(maks) - sl * Math.sin(l2)), p1 = this.pro([o2 / RAD, l2 / RAD]); if (p0[2] > .12) { const v = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), g = this.rolig.matches ? 0 : Math.sin(t / 260) * 2.5, X = p0[0] + Math.cos(v) * (14 + g), Y = p0[1] + Math.sin(v) * (14 + g); c.save(); c.translate(X, Y); c.rotate(v); for (const [w, s] of [[7.5, 'rgba(8,24,30,.55)'], [4, '#fff']]) { c.lineWidth = w; c.strokeStyle = s; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(17, 0); c.moveTo(10, -7); c.lineTo(17, 0); c.lineTo(10, 7); c.stroke(); } c.restore(); if (!this.rolig.matches) mer = true; } }
    return mer && !document.hidden && this.b > 0;
  }
}
