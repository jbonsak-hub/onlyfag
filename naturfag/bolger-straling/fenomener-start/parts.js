// Small drawings shared by the chapters about wave phenomena.
import {glow} from '../nucleon-engine.js?v=20261230-bf1';
import {tau} from '../bolger-start/wave-kit.js?v=20261230-bf1';

export const line=(c,...points)=>{c.beginPath();points.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));};
// A ring that shows where to start.
export function hintRing(c,stage,x,y,r,color='#fff') {
  const u=stage.reduced?.4:(stage.time*.7)%1;
  c.save();c.globalAlpha=1-u;c.strokeStyle=color;c.lineWidth=2.6;c.beginPath();c.arc(x,y,r*(1+u*.9),0,tau);c.stroke();c.restore();
}
// A ray of light through the given points.
export function beam(c,points,color='#ffe27a',width=3,alpha=1) {
  if (alpha<=0) return;
  c.save();c.lineJoin=c.lineCap='round';c.strokeStyle=color;
  for (const [w,a] of [[width*4.5,.13],[width*2.4,.22],[width,1]]) {c.globalAlpha=alpha*a;c.lineWidth=w;line(c,...points);c.stroke();}
  c.restore();
}
export function arrowHead(c,x,y,angle,size,color) {
  c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;c.beginPath();c.moveTo(size,0);c.lineTo(-size*.7,-size*.7);c.lineTo(-size*.3,0);c.lineTo(-size*.7,size*.7);c.fill();c.restore();
}
// An angle at (x, y) between two directions, measured in radians from straight up.
export function angleMark(c,x,y,r,from,to,color) {
  c.save();c.strokeStyle=color;c.fillStyle=color+'33';c.lineWidth=2.4;c.beginPath();c.moveTo(x,y);c.arc(x,y,r,Math.min(from,to)-Math.PI/2,Math.max(from,to)-Math.PI/2);c.closePath();c.fill();c.beginPath();c.arc(x,y,r,Math.min(from,to)-Math.PI/2,Math.max(from,to)-Math.PI/2);c.stroke();c.restore();
}
export function sun(c,x,y,r) {glow(c,x,y,r*4.2,'#ffe6a0',.95);c.fillStyle='#fff6d8';c.beginPath();c.arc(x,y,r,0,tau);c.fill();}
