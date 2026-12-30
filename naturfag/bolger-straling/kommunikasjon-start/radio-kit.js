// Shared parts for wireless communication: the code for letters, the wave that
// carries it, and drawings of phones, masts and people.
import {clamp,smooth} from '../nucleon-engine.js?v=20261230-bf1';
export const tau=2*Math.PI;
export const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ';
// The eight bits a phone uses for a capital letter. The last five are the number of the letter.
export const byteOf=letter=>letter.charCodeAt(0).toString(2).padStart(8,'0');
export const letterOf=bits=>{const n=parseInt(bits,2)-64;return n>0&&n<27?alphabet[n-1]:'?';};
export const words=['SOL','HAV','TUR','SKI','BIL','HUS','TOG','FEM','LYS','BUSS','KATT','HEST','FILM','PIZZA','VENN','MAT','SKO','HATT','FEST','MUS'];
export const lowBit=.3;
// Height of the wave at u, counted in bits. There is a whole number of waves in each bit, so the wave never jumps.
export function carrier(bits,mode='amplitude') {
  return u=>{const i=clamp(Math.floor(u),0,bits.length-1),bit=+bits[i];return mode==='amplitude'?(bit?1:lowBit)*Math.sin((u-i)*3*tau):.72*Math.sin((u-i)*(bit?5:2)*tau);};
}
// Draws the wave in fields. `shape` is a function of u, and `colors` gives one colour for each bit.
export function drawWave(c,x,y,w,amp,n,shape,{color='#ffe08a',width=2.6,colors,step=1.4}={}) {
  c.save();c.lineWidth=width;c.lineJoin=c.lineCap='round';
  for (let i=0;i<n;i++) {const from=x+i/n*w,to=x+(i+1)/n*w;c.strokeStyle=colors?.[i]??color;c.beginPath();for (let q=from;q<=to+.01;q+=Math.min(step,Math.max(.01,to-q||1))) {const u=Math.min((q-x)/w*n,i+.9999);c[q===from?'moveTo':'lineTo'](q,y-amp*shape(u));}c.stroke();}
  c.restore();
}
export function phone(c,x,y,s,{tilt=0,screen='#dff3ec',text='',mine=true,glow:lit=0}={}) {
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);c.fillStyle='#1c2735';c.beginPath();c.roundRect(-17,-32,34,64,7);c.fill();c.fillStyle=screen;c.beginPath();c.roundRect(-14,-27,28,52,3);c.fill();
  if (text) {c.fillStyle=mine?'#2f7d5f':'#e6e9ee';c.beginPath();c.roundRect(mine?-9:-12,-20,21,13,5);c.fill();c.fillStyle=mine?'#fff':'#1c2735';c.font='700 9px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(text,mine?1.5:-1.500,-13);}
  if (lit) {c.strokeStyle=`rgba(255,224,138,${lit})`;c.lineWidth=3;c.beginPath();c.roundRect(-18.500,-33.500,37,67,8);c.stroke();}
  c.restore();
}
// The foot of the mast is at (x, y). It is 150 units tall.
export function mast(c,x,y,s,{color='#dbe6ee',dark='#7f95a6'}={}) {
  c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';c.strokeStyle=dark;c.lineWidth=2.2;const half=t=>18*(1-t)+4*t;
  c.beginPath();for (let i=0;i<7;i++) {const a=i/7,b=(i+1)/7,ya=-128*a,yb=-128*b,d=i%2?1:-1;c.moveTo(-half(a)*d,ya);c.lineTo(half(b)*d,yb);c.moveTo(-half(b),yb);c.lineTo(half(b),yb);}c.stroke();
  c.strokeStyle=color;c.lineWidth=4;c.beginPath();c.moveTo(-18,0);c.lineTo(-4,-128);c.lineTo(-4,-150);c.moveTo(18,0);c.lineTo(4,-128);c.lineTo(4,-150);c.stroke();
  c.fillStyle='#fff';for (const px of [-15,0,15]) {c.beginPath();c.roundRect(px-4.500,-152,9,32,3);c.fill();}c.strokeStyle='#9fb1bf';c.lineWidth=1.2;for (const px of [-15,0,15]) {c.beginPath();c.roundRect(px-4.500,-152,9,32,3);c.stroke();}
  c.restore();
}
// Rings that run out from a sender. `from` and `to` are angles.
export function rings(c,x,y,time,{reach=120,gap=26,start=12,speed=60,from=-.6,to=.6,color='#ffe08a',width=2.6,strength=1}={}) {
  c.save();c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';for (let r=start+(time*speed)%gap;r<reach;r+=gap) {c.globalAlpha=strength*smooth(start-2,start+gap*.6,r)*(1-smooth(reach*.55,reach,r));c.beginPath();c.arc(x,y,r,from,to);c.stroke();}c.restore();
}
// Someone who sits and looks at a phone. The feet stand on (x, y), and `face` is 1 to the right.
export function sitting(c,x,y,s,{face=1,shirt='#e2574c',trousers='#34507a',hair='#4a2f22',skin='#e8b48c',long=false}={}) {
  c.save();c.translate(x,y);c.scale(s*face,s);c.lineCap=c.lineJoin='round';
  if (long) {c.fillStyle=hair;c.beginPath();c.ellipse(-21,-98,13,24,.1,0,tau);c.fill();}
  c.strokeStyle=trousers;c.lineWidth=15;c.beginPath();c.moveTo(-18,-44);c.lineTo(12,-44);c.lineTo(13,-8);c.stroke();c.fillStyle='#26303d';c.beginPath();c.ellipse(18,-4,13,5.500,0,0,tau);c.fill();
  c.strokeStyle=shirt;c.lineWidth=29;c.beginPath();c.moveTo(-17,-56);c.lineTo(-15,-82);c.stroke();
  c.fillStyle=skin;c.fillRect(-19,-107,10,14);c.beginPath();c.arc(-11,-119,16,0,tau);c.fill();c.fillStyle=hair;c.beginPath();c.arc(-13,-122,16.500,Math.PI*.8,Math.PI*1.95);c.closePath();c.fill();
  c.fillStyle='#26201c';c.beginPath();c.arc(-2.500,-117,1.900,0,tau);c.fill();c.strokeStyle='#8a4a3a';c.lineWidth=1.700;c.beginPath();c.arc(-4,-113,5,.3,1.500);c.stroke();
  c.strokeStyle='#0002';c.lineWidth=13;c.beginPath();c.moveTo(-15,-84);c.lineTo(-4,-63);c.stroke();c.strokeStyle=shirt;c.lineWidth=11;c.beginPath();c.moveTo(-15,-84);c.lineTo(-4,-64);c.lineTo(8,-70);c.stroke();c.strokeStyle=skin;c.lineWidth=8;c.beginPath();c.moveTo(8,-70);c.lineTo(15,-74);c.stroke();
  c.restore();return [x+20*s*face,y-82*s];
}
export function bench(c,x,y,s) {
  c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#4b3a2c';c.lineWidth=6;c.lineCap='round';c.beginPath();for (const px of [-74,74]) {c.moveTo(px,0);c.lineTo(px,-36);c.moveTo(px,-36);c.lineTo(px-(px>0?-4:4),-80);}c.stroke();
  c.fillStyle='#a9713f';for (const [yy,hh] of [[-84,10],[-68,10],[-40,9]]) {c.beginPath();c.roundRect(-90,yy,180,hh,4);c.fill();}c.restore();
}
export function router(c,x,y,s,{lit=1}={}) {
  c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#23303c';c.lineWidth=3.400;c.lineCap='round';c.beginPath();c.moveTo(-13,-6);c.lineTo(-17,-26);c.moveTo(13,-6);c.lineTo(17,-26);c.stroke();c.fillStyle='#23303c';c.beginPath();c.roundRect(-21,-8,42,16,5);c.fill();c.fillStyle=lit?'#6fe0a6':'#59636d';for (let i=0;i<4;i++) {c.beginPath();c.arc(-12+i*8,0,2,0,tau);c.fill();}c.restore();
}
// Four bars that show how strong the signal is.
export function bars(c,x,y,s,n,{on='#1f7a48',off='#0002'}={}) {for (let i=0;i<4;i++) {c.fillStyle=i<n?on:off;c.beginPath();c.roundRect(x+i*7*s,y-(6+i*5)*s,5*s,(6+i*5)*s,1.500*s);c.fill();}}
export function hills(c,w,ground,h,{sky=['#5fb2dd','#d8f0ee'],far='#9cc6bd',near='#6ba98b',seed=0}={}) {
  const g=c.createLinearGradient(0,0,0,ground);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);c.fillStyle=g;c.fillRect(0,0,w,ground+2);
  for (const [color,base,a,b] of [[far,.17,.055,2.1],[near,.085,.032,3.7]]) {c.fillStyle=color;c.beginPath();c.moveTo(0,ground+1);for (let x=0;x<=w+8;x+=8) c.lineTo(x,ground-h*(base+a*Math.sin(x/w*b*3+b+seed)+a*.4*Math.sin(x/w*b*8+seed)));c.lineTo(w+8,ground+1);c.fill();}
}
