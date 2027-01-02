/* Tegneverktøyene til innsiden av vulkanen: flater som ligger i snittet (magma, rør, smelte), lupa og dråpene.
   Fargene er skrevet slik de skal se ut på skjermen. Alt tegnes med ferdig ganget dekkevne, så gløden kan legges oppå fjellet. */
import { THREE } from '../trinn/rigg.js?v=3';
import { STOY, klem } from '../blokk3d/blokk.js?v=3';

export const FELLES = `
precision highp float;${STOY}
// Magma fra nesten størknet (0) til varmest (1)
vec3 glod(float v){v=clamp(v,0.,1.);return v<.5?mix(vec3(.42,.12,.08),vec3(1.,.47,.15),v*2.):mix(vec3(1.,.47,.15),vec3(1.,.85,.56),v*2.-1.);}
float flyt(vec2 p,float t){vec2 q=vec2(ru(p+vec2(0.,-t)),ru(p+vec2(5.2,1.3-t*.6)));return ru(p*1.3+1.7*q+vec2(3.1,-t*.5));}
vec2 kast2(vec2 i){return vec2(kast(i),kast(i+17.3));}
// Korn: x og y er avstanden til de to nærmeste kantene, zw er hvilket korn. m er veien til midten av kornet.
vec4 celler(vec2 x,float skjev,out vec2 m){vec2 n=floor(x),f=fract(x),g0=vec2(0);float md=9.;m=vec2(0);
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(i,j),r=g+.5+skjev*(kast2(n+g)-.5)-f;float d=dot(r,r);if(d<md){md=d;m=r;g0=g;}}
  float a=9.,b=9.;for(int j=-2;j<3;j++)for(int i=-2;i<3;i++){vec2 g=g0+vec2(i,j),r=g+.5+skjev*(kast2(n+g)-.5)-f,e=r-m;if(dot(e,e)>1e-5){float d=dot(.5*(m+r),normalize(e));if(d<a){b=a;a=d;}else if(d<b)b=d;}}
  return vec4(a,b,n+g0);}
float mykmin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
`;
const blanding = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
const verdier = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: Array.isArray(v) ? new THREE[['', '', 'Vector2', 'Vector3', 'Vector4'][v.length]](...v) : v }]));

/** En flate i snittet. kode får p (stedet i blokka), t (tida) og skal sette c (farge), a (dekkevne) og g (glød som legges til). */
export function flate({ x0, x1, y0, y1, z = .5, orden = 4 }, U, kode, ekstra = '') {
  const u = { uTid: { value: 0 }, ...verdier(U) }, navn = Object.entries(U).map(([k, v]) => `uniform ${v?.isTexture ? 'sampler2D' : Array.isArray(v) ? 'vec' + v.length : 'float'} ${k};`).join('');
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, ...blanding, vertexShader: `varying vec2 vP;void main(){vP=position.xy+vec2(${((x0 + x1) / 2).toFixed(3)},${((y0 + y1) / 2).toFixed(3)});gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `${FELLES}varying vec2 vP;uniform float uTid;${navn}${ekstra}
    void main(){vec2 p=vP;float t=uTid,a=0.;vec3 c=vec3(0),g=vec3(0);${kode}
    if(a<.003&&max(g.r,max(g.g,g.b))<.003)discard;gl_FragColor=vec4(c*a+g*(1.-a*.5),a);}` }));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); m.renderOrder = orden; m.frustumCulled = false; return { m, u, sett(o, t) { u.uTid.value = t; for (const k in o) { const v = o[k]; Array.isArray(v) ? u[k].value.set(...v) : u[k].value = v; } } };
}

/* Lupa ligger på skjermen og viser noe lite i bildet mye større: korn i steinen, eller bobler i magmaen.
   En kjegle går fra stedet i bildet (A) til glasset (B). */
const LUPE_F = `${FELLES}varying vec2 vQ;uniform vec2 uA,uB;uniform float uRa,uRb,uDekk,uTid,uSlag,uSmelt,uVann,uGass,uTett,uDrift,uVarme;
// Omrisset av en kjegle rundt to sirkler
float kjegle(vec2 p,vec2 a,float r1,vec2 b,float r2){vec2 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr;if(a2<1.)return length(p-b)-r2;float il2=1./l2;vec2 pa=p-a;float y=dot(pa,ba),z=y-l2;vec2 q=pa*l2-ba*y;float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1;return(sqrt(x2*a2*il2)+y*rr)*il2-r1;}
// Mantelstein: store korn som ligger tett i tett. Smelta legger seg i kantene og hjørnene.
vec3 korn(vec2 q){vec2 x=q*uTett+vec2(3.7,uDrift),m;x+=.16*(vec2(sus(x*1.7),sus(x*1.7+9.))-.5);vec4 k=celler(x,.92,m);float h=kast(k.zw+2.),h2=kast(k.zw+31.),v=h2*6.283;
  vec3 a=h<.34?vec3(.60,.42,.31):h<.6?vec3(.50,.33,.26):h<.82?vec3(.56,.50,.30):vec3(.39,.27,.24);
  vec2 n=vec2(cos(v),sin(v));float s=.5+.5*dot(n,vec2(-.55,.83)),flis=sin(dot(m,vec2(-n.y,n.x))*26.+h*9.)*.5+.5;
  vec3 c=a*(.74+.5*s)*(1.-.22*dot(m,n))*(.95+.07*flis)*(.95+.1*sus(x*9.));c=mix(c,c*vec3(1.25,.82,.62)+vec3(.10,.025,0.),uVarme*(.55+.25*h2));
  c*=mix(.42,1.,smoothstep(.0,.055,k.x));c+=vec3(.16,.12,.07)*(smoothstep(.13,.07,k.x)*smoothstep(.02,.07,k.x))*s;
  // vannet siver inn nedenfra, og der det har vært en stund, begynner kantene å smelte
  float hj=k.x+.62*k.y,stoy=.5*(sus(x*.9+4.)-.5),hoyde=q.y*.5+.5+stoy;float vann=smoothstep(.0,.16,uVann-hoyde);
  float bred=.012+.05*vann;float film=1.-smoothstep(bred*.5,bred,min(k.x,hj*.55));vec3 bla=mix(vec3(.16,.52,.86),vec3(.70,.91,1.),smoothstep(.55,.9,sus(x*3.+vec2(0.,-uTid*.9))));c=mix(c,bla,film*vann*(1.-.85*smoothstep(0.,.3,uSmelt)));
  float f=uSmelt*(.72+.56*sus(x*.8+1.3)),b1=f*.105,b2=f*.36;float sm=max(1.-smoothstep(b1*.72,b1+.012,k.x),1.-smoothstep(b2*.8,b2+.014,hj))*smoothstep(.0,.06,f);
  c+=vec3(.95,.34,.06)*exp(-max(min(k.x-b1,hj-b2),0.)*13.)*.34*smoothstep(0.,.3,f);
  return mix(c,glod(.58+.42*flyt(x*.9,uTid*.16)),sm);}
// Magma: glovarm smelte med noen krystaller. Gassen er små, lyse prikker til trykket faller, så blir den til bobler.
vec3 bobler(vec2 q){float ned=uDrift;vec2 x=q*vec2(1.,1.);float fl=flyt(x*.95+vec2(0.,-ned*.35),uTid*.12);vec3 c=glod(.40+.55*fl);
  {vec2 m,y=(x+vec2(0.,-ned))*3.1;vec4 k=celler(y,1.,m);if(kast(k.zw+5.)<.2){float v=kast(k.zw+8.)*6.283,r=max(abs(m.x*cos(v)+m.y*sin(v))*1.7,abs(-m.x*sin(v)+m.y*cos(v)))-.14;c=mix(c,vec3(.43,.17,.11)*(.8+.5*kast(k.zw)),1.-smoothstep(-.02,.02,r));}}
  {float prikk=0.;vec2 y=(x+vec2(.02*sin(uTid*1.3+q.y*9.),-ned))*13.,i=floor(y),f=fract(y)-.5;vec2 o=(kast2(i)-.5)*.6+.07*vec2(sin(uTid*2.1+kast(i)*40.),cos(uTid*1.7+kast(i)*31.));float l=length(f-o);prikk=(1.-smoothstep(.10,.16,l))*step(.34,kast(i+3.));c=mix(c,vec3(1.,.97,.9),prikk*.9*(1.-smoothstep(.12,.55,uGass)));}
  // Boblene: mange små først, så større. De vokser når trykket faller, og til slutt er det bare tynne hinner av magma igjen.
  if(uGass>.001){float G=clamp(uGass,0.,1.),lys=smoothstep(.35,.95,G);for(int i=0;i<5;i++){float j=float(i),sk=i==0?11.5:i==1?7.6:i==2?5.1:i==3?3.5:2.45,v=.5+j*1.3,start=i<2?0.:i==2?.12:i==3?.35:.62;mat2 M=mat2(cos(v),sin(v),-sin(v),cos(v));
    vec2 y=M*(x+vec2(.013*sin(uTid*.9+j*2.+q.y*4.),-ned-uTid*(.012+.008*j)))*sk+j*7.3,g=floor(y),f=fract(y);float h=kast(g+j*3.1),vok=smoothstep(start,start+(i<2?.5:.42),G+.12*(h-.5)),R=vok*(.27+.22*h)*(i<2?mix(1.,.95,lys):1.);if(R<.02||(i<4&&h<.10*(1.-lys)))continue;
    vec2 m=.5+(kast2(g+j+9.)-.5)*max(0.,1.-2.*R)-f;float l=length(m),w=.022*sk/5.;if(l>R+.1)continue;vec2 n=transpose(M)*(-m)/R;float r=l/R,inne=1.-smoothstep(R-w,R+w*.4,l);
    vec3 k=mix(mix(c,vec3(1.,.80,.52),.42),vec3(1.,.90,.74),lys*.72);k*=.95+.10*dot(n,vec2(-.4,.8));k=mix(k,vec3(1.,.97,.90),smoothstep(.60,.93,r)*(.55+.45*dot(n,vec2(.25,-.5))));k=mix(k,vec3(.80,.33,.10),smoothstep(.90,1.,r)*.85);k=mix(k,vec3(1.),smoothstep(.20,.10,length((n-vec2(-.40,.46))*vec2(1.,1.3)))*.95);
    c=mix(c*(1.-.25*exp(-max(l-R,0.)*26.)*step(R,l)),k,inne);}}
  return c;}
void over(inout vec4 b,vec3 c,float a){b=vec4(c*a,a)+b*(1.-a);}
void main(){vec2 p=vQ;float px=fwidth(p.x),db=length(p-uB)-uRb,dk=kjegle(p,uA,uRa,uB,uRb);vec4 b=vec4(0);
  // skygge under glasset, kjeglen, og ringen rundt stedet
  b.a=.42*exp(-max(length(p-uB-vec2(0.,5.))-uRb,0.)/9.);
  if(dk<2.){float u=clamp(dot(p-uA,uB-uA)/max(dot(uB-uA,uB-uA),1.),0.,1.);over(b,vec3(1.),(1.-smoothstep(-px,px,dk))*mix(.34,.12,u));over(b,vec3(1.),(1.-smoothstep(.5,.5+px*1.4,abs(dk+.6)))*.8);}
  {float r=abs(length(p-uA)-uRa);over(b,vec3(.03,.08,.12),(1.-smoothstep(2.2,2.2+px,r))*.8);over(b,vec3(1.),1.-smoothstep(1.1,1.1+px,r));}
  if(db<4.){vec2 q=(p-uB)/uRb*vec2(1.,-1.);float r=length(q);vec3 i=uSlag<.5?korn(q):bobler(q);i*=1.-.36*smoothstep(.62,1.,r)*(.7-.3*q.y);i+=vec3(.13)*smoothstep(.06,0.,abs(length(q-vec2(.05,-.05))-.90))*smoothstep(.1,.9,dot(normalize(q+1e-4),vec2(-.6,.8)));
    over(b,vec3(.03,.08,.12),1.-smoothstep(1.2,1.2+px*1.4,db));over(b,mix(vec3(1.),vec3(.78,.84,.88),smoothstep(-.6,.8,-q.y+q.x*.4)),1.-smoothstep(-px*.5,px*.5,db));over(b,i,1.-smoothstep(-px*.5,px*.5,db+2.8));}
  b*=uDekk;if(b.a<.004)discard;gl_FragColor=b;}`;
export class Lupe {
  constructor(M) { this.M = M; const u = this.u = { uA: { value: new THREE.Vector2() }, uB: { value: new THREE.Vector2() }, uRa: { value: 8 }, uRb: { value: 100 }, uDekk: { value: 1 }, uTid: { value: 0 }, uSlag: { value: 0 }, uSmelt: { value: 0 }, uVann: { value: -1 }, uGass: { value: 0 }, uTett: { value: 4 }, uDrift: { value: 0 }, uVarme: { value: 1 }, uBoks: { value: new THREE.Vector4() }, uSkj: { value: new THREE.Vector2(1, 1) } };
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: u, ...blanding, depthTest: false, vertexShader: 'varying vec2 vQ;uniform vec4 uBoks;uniform vec2 uSkj;void main(){vQ=mix(uBoks.xy,uBoks.zw,position.xy+.5);gl_Position=vec4(vQ.x/uSkj.x*2.-1.,1.-vQ.y/uSkj.y*2.,0.,1.);}', fragmentShader: LUPE_F })); this.m.material.side = THREE.DoubleSide; this.m.frustumCulled = false; this.m.renderOrder = 40; this.m.visible = false; this.v = new THREE.Vector3(); }
  /** sted: punktet i bildet. plass: midten av glasset i den ledige flaten (0–1). r: størrelsen i forhold til den korteste siden. a: 0–1, vokser ut av punktet. */
  vis(sted, { plass = [.7, .4], r = .27, a = 1, slag = 0, smelt = 0, vann = -1, gass = 0, tett = 4, drift = 0, varme = 1, ra = 8 }, t) {
    this.m.visible = a > .01; if (!this.m.visible) return; const { M, u } = this, [v, o, h, b] = M.fri, fw = Math.max(80, M.W - v - h), fh = Math.max(80, M.H - o - b), [x, y] = M.punkt(sted), e = 1 - (1 - a) ** 3, R0 = Math.min(fw, fh) * r, R = ra + (R0 - ra) * e, inn = (a, fra, til) => til < fra ? (fra + til) / 2 : klem(a, fra, til); this.B = [inn(v + fw * plass[0], v + R0 + 12, M.W - h - R0 - 12), inn(o + fh * plass[1], o + R0 + 4, M.H - b - R0 - 12)]; const X = x + (this.B[0] - x) * e, Y = y + (this.B[1] - y) * e; this.R = R; this.P = [X, Y];
    u.uA.value.set(x, y); u.uB.value.set(X, Y); u.uRa.value = ra; u.uRb.value = R; u.uDekk.value = klem(a * 4); u.uTid.value = t; u.uSlag.value = slag; u.uSmelt.value = smelt; u.uVann.value = vann; u.uGass.value = gass; u.uTett.value = tett; u.uDrift.value = drift; u.uVarme.value = varme; u.uSkj.value.set(M.W, M.H); const k = 40; u.uBoks.value.set(Math.min(x - ra, X - R) - k, Math.min(y - ra, Y - R) - k, Math.max(x + ra, X + R) + k, Math.max(y + ra, Y + R) + k);
  }
  /** Et sted i glasset (−1 til 1, y oppover) som punkt i scenen, så en merkelapp kan peke dit. */
  punkt(qx, qy) { if (!this.m.visible || !this.P) return null; const { M } = this, x = this.P[0] + qx * this.R, y = this.P[1] - qy * this.R, v = this.v.set(x / M.W * 2 - 1, 1 - y / M.H * 2, .5).unproject(M.kam); return [v.x, v.y, v.z]; }
}

/* Dråper og bobler i snittet: slag 0 er vann, 1 er smelte og 2 er gass. Hver dråpe er en firkant som vender mot kameraet. */
export class Draaper {
  constructor(maks = 300, orden = 5) {
    this.maks = maks; this.n = 0; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const b = n => new THREE.InstancedBufferAttribute(new Float32Array(maks * n), n).setUsage(THREE.DynamicDrawUsage); g.setAttribute('sted', this.P = b(4)); g.setAttribute('data', this.D = b(4));
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...blanding, vertexShader: `attribute vec4 sted,data;varying vec2 vU;varying vec3 vD;void main(){float s=data.y,c=cos(data.z),d=sin(data.z);vU=position.xy*1.9;vD=vec3(data.x,data.w,sted.w);vec2 q=vU*vec2(1./sqrt(s),s)*sted.w;vec4 p=modelViewMatrix*vec4(sted.xyz,1.);p.xy+=mat2(c,d,-d,c)*q;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `precision highp float;varying vec2 vU;varying vec3 vD;void main(){float r=length(vU),w=fwidth(r),i=1.-smoothstep(1.-w,1.+w,r);vec3 c,g=vec3(0);float a;vec2 l=vU-vec2(-.34,.38);float blink=1.-smoothstep(.10,.30,length(l));
        if(vD.x<.5){c=mix(vec3(.62,.87,1.),vec3(.13,.47,.82),smoothstep(-.5,1.,r-.35*vU.y));c=mix(c,vec3(.05,.24,.47),smoothstep(.80,1.,r)*.75);c=mix(c,vec3(1.),blink*.85);a=i;g=vec3(.10,.30,.45)*exp(-max(r-1.,0.)*4.)*.5;}
        else if(vD.x<1.5){c=mix(vec3(1.,.95,.74),vec3(1.,.60,.24),smoothstep(.0,.95,r));a=1.-smoothstep(.62,1.,r);g=vec3(1.,.40,.10)*exp(-max(r-.6,0.)*2.6)*.36*(1.-smoothstep(1.2,1.9,r));}
        else{float k=smoothstep(.55,1.,r);c=mix(vec3(1.,.93,.84),vec3(1.,.78,.56),k);c=mix(c,vec3(.55,.20,.10),smoothstep(.86,1.,r)*.6);c=mix(c,vec3(1.),blink);a=i*.95;}
        gl_FragColor=vec4(c*a+g*(1.-a),a)*vD.y;if(vD.y<.01||(a<.004&&g.r+g.b<.01))discard;}` })); this.m.frustumCulled = false; this.m.renderOrder = orden;
  }
  legg(x, y, z, r, slag = 1, dekk = 1, strekk = 1, vinkel = 0) { const i = this.n; if (i >= this.maks || dekk < .01 || r <= 0) return; const p = this.P.array, d = this.D.array; p[4 * i] = x; p[4 * i + 1] = y; p[4 * i + 2] = z; p[4 * i + 3] = r; d[4 * i] = slag; d[4 * i + 1] = strekk; d[4 * i + 2] = vinkel; d[4 * i + 3] = dekk; this.n++; }
  ferdig() { const n = this.n; this.g.instanceCount = n; this.m.visible = n > 0; for (const a of [this.P, this.D]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; } this.n = 0; }
}

/** En hvit pil som ligger i snittet og følger punktene [[x, y], …]. */
export class Pil {
  constructor(P, b = 9, z = 1.4) {
    const G = this.G = new THREE.Group(), lag = (B, hode, farge, o) => { const p = [], I = [], n = P.length, r = i => { const a = P[Math.max(0, i - 1)], c = P[Math.min(n - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [(c[0] - a[0]) / l, (c[1] - a[1]) / l]; }, ut = (B - b) / 2; for (let i = 0; i < n; i++) { const [dx, dy] = r(i), e = i ? 0 : ut; p.push(P[i][0] - dy * B / 2 - dx * e, P[i][1] + dx * B / 2 - dy * e, z, P[i][0] + dy * B / 2 - dx * e, P[i][1] - dx * B / 2 - dy * e, z); if (i) I.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1); } const [dx, dy] = r(n - 1), [x, y] = P[n - 1], k = 2 * n; p.push(x - dy * hode - dx * ut, y + dx * hode - dy * ut, z, x + dy * hode - dx * ut, y - dx * hode - dy * ut, z, x + dx * (b * 1.55 + ut * 2), y + dy * (b * 1.55 + ut * 2), z); I.push(k, k + 1, k + 2); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: farge, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.renderOrder = o; G.add(m); return m; };
    this.u = lag(b + 3, b * 1.1 + 3.4, '#0b1a26', 7); this.i = lag(b, b * 1.1, '#ffffff', 8);
  }
  vis(a) { this.G.visible = a > .01; this.u.material.opacity = a * .7; this.i.material.opacity = a * .95; }
}
