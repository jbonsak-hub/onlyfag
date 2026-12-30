import {glow,clamp,lerp,seeded} from '../nucleon-engine.js?v=20261230-em1';

// Bodies are built from tapering limbs, in a box of 200 x 90 units.
function limb(c,points,color) {
  c.fillStyle=color;
  for (let i=1;i<points.length;i++) {
    const [x1,y1,r1]=points[i-1],[x2,y2,r2]=points[i],n=Math.ceil(Math.hypot(x2-x1,y2-y1)*1.6)+2;
    for (let k=0;k<=n;k++) {const u=k/n;c.beginPath();c.arc(lerp(x1,x2,u),lerp(y1,y2,u),lerp(r1,r2,u),0,7);c.fill();}
  }
}
function icemanShape(c,color,detail) {
  // The far leg and arm first, then the body, so that the shading separates them.
  limb(c,[[104,44,8.5],[140,38,6.2],[172,45,3.8],[184,41,2.6]],detail||color);
  limb(c,[[52,35,6],[40,24,4.2],[22,20,3],[13,23,2.8]],detail||color);
  limb(c,[[46,42,10.5],[58,44,13.5],[84,47,10.5],[102,49,12.2],[110,51,10]],color);
  limb(c,[[106,53,9.5],[142,59,6.8],[176,57,4],[188,62,2.8]],color);
  limb(c,[[50,51,6.4],[58,68,4.8],[34,73,3.4],[24,69,3]],color);
  limb(c,[[40,42,5.5],[30,42,6.5]],color);
  c.fillStyle=color;c.beginPath();c.ellipse(23,42,12.5,10,-.08,0,7);c.fill();
  if (detail) {
    c.strokeStyle=detail;c.lineCap='round';c.lineWidth=1.3;
    const lines=[[[52,42],[78,46],[100,48]],[[64,37],[67,43]],[[70,38],[73,44]],[[76,39.5],[79,45]],[[62,50],[65,55]],[[69,50.5],[72,55]],[[112,52],[140,57],[168,56]]];
    for (const line of lines) {c.beginPath();line.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
  }
}
function boyShape(c,color,detail) {
  limb(c,[[92,72,8.5],[122,52,6.4],[118,82,4],[130,85,2.8]],detail||color);
  limb(c,[[96,34,9.5],[93,48,11],[90,70,11]],color);
  limb(c,[[90,75,9],[128,63,6.4],[138,83,4],[149,85.5,2.8]],color);
  limb(c,[[97,36,5.6],[108,52,4.2],[126,57,3.2],[131,60,3]],detail||color);
  limb(c,[[97,30,5],[99,22,6]],color);
  c.fillStyle=color;c.beginPath();c.ellipse(101,14.5,10.5,12.5,.22,0,7);c.fill();
}
function shipShape(c,color,detail) {
  c.fillStyle=color;c.beginPath();
  c.moveTo(18,40);c.quadraticCurveTo(100,62,182,40);c.quadraticCurveTo(168,78,132,80);c.lineTo(68,80);c.quadraticCurveTo(32,78,18,40);c.fill();
  c.strokeStyle=color;c.lineWidth=5;c.lineCap='round';
  for (const side of [-1,1]) {
    c.beginPath();c.moveTo(100+side*80,43);c.bezierCurveTo(100+side*88,30,100+side*90,16,100+side*84,9);
    c.bezierCurveTo(100+side*78,3,100+side*70,9,100+side*74,15);c.bezierCurveTo(100+side*76,18,100+side*80,16,100+side*79,13);c.stroke();
  }
  if (detail) {
    c.strokeStyle=detail;c.lineWidth=1.3;
    for (let i=1;i<5;i++) {c.beginPath();c.moveTo(22+i*5,44+i*7);c.quadraticCurveTo(100,62+i*4.6,178-i*5,44+i*7);c.stroke();}
  }
}
const shapes={iceman:icemanShape,boy:boyShape,ship:shipShape};
const colors={iceman:['#7d563d','#54382a'],boy:['#8a6b53','#5d4433'],ship:['#7a5232','#4f331d']};
export function drawFind(c,name,x,y,scale) {
  c.save();c.translate(x-100*scale,y-45*scale);c.scale(scale,scale);shapes[name](c,...colors[name]);c.restore();
}
// Evenly spread points inside a shape, used for the carbon-14 nuclei.
export function pointsInside(name,count) {
  const canvas=document.createElement('canvas');canvas.width=200;canvas.height=90;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  shapes[name](c,'#fff');
  const data=c.getImageData(0,0,200,90).data,random=seeded(99),points=[];
  const inside=(x,y)=>data[4*(Math.round(y)*200+Math.round(x))+3]>200;
  for (let space=11;points.length<count&&space>1;space*=.985) for (let k=0;k<90&&points.length<count;k++) {
    const x=random()*199,y=random()*89;
    if (inside(x,y)&&inside(Math.min(199,x+2),y)&&inside(Math.max(0,x-2),y)&&points.every(p=>Math.hypot(p[0]-x,p[1]-y)>space)) points.push([x,y]);
  }
  return points;
}

// Centred on the origin; the zoom in the first chapter aims at the chest.
export function iceScene(c,w,h) {
  const x0=-w/2,y0=-h/2,random=seeded(31);
  const sky=c.createLinearGradient(0,y0,0,h*.1);
  sky.addColorStop(0,'#1b3c5c');sky.addColorStop(1,'#87a9bd');
  c.fillStyle=sky;c.fillRect(x0,y0,w,h);
  const ridge=(base,height,color,steps,seed)=>{
    const r=seeded(seed);
    c.fillStyle=color;c.beginPath();c.moveTo(x0,h/2);
    for (let i=0;i<=steps;i++) c.lineTo(x0+w*i/steps,base-height*(i%2?.45+.55*r():.12+.3*r()));
    c.lineTo(x0+w,h/2);c.fill();
  };
  ridge(-h*.12,h*.3,'#5d8098',7,5);
  ridge(-h*.08,h*.2,'#456a83',11,14);
  // Snow on the nearest slopes.
  const snow=c.createLinearGradient(0,-h*.16,0,h*.5);
  snow.addColorStop(0,'#dfedf3');snow.addColorStop(.35,'#a9cbdb');snow.addColorStop(1,'#3e738f');
  c.fillStyle=snow;c.beginPath();c.moveTo(x0,-h*.1);
  c.bezierCurveTo(-w*.25,-h*.2,-w*.1,-h*.06,w*.12,-h*.11);c.bezierCurveTo(w*.3,-h*.15,w*.4,-h*.07,w/2,-h*.1);
  c.lineTo(w/2,h/2);c.lineTo(x0,h/2);c.fill();
  // A gully in the rock where the ice is melting back.
  const scale=Math.min(w/360,h/175);
  c.save();c.scale(scale,scale);
  const outline=(grow,seed)=>{
    c.beginPath();
    for (let i=0;i<120;i++) {
      const angle=i/60*Math.PI,wave=1+.07*Math.sin(angle*3+seed)+.045*Math.sin(angle*5+seed*2)+.02*Math.sin(angle*11);
      c.lineTo(20+Math.cos(angle)*(128+grow)*wave,10+Math.sin(angle)*(44+grow*.55)*wave);
    }
    c.closePath();
  };
  c.fillStyle='#eaf5f9a0';outline(15,3);c.fill();
  c.fillStyle='#eaf5f9';outline(8,3);c.fill();
  c.fillStyle='#7fa9bd';outline(3,3);c.fill();
  const rock=c.createLinearGradient(0,-40,0,60);
  rock.addColorStop(0,'#26343c');rock.addColorStop(1,'#4b5a60');
  c.fillStyle=rock;outline(0,3);c.fill();
  c.save();outline(0,3);c.clip();
  for (let i=0;i<46;i++) {
    const x=lerp(-120,160,random()),y=lerp(-34,58,random()),r=3+random()*9;
    c.fillStyle=['#33444c','#55656b','#3d4e56','#647379'][i%4];
    c.beginPath();c.ellipse(x,y,r*1.5,r*.8,random()*.8-.4,0,7);c.fill();
  }
  // Meltwater and slush around the body.
  c.fillStyle='#8fb9c9b0';c.beginPath();c.ellipse(22,22,112,25,-.02,0,7);c.fill();
  c.save();c.translate(-72,-49);
  c.fillStyle='#16242c70';c.beginPath();c.ellipse(100,68,86,15,.08,0,7);c.fill();
  shapes.iceman(c,...colors.iceman);c.restore();
  // Ice still covers his legs and one side.
  const cover=c.createLinearGradient(20,0,120,0);
  cover.addColorStop(0,'#d7eaf200');cover.addColorStop(.45,'#d7eaf2b0');cover.addColorStop(1,'#eef7fa');
  c.fillStyle=cover;c.beginPath();c.moveTo(28,-50);c.bezierCurveTo(52,-12,34,18,62,70);c.lineTo(190,70);c.lineTo(190,-50);c.fill();
  c.restore();
  c.strokeStyle='#ffffffb0';c.lineWidth=1.1;c.lineCap='round';
  for (let i=0;i<11;i++) {
    let x=lerp(-165,140,random()),y=lerp(66,86,random());
    c.beginPath();c.moveTo(x,y);
    for (let k=0;k<3;k++) {x+=random()*24-4;y+=random()*5-2;c.lineTo(x,y);}
    c.globalAlpha=.2+random()*.35;c.stroke();
  }
  c.globalAlpha=1;c.restore();
  glow(c,-w*.3,-h*.42,h*.5,'#ffe9c2',.32);
}
export const visibleShare=(t,halfLife=5730)=>clamp(2**(-Math.max(0,t)/halfLife));
