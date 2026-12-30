// GLSL for fraktalsiden. Iterasjonspasset skriver RG32UI (kan rendres uten
// utvidelser i WebGL2): glatt iterasjonstall, og endring per piksel + retning.

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D;
`;

export const QUAD_VS = `#version 300 es
uniform vec4 uRect; out vec2 vUv;
void main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1); vUv=p; gl_Position=vec4(mix(uRect.xy,uRect.zw,p)*2.-1.,0.,1.); }`;

// Flisene ligger sortert i en buffer, slik at ett kall kan tegne «de neste k».
export const TILE_VS = `#version 300 es
layout(location=0) in vec2 aTile; uniform vec3 uGrid;
void main(){ vec2 p=(aTile+vec2(gl_VertexID&1,gl_VertexID>>1))*uGrid.z/uGrid.xy; gl_Position=vec4(min(p,1.)*2.-1.,0.,1.); }`;

const COMMON = `
layout(location=0) out uvec2 oData;
uniform vec2 uHalf, uOff, uJit; uniform float uFlip; uniform int uMax;
vec2 cmul(vec2 a, vec2 b){ return vec2(a.x*b.x-a.y*b.y, a.x*b.y+a.y*b.x); }
float amax(vec2 v){ return max(abs(v.x),abs(v.y)); }
const float LN2=.69314718056;
// -1: påvist i mengden. -2: grensen for antall steg ble nådd først.
void inside(bool proven){ oData=uvec2(floatBitsToUint(proven?-1.:-2.),0u); }
// z: siste verdi. g: gradienten til |z| i skjermpiksler. prev: forrige |z|.
void finish(int n, vec2 z, vec2 g, float prev){
  float r=length(z), lg=log(r), nu, s;
  #if FORM==2
  float R=log(R2)*.5, a=log(max(prev,1e-9));
  nu=float(n-1)+clamp((R-a)/max(lg-a,1e-6),0.,1.); s=.012*length(g)/(r*max(lg-a,1e-3)); // striper, ikke avstand
  #else
  nu=float(n)+1.-log2(lg); s=length(g)/(r*lg*LN2);
  #endif
  float ls=clamp(log2(max(s,1e-30))/40.,-1.,1.), an=g.y==0.?(g.x<0.?1.:0.):atan(g.y,g.x)/3.14159265359;
  oData=uvec2(floatBitsToUint(max(nu,1e-6)), packSnorm2x16(vec2(ls,an)));
}
vec2 pixel(){ return (gl_FragCoord.xy-uHalf+uJit)*vec2(1.,uFlip)+uOff; }
// Endringen i z^3/(1+z⊙z) når Z flyttes med d; t er flyttingen i egen skala.
vec2 feather(vec2 Z, vec2 d, vec2 t){
  float X=Z.x,Y=Z.y,XX=X*X,YY=Y*Y;
  vec2 N=vec2(X*(XX-3.*YY),Y*(3.*XX-YY)), D=vec2(1.+XX,YY);
  vec2 q=3.*cmul(Z,Z)+3.*cmul(Z,d)+cmul(d,d), u=2.*Z+d;
  vec2 a=cmul(cmul(q,t),D)-cmul(N,u*t), g=cmul(D,D+u*d);
  return vec2(dot(a,g), a.y*g.x-a.x*g.y)/dot(g,g);
}
float diffabs(float c,float d){ return c>=0.?(c+d>=0.?d:-2.*c-d):(c+d>0.?2.*c+d:-d); }
`;

// Direkte iterasjon for vide utsnitt. Trenger ingen referanse og starter straks.
const DIRECT = `
uniform vec2 uC, uK; uniform float uStep; uniform int uJulia;
void main(){
  vec2 p=pixel()*uStep, c, z=vec2(0), add=vec2(uStep,0);
  #if FORM==3
  c=uK; z=uC+p; add=vec2(0);
  #else
  c=uC+p;
  #endif
  #if FORM==0
  { float u=c.x-.25, q=u*u+c.y*c.y; if(q*(q+u)<.25*c.y*c.y-1e-7||(c.x+1.)*(c.x+1.)+c.y*c.y<.0625-1e-7){ inside(true); return; } }
  #endif
  #if FORM==0||FORM==3
  vec2 J=FORM==3?vec2(uStep,0):vec2(0);
  #else
  vec2 jx=vec2(0), jy=vec2(0); // (dx/dcx, dx/dcy), (dy/dcx, dy/dcy)
  #endif
  vec2 s=vec2(9e9); int next=32; float prev=0.;
  for(int n=1;n<=uMax;n++){
    #if FORM==0||FORM==3
    J=2.*cmul(z,J)+add; z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+c;
    #elif FORM==1
    float t=z.x*z.y<0.?-2.:2.; vec2 a=2.*(z.x*jx-z.y*jy)+vec2(uStep,0);
    jy=t*(z.x*jy+z.y*jx)+vec2(0,uStep); jx=a; z=vec2(z.x*z.x-z.y*z.y,2.*abs(z.x*z.y))+c;
    #else
    vec2 a=feather(z,vec2(0),vec2(jx.x,jy.x)), b=feather(z,vec2(0),vec2(jx.y,jy.y));
    jx=vec2(a.x+uStep,b.x); jy=vec2(a.y,b.y+uStep); prev=length(z); z=feather(vec2(0),z,z)+c;
    #endif
    float r2=dot(z,z);
    if(r2>R2){
      #if FORM==0||FORM==3
      finish(n,z,vec2(dot(z,J),z.y*J.x-z.x*J.y)/sqrt(r2)*vec2(1,uFlip),prev);
      #else
      finish(n,z,(z.x*jx+z.y*jy)/sqrt(r2)*vec2(1,uFlip),prev);
      #endif
      return;
    }
    if(z==s){ inside(true); return; }
    if(n==next){ s=z; next=n+n/2; }
  }
  inside(false);
}`;

// Perturbasjon: hver piksel regnes som et lite avvik fra én nøyaktig bane.
// Avviket flyttes til banens start når det ellers ville tapt presisjon.
const PERTURB = `
uniform sampler2D uOrbit, uBla; uniform int uCritical, uM, uLevels, uStepE; uniform float uStep;
vec4 orbit(int m){ return texelFetch(uOrbit,ivec2(m&2047,m>>11),0); }
vec4 bla(int i){ return texelFetch(uBla,ivec2(i&2047,i>>11),0); }
int ctz(int v){ return (floatBitsToInt(float(v&-v))>>23)-127; }
#if DEEP
// Tall med egen eksponent: verdi = v * 2^e. Dekker zoom langt forbi 10^38.
float p2(int k){ return k<-126?0.:intBitsToFloat((min(k,127)+127)<<23); }
void norm(inout vec2 v, inout int e, int low){
  float a=amax(v);
  if(a>65536.||(a<1.5e-5&&e>low)){ int k=max(e+((floatBitsToInt(a)>>23)&255)-127,low); v*=p2(e-k); e=k; }
}
#else
#define p2(k) 1.
#endif
void main(){
  vec2 px=pixel()*uStep;
  #if FORM==3
  vec2 w=px, dc=vec2(0), J=vec2(uStep,0); float add=0.;
  #else
  vec2 w=vec2(0), dc=px, J=vec2(0); float add=uStep;
  #endif
  vec2 jx=vec2(0), jy=vec2(0);
  int m=0, n=0, e=uStepE, je=uStepE, sm=-1, se=0, next=32; vec2 s=vec2(9e9); float prev=0.;
  vec4 T=orbit(0);
  #if DEEP
  norm(w,e,uStepE);
  float pe=p2(e);
  #else
  const float pe=1.;
  #endif
  for(int guard=0; guard<uMax; guard++){
    if(n>=uMax) break;
    bool skipped=false;
    #if SKIP
    #if DEEP
    float mag=log2(max(amax(w),1e-37))+float(e); bool near=T.z>mag;
    #else
    float mag=amax(w); bool near=T.z>mag;
    #endif
    if(near){
      int t=m-1, top=t==0?uLevels:min(ctz(t),uLevels), l=1;
      for(;l<top;l++) if(!(bla(2*(uM-(uM>>l)+(t>>(l+1)))+1).x>mag)) break;
      int i=2*(uM-(uM>>(l-1))+(t>>l)); vec4 A=bla(i);
      #if DEEP
      vec4 Q=bla(i+1); int ea=int(Q.y), eb=int(Q.z), E=max(max(ea+e,eb+uStepE),uStepE);
      w=cmul(A.xy,w)*p2(ea+e-E)+cmul(A.zw,dc)*p2(eb+uStepE-E); e=E; norm(w,e,uStepE); pe=p2(e);
      E=max(max(ea+je,eb+uStepE),uStepE);
      J=cmul(A.xy,J)*p2(ea+je-E)+A.zw*add*p2(eb+uStepE-E); je=E; norm(J,je,uStepE);
      #else
      w=cmul(A.xy,w)+cmul(A.zw,dc); J=cmul(A.xy,J)+A.zw*add;
      #endif
      m+=1<<l; n+=1<<l; skipped=true;
    }
    #endif
    if(!skipped){
      vec2 Z=T.xy;
      #if DEEP
      if(T.w<0.){
        // Referansen er nesten 0: regn med felles eksponent.
        int ez=int(T.w), e0=max(ez,e), E=max(max(e+ez,2*e),uStepE);
        vec2 z=Z*p2(ez-e0)+w*p2(e-e0);
        #if FORM==0||FORM==3
        int j0=max(e0+je,uStepE); J=2.*cmul(z,J)*p2(e0+je-j0)+vec2(add,0)*p2(uStepE-j0); je=j0; norm(J,je,uStepE);
        w=2.*cmul(Z,w)*p2(e+ez-E)+cmul(w,w)*p2(2*e-E)+dc*p2(uStepE-E); e=E; norm(w,e,uStepE); pe=p2(e);
        m++; n++; T=orbit(m); skipped=true;
        #else
        Z*=p2(ez);
        #endif
      }
      #endif
      if(!skipped){
        vec2 d=w*pe, z=Z+d;
        #if DEEP
        float pd=p2(uStepE-e), pj=p2(uStepE-je);
        #else
        const float pd=1., pj=1.;
        #endif
        #if FORM==0||FORM==3
        J=2.*cmul(z,J)+vec2(add*pj,0); w=cmul(2.*Z+d,w)+dc*pd;
        #elif FORM==1
        float t=z.x*z.y<0.?-2.:2.; vec2 a=2.*(z.x*jx-z.y*jy)+vec2(add*pj,0);
        jy=t*(z.x*jy+z.y*jx)+vec2(0,add*pj); jx=a;
        #if DEEP
        float k=Z.x*Z.y*p2(-e);
        #else
        float k=Z.x*Z.y;
        #endif
        w=vec2((2.*Z.x+d.x)*w.x-(2.*Z.y+d.y)*w.y, 2.*diffabs(k,Z.x*w.y+Z.y*w.x+d.x*w.y))+dc*pd;
        #else
        vec2 a=feather(z,vec2(0),vec2(jx.x,jy.x)), b=feather(z,vec2(0),vec2(jx.y,jy.y));
        jx=vec2(a.x+add*pj,b.x); jy=vec2(a.y,b.y+add*pj); prev=length(z);
        w=feather(Z,d,w)+dc*pd;
        #endif
        #if DEEP
        norm(w,e,uStepE); pe=p2(e);
        #if FORM==0||FORM==3
        norm(J,je,uStepE);
        #else
        { float q=max(amax(jx),amax(jy)); if(q>65536.){ int k2=((floatBitsToInt(q)>>23)&255)-127; jx*=p2(-k2); jy*=p2(-k2); je+=k2; } }
        #endif
        #endif
        m++; n++; T=orbit(m);
      }
    } else T=orbit(m);
    #if DEEP
    int ez=int(T.w), e0=max(ez,e); vec2 za=T.xy*p2(ez-e0)+w*p2(e-e0); vec2 z=za*p2(e0); bool lost=amax(za)<amax(w)*p2(e-e0);
    #else
    vec2 z=T.xy+w; bool lost=amax(z)<amax(w);
    #endif
    float r2=dot(z,z);
    if(r2>R2){
      #if DEEP
      float pj=p2(je);
      #else
      const float pj=1.;
      #endif
      #if FORM==0||FORM==3
      finish(n,z,vec2(dot(z,J),z.y*J.x-z.x*J.y)/sqrt(r2)*pj*vec2(1,uFlip),prev);
      #else
      finish(n,z,(z.x*jx+z.y*jy)/sqrt(r2)*pj*vec2(1,uFlip),prev);
      #endif
      return;
    }
    if(T.z<-95000.){ int to=int(-T.z)-100002; if(to>=0) { m=to; T=orbit(m); } else lost=true; }
    if(lost){
      #if DEEP
      w=za; e=e0; norm(w,e,uStepE); if(e<uStepE){ w*=p2(e-uStepE); e=uStepE; } pe=p2(e);
      #else
      w=z;
      #endif
      m=uCritical; T=orbit(m);
    }
    if(m==sm&&w==s&&e==se){ inside(true); return; }
    if(n>=next){ s=w; sm=m; se=e; next=n+n/2; }
  }
  inside(false);
}`;

const ESCAPES = ['1e6', '1e6', '60.', '1e6'];
export function iterateFS(formula, mode, bla) {
  return `${HEAD}#define FORM ${formula}\n#define R2 ${ESCAPES[formula]}\n#define DEEP ${mode === 2 ? 1 : 0}\n#define SKIP ${bla ? 1 : 0}\n${COMMON}${mode ? PERTURB : DIRECT}`;
}

// Fargene regnes i lineært lys. Paletten leses på et mip-nivå som svarer til hvor
// mye av den én piksel spenner over, slik at tette områder blir rolige i stedet
// for å flimre.
export const SHADE = `
uniform sampler2D uLut; uniform vec3 uNorm, uInside, uEdge; uniform vec4 uTone; uniform vec2 uLight; uniform float uLutSize;
// uNorm: gulv, 1/bredde, forsterkning. uTone: tetthet, fase, relieff, kantstyrke.
vec3 shade(uvec2 d){
  float nu=uintBitsToFloat(d.x); if(nu<0.) return uInside;
  vec2 u=unpackSnorm2x16(d.y); float slope=exp2(u.x*40.), an=u.y*3.14159265359;
  float x=(nu-uNorm.x)*uNorm.y, q=1.+abs(x), t=sign(x)*log2(q)*uNorm.z*uTone.x+uTone.y;
  float w=slope*uNorm.y/(q*.6931)*uNorm.z*uTone.x;
  vec3 c=textureLod(uLut,vec2(t,.5),clamp(log2(max(w*uLutSize,1e-6)),0.,10.)).rgb;
  float de=1.4427/max(slope,1e-12);               // omtrentlig avstand til mengden i piksler
  float l=dot(vec2(cos(an),sin(an)),uLight);
  float lit=(l+1.35)/2.35, fade=smoothstep(.15,2.5,de);
  float k=mix(1.,mix(.62,1.,fade)*(.38+1.12*lit),uTone.z);
  c*=k; c+=uTone.z*fade*.2*pow(max(l,0.),6.)*(.03+c);
  float edge=1.-exp(-de*1.4);
  return mix(uEdge+c*.2,c,mix(1.,edge,uTone.w));
}
vec3 encode(vec3 c){ c=clamp(c,0.,1.); return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
float noise(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
`;

export const COLOR_FS = HEAD + SHADE + `
uniform usampler2D uD0,uD1,uD2,uD3,uD4,uD5,uD6,uD7; uniform int uN; out vec4 o;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy); uvec2 d=texelFetch(uD0,p,0).xy;
  if(d.x==0u){ o=vec4(0); return; }
  vec3 c=shade(d);
  #define ADD(k,s) if(uN>k) c+=shade(texelFetch(s,p,0).xy);
  ADD(1,uD1) ADD(2,uD2) ADD(3,uD3) ADD(4,uD4) ADD(5,uD5) ADD(6,uD6) ADD(7,uD7)
  o=vec4(encode(c/float(uN))+(noise(gl_FragCoord.xy)-.5)/255.,1.);
}`;

// Legger ferdige bilder oppå hverandre mens utsnittet flytter seg.
export const LAYER_FS = HEAD + `
uniform sampler2D uTex; uniform float uFeather, uAlpha; uniform vec2 uAspect; in vec2 vUv; out vec4 o;
void main(){
  vec4 c=texture(uTex,vUv); vec2 e=min(vUv,1.-vUv)*uAspect;
  float f=uFeather>0.?smoothstep(0.,uFeather,min(e.x,e.y)):1.; o=c*f*uAlpha;
}`;

export const COPY_FS = HEAD + `uniform sampler2D uTex; out vec4 o; void main(){ o=vec4(texelFetch(uTex,ivec2(gl_FragCoord.xy),0).rgb,1.); }`;

// Glissent utvalg av piksler til fargejusteringen.
export const PROBE_FS = HEAD + `uniform usampler2D uD0; uniform vec2 uCells; out uvec2 o;
void main(){ vec2 s=vec2(textureSize(uD0,0)); o=texelFetch(uD0,ivec2(gl_FragCoord.xy/uCells*s),0).xy; }`;
