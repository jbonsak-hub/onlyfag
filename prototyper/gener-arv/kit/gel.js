// A gel: DNA pieces move down, and the short ones go furthest. bands are lengths from 0 (short) to 1 (long).
import {label,roundRect,easeOut,clamp,mix,seeded} from './paint.js?v=20261230-ga1';
export const bandY=(length,h)=>h*(.12+.8*(1-length));
export function drawGel(c,box,lanes,{run=1,size=14,hint=null}={}) {
  const [x,y,w,h]=box,n=lanes.length,lw=w/n;c.save();roundRect(c,x,y,w,h,12);const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#0c1f3d');g.addColorStop(1,'#091629');c.fillStyle=g;c.fill();c.lineWidth=2;c.strokeStyle='#41628a';c.stroke();c.clip();
  lanes.forEach((lane,i)=>{
    const cx=x+(i+.5)*lw,bw=lw*.62;if (lane.lit) {c.fillStyle='#ffe08a22';c.fillRect(x+i*lw,y,lw,h);}
    c.fillStyle='#02070d';roundRect(c,cx-bw/2,y+h*.035,bw,h*.028,3);c.fill();
    lane.bands.forEach((b,k)=>{const yy=y+h*.05+(bandY(b,h)-h*.05)*run,color=lane.colors?.[k]??'#7dffb0',bh=Math.max(4,h*.016);c.save();c.shadowColor=color;c.shadowBlur=12;c.fillStyle=color;c.globalAlpha=.92;roundRect(c,cx-bw/2,yy-bh/2,bw,bh,bh/2);c.fill();c.fill();c.restore();});
  });
  if (hint!==null) {c.setLineDash([6,6]);c.strokeStyle='#ffe08a99';c.lineWidth=1.5;for (const b of hint) {const yy=y+bandY(b,h);c.beginPath();c.moveTo(x,yy);c.lineTo(x+w,yy);c.stroke();}c.setLineDash([]);}
  c.restore();
  lanes.forEach((lane,i)=>label(c,lane.name,x+(i+.5)*lw,y-size*.95,{size,weight:700,color:lane.color??'#eaf4f6'}));
}
export const laneRect=(box,n,i)=>[box[0]+i*box[2]/n+2,box[1],box[2]/n-4,box[3]];
// A pattern of lengths that are easy to tell apart.
export const pattern=(n,used=[],gap=.065)=>{const out=[];for (let k=0;out.length<n&&k<900;k++) {const v=Math.round((.04+Math.random()*.92)*50)/50;if (![...out,...used].some(q=>Math.abs(q-v)<gap)) out.push(v);}return out;};
