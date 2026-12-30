import {picture,light,dark,roundRect,easeOut,clamp,label,near,mix,alpha} from './paint.js?v=20261230-ga1';
export const peaArt=['pea-yellow','pea-green'];
export const pea=(c,x,y,size,yellow,options)=>picture(c,yellow?'pea-yellow':'pea-green',x,y,size,options);
// An open pod seen from the side. peas is a list of true (yellow) and false (green).
export function pod(c,x,y,w,peas,{show=1,slots=peas.length,alpha:a=1}={}) {
  const h=w*.235;c.save();c.globalAlpha*=a;
  const shape=(k,lift)=>{c.beginPath();c.moveTo(x-w/2,y);c.bezierCurveTo(x-w*.36,y-h*k,x+w*.34,y-h*k,x+w/2,y-lift);c.bezierCurveTo(x+w*.34,y+h*k,x-w*.36,y+h*k,x-w/2,y);c.closePath();};
  shape(.95,h*.1);c.fillStyle='#4f8f34';c.fill();c.lineWidth=Math.max(1.5,w*.012);c.strokeStyle='#8cc765';c.stroke();
  shape(.66,h*.1);const g=c.createLinearGradient(0,y-h*.5,0,y+h*.5);g.addColorStop(0,'#2f6a24');g.addColorStop(1,'#a3d67a');c.fillStyle=g;c.fill();
  c.strokeStyle='#6faa4d';c.lineWidth=w*.022;c.lineCap='round';c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x-w*.56,y-h*.05,x-w*.6,y-h*.4);c.stroke();
  peas.forEach((yellow,i)=>{const u=easeOut(clamp(show*slots-i));if (u<=0) return;const px=x+((i+.5)/slots-.5)*w*.8,s=w*.8/slots*Math.min(1.05,1)*(1-.12*Math.abs((i+.5)/slots-.5)*2);picture(c,yellow?'pea-yellow':'pea-green',px,y-h*.03,Math.min(s*1.02,h*1.02)*u);});
  c.restore();
}
