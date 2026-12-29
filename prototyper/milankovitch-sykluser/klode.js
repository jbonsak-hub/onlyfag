/* Kloden: barmark, snø gjennom året, isdekker og tørrlagt havbunn i én skyggelegger. */
import * as THREE from '/assets/geography/romlab-vendor/three-0.165.0.module.min.js';

const STOEY = `
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float stoey(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
/* T: hvor mye av istidsisen som må finnes før stedet er dekket. 0 betyr at det ligger is der i dag. */
const ISHOYDE = `
uniform sampler2D tIs;uniform float uIs;
float ishoyde(vec2 p){vec3 s=texture2D(tIs,p).rgb;float T=s.g*1.159;
 return s.b*(T<.012?1.:sqrt(clamp((uIs-T)/.2,0.,1.)));}
`;
const VERTEX = `
varying vec3 vRet;varying vec3 vPos;uniform float uLoft;${ISHOYDE}
void main(){vRet=normalize(position);
 float h=ishoyde(uv);
 vec4 w=modelMatrix*vec4(position*(1.+h*uLoft),1.);vPos=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
`;
const FRAGMENT = `
precision highp float;
varying vec3 vRet;varying vec3 vPos;
uniform sampler2D tLand,tSno;uniform vec3 uLys,uOye;uniform mat3 uVend;
uniform float uHav,uDag,uForskyv,uDek,uR2,uVarme,uDirekte,uRing,uTid;
${ISHOYDE}${STOEY}
void main(){
 vec3 n0=normalize(vRet);
 float u1=atan(-n0.z,n0.x)/6.2831853+.5,u2=fract(u1+.5)-.5;
 vec2 p=vec2(fwidth(u1)<=fwidth(u2)+1e-5?u1:u2,asin(clamp(n0.y,-1.,1.))/3.14159265+.5);
 vec3 land=texture2D(tLand,p).rgb,isd=texture2D(tIs,p).rgb,sn=texture2D(tSno,p).rgb;
 float fin=stoey(n0*70.)*.6+stoey(n0*160.)*.4-.5,grov=stoey(n0*24.)-.5;
 float lum=dot(land,vec3(.3,.59,.11));
 vec3 col=land*1.12;
 vec3 e=normalize(cross(vec3(0,1,0),n0)+1e-5),nn=cross(n0,e),n=n0;
 vec2 dx=vec2(1.6/2048.,0.),dy=vec2(0.,1.6/1024.);float cosb=max(.12,length(n0.xz));

 // Tørrlagt havbunn når isen binder vannet
 float dybde=isd.r*150.,sokkel=smoothstep(-3.,3.,uHav-dybde)*smoothstep(.01,.03,isd.r);
 if(sokkel>.001){
  float g=(texture2D(tIs,p+dx).r-texture2D(tIs,p-dx).r)-(texture2D(tIs,p+dy).r-texture2D(tIs,p-dy).r);
  vec3 bunn=mix(vec3(.60,.54,.36),vec3(.40,.44,.25),smoothstep(-.25,.3,grov+fin*.5));
  col=mix(col,bunn*(1.+clamp(g*1.4,-.25,.25)),sokkel);
 }
 // Snø og havis gjennom året
 float d=n0.y>0.?uDag:mod(uDag+182.6,365.25);
 float R=sn.r*255.,G=sn.g*255.,paaLand=max(sn.b,sokkel),ujevn=(fin*26.+grov*16.)*mix(.3,1.,paaLand);
 float m=mix(3.5,9.,paaLand),s=max(smoothstep(-m,m,R+uForskyv+ujevn-d),smoothstep(-m,m,d-(365.25-G-uForskyv-ujevn)))*smoothstep(6.,34.,R+G);
 vec3 sno=mix(vec3(.72,.82,.90)+fin*.08+grov*.05,vec3(.93,.96,1.)*(.86+clamp((lum-.24)*.7,-.16,.16)),paaLand);
 col=mix(col,sno,s*mix(.86,.93,paaLand));

 // Isdekkene
 float T=isd.g*1.159,uro=T<.012||T>1.1?0.:(fin*.028+grov*.02);
 float is=smoothstep(-.007,.007,uIs+.008-T-uro);
 if(is>.001){
  float h=ishoyde(p),hE=(ishoyde(p+dx)-ishoyde(p-dx))/cosb,hN=ishoyde(p+dy)-ishoyde(p-dy);
  n=normalize(n0-(hE*e+hN*nn)*(4.6+fin*3.)*is);
  vec3 isfarge=mix(vec3(.50,.68,.85),vec3(.87,.915,.96),smoothstep(.0,.42,h+fin*.12))+fin*.05+grov*.03;
  col=mix(col,isfarge,is);
 }
 vec3 N=normalize(uVend*n),N0=normalize(uVend*n0),V=normalize(uOye-vPos);
 vec3 ut;
 if(uDirekte>.5){
  float dag=smoothstep(-.07,.16,dot(N0,uLys)),l=max(dot(N,uLys),0.);
  ut=col*(vec3(.085,.12,.20)+dag*(.22+1.12*l)*vec3(1.06,1.,.9));
  float br=degrees(asin(clamp(n0.y,-1.,1.))),w=max(fwidth(br)*1.3,.35);
  float ring=(1.-smoothstep(w,w*2.,abs(br-65.)))*uRing;
  ut=mix(ut,mix(vec3(.30,.47,.86),vec3(1.,.80,.30),step(0.,dot(N0,uLys))),ring);
 }else{
  // Døgnmiddelet av sollyset på hver breddegrad: mørketid i vinterpolen, lyst om sommeren
  float f=asin(clamp(n0.y,-1.,1.)),H=acos(clamp(-tan(f)*tan(uDek),-1.,1.));
  float I=.90*(H*sin(f)*sin(uDek)+cos(f)*cos(uDek)*sin(H))/uR2;
  float lys=smoothstep(-.03,.86,I),form=.36+.80*max(dot(N,uLys)*.9+.1,0.);
  ut=col*form*mix(vec3(.17,.23,.38),vec3(1.05,1.02,.97),lys);
  float nord=smoothstep(.55,1.1,f);
  ut*=mix(vec3(1.),uVarme>0.?vec3(1.13,1.03,.86):vec3(.86,.96,1.10),abs(uVarme)*nord*.75);
 }
 float kant=pow(1.-max(dot(N0,V),0.),3.2);
 float belyst=uDirekte>.5?smoothstep(-.2,.4,dot(N0,uLys)):.35+.65*max(dot(N0,uLys),0.);
 ut+=vec3(.22,.46,.85)*kant*.72*belyst;
 gl_FragColor=vec4(pow(max(ut,0.),vec3(.96)),1.);
}`;
const LUFT = `
precision highp float;varying vec3 vN;varying vec3 vP;uniform vec3 uLys,uOye;uniform float uDirekte;
void main(){vec3 V=normalize(uOye-vP);float k=pow(clamp(1.-abs(dot(normalize(vN),V))/.52,0.,1.),.9);k=pow(1.-k,2.6);
 float b=uDirekte>.5?smoothstep(-.35,.5,dot(normalize(vN),uLys)):.45+.55*max(dot(normalize(vN),uLys),0.);
 gl_FragColor=vec4(vec3(.26,.54,1.)*k*b*.85,1.);}`;

export function lagKlode(tex, { ruter = 256, loft = .02, direkte = false } = {}) {
  const u = {
    tLand: { value: tex.land }, tIs: { value: tex.is }, tSno: { value: tex.sno },
    uIs: { value: 0 }, uHav: { value: 0 }, uDag: { value: 150 }, uForskyv: { value: 0 }, uDek: { value: .4 }, uR2: { value: 1 }, uVarme: { value: 0 },
    uDirekte: { value: direkte ? 1 : 0 }, uRing: { value: 0 }, uLoft: { value: loft }, uTid: { value: 0 },
    uLys: { value: new THREE.Vector3(0, 0, 1) }, uOye: { value: new THREE.Vector3() }, uVend: { value: new THREE.Matrix3() }
  };
  const gruppe = new THREE.Group();
  const kule = new THREE.Mesh(new THREE.SphereGeometry(1, ruter, ruter * .625 | 0), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTEX, fragmentShader: FRAGMENT }));
  const luft = new THREE.Mesh(new THREE.SphereGeometry(1.13, 96, 64), new THREE.ShaderMaterial({
    uniforms: { uLys: u.uLys, uOye: u.uOye, uDirekte: u.uDirekte }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN;varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: LUFT
  }));
  gruppe.add(kule, luft);
  return { gruppe, kule, u };
}

export async function hentTeksturer(stor, aniso) {
  const laster = new THREE.TextureLoader(), her = new URL('.', import.meta.url);
  const hent = async (navn, data) => {
    const t = await laster.loadAsync(new URL(navn, her).href);
    t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = aniso;
    if (data) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
    return t;
  };
  const [land, is, sno] = await Promise.all([hent(stor ? 'land.webp' : 'land-liten.webp'), hent('is.webp', true), hent('sno.webp', true)]);
  return { land, is, sno };
}
export { STOEY };
