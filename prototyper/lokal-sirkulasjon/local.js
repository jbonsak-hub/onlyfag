import {drawCoast} from './coast.js';
import {clamp,smooth,circle,label,arrow} from './draw.js';

const {sin,cos,PI}=Math, tau=2*PI;
const hot='#c5441d', cool='#105b9f';
function glow(c,x,y,w,h,rgb){
  c.save();c.translate(x,y);c.scale(w,h);
  const fill=c.createRadialGradient(0,0,0,0,0,1);
  fill.addColorStop(0,rgb+'a1');fill.addColorStop(.55,rgb+'4f');fill.addColorStop(1,rgb+'00');
  circle(c,0,0,1,fill);c.restore();
}
function sunlight(c,t,heat){
  if(!heat)return;
  c.save();c.globalAlpha=heat;
  const fan=c.createLinearGradient(135,112,760,451);
  fan.addColorStop(0,'#fffdbe97');fan.addColorStop(.5,'#fff6b720');fan.addColorStop(1,'#ffd25896');
  c.fillStyle=fan;
  c.beginPath();c.moveTo(149,117);c.lineTo(948,420);c.lineTo(585,469);c.fill();
  for(let i=0;i<4;i++){
    const dx=491+i*84,dy=354-i*10;
    const u=(t/3+i*.29)%1;
    c.globalAlpha=heat*(.31+.65*sin(PI*u));
    const k=.095+.74*u;
    c.lineWidth=5;c.strokeStyle='#ffef93';c.lineCap='round';
    c.beginPath();c.moveTo(127+dx*k,102+dy*k);c.lineTo(127+dx*(k+.145),102+dy*(k+.145));c.stroke();
  }
  glow(c,744,440,208,55,'#ffab32');
  for(let i=0;i<7;i++){
    const s=(t/2+i*.23)%1;
    const x=642+31*i+sin(i*2)*8;
    c.strokeStyle='#dc520f';c.globalAlpha=heat*sin(s*PI)*.9;c.lineWidth=4;
    c.beginPath();
    for(let j=0;j<30;j++) c.lineTo(x+sin(j*.19+s*tau)*4,447-61*s-j*1.2);
    c.stroke();
  }
  c.restore();
}
// Equal numbers of molecules show the changing volume of a parcel.
function parcel(c,x,y,r,warm,t,small){
  const color=warm?hot:cool;
  c.save();c.translate(x,y);
  const g=c.createRadialGradient(-r*.26,-r*.35,0,0,0,r);
  g.addColorStop(0,'#ffffffdc');g.addColorStop(.85,warm?'#ffebcce8':'#e2f9ffff');
  g.addColorStop(1,warm?'#ffb65ae8':'#adddffff');
  circle(c,0,0,r,g);
  c.lineWidth=7;c.strokeStyle='white';c.stroke();c.strokeStyle=color;c.lineWidth=3;c.setLineDash([8,6]);c.stroke();c.setLineDash([]);
  for(let i=0;i<12;i++){
    const a=i*2.4+.16*sin(i+t*.93),d=r*.786*Math.sqrt((i+.42)/12);
    const px=cos(a)*d+sin(i*8+t*2.5)*r*.044,py=sin(a)*d+sin(i*5+t*3.7)*r*.045;
    circle(c,px,py,small?8.5:7.2,color);
    circle(c,px-2,py-2,2.5,'#ffffff85');
  }
  c.restore();
}
function heating(c,{time:t,heat,labels,small}){
  const rise=smooth((t-2)/6);
  const active=smooth((t+.7)/3);
  const h=heat*(.2+.8*active);
  sunlight(c,t,heat);
  const x=737,y=346-168*rise*heat,r=62+36*h;
  parcel(c,272,346,62,false,t,small);
  if(labels)label(c,272,242,heat?'Kjøligere luft':'Luft',small?31:24,cool);
  c.save();
  // The next warm parcel starts at the ground. Avoid depicting the
  // rising parcel falling back down through the heated air as it loops.
  if(heat)c.globalAlpha=smooth((12-t)/1.15)*(.45+.55*smooth(t/.75));
  parcel(c,x,y,r,h>0,t*(1+h),small);
  if(heat>0){
    c.save();c.globalAlpha*=clamp(heat*4);
    arrow(c,890,354,890,320-200*heat*(.28+.72*rise),hot,small?14:11);
    c.restore();
  }
  if(labels)label(c,x,y-r-(small?39:33),heat?'Varmere luft':'Luft',small?31:24,heat?hot:cool);
  c.restore();
}

// Four smoothly joined curves, followed by both the air tracers and arrows.
// The same paths are mirrored horizontally to reverse the cell at night.
const curves=[
  [664,343,795,343,795,114,664,114],
  [664,114,558,114,445,114,336,114],
  [336,114,205,114,205,343,336,343],
  [336,343,445,343,558,343,664,343]
];
function point(s,offset,night){
  const i=Math.floor(s)%4,u=s-Math.floor(s),v=1-u,b=curves[i];
  function pos(k){return v*v*v*b[k]+3*v*v*u*b[k+2]+3*v*u*u*b[k+4]+u*u*u*b[k+6]}
  function slope(k){return v*v*(b[k+2]-b[k])+2*v*u*(b[k+4]-b[k+2])+u*u*(b[k+6]-b[k+4])}
  const a=Math.atan2(slope(1),slope(0));
  const x=pos(0)-offset*sin(a),y=pos(1)+offset*cos(a);
  return [night?1000-x:x,y];
}
function cloud(c,t,small){
  c.save();
  const x=747+sin(t*PI/3)*6;
  for(let i=0;i<23;i++){
    const u=(t/1.5+i*.347)%1;
    c.globalAlpha=.15+.6*sin(PI*u);
    const dx=x-81+((i*53)%167),dy=95+u*310;
    c.strokeStyle='#3378b0';c.lineWidth=small?3.8:2.7;
    c.beginPath();c.moveTo(dx,dy);c.lineTo(dx-3,dy+12);c.stroke();
  }
  c.globalAlpha=1;
  const g=c.createLinearGradient(0,24,0,100);
  g.addColorStop(0,'white');g.addColorStop(.58,'#f6fdff');g.addColorStop(1,'#9dbcca');
  c.beginPath();
  c.moveTo(x-100,94);c.bezierCurveTo(x-124,88,x-108,51,x-77,58);
  c.bezierCurveTo(x-73,32,x-57,25,x-31,35);
  c.bezierCurveTo(x-12,-5,x+41,11,x+46,48);
  c.bezierCurveTo(x+82,37,x+84,64,x+86,66);c.bezierCurveTo(x+119,64,x+118,93,x+97,95);
  c.bezierCurveTo(x+32,102,x-37,101,x-100,94);
  c.fillStyle=g;c.fill();c.restore();
}
function circulation(c,{time:t,small,labels,damp,step,night}){
  const dark=night>.5, strength=Math.abs(1-night*2), phase=step===1?t/1.24:5;
  const x=dark?238:762;
  glow(c,x,427,160,46,'#ffb137');
  glow(c,1000-x,438,160,40,'#78dfff');
  c.save();
  c.globalAlpha=strength;
  if(damp&&step===1&&phase>1){
    c.save();c.globalAlpha=smooth(phase-1);cloud(c,t,small);c.restore();
  }
  const colors=dark?['#ff986d','#ffcd9b','#6dccff','#9ce5ff']:[hot,'#ae5027',cool,'#0a6496'];
  const end=clamp(phase/4)*4;
  c.lineJoin=c.lineCap='round';
  for(let i=0;i<4;i++){
    const part=clamp(end-i);
    if(!part)continue;
    const pts=(s,offset=0)=>point(i+s,offset,dark);
    const start=pts(0),finish=pts(.9999);
    const fill=c.createLinearGradient(...start,...finish);
    fill.addColorStop(0,colors[i]+'35');fill.addColorStop(1,colors[(i+1)%4]+'35');
    c.beginPath();
    for(let j=0;j<=45;j++)c.lineTo(...pts(j*part/45));
    c.strokeStyle=fill;c.lineWidth=49;c.stroke();
    c.strokeStyle=colors[i]+'73';c.lineWidth=3;c.stroke();
    if(part>.28){
      const a=Math.min(.345,part-.28),b=a+.28;
      arrow(c,...pts(a),...pts(b),colors[i],small?12:10);
    }
  }
  for(let j=0;j<73;j++){
    const u=(t/3+j*1.5273)%4;
    if(u>end)continue;
    const delta=sin(j*33.73)*21+sin(t*tau/3+j*3.23)*4;
    const color=colors[Math.floor(u)];
    c.beginPath();
    for(let k=0;k<=4;k++)c.lineTo(...point((u+4-(4-k)*.014)%4,delta,dark));
    c.lineWidth=3.4;c.strokeStyle=color+'7a';c.stroke();
    circle(c,...point(u,delta,dark),3+(j%3)*.6,color);
  }
  if(labels){
    const size=small?31:24;
    if(phase>.45)label(c,dark?116:884,228,'Stiger',size,hot);
    if(phase>1.5)label(c,500,51,'I høyden',size);
    if(phase>2.45)label(c,dark?884:116,228,'Synker',size,cool);
    if(phase>3.52)label(c,500,step===1?274:260,step===2?(dark?'Fralandsvind':'Solgangsbris'):'Vind ved bakken',size);
    if(step===1&&t>=6){
      const phase=(t-6)/3;
      const [px,py]=point(phase,0,false);
      const color=colors[Math.floor(phase)%4];
      circle(c,px,py,18,'#ffffffcc');circle(c,px,py,13,color);circle(c,px,py,6,'white');
      const action=['Lufta stiger','Ut mot sjøen','Lufta synker','Inn mot land'][Math.floor(phase)%4];
      label(c,500,197,action,small?32:27,['#942e16','#8e341a',cool,cool][Math.floor(phase)%4],null);
    }
  }
  for(const [warm,side] of [[true,667],[false,333]]){
    if(phase<(warm?1.6:2.7))continue;
    const cx=dark?1000-side:side;
    circle(c,cx,414,small?32:29,'#ffffffef');
    label(c,cx,414,warm?'L':'H',small?48:43,warm?hot:cool,null);
  }
  c.restore();
}
export function drawLocal(c,state){
  const {time,step,heat,night,labels,small}=state;
  const breeze=step===0?0:step===1?smooth((time-3.5)/1.6):cos(night*PI);
  drawCoast(c,{time,night,breeze});
  if(step===0)heating(c,state);
  else circulation(c,state);
  if(labels){
    const land=step===0?16+Math.round(15*heat):Math.round(28-18*night);
    const sea=step===0?16:Math.round(16-1*night);
    label(c,243,557,'Sjø  ·  '+sea+' °C',small?35:27,'white','#083a56a8');
    label(c,756,557,'Land  ·  '+land+' °C',small?35:27,'white','#35251db5');
  }
}
