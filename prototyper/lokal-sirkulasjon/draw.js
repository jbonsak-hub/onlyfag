// Common canvas marks, in a 1000 by 620 drawing space.
export const clamp=x=>Math.min(1,Math.max(0,x));
export function smooth(x){const a=clamp(x);return a*a*(3-2*a)}
export function circle(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
}
export function label(c,x,y,value,size=24,color='#12384c',background='#ffffffec'){
  c.save();
  c.font='700 '+size+'px "Segoe UI",system-ui,sans-serif';
  c.textAlign='center';c.textBaseline='middle';
  const w=c.measureText(value).width+size*1.08,h=size*1.54;
  if(background){
    c.fillStyle=background;
    c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h*.36);c.fill();
  }
  c.fillStyle=color;c.fillText(value,x,y-size*.035);
  c.restore();
}
export function arrow(c,x,y,endX,endY,color,width=7){
  const len=Math.hypot(endY-y,endX-x);
  if(len<4)return;
  c.save();c.translate(x,y);c.rotate(Math.atan2(endY-y,endX-x));
  const w=Math.min(width,len/4),tip=w*2.95;
  c.beginPath();
  c.moveTo(0,-w/2);c.lineTo(len-tip,-w/2);c.lineTo(len-tip*1.22,-w*1.67);
  c.lineTo(len,0);c.lineTo(len-tip*1.22,w*1.67);c.lineTo(len-tip,w/2);
  c.lineTo(0,w/2);c.arc(0,0,w/2,Math.PI/2,1.5*Math.PI);
  c.closePath();
  c.lineWidth=Math.min(w*.55,5);c.lineJoin='round';c.strokeStyle='#ffffffed';c.stroke();
  c.fillStyle=color;c.fill();c.restore();
}
