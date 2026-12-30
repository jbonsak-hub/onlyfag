// Shared parts for the lesson about stars and the universe.
import {glow,clamp,lerp,seeded} from '../nucleon-engine.js?v=20261230-ko2';
import {apparentColor} from '../stellar-color.js?v=20261215-planck';
export const tau=2*Math.PI,year=31557600;
export const hex=rgb=>'#'+rgb.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
export const mix=(a,b,u)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);return hex(x.map((v,i)=>lerp(v,y[i],u)));};
const colors=new Map();
export function starColor(kelvin) {const k=Math.round(kelvin/50)*50;if (!colors.has(k)) colors.set(k,hex(apparentColor(clamp(k,1000,25000))));return colors.get(k);}
// How strongly each wavelength shines compared with the strongest one (Planck's law).
const strength=(nm,kelvin)=>1/((nm/1000)**5*(Math.exp(14387.77/(nm/1000)/kelvin)-1));
export const peakOf=kelvin=>2897772/kelvin;
export const curve=(nm,kelvin)=>strength(nm,kelvin)/strength(peakOf(kelvin),kelvin);

// The surface of a star: bright and dark patches, darker towards the edge.
const surfaces=new Map();
function surface(color) {
  if (surfaces.has(color)) return surfaces.get(color);
  const size=340,canvas=document.createElement('canvas');canvas.width=canvas.height=size;const c=canvas.getContext('2d'),m=size/2,random=seeded(9);
  // Granules glow. The gaps between them are only a little deeper in colour, so the star never looks like a stone.
  const [red,,blue]=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),deep=red-blue>90?mix(color,'#a02800',.34):blue>red+12?mix(color,'#3558c8',.32):mix(color,'#d08a38',.26),pale=mix(color,'#ffffff',.72);
  c.beginPath();c.arc(m,m,m-1,0,tau);c.clip();c.fillStyle=color;c.fillRect(0,0,size,size);
  const blob=(count,r0,r1,fill,alpha)=>{for (let i=0;i<count;i++) {const a=random()*tau,d=Math.sqrt(random())*m,x=m+Math.cos(a)*d,y=m+Math.sin(a)*d,r=r0+random()**2*r1,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,fill+alpha);g.addColorStop(1,fill+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}};
  blob(90,16,34,deep,'40');blob(700,4,11,pale,'58');blob(260,3,7,deep,'50');blob(26,8,22,'#ffffff','5c');
  const core=c.createRadialGradient(m,m,0,m,m,m);core.addColorStop(0,pale+'b0');core.addColorStop(.7,pale+'30');core.addColorStop(1,pale+'00');c.fillStyle=core;c.fillRect(0,0,size,size);
  const edge=c.createRadialGradient(m,m,m*.72,m,m,m);edge.addColorStop(0,deep+'00');edge.addColorStop(.86,deep+'66');edge.addColorStop(1,color+'cc');c.fillStyle=edge;c.fillRect(0,0,size,size);
  if (surfaces.size>60) surfaces.delete(surfaces.keys().next().value);surfaces.set(color,canvas);return canvas;
}
export function drawStar(c,x,y,r,kelvin,{time=0,alpha=1,halo=1,color=starColor(kelvin)}={}) {
  if (alpha<=0||r<=0) return;c.save();c.globalAlpha*=alpha;const base=c.globalAlpha;
  if (halo) {glow(c,x,y,r*2.3+6,color,.62*halo);glow(c,x,y,r*1.4+3,color,.7*halo);}
  if (r<7) {c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();glow(c,x,y,r*1.5,'#ffffff',.9);}
  else {const s=surface(color);c.translate(x,y);c.rotate(time*.03);c.drawImage(s,-r,-r,2*r,2*r);c.globalAlpha=base*.5;c.rotate(1.9-time*.055);c.drawImage(s,-r,-r,2*r,2*r);}
  c.restore();
}
export function ball(c,x,y,r,a,b) {const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill();}
export function drawEarth(c,x,y,r) {glow(c,x,y,r*2.4,'#62b6ff',.5);ball(c,x,y,r,'#8fd0ff','#1b5fa8');if (r<3) return;c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();c.fillStyle='#5fb36a';for (const [dx,dy,k] of [[-.35,-.3,.42],[-.1,.3,.3],[.5,.1,.36],[.35,-.6,.24]]) {c.beginPath();c.ellipse(x+dx*r,y+dy*r,k*r,k*r*.7,dx*2,0,tau);c.fill();}c.restore();}

// A dark sky with many faint stars.
export function makeSky(count,seed) {const random=seeded(seed);return Array.from({length:count},()=>({x:random(),y:random(),r:.4+random()**6*1.3,a:.25+.6*random(),color:['#cfe0ff','#ffffff','#ffe9cf','#ffd3b0'][Math.floor(random()**1.5*4)]}));}
export function paintSky(c,w,h,sky,{top='#04070f',bottom='#0a1628',alpha=1}={}) {
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,w,h);
  c.save();for (const s of sky) {c.globalAlpha=s.a*alpha;c.fillStyle=s.color;c.beginPath();c.arc(s.x*w,s.y*h,s.r,0,tau);c.fill();}c.restore();
}

// A spiral galaxy, drawn once and then reused in every size.
const galaxies=new Map();
function galaxySprite(tint,seed,fine) {
  const key=tint+seed+fine;if (galaxies.has(key)) return galaxies.get(key);
  const size=fine?1100:380,canvas=document.createElement('canvas');canvas.width=canvas.height=size;const c=canvas.getContext('2d'),m=size/2,random=seeded(seed);c.globalCompositeOperation='lighter';
  const disc=c.createRadialGradient(m,m,0,m,m,m*.95);disc.addColorStop(0,tint+'66');disc.addColorStop(.5,tint+'22');disc.addColorStop(1,tint+'00');c.fillStyle=disc;c.fillRect(0,0,size,size);
  for (let i=0;i<(fine?9000:2600);i++) {const u=random()**.8,arm=i%2*Math.PI+(i%7===0?Math.PI/2:0),a=arm+u*5.6+(random()-.5)*(.95-.45*u),r=(.06+.9*u)*m*.97+(random()-.5)*size*.032,x=m+Math.cos(a)*r,y=m+Math.sin(a)*r;c.globalAlpha=(.24+.5*random())*(1-.55*u);c.fillStyle=random()<.12?'#ff9fb0':random()<.4?'#ffffff':random()<.5?'#a9c8ff':tint;c.beginPath();c.arc(x,y,.5+random()**3*2.1,0,tau);c.fill();}
  c.globalAlpha=1;const core=c.createRadialGradient(m,m,0,m,m,m*.26);core.addColorStop(0,'#fff4d6');core.addColorStop(.4,'#ffdc9a99');core.addColorStop(1,'#ffdc9a00');c.fillStyle=core;c.fillRect(0,0,size,size);
  galaxies.set(key,canvas);return canvas;
}
export function drawGalaxy(c,x,y,r,{tint='#9db9ff',seed=3,tilt=.5,turn=0,spin=0,alpha=1,fine=false}={}) {
  if (alpha<=0) return;c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(turn);c.scale(1,tilt);c.rotate(spin);c.drawImage(galaxySprite(tint,seed,fine),-r,-r,2*r,2*r);c.restore();
}
// The pictures from the main lesson, faded towards the edge so that they melt into the sky.
export function art(name,done) {
  const image=new Image(),canvas=document.createElement('canvas');canvas.width=canvas.height=320;canvas.ready=false;
  image.onload=()=>{const c=canvas.getContext('2d');c.drawImage(image,0,0,320,320);c.globalCompositeOperation='destination-in';const g=c.createRadialGradient(160,160,100,160,160,158);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,320,320);canvas.ready=true;done?.();};
  image.src=new URL(`../stellar-art/${name}.webp`,import.meta.url).href;return canvas;
}
// Large numbers in words, so that they can be compared.
export function years(value) {
  const f=(v,d)=>v.toLocaleString('nb-NO',{maximumFractionDigits:d});
  if (value>=9.995e11) return f(value/1e12,1)+' billioner år';if (value>=9.95e8) return f(value/1e9,1)+' milliarder år';if (value>=9.95e5) return f(value/1e6,1)+' millioner år';
  return f(value>=1000?Math.round(value/100)*100:value,value<20?1:0)+' år';
}
