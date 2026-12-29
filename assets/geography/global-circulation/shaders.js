'use strict';
/* Shaders. Every layer uses place(): longitude relative to the view, latitude and height become a point
   on a globe that can unroll into a flat map (uCurve 1 to 0). */
(() => {
  const S = LS.shaders = {};
  S.common = `
const float PI=3.14159265359;
uniform mat4 uVP; uniform vec3 uEye,uKey; uniform float uView,uCurve,uTime; uniform vec2 uPixel;
float rel(float lon){return mod(lon-uView+PI,2.*PI)-PI;}
vec3 dirAt(float l,float p){float k=max(uCurve,.001);return vec3(cos(k*p)*sin(k*l),sin(k*p),cos(k*p)*cos(k*l));}
vec3 place(float l,float p,float h){float k=max(uCurve,.001);return dirAt(l,p)*(1./k+h)+vec3(0,0,1.-1./k);}
float edge(float l){return mix(1.-smoothstep(PI-.04,PI,abs(l)),1.,step(.995,uCurve));}
float hash(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
vec3 hash3(float n){return vec3(hash(n),hash(n+17.3),hash(n+41.9));}
`;
  // Rounded rectangle through the air above a pair of latitudes: up at the warm side, across, down, and back along the ground.
  S.loop = `
vec2 loop(float s,float W,float h0,float h1,float r,out float P){
  float H=h1-h0,a=H-2.*r,b=W-2.*r,q=.5*PI*r; P=2.*(a+b)+4.*q; s=fract(s)*P;
  if(s<a)return vec2(0,h0+r+s); s-=a;
  if(s<q){float t=s/r;return vec2(r-r*cos(t),h1-r+r*sin(t));} s-=q;
  if(s<b)return vec2(r+s,h1); s-=b;
  if(s<q){float t=s/r;return vec2(W-r+r*sin(t),h1-r+r*cos(t));} s-=q;
  if(s<a)return vec2(W,h1-r-s); s-=a;
  if(s<q){float t=s/r;return vec2(W-r+r*cos(t),h0+r-r*sin(t));} s-=q;
  if(s<b)return vec2(W-r-s,h0); s-=b;
  float t=s/r;return vec2(r-r*sin(t),h0+r-r*cos(t));}
// Cells: rising latitude, sinking latitude (radians), top height, drift of one full turn.
uniform vec4 uCells[8]; uniform vec2 uShow[8];
vec3 airColor(float phi,float h,float top){
  float warm=pow(max(cos(phi),0.),1.3),t=clamp(warm*1.12-.52*h/top,0.,1.);
  return mix(mix(vec3(.25,.60,1.),vec3(.80,.90,1.),smoothstep(0.,.45,t)),mix(vec3(1.,.72,.30),vec3(1.,.36,.16),smoothstep(.62,.95,t)),smoothstep(.36,.62,t));}
// East-west displacement (radians) of air on its way round the cell. x runs from the rising to the sinking side,
// and the second half of the loop is the lower branch.
float bend(vec4 c,float x,float s){
  float low=step(.5,fract(s)),polar=max(abs(c.x),abs(c.y));vec2 k=polar<.70?vec2(.42,-.36):polar<1.2?vec2(.16,.38):vec2(.22,-.46);
  return mix(k.x*x*x,k.x+k.y*pow(max(1.-x,0.),1.35),low);}
`;

  S.surface = {
    vertex: S.common + `layout(location=0) in vec2 aGrid; out vec2 vLL; out vec3 vN,vP;
void main(){vLL=vec2(aGrid.x*PI,aGrid.y*.5*PI);vN=dirAt(vLL.x,vLL.y);vP=place(vLL.x,vLL.y,0.);gl_Position=uVP*vec4(vP,1);}`,
    fragment: S.common + `in vec2 vLL; in vec3 vN,vP; out vec4 o;
uniform float uGlint; uniform sampler2D uEarth,uSeasonA,uSeasonB,uRelief,uZones,uCloudA,uCloudB,uRamp,uRadiation,uRainYear; uniform sampler2DArray uTemp,uRain;
uniform vec3 uSun; uniform vec4 uBeam[2]; uniform float uBeamSize,uBeams;
uniform float uSunMix,uSeason,uSeasonMix,uMonth,uClouds,uFilm,uField,uFieldAlpha,uZoneAlpha,uGrid,uLines,uFade; uniform vec3 uZoneColor[10]; uniform float uPick,uPickMix; uniform vec4 uHole; uniform vec3 uBelt;
float zoneAt(ivec2 p){ivec2 s=textureSize(uZones,0);p.x=(p.x%s.x+s.x)%s.x;p.y=clamp(p.y,0,s.y-1);return floor(texelFetch(uZones,p,0).r*255.+.5);}
vec3 ramp(float v,float row){return texture(uRamp,vec2(clamp(v,.004,.996),(row+.5)/8.)).rgb;}
float months(sampler2DArray t,vec2 uv){float m=mod(uMonth,12.),a=floor(m);return mix(texture(t,vec3(uv,a)).r,texture(t,vec3(uv,mod(a+1.,12.))).r,m-a);}
float lat(float at,float w){float d=abs(degrees(vLL.y)-at),f=max(fwidth(degrees(vLL.y)),1e-4);return 1.-smoothstep(w*.5,w*.5+1.,d/f);}
void main(){
  float lon=vLL.x+uView,phi=vLL.y; vec2 uv=vec2(lon/(2.*PI)+.5,.5-phi/PI);
  if(uHole.z>0.){float l=mod(degrees(lon)+180.,360.)-180.,p=degrees(phi);if(l>uHole.x&&l<uHole.y&&p<uHole.z&&p>uHole.w)discard;}
  vec3 N=normalize(vN),E=normalize(vec3(cos(uCurve*vLL.x),0,-sin(uCurve*vLL.x))),U=cross(N,E),V=normalize(uEye-vP);
  vec3 col=texture(uEarth,uv).rgb; if(uSeasonMix>0.)col=mix(col,mix(texture(uSeasonA,uv).rgb,texture(uSeasonB,uv).rgb,uSeason),uSeasonMix);
  float r=texture(uRelief,uv).r,shore=smoothstep(.02,.11,r); vec2 e=vec2(1./2048.,1./1024.);
  #define HT(d) pow(max(0.,texture(uRelief,uv+d).r-.125),2.)
  float hx=HT(vec2(e.x,0))-HT(vec2(-e.x,0)),hy=HT(vec2(0,-e.y))-HT(vec2(0,e.y)); vec3 B=normalize(N-2.6*(hx*E/max(cos(phi),.2)+hy*U)*shore*(1.-smoothstep(1.38,1.46,abs(phi))));
  float veil=0.; if(uClouds>0.){vec2 q=uv+vec2(-.0035,.0045);veil=mix(texture(uCloudA,q).r,texture(uCloudB,q).r,uFilm)*uClouds;}
  float head=.42+.72*max(dot(B,uKey),0.)+.10*dot(N,V);
  float day=dot(N,uSun),lit=smoothstep(-.10,.10,day); vec3 sunny=vec3(.045,.07,.13)+lit*(.20+1.02*max(dot(B,uSun),0.));
  vec3 shade=mix(vec3(head),sunny,uSunMix);
  float spec=uGlint*pow(max(dot(N,normalize(mix(uKey,uSun,uSunMix)+V)),0.),46.)*(1.-shore)*(1.-veil)*mix(1.,lit,uSunMix);
  if(uZoneAlpha>0.){vec2 p=uv*vec2(textureSize(uZones,0))-.5;ivec2 i=ivec2(floor(p));vec2 f=fract(p);vec3 z=vec3(0);float in_=0.,sea=0.;
    for(int k=0;k<4;k++){ivec2 d=ivec2(k&1,k>>1);float w=(d.x==1?f.x:1.-f.x)*(d.y==1?f.y:1.-f.y),v=zoneAt(i+d);z+=w*uZoneColor[int(v)];in_+=w*float(abs(v-uPick)<.5);sea+=w*float(v<.5);}
    float ground=(1.-smoothstep(.35,.65,sea))*shore; float in2=smoothstep(.35,.65,in_); vec3 painted=mix(z,z*(.55+.9*dot(col,vec3(.35))),.45);
    vec3 all_=mix(col,painted,uZoneAlpha*.86*ground); vec3 only=mix(mix(vec3(dot(col,vec3(.33))),col,.35)*.46,mix(col,painted*1.12,.72),in2*ground); col=mix(all_,only,uPickMix*min(1.,uZoneAlpha));
  }
  if(uFieldAlpha>0.){vec3 f;float a=uFieldAlpha;
    if(uField<1.5)f=ramp((texture(uRadiation,uv).r*400.-50.)/300.,0.);
    else if(uField<2.5)f=ramp((texture(uRadiation,uv).g*255.-128.)/260.+.5,1.);
    else if(uField<3.5)f=ramp((months(uTemp,uv)*127.5-75.+45.)/80.,2.);
    else if(uField<4.5){float v=months(uRain,uv)*255./8.;f=ramp(v/21.,3.);}
    else {float v=texture(uRainYear,uv).r*255./4.;f=ramp(v/55.,3.);}
    col=mix(col,f*(.90+.24*dot(col,vec3(.4))),a);
  }
  if(uBelt.z>0.){float p=abs(degrees(phi)),k=smoothstep(uBelt.x-2.,uBelt.x+2.,p)*(1.-smoothstep(uBelt.y-2.,uBelt.y+2.,p));col*=mix(1.,.42+.72*k,uBelt.z);}
  col*=shade; col+=spec*vec3(.55,.62,.66)*(1.-min(1.,uFieldAlpha*1.6));
  for(int i=0;i<2;i++){if(uBeam[i].w<=0.)continue;vec3 a=vP-uBeam[i].xyz,b=a-dot(a,uSun)*uSun;float d=length(b),in_=(1.-smoothstep(uBeamSize-.006,uBeamSize+.004,d))*step(0.,dot(vP,uSun)),cosine=max(dot(N,uSun),0.);
    vec3 glow=mix(vec3(.80,.36,.12),vec3(1.,.88,.36),cosine);col=mix(col,glow*(.35+.95*cosine)+col*.35,in_*.86*uBeam[i].w);col=mix(col,vec3(1.,.95,.7),(1.-smoothstep(.0,.009,abs(d-uBeamSize)))*step(0.,dot(vP,uSun))*uBeam[i].w);}
  col*=1.-.42*smoothstep(.1,.9,veil);
  if(uGrid>0.){float g=max(lat(0.,1.8),.62*max(max(lat(30.,1.1),lat(-30.,1.1)),max(lat(60.,1.1),lat(-60.,1.1))));col=mix(col,vec3(1.,.98,.88),g*uGrid*.72);}
  float rim=pow(1.-max(dot(N,V),0.),2.6)*uCurve;col=mix(col,vec3(.42,.68,1.)*mix(1.,.10+lit,uSunMix),rim*.62);
  o=vec4(col*uFade,1);}`
  };

  // Space: starfield, the glow of the air around the globe, and the sun when a step shows it.
  S.sky = {
    vertex: `out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(v,.9999,1);}`,
    fragment: S.common + `in vec2 v; out vec4 o; uniform vec3 uRight,uUp,uFront; uniform vec2 uLens; uniform vec3 uSun; uniform float uSunMix,uGlow,uSpin; uniform vec4 uDisc;
float star(vec3 d,float n){vec3 a=abs(d);vec2 q=a.x>a.y&&a.x>a.z?d.yz/a.x:a.y>a.z?d.xz/a.y:d.xy/a.z;float f=a.x>a.y&&a.x>a.z?1.:a.y>a.z?2.:3.;vec2 g=q*n,i=floor(g);float s=i.x*13.7+i.y*91.3+f*301.+(d.x+d.y+d.z>0.?7.:0.);vec3 h=hash3(s);float r=length(fract(g)-.2-.6*h.xy),b=pow(h.z,14.);return b*(1.-smoothstep(.02,.07+.05*b,r));}
void main(){vec3 d=normalize(uFront+uRight*v.x*uLens.x+uUp*v.y*uLens.y);float c=cos(uSpin),s=sin(uSpin);vec3 q=vec3(c*d.x+s*d.z,d.y,c*d.z-s*d.x);
  vec3 col=mix(vec3(.020,.042,.085),vec3(.032,.068,.125),smoothstep(-1.,1.,v.y*.6+v.x*.25));
  col+=vec3(.85,.92,1.)*(star(q,26.)+.6*star(q.yzx,44.));
  float t=-dot(uEye,d);vec3 p=uEye+d*max(t,0.);float b=length(p);vec3 n=p/b;
  float a=exp(-max(b-1.,0.)*26.)*.52+exp(-max(b-1.,0.)*6.)*.13; a*=mix(1.,.12+.95*smoothstep(-.35,.45,dot(n,uSun)),uSunMix)*uGlow;
  col+=vec3(.30,.60,1.)*a;
  if(uDisc.w>0.){vec2 z=(v-uDisc.xy)*vec2(uLens.x/uLens.y,1.)/uDisc.z;float r=length(z);col+=uDisc.w*(vec3(1.,.93,.70)*(1.-smoothstep(.93,1.,r))*1.4+vec3(1.,.72,.28)*(.55*exp(-max(r-1.,0.)*3.2)+.16*exp(-max(r-1.,0.)*.8)));}
  o=vec4(col,1);}`
  };

  S.clouds = {
    vertex: S.common + `layout(location=0) in vec2 aGrid; out vec2 vLL; out vec3 vN,vP;void main(){vLL=vec2(aGrid.x*PI,aGrid.y*.5*PI);vN=dirAt(vLL.x,vLL.y);vP=place(vLL.x,vLL.y,.011);gl_Position=uVP*vec4(vP,1);}`,
    fragment: S.common + `in vec2 vLL; in vec3 vN,vP; out vec4 o; uniform sampler2D uCloudA,uCloudB; uniform float uClouds,uFilm,uSunMix; uniform vec3 uSun;
float c(vec2 uv){return mix(texture(uCloudA,uv).r,texture(uCloudB,uv).r,uFilm);}
void main(){vec2 uv=vec2((vLL.x+uView)/(2.*PI)+.5,.5-vLL.y/PI);float a=c(uv),b=c(uv+vec2(-.0022,-.0034));vec3 N=normalize(vN);float relief=clamp((a-b)*.7,-.14,.16);
  float l=mix(.62+.44*max(dot(N,uKey),0.),.05+1.05*smoothstep(-.1,.6,dot(N,uSun)),uSunMix)+relief;float rim=pow(1.-max(dot(N,normalize(uEye-vP)),0.),3.)*uCurve;
  a=smoothstep(.06,.92,a)*uClouds*(1.-.5*rim);o=vec4(mix(vec3(l),vec3(.6,.78,1.)*l,rim)*a,a);}`
  };

  // Air following the cells: ribbons that taper off behind each particle.
  S.air = {
    vertex: S.common + S.loop + `uniform float uTurn,uBend,uSpread,uReveal,uSize,uAlpha; out vec4 vC; out float vSide;
vec3 at(vec4 c,float s,float in_,float lon,out vec2 g){float P,W=abs(c.y-c.x),k=in_*.34*c.z;vec2 q=loop(s,W-2.*k,.012+k*.9,c.z-k,clamp(.42*(c.z-1.9*k),.012,.09),P);q.x+=k;float phi=c.x+sign(c.y-c.x)*q.x;g=vec2(phi,q.y);
  return place(rel(lon)+bend(c,q.x/W,s)*uBend,phi,q.y);}
void main(){int seg=gl_VertexID/2;float id=float(gl_InstanceID);vec3 r=hash3(id),r2=hash3(id+500.5);int cell=int(r2.x*7.999);vec4 c=uCells[cell];
  float P,W=abs(c.y-c.x);loop(0.,W,.012,c.z,.05,P);float s0=fract(uTime*uTurn*(.8+.4*r2.y)/P+r.x),back=.34/P*uSpread*(.7+.6*r2.z)/13.;
  float s=max(s0-float(seg)*back,0.),lon=(r.z*2.-1.)*PI,in_=sqrt(r.y);vec2 g,g2;vec3 p=at(c,s,in_,lon,g),q=at(c,s-.004,in_,lon,g2);
  vec4 a=uVP*vec4(p,1),b=uVP*vec4(q,1);vec2 d=(a.xy/a.w-b.xy/b.w)*uPixel;float L=length(d);d=L>1e-4?d/L:vec2(1,0);
  float f=1.-float(seg)/13.,side=abs(rel(lon)),all_=uAlpha*uShow[cell].x*mix(1.,1.-smoothstep(.92,1.22,side),uCurve)*smoothstep(0.,.08,s0)*smoothstep(0.,.08,1.-s0);vSide=float(gl_VertexID&1)*2.-1.;
  a.xy+=vec2(-d.y,d.x)*vSide*uSize*(.25+.75*f)*(seg==0?.12:1.)*(.7+.6*r.y)/uPixel*a.w;gl_Position=a;
  float level=abs((g.y-.032)/(c.z-.044)-.5)*2.;vC=vec4(airColor(g.x,g.y,c.z),all_*f*f*mix(1.,.10+.90*smoothstep(.55,.95,level),uBend)*mix(1.,smoothstep(0.,.05,uReveal-s),step(uReveal,.999))*edge(rel(lon)));if(all_<.004)gl_Position=vec4(2,2,2,1);}`,
    fragment: `in vec4 vC; in float vSide; out vec4 o;void main(){float a=vC.a*(1.-smoothstep(.35,1.,abs(vSide)));o=vec4(vC.rgb*a,a*.72);}`
  };

  // Solid arrows bent along a cell (kind 0) or along the ground between two latitudes (kind 1).
  S.arrow = {
    vertex: S.common + S.loop + `layout(location=0) in vec3 aShape; layout(location=1) in vec4 aA; layout(location=2) in vec4 aB; uniform float uKind,uSize,uAlpha,uTurn,uReveal,uRot; uniform vec3 uTint[4]; out vec3 vN,vP,vC; out float vA,vS;
vec3 path(float s,out vec2 g){
  if(uKind<.5){vec4 c=uCells[int(aA.x)];float P,W=abs(c.y-c.x);vec2 q=loop(s,W-.05,.032,c.z-.012,min(.085,.44*(c.z-.044)),P);float phi=c.x+sign(c.y-c.x)*(q.x+.025);g=vec2(phi,q.y);return place(aA.y,phi,q.y);}
  float phi=mix(aA.x,aA.y,s),k=pow(clamp(s,0.,1.),1.5);g=vec2(phi,0.);return place(rel(aA.z)+aA.w*k*uRot,phi,.012+.030*sin(PI*clamp(s,0.,1.)));}
void main(){float t=aShape.x,s,len=aB.x;vec2 g,gg;
  if(uKind<.5){vec4 c=uCells[int(aA.x)];float P;loop(0.,abs(c.y-c.x)-.05,.032,c.z-.012,min(.085,.44*(c.z-.044)),P);float head=fract(aA.z+uTime*uTurn/P);s=head-len/P*(1.-t);if(uReveal<.999)s=max(s,0.);float vis=mix(1.,smoothstep(0.,.02,uReveal-head)*smoothstep(.45,.62,head*P/len),step(uReveal,.999));vA=uShow[int(aA.x)].y*vis;}
  else{float cyc=fract(aB.y+uTime*uTurn);s=mix(-.02,1.,t);vA=1.;s=clamp(s,0.,1.);}
  vec3 p=path(s,gg),q=path(s+.004,g),q0=path(s-.004,g),T=normalize(q-q0);
  vec3 Nn=uKind<.5?normalize(vec3(cos(uCurve*aA.y),0,-sin(uCurve*aA.y))):normalize(dirAt(rel(aA.z),gg.x));vec3 S1=normalize(cross(T,Nn)),S2=cross(S1,T);
  float R=aShape.z*uSize*(uKind<.5?1.:aB.z);float flat_=uKind<.5?1.:.42;vec3 off=cos(aShape.y)*S1*R+sin(aShape.y)*S2*R*flat_;vP=p+off;vN=normalize(cos(aShape.y)*S1*flat_+sin(aShape.y)*S2+T*(aShape.z>1.05&&t<.999?.45:0.));
  vC=uKind<.5?airColor(gg.x,gg.y,uCells[int(aA.x)].z):uTint[int(aB.w)];vS=s-uTime*uTurn*3.;float out_=abs(rel(aA.z)+aA.w*.5*uRot)+abs(aA.w)*.5*uRot;vA*=uAlpha*(uKind<.5?1.:mix(1.-smoothstep(PI-.10,PI-.02,out_),1.,step(.995,uCurve)));
  gl_Position=uVP*vec4(vP,1);if(vA<.01)gl_Position=vec4(2,2,2,1);}`,
    fragment: S.common + `in vec3 vN,vP,vC; in float vA,vS; out vec4 o; uniform float uKind,uSheen;void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);if(dot(N,V)<0.)N=-N;float d=max(dot(N,uKey),0.),s=pow(max(dot(N,normalize(uKey+V)),0.),34.);vec3 c=vC*(.50+.62*d)+s*.42+pow(1.-max(dot(N,V),0.),3.)*.16;c+=vC*uSheen*.30*smoothstep(.72,1.,sin(vS*PI*4.)*.5+.5);o=vec4(c*vA,vA);}`
  };

  // Wind along the ground (or aloft): positions are advected in JavaScript and kept as a short history in a texture.
  S.wind = {
    vertex: S.common + `uniform sampler2D uTrail; uniform int uHead,uLength; uniform float uSize,uAlpha,uHeight; uniform vec3 uSlow,uFast; uniform float uWay,uSwell; out vec4 vC; out float vSide;
vec4 get(int k,int i){return texelFetch(uTrail,ivec2(i,k==0?uLength:(uHead-k+1+uLength)%uLength),0);}
void main(){int seg=gl_VertexID/2,i=gl_InstanceID;vec4 h=get(0,i),a=get(seg,i),b=get(seg==0?1:seg-1,i);float l0=rel(h.x);
  float la=l0+mod(a.x-h.x+PI,2.*PI)-PI,lb=l0+mod(b.x-h.x+PI,2.*PI)-PI;vec4 p=uVP*vec4(place(la,a.y,uHeight),1),q=uVP*vec4(place(lb,b.y,uHeight),1);vec2 d=(q.xy/q.w-p.xy/p.w)*uPixel*(seg==0?-1.:1.);float L=length(d);d=L>1e-4?d/L:vec2(1,0);
  float f=1.-float(seg)/float(uLength-1);vSide=float(gl_VertexID&1)*2.-1.;p.xy+=vec2(-d.y,d.x)*vSide*uSize*(1.+uSwell*abs(a.w))*(.30+.70*f)*(seg==0?.12:1.)/uPixel*p.w;gl_Position=p;
  float v=abs(a.w);vec3 c=mix(uSlow,uFast,smoothstep(.15,1.,v));c=mix(c,mix(vec3(1.,.72,.30),vec3(.42,.94,.80),smoothstep(-.10,.10,a.w)),uWay);vC=vec4(c,uAlpha*h.z*f*edge(la)*(.45+.55*smoothstep(.0,.5,v)));if(uAlpha*h.z<.004)gl_Position=vec4(2,2,2,1);}`,
    fragment: `in vec4 vC; in float vSide; out vec4 o;void main(){float a=vC.a*(1.-smoothstep(.3,1.,abs(vSide)));o=vec4(vC.rgb*a,a*.85);}`
  };

  // Soft cumulus built from many lit puffs, sorted back to front.
  S.puffs = {
    vertex: S.common + `layout(location=0) in vec2 aCorner; layout(location=1) in vec4 aPuff; layout(location=2) in vec4 aLook; uniform float uCurveSize; uniform vec3 uCamX,uCamY; out vec2 v; out vec4 vL;
void main(){float l=rel(aPuff.x);vec3 p=place(l,aPuff.y,aPuff.z);float s=aPuff.w;p+=(uCamX*aCorner.x+uCamY*aCorner.y)*s;v=aCorner;vL=aLook;vL.x*=edge(l);gl_Position=uVP*vec4(p,1);if(vL.x<.01)gl_Position=vec4(2,2,2,1);}`,
    fragment: S.common + `in vec2 v; in vec4 vL; out vec4 o; uniform sampler2D uPuff;void main(){float c=cos(vL.z),s=sin(vL.z);vec4 t=texture(uPuff,mat2(c,-s,s,c)*v*.5+.5);float a=t.r*vL.x;vec3 n=vec3(v,sqrt(max(0.,1.-dot(v,v))));float l=clamp(vL.w*.78+.20+.20*dot(n,normalize(vec3(-.42,.72,.55)))+(t.g-.5)*.30,0.,1.);vec3 col=mix(mix(vec3(.74,.81,.90),vec3(.33,.42,.55),vL.y),vec3(1.),smoothstep(.10,.98,l));o=vec4(col*a,a);}`
  };
  S.rain = {
    vertex: S.common + `uniform vec4 uRings[4]; uniform float uAlpha,uDrops; out float vA;
void main(){float id=float(gl_InstanceID);vec3 r=hash3(id+.5),q=hash3(id+900.);vec4 ring=uRings[int(q.x*3.999)];float c=floor(q.y*ring.w)+.5,lon=c/ring.w*2.*PI-PI+(r.x-.5)*2.2/ring.w,phi=ring.x+(r.y-.5)*.085;float f=fract(r.z+uTime*(.55+.25*q.z)),h=mix(.080,.002,f),e=float(gl_VertexID>>1)*.020;
  float l=rel(lon);vec4 p=uVP*vec4(place(l,phi,min(h+e,.09)),1);p.x+=(float(gl_VertexID&1)*2.-1.)*1.0/uPixel.x*p.w;gl_Position=p;vA=uAlpha*ring.z*(1.-float(gl_VertexID>>1)*.7)*smoothstep(0.,.12,f)*edge(l);if(vA<.01)gl_Position=vec4(2,2,2,1);}`,
    fragment: `in float vA; out vec4 o;void main(){o=vec4(vec3(.55,.80,1.)*vA,vA*.9);}`
  };

  // Stylised plants, far larger than life, standing on the globe.
  S.trees = {
    vertex: S.common + `layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNormal; layout(location=2) in vec3 aColor; layout(location=3) in vec4 aSpot; layout(location=4) in vec4 aWay; uniform float uGrow,uPick,uPickMix,uKind,uLift,uSize; uniform vec4 uHole; uniform vec4 uBox; uniform sampler2D uHeights; out vec3 vN,vP,vC; out float vL;
void main(){float l=rel(aSpot.x),p=aSpot.y;vec3 n=normalize(dirAt(l,p)),e=normalize(vec3(cos(uCurve*l),0,-sin(uCurve*l))),u=cross(n,e);
  float wave=smoothstep(0.,1.,uGrow*2.2-abs(p)*.75-.12*aSpot.w),back=1.+1.9*pow(max(1.-wave,0.),2.)*wave,g=clamp(wave*back,0.,1.2)*mix(1.,mix(.18,1.,float(abs(uKind-uPick)<.5)),uPickMix)*edge(l);
  float c=cos(aWay.x),s=sin(aWay.x),sway=sin(uTime*1.3+aSpot.w*40.)*.05*aPos.y*aPos.y;vec3 q=vec3(c*aPos.x-s*aPos.z+sway,aPos.y,s*aPos.x+c*aPos.z),m=vec3(c*aNormal.x-s*aNormal.z,aNormal.y,s*aNormal.x+c*aNormal.z);
  float lift=0.;if(uLift>0.){vec2 b=vec2((degrees(aSpot.x)-uBox.x)/(uBox.z-uBox.x),(uBox.y-degrees(p))/(uBox.y-uBox.w));if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.)lift=pow(max(0.,texture(uHeights,b).r-.125)/.875,2.)*uLift;}
  float k=aSpot.z*uSize*g;vP=place(l,p,-.0004+lift)+(e*q.x+n*q.y+u*q.z)*k;vN=normalize(e*m.x+n*m.y+u*m.z);vC=aColor*aWay.yzw;vL=aPos.y;gl_Position=uVP*vec4(vP,1);if(g<.02)gl_Position=vec4(2,2,2,1);}`,
    fragment: S.common + `in vec3 vN,vP,vC; in float vL; out vec4 o;void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);float d=dot(N,uKey)*.5+.5;vec3 c=vC*(.30+.95*d*d)*(.72+.30*smoothstep(0.,.9,vL));c+=vC*pow(1.-max(dot(N,V),0.),3.)*.25;o=vec4(c,1);}`
  };

  // South America in relief. The height is exaggerated so that the Andes are visible at this scale.
  S.patch = {
    vertex: S.common + `layout(location=0) in vec2 aGrid; uniform vec4 uBox; uniform float uLift; uniform sampler2D uHeights; out vec2 vUV,vLL; out vec3 vN,vP;
void main(){vUV=aGrid;float lon=radians(mix(uBox.x,uBox.z,aGrid.x)),phi=radians(mix(uBox.y,uBox.w,aGrid.y));float l=rel(lon);vLL=vec2(l,phi);float h=pow(max(0.,textureLod(uHeights,aGrid,1.).r-.125)/.875,2.)*uLift;vN=dirAt(l,phi);vP=place(l,phi,h);gl_Position=uVP*vec4(vP,1);}`,
    fragment: S.common + `in vec2 vUV,vLL; in vec3 vN,vP; out vec4 o; uniform float uGlint; uniform sampler2D uImage,uEarth,uHeights,uRainYear,uRamp; uniform vec4 uBox; uniform float uLift,uFieldAlpha,uGrid,uFade;
float lat(float at,float w){float d=abs(degrees(vLL.y)-at),f=max(fwidth(degrees(vLL.y)),1e-4);return 1.-smoothstep(w*.5,w*.5+1.,d/f);}
void main(){vec3 N=normalize(vN),E=normalize(vec3(cos(uCurve*vLL.x),0,-sin(uCurve*vLL.x))),U=cross(N,E),V=normalize(uEye-vP);vec2 e=1.2/vec2(textureSize(uHeights,0));
  #define Q(d) pow(max(0.,texture(uHeights,vUV+d).r-.125)/.875,2.)
  float w=radians(uBox.z-uBox.x)*cos(vLL.y)*2.*e.x,t=radians(uBox.y-uBox.w)*2.*e.y;vec3 B=normalize(N-(.35+.65*smoothstep(0.,.02,uLift))*max(uLift,.035)*((Q(vec2(e.x,0))-Q(vec2(-e.x,0)))/w*E+(Q(vec2(0,-e.y))-Q(vec2(0,e.y)))/t*U));
  float shore=smoothstep(.02,.11,texture(uHeights,vUV).r);vec2 g=vec2((vLL.x+uView)/(2.*PI)+.5,.5-vLL.y/PI);vec2 m=smoothstep(vec2(0),vec2(.07,.05),vUV)*smoothstep(vec2(0),vec2(.07,.05),1.-vUV);vec3 col=mix(texture(uEarth,g).rgb,texture(uImage,vUV).rgb,m.x*m.y);
  if(uFieldAlpha>0.){float v=texture(uRainYear,g).r*255./4.;col=mix(col,texture(uRamp,vec2(clamp(v/55.,.004,.996),3.5/8.)).rgb*(.80+.28*dot(col,vec3(.4))),uFieldAlpha);}
  col*=.36+.80*max(dot(B,uKey),0.)+.10*dot(N,V);col+=uGlint*pow(max(dot(N,normalize(uKey+V)),0.),46.)*(1.-shore)*vec3(.45,.5,.55)*(1.-uFieldAlpha);
  if(uGrid>0.)col=mix(col,vec3(1.,.98,.88),max(lat(0.,1.8),.62*max(lat(-30.,1.1),lat(-60.,1.1)))*uGrid*.72);
  float rim=pow(1.-max(dot(N,V),0.),2.6)*uCurve;col=mix(col,vec3(.42,.68,1.),rim*.62);o=vec4(col*uFade,1);}`
  };
  // Moist air crossing the continent: blue while it carries water, dry and golden once it has rained out.
  S.crossing = {
    vertex: S.common + `uniform vec4 uBox; uniform float uCrest[16]; uniform sampler2D uHeights; uniform float uLift,uAlpha,uSize,uTurn; uniform vec2 uSides; out vec4 vC; out float vSide;
float ground(vec2 a){vec2 b=vec2((a.x-uBox.x)/(uBox.z-uBox.x),(uBox.y-a.y)/(uBox.y-uBox.w));if(b.x<0.||b.x>1.||b.y<0.||b.y>1.)return 0.;return pow(max(0.,textureLod(uHeights,b,4.5).r-.125)/.875,2.)*uLift;}
float crest(float lat){float k=clamp((14.-lat)/4.8,0.,14.99);int i=int(k);return mix(uCrest[i],uCrest[i+1],k-float(i));}
vec2 track(float s,float lat,float east){float drift=mix(-1.6,3.4,east),l=lat+drift*s;return vec2(mix(mix(-89.,-57.,s),mix(-32.,crest(l)-5.5,s),east),l);}
void main(){int seg=gl_VertexID/2;float id=float(gl_InstanceID);vec3 r=hash3(id+7.),q=hash3(id+300.);float east=step(.42,r.x),side=mix(uSides.y,uSides.x,east),lat=mix(mix(-37.,-54.,r.z),mix(1.,-22.,r.z),east);
  float s0=fract(q.x+uTime*uTurn*(.85+.3*q.y)),s=s0-float(seg)*.0055,h=.005+.022*r.y;vec2 A=track(s,lat,east),B=track(s-.004,lat,east);
  vec4 p=uVP*vec4(place(rel(radians(A.x)),radians(A.y),ground(A)*1.12+h),1),c=uVP*vec4(place(rel(radians(B.x)),radians(B.y),ground(B)*1.12+h),1);vec2 d=(p.xy/p.w-c.xy/c.w)*uPixel;float l=length(d);d=l>1e-4?d/l:vec2(1,0);
  float f=1.-float(seg)/15.;vSide=float(gl_VertexID&1)*2.-1.;p.xy+=vec2(-d.y,d.x)*vSide*uSize*(.30+.70*f)*(seg==0?.12:1.)/uPixel*p.w;gl_Position=p;
  float over=(A.x-crest(A.y))*mix(1.,-1.,east),dry=smoothstep(-2.6,1.2,over);vC=vec4(mix(vec3(.45,.82,1.),vec3(1.,.72,.34),dry),uAlpha*side*f*smoothstep(0.,.08,s)*smoothstep(0.,.10,1.-s0)*step(0.,s)*mix(1.,.55,dry));if(uAlpha*side<.004)gl_Position=vec4(2,2,2,1);}`,
    fragment: S.wind.fragment
  };
  S.beam = {
    vertex: S.common + `layout(location=0) in vec2 aRing; uniform vec4 uBeam; uniform vec3 uSun; uniform float uBeamSize,uReach; out vec3 vN,vP; out float vL;
void main(){vec3 a=normalize(cross(vec3(0,1,0),uSun)),b=cross(uSun,a);vec3 n=cos(aRing.x)*a+sin(aRing.x)*b;vec3 start=uBeam.xyz+n*uBeamSize;float q=dot(start,uSun),c=dot(start,start)-1.,t=-q+sqrt(max(0.,q*q-c));vL=aRing.y*uReach;vP=start+uSun*(t+vL);vN=n;gl_Position=uVP*vec4(vP,1);}`,
    fragment: S.common + `in vec3 vN,vP; in float vL; out vec4 o; uniform vec4 uBeam; uniform float uReach;void main(){vec3 V=normalize(uEye-vP);float f=1.-abs(dot(normalize(vN),V)),p=pow(sin(vL*13.+uTime*5.)*.5+.5,5.);float a=uBeam.w*(.17+.30*pow(f,2.2)+.15*p)*smoothstep(uReach,uReach*.30,vL);o=vec4(mix(vec3(1.,.82,.36),vec3(1.,.95,.72),p)*a,a*.25);}`
  };
})();
