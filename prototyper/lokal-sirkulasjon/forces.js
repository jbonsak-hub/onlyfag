import {circle,label,arrow,clamp,smooth} from './draw.js';

const {cos,sin,PI}=Math;
const wind='#075e54', force='#c54c13', coriolis='#7143ad';

// A schematic adjustment toward straight, geostrophic flow. The arrows
// represent velocity and the two forces, not three additive velocities.
function position(t,rotation,sign){
  const r=138,start=sign>0?315:685;
  const d=t<2.5?t*t*10.4:65+(t-2.5)*52;
  if(!rotation)return [315,425-Math.min(284,d),0];
  if(d<65)return [start,425-d,0];
  const a=Math.min(PI*.5,(d-65)/r);
  return [start+sign*(r*(1-cos(a))+Math.max(0,d-65-r*PI*.5)),360-r*sin(a),a];
}
function atmosphere(c,small,labels,mirror){
  const bg=c.createLinearGradient(0,0,0,620);
  bg.addColorStop(0,'#f8e8d8');bg.addColorStop(.4,'#e2f1ed');bg.addColorStop(1,'#b4dcf1');
  c.fillStyle=bg;c.fillRect(0,0,1000,620);
  c.fillStyle='#42718732';
  for(let x=20;x<1000;x+=24)for(let y=13;y<620;y+=24) circle(c,x,y,1.1,'#43667524');
  for(let i=0;i<5;i++){
    const y=122+100*i;
    c.fillStyle='#3c6476be';c.fillRect(0,y-1.2,1000,2.4);
    if(labels)label(c,mirror?(small?896:915):(small?104:85),y,(1000+5*i)+' hPa',small?30:22);
  }
  for(const low of [true,false]){
    const y=low?50:572,txt=low?'L':'H',color=low?'#b93d26':'#14599b';
    circle(c,500,y,38,'#ffffffdf');
    label(c,500,y,txt,54,color,null);
    if(labels)label(c,500+(small?144:125),y,low?'Lavtrykk':'Høytrykk',small?31:24,color,null);
  }
}
export function drawForces(c,{time,south,rotation,small,labels}){
  atmosphere(c,small,labels,south&&rotation);
  const sign=south?-1:1,t=rotation?Math.min(time,12.25):Math.min(time*.53,6.75);
  const [x,y,a]=position(t,rotation,sign);
  const speed=clamp(t/2.5),vx=sign*sin(a),vy=-cos(a);
  const [x0,y0]=position(0,rotation,sign);
  c.lineJoin=c.lineCap='round';
  // Air flowing parallel to the pressure lines once the forces balance.
  const held=rotation?smooth((t-6.6)/1.2):0;
  if(held>0){
    c.save();c.globalAlpha=held;
    for(let i=0;i<92;i++){
      const a=(i*78.57+time*sign*(62+i%4*5)+1300)%1120-60;
      const b=139+((i*52.39)%337);
      if(Math.abs(b-y)<25||Math.abs(x-a)<134||(south?a>790:a<201))continue;
      const g=c.createLinearGradient(a-42*sign,b,a,b);
      g.addColorStop(0,'#0e736600');g.addColorStop(1,'#0e736661');
      c.beginPath();c.moveTo(a-42*sign,b);c.lineTo(a,b);c.lineWidth=3;c.strokeStyle=g;c.stroke();
    }
    c.restore();
  }
  c.beginPath();c.moveTo(x0,y0);
  for(let i=1;i<=92;i++){
    const [px,py]=position(i*t/92,rotation,sign);
    c.lineTo(px,py);
  }
  c.strokeStyle='#ffffffaa';c.lineWidth=17;c.stroke();
  c.lineWidth=10;c.strokeStyle='#39857985';c.stroke();
  c.setLineDash([4,13]);c.lineDashOffset=-time*26;c.strokeStyle=wind;c.lineWidth=5;c.stroke();c.setLineDash([]);c.lineDashOffset=0;
  circle(c,x0,y0,9,'white');circle(c,x0,y0,5,wind);
  if(labels)label(c,x0,466,'Start',small?29:22,wind,null);
  // Separate the parallel arrows at first. Bring them back to a shared
  // origin when the turn makes them distinguishable.
  const w=small?14:11;
  const offset=(rotation?sign:1)*(small?46:36)*(1-smooth((a-.15)/.56));
  if(offset){
    c.beginPath();c.moveTo(x-offset,y);c.lineTo(x,y);c.lineWidth=2.5;
    c.strokeStyle='#526c78a1';c.stroke();
  }
  arrow(c,x-offset,y,x-offset,y-117,force,w);
  if(rotation)arrow(c,x,y,x-sign*vy*117*speed,y+sign*vx*117*speed,coriolis,w);
  if(speed>.03){
    const length=(78+70*sin(a))*speed;
    arrow(c,x,y,x+vx*length,y+vy*length,wind,w*.98);
  }
  circle(c,x,y,16,'white');circle(c,x,y,11,wind);circle(c,x,y,4,'#baf5e3');
  if(labels){
    const keyX=south&&rotation?255:745;
    const action=(!rotation?'Rett mot lavtrykk':t<2.5?'Lufta får fart':t<6.7?'Vinden dreier':'Krefter i balanse');
    label(c,keyX,470,action,small?30:24,wind);
  }
}
