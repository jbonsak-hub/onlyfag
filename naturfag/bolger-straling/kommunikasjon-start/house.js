// A house seen from above. The signal loses strength with distance and in every wall it passes.
import {clamp,lerp} from '../nucleon-engine.js?v=20261230-ko1';
import {bars} from './radio-kit.js?v=20261230-ko1';
const loss={lett:{2.4:4,5:7},mur:{2.4:13,5:22}};
const crosses=(a,b,c,d)=>{const s=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return s(a,b,c)*s(a,b,d)<0&&s(c,d,a)*s(c,d,b)<0;};
const line=(house,from,to,band)=>{let db=-40-(band===5?7:0)-22*Math.log10(Math.max(1,Math.hypot(to[0]-from[0],to[1]-from[1])));for (const [x1,y1,x2,y2,kind] of house.walls) if (kind!=='ytter'&&crosses(from,to,[x1,y1],[x2,y2])) db-=loss[kind][band];return db;};
// The mean of three nearby points gives the shadows a soft edge, as waves have.
export const strength=(house,[x,y],to,band=2.4)=>(line(house,[x,y],to,band)+line(house,[x-.22,y-.16],to,band)+line(house,[x+.22,y+.16],to,band))/3;
export const barsOf=db=>db>-59?4:db>-66?3:db>-73?2:db>-81?1:0;
// A rough data rate in Mbit/s. The higher band carries more when the signal is strong.
export const speedOf=(db,band)=>Math.round((band===5?700:90)*clamp((db+82)/38)**1.6);
const ramp=[[-90,[92,104,122]],[-81,[122,116,140]],[-73,[226,120,92]],[-66,[246,190,92]],[-59,[150,208,128]],[-44,[52,168,106]]];
function colorAt(db) {if (db<=ramp[0][0]) return ramp[0][1];for (let i=1;i<ramp.length;i++) if (db<=ramp[i][0]) {const [a,ca]=ramp[i-1],[b,cb]=ramp[i],u=(db-a)/(b-a);return ca.map((v,k)=>lerp(v,cb[k],u));}return ramp.at(-1)[1];}
// The coloured floor is only drawn again when a sender has moved.
export class Heat {
  constructor(house){this.house=house;this.canvas=document.createElement('canvas');this.canvas.width=Math.round(house.w*12);this.canvas.height=Math.round(house.h*12);this.key='';}
  paint(senders) {
    const key=JSON.stringify(senders);if (key===this.key) return this.canvas;this.key=key;const {house,canvas}=this,c=canvas.getContext('2d'),W=canvas.width,H=canvas.height,image=c.createImageData(W,H);
    for (let y=0;y<H;y++) for (let x=0;x<W;x++) {const p=[(x+.5)/12,(y+.5)/12];let db=-120;for (const s of senders) db=Math.max(db,strength(house,s.at,p,s.band)+(s.lift??0));const [r,g,b]=colorAt(db),i=(y*W+x)*4;image.data[i]=r;image.data[i+1]=g;image.data[i+2]=b;image.data[i+3]=255;}
    c.putImageData(image,0,0);return canvas;
  }
}
const rect=(c,color,x,y,w,h,r=.12)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const furniture={
  seng(c,x,y){rect(c,'#7d5a3c',x,y,1.5,2.1);rect(c,'#f4f6f8',x+.1,y+.1,1.3,1.9);rect(c,'#c9d6e2',x+.2,y+.18,1.1,.42);rect(c,'#7fa6c9',x+.1,y+.8,1.3,1.2);},
  sofa(c,x,y){rect(c,'#5f7f93',x,y,2.6,1);rect(c,'#7d9db1',x+.2,y+.08,1.05,.62);rect(c,'#7d9db1',x+1.35,y+.08,1.05,.62);},
  bord(c,x,y){rect(c,'#b98a58',x,y,1.7,1);for (const [a,b] of [[.2,-.42],[1,-.42],[.2,1.080],[1,1.080]]) rect(c,'#8c6a48',x+a,y+b,.45,.34);},
  benk(c,x,y){rect(c,'#dfe4e6',x,y,3,.62);rect(c,'#59646c',x+.3,y+.1,.8,.42);rect(c,'#aebbc2',x+1.7,y+.12,.8,.38);},
  bad(c,x,y){rect(c,'#fff',x,y,.8,1.6,.3);rect(c,'#bfe1ee',x+.12,y+.14,.56,1.320,.24);rect(c,'#fff',x+1.300,y,.5,.7,.24);},
  pult(c,x,y){rect(c,'#a9855c',x,y,1.6,.7);rect(c,'#59646c',x+.55,y+.8,.5,.45,.2);},
  matte(c,x,y){rect(c,'#ffffff40',x,y,2.6,1.7,.3);}
};
const things={
  tv(c,s){c.fillStyle='#16202b';c.beginPath();c.roundRect(-15*s,-10*s,30*s,18*s,2*s);c.fill();c.fillStyle='#8fd0ff';c.fillRect(-13*s,-8*s,26*s,14*s);c.fillStyle='#16202b';c.fillRect(-6*s,8*s,12*s,3*s);},
  pc(c,s){c.fillStyle='#3a4754';c.beginPath();c.roundRect(-12*s,-10*s,24*s,16*s,2*s);c.fill();c.fillStyle='#d9ecfa';c.fillRect(-10*s,-8*s,20*s,12*s);c.fillStyle='#3a4754';c.beginPath();c.roundRect(-16*s,6*s,32*s,4*s,2*s);c.fill();},
  mobil(c,s){c.fillStyle='#16202b';c.beginPath();c.roundRect(-7*s,-12*s,14*s,24*s,3*s);c.fill();c.fillStyle='#d9f2e6';c.fillRect(-5*s,-9*s,10*s,17*s);},
  spill(c,s){c.fillStyle='#3b3f63';c.beginPath();c.roundRect(-15*s,-8*s,30*s,17*s,8*s);c.fill();c.strokeStyle='#fff';c.lineWidth=2.4*s;c.beginPath();c.moveTo(-11*s,0);c.lineTo(-4*s,0);c.moveTo(-7.5*s,-3.5*s);c.lineTo(-7.5*s,3.5*s);c.stroke();c.fillStyle='#ffd76a';for (const [x,y] of [[6,-2.500],[10,1.500]]) {c.beginPath();c.arc(x*s,y*s,2*s,0,7);c.fill();}}
};
export function fit(house,w,h,pad=10) {const k=Math.min((w-2*pad)/house.w,(h-2*pad)/house.h);return {k,x:(w-house.w*k)/2,y:(h-house.h*k)/2,to:p=>[(w-house.w*k)/2+p[0]*k,(h-house.h*k)/2+p[1]*k],from:(px,py)=>[(px-(w-house.w*k)/2)/k,(py-(h-house.h*k)/2)/k]};}
export function drawHouse(c,house,view,heat,signals,{label}) {
  const {k,x,y}=view,s=clamp(k/44,.62,1.25);c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(heat,x,y,house.w*k,house.h*k);
  c.save();c.translate(x,y);c.scale(k,k);c.globalAlpha=.62;for (const [kind,fx,fy] of house.furniture) furniture[kind](c,fx,fy);c.restore();
  for (const [x1,y1,x2,y2,kind] of house.walls) {c.lineCap=kind==='lett'?'butt':'square';for (const [color,width] of kind==='lett'?[['#6b5a49',.13],['#f1e3cb',.07]]:kind==='mur'?[['#4d545c',.34],['#8b949d',.24]]:[['#2d3a42',.3]]) {c.strokeStyle=color;c.lineWidth=width*k;c.beginPath();c.moveTo(x+x1*k,y+y1*k);c.lineTo(x+x2*k,y+y2*k);c.stroke();}
    if (kind==='mur') {c.save();c.strokeStyle='#4d545c';c.lineWidth=1;const n=Math.round(Math.hypot(x2-x1,y2-y1)/.32);for (let i=1;i<n;i++) {const px=x+lerp(x1,x2,i/n)*k,py=y+lerp(y1,y2,i/n)*k,d=.11*k;c.beginPath();if (x1===x2) {c.moveTo(px-d,py);c.lineTo(px+d,py);} else {c.moveTo(px,py-d);c.lineTo(px,py+d);}c.stroke();}c.restore();}}
  for (const room of house.rooms) label(c,room[0],x+room[1]*k,y+room[2]*k,{size:clamp(14*s,11.500,16),color:'#16202b',halo:false,weight:700,alpha:.72});
  house.devices.forEach((d,i)=>{const px=x+d.at[0]*k,py=y+d.at[1]*k,n=signals[i],bw=58*s,bh=44*s;c.fillStyle='#fffffff2';c.beginPath();c.roundRect(px-bw/2,py-bh/2,bw,bh,9*s);c.fill();c.strokeStyle=n>2?'#1f7a48':'#c2412f';c.lineWidth=2.200*s;c.stroke();c.save();c.translate(px-bw*.2,py);things[d.kind](c,.82*s);c.restore();bars(c,px+bw*.08,py+9*s,.68*s,n,{on:n>2?'#1f7a48':'#c2412f',off:'#0f172a26'});});
  c.restore();
}
