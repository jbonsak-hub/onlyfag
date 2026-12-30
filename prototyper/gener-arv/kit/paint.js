// Shared drawing tools: pictures, letters of DNA and RNA, tubes, chromosomes and cells.
import {clamp,lerp,smooth,easeInOut,easeOut,label,glow,seeded} from '/naturfag/bolger-straling/nucleon-engine.js?v=20261230-bf1';
export {clamp,lerp,smooth,easeInOut,easeOut,label,glow,seeded};
// The dark ground of a stage. It goes far outside the picture, so no edge is seen while the camera zooms.
export function backdrop(c,w,h,tint='#17405a') {
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0d2331');g.addColorStop(1,'#081620');
  c.fillStyle=g;c.fillRect(-4*w,-4*h,9*w,9*h);glow(c,w*.5,h*.46,Math.max(w,h)*.62,tint,.42);
}
export const tau=2*Math.PI;
export const version='20261230-ga1';
const base=new URL('../art/',import.meta.url).href;

// ---------- Pictures ----------
const pictures=new Map();
export function art(name) {
  if (!pictures.has(name)) {
    const img=new Image();
    img.decoding='async';img.ready=new Promise(done=>{img.onload=()=>done(true);img.onerror=()=>done(false);});
    img.src=`${base}${name}.webp?v=${version}`;pictures.set(name,img);
  }
  return pictures.get(name);
}
export const has=name=>{const img=art(name);return img.complete&&img.naturalWidth>0;};
export function load(stage,...names) {for (const name of names) art(name).ready.then(()=>stage.wake());}
export const artUrl=name=>`${base}${name}.webp?v=${version}`;
// Draws a picture with its centre in (x, y) and the given width.
export function picture(c,name,x,y,w,{alpha=1,angle=0,flip=false,h,color}={}) {
  if (!has(name)||alpha<=0) return 0;
  const img=color?tinted(name,color):art(name),tall=h??w*img.height/img.width;
  c.save();c.globalAlpha*=alpha;c.translate(x,y);if (angle) c.rotate(angle);if (flip) c.scale(-1,1);
  c.imageSmoothingQuality='high';c.drawImage(img,-w/2,-tall/2,w,tall);c.restore();
  return tall;
}
const tints=new Map();
export function tinted(name,color) {
  const key=name+color;
  if (!tints.has(key)) {
    const img=art(name),canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    const c=canvas.getContext('2d');c.drawImage(img,0,0);
    c.globalCompositeOperation='multiply';c.fillStyle=color;c.fillRect(0,0,canvas.width,canvas.height);
    c.globalCompositeOperation='destination-in';c.drawImage(img,0,0);
    tints.set(key,canvas);
  }
  return tints.get(key);
}

// ---------- Colour ----------
const rgb=hex=>{const n=parseInt(hex.slice(1),16);return hex.length===4?[(n>>8)*17,(n>>4&15)*17,(n&15)*17]:[n>>16,n>>8&255,n&255];};
export const mix=(a,b,t)=>{const p=rgb(a),q=rgb(b);return `#${p.map((v,i)=>Math.round(lerp(v,q[i],clamp(t))).toString(16).padStart(2,'0')).join('')}`;};
export const light=(color,t=.35)=>mix(color,'#ffffff',t);
export const dark=(color,t=.4)=>mix(color,'#071722',t);
export const alpha=(color,a)=>{const [r,g,b]=rgb(color);return `rgba(${r},${g},${b},${a})`;};
export const ink='#eaf4f6',muted='#9fb6c2',deep='#0a1b27';
export const mother='#ff8f7a',father='#5aa9ff';

// ---------- Bases ----------
export const bases={
  A:{name:'adenin',color:'#ff8a5c',joint:'round'},T:{name:'tymin',color:'#5cc8ff',joint:'hollow'},
  G:{name:'guanin',color:'#ffd257',joint:'peak'},C:{name:'cytosin',color:'#63d99a',joint:'notch'},
  U:{name:'uracil',color:'#b992ff',joint:'hollow'}
};
export const dnaPair={A:'T',T:'A',G:'C',C:'G'},rnaPair={A:'U',T:'A',G:'C',C:'G',U:'A'};
export const complement=(text,pair=dnaPair)=>[...text].map(b=>pair[b]).join('');

function roundRect(c,x,y,w,h,r) {c.beginPath();c.roundRect(x,y,w,h,r);}
export {roundRect};
// One base. (x, y) is the point where it is fastened. It points up or down, and
// the free end has a shape that only fits its partner.
export function drawBase(c,letter,x,y,w,h,{up=false,alpha:a=1,lit=0,letterSize,angle=0,dim=0,hideLetter=false}={}) {
  if (a<=0) return;
  const {color,joint}=bases[letter],s=up?-1:1,half=w/2-.6,r=Math.min(4,w*.18),bump=Math.min(w*.3,h*.24);
  c.save();c.globalAlpha*=a;c.translate(x,y);if (angle) c.rotate(angle);
  const tone=dim?mix(color,'#16303f',dim):color,fill=c.createLinearGradient(-half,0,half,0);
  fill.addColorStop(0,light(tone,.3));fill.addColorStop(.35,tone);fill.addColorStop(1,dark(tone,.24));
  c.beginPath();
  c.moveTo(-half+r,0);c.lineTo(half-r,0);c.quadraticCurveTo(half,0,half,s*r);c.lineTo(half,s*h);
  if (joint==='round') {c.quadraticCurveTo(half*.92,s*(h+bump*1.5),0,s*(h+bump*1.5));c.quadraticCurveTo(-half*.92,s*(h+bump*1.5),-half,s*h);}
  if (joint==='hollow') {c.quadraticCurveTo(half*.92,s*(h-bump*1.5),0,s*(h-bump*1.5));c.quadraticCurveTo(-half*.92,s*(h-bump*1.5),-half,s*h);}
  if (joint==='peak') {c.lineTo(0,s*(h+bump*1.6));c.lineTo(-half,s*h);}
  if (joint==='notch') {c.lineTo(0,s*(h-bump*1.6));c.lineTo(-half,s*h);}
  c.lineTo(-half,s*r);c.quadraticCurveTo(-half,0,-half+r,0);c.closePath();
  if (lit) {c.shadowColor=alpha(color,.9*lit);c.shadowBlur=18*lit;}
  c.fillStyle=fill;c.fill();c.shadowBlur=0;
  c.lineWidth=1;c.strokeStyle=alpha(dark(tone,.55),.7);c.stroke();
  if (!hideLetter&&w>9) {
    const size=letterSize??Math.min(w*.74,h*.52),shift=joint==='round'||joint==='peak'?.54:.42;
    c.rotate(-angle);
    const lx=Math.sin(angle)*-s*h*shift,ly=Math.cos(angle)*s*h*shift;
    c.font=`800 ${size}px Inter,system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#0b2130';c.fillText(letter,lx,ly+size*.05);
  }
  c.restore();
}
// Fastened to a backbone: the sugar and phosphate that hold the letters in a row.
export function drawStrand(c,text,x,y,{w=30,h=34,up=false,gap=0,kind='dna',lit=[],from=0,to=text.length,alpha:a=1,dim,letters=true,ends=true,back,wave}={}) {
  const step=w+gap,color=back??(kind==='rna'?'#e58bd0':'#c7d6e2'),thick=Math.max(5,w*.27),s=up?-1:1;
  if (to<=from) return;
  c.save();c.globalAlpha*=a;
  const y0=i=>y+(wave?wave(i):0);
  tube(c,Array.from({length:to-from+1},(_,k)=>[x+(from+k)*step-(ends?0:0),y0(from+k-.5)-s*thick*.42]),thick,color);
  for (let i=from;i<to;i++) {
    const cx=x+(i+.5)*step;
    if (cx<-w*2||cx>4000) continue;
    drawBase(c,text[i],cx,y0(i),w*.92,h,{up,lit:lit[i]??0,dim:typeof dim==='function'?dim(i):dim,hideLetter:!letters});
  }
  c.restore();
}

// ---------- Tubes ----------
function trace(c,points,dx=0,dy=0) {
  c.beginPath();c.moveTo(points[0][0]+dx,points[0][1]+dy);
  if (points.length===2) c.lineTo(points[1][0]+dx,points[1][1]+dy);
  else for (let i=1;i<points.length;i++) {
    const [x,y]=points[i],[px,py]=points[i-1];
    if (i===points.length-1) c.quadraticCurveTo(px+dx,py+dy,x+dx,y+dy);
    else c.quadraticCurveTo(px+dx,py+dy,(px+x)/2+dx,(py+y)/2+dy);
  }
}
export function tube(c,points,width,color,{cap='round',shine=.55}={}) {
  if (points.length<2) return;
  c.save();c.lineCap=cap;c.lineJoin='round';
  trace(c,points);c.lineWidth=width;c.strokeStyle=dark(color,.5);c.stroke();
  trace(c,points,-width*.03,-width*.05);c.lineWidth=width*.82;c.strokeStyle=dark(color,.12);c.stroke();
  trace(c,points,-width*.08,-width*.13);c.lineWidth=width*.5;c.strokeStyle=light(color,.12);c.stroke();
  trace(c,points,-width*.12,-width*.2);c.lineWidth=width*.18;c.strokeStyle=alpha('#ffffff',shine);c.stroke();
  c.restore();
}

// A double helix seen from the side. twist 0 is a flat ladder and 1 is wound up.
export function drawHelix(c,text,{x,y,step=22,radius=46,twist=1,phase=0,per=10.5,thick=9,first='#d8e4ee',second='#9fb8cc',from=0,to=text.length,partner=complement(text),lit,open=()=>0,letters=true,alpha:a=1,shift=()=>0,dimSecond=0}={}) {
  const items=[],turn=tau/per;
  const at=(i,side)=>{
    const angle=twist*(i*turn+phase),r=radius*(1+open(i)),flat=side?-1:1;
    return {x:x+(i+.5)*step,y:y+shift(i)-flat*r*lerp(1,Math.cos(angle),clamp(twist*1.6)),z:flat*Math.sin(angle)*twist};
  };
  for (let i=from;i<to;i++) {
    const p=at(i,0),q=at(i,1),gap=open(i)*radius;
    items.push({z:(p.z+q.z)/2-.02,draw(){
      const dy=q.y-p.y,len=Math.abs(dy),face=clamp(len/(2*radius));
      if (len<5) return;
      const s=Math.sign(dy),half=(len-2*gap)/2,w=step*lerp(.62,.86,face)*lerp(1,.94,twist);
      const near=(p.z-q.z)*.5;
      for (const [letter,start,dir,z] of [[text[i],p.y,s,near],[partner[i],q.y,-s,-near]]) {
        if (letter===' ') continue;
        drawBase(c,letter,p.x,start+dir*thick*.2,w,Math.max(2,half-thick*.2),{up:dir<0,lit:lit?.(i)??0,dim:clamp(.28*twist*(1-face)+(z<0?.16*twist:0)),hideLetter:!letters||len<radius*1.05||w<11,letterSize:Math.min(w*.72,half*.6)});
      }
    }});
  }
  for (const side of [0,1]) for (let i=from;i<=to;i++) {
    const p=at(i-1,side),q=at(i,side),n=at(i-.5,side);
    if (i===from||i===to) continue;
    items.push({z:(p.z+q.z)/2,draw(){
      const color=mix(side?second:first,'#1b3444',clamp(.34*twist*(.5-n.z*.5)));
      tube(c,[[p.x,p.y],[q.x,q.y]],thick*lerp(1,1+.18*n.z,twist),color,{shine:.4});
    }});
  }
  c.save();c.globalAlpha*=a;
  for (const item of items.sort((m,n)=>m.z-n.z)) item.draw();
  c.restore();
}

// ---------- Balls ----------
const balls=new Map();
function ballSprite(color) {
  if (!balls.has(color)) {
    const size=96,canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const c=canvas.getContext('2d'),g=c.createRadialGradient(size*.36,size*.3,size*.03,size*.5,size*.5,size*.5);
    g.addColorStop(0,light(color,.72));g.addColorStop(.22,light(color,.26));g.addColorStop(.62,color);g.addColorStop(1,dark(color,.52));
    c.fillStyle=g;c.beginPath();c.arc(size/2,size/2,size/2-1,0,tau);c.fill();
    balls.set(color,canvas);
  }
  return balls.get(color);
}
export function ball(c,x,y,r,color,a=1) {
  if (a<=0||r<=0) return;
  c.save();c.globalAlpha*=a;c.drawImage(ballSprite(color),x-r,y-r,2*r,2*r);c.restore();
}
export function chip(c,text,x,y,{size=14,color=ink,fill='#0e2736e6',line='#3b5b6e',pad=9,align='center'}={}) {
  c.save();c.font=`700 ${size}px Inter,system-ui,sans-serif`;
  const w=c.measureText(text).width+2*pad,h=size*1.75,left=align==='left'?x:align==='right'?x-w:x-w/2;
  roundRect(c,left,y-h/2,w,h,h/2);c.fillStyle=fill;c.fill();c.lineWidth=1.2;c.strokeStyle=line;c.stroke();
  c.fillStyle=color;c.textAlign='left';c.textBaseline='middle';c.fillText(text,left+pad,y+size*.06);c.restore();
  return {x:left,y:y-h/2,w,h};
}
// A thin line from a label to the thing it names.
export function pointer(c,x0,y0,x1,y1,color='#bcd3de') {
  c.save();c.strokeStyle=alpha(color,.75);c.lineWidth=1.4;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
  c.fillStyle=color;c.beginPath();c.arc(x1,y1,2.8,0,tau);c.fill();c.restore();
}
export function arrow(c,x0,y0,x1,y1,{color=ink,width=3,head=10,alpha:a=1}={}) {
  const angle=Math.atan2(y1-y0,x1-x0);
  c.save();c.globalAlpha*=a;c.strokeStyle=c.fillStyle=color;c.lineWidth=width;c.lineCap='round';
  c.beginPath();c.moveTo(x0,y0);c.lineTo(x1-head*.8*Math.cos(angle),y1-head*.8*Math.sin(angle));c.stroke();
  c.translate(x1,y1);c.rotate(angle);c.beginPath();c.moveTo(0,0);c.lineTo(-head,-head*.55);c.lineTo(-head,head*.55);c.closePath();c.fill();c.restore();
}

// ---------- Chromosomes ----------
// parts: list of [from, to, colour] along the arm from 0 (top) to 1. waist is the centromere.
function spine(len,bend,n=22) {
  const out=[];
  for (let i=0;i<=n;i++) {const t=i/n,u=t*2-1;out.push([bend*len*.5*(u*u-.33),(t-.5)*len]);}
  return out;
}
export function chromatid(c,x,y,len,w,{angle=0,bend=0,parts=[[0,1,mother]],waist=.42,alpha:a=1,bands=[]}={}) {
  const points=spine(len,bend);
  c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(angle);c.lineCap='round';c.lineJoin='round';
  const cut=(from,to)=>{const n=points.length-1,out=[];for (let i=Math.floor(from*n);i<=Math.ceil(to*n);i++) {const t=clamp(i/n,from,to)*n,k=Math.min(n-1,Math.floor(t)),f=t-k;out.push([lerp(points[k][0],points[k+1][0],f),lerp(points[k][1],points[k+1][1],f)]);}return out;};
  const width=t=>w*(1-.42*Math.exp(-(((t-waist)/.055)**2)));
  // Drawn as short overlapping pieces, so that the waist gets its shape.
  const pass=(scale,shift,tone,only)=>{
    for (const [from,to,color] of parts) {
      const n=Math.max(2,Math.round((to-from)*44));
      for (let i=0;i<n;i++) {
        const t0=lerp(from,to,i/n),t1=lerp(from,to,(i+1)/n),line=cut(t0,t1),mid=(t0+t1)/2;
        c.beginPath();c.moveTo(line[0][0]+shift*w,line[0][1]);for (const [px,py] of line.slice(1)) c.lineTo(px+shift*w,py);
        c.lineCap=(from===0&&i===0)||(to===1&&i===n-1)?'round':'round';
        c.lineWidth=width(mid)*scale;c.strokeStyle=tone(color);c.stroke();
      }
      if (only) break;
    }
  };
  pass(1,0,color=>dark(color,.46));pass(.84,-.03,color=>dark(color,.06));pass(.5,-.13,color=>light(color,.2));pass(.16,-.2,color=>light(color,.62));
  for (const [t,size,color] of bands) {
    const [p,q]=[cut(Math.max(0,t-size/2),Math.min(1,t+size/2))].map(line=>[line[0],line.at(-1)])[0];
    c.beginPath();c.moveTo(...p);c.lineTo(...q);c.lineCap='butt';c.lineWidth=width(t)*.99;c.strokeStyle=color;c.stroke();
  }
  c.restore();
}
// A copied chromosome: two chromatids held together at the waist.
export function chromosome(c,x,y,len,w,{angle=0,left={},right,apart=0,alpha:a=1,waist=.42,spread=.16}={}) {
  c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(angle);
  const d=w*(.46+apart);
  chromatid(c,-d,0,len,w,{bend:-spread,waist,...left});
  if (right) chromatid(c,d,0,len,w,{bend:spread,waist,...right});
  if (right&&apart<.12) {const y0=(waist-.5)*len;ball(c,0,y0,w*.34,'#dfe9ef');}
  c.restore();
}

// ---------- A living cell ----------
export function cellPath(c,x,y,r,{pull=0,pinch=0,wobble=0,time=0,angle=0}={}) {
  const n=72,out=[];
  for (let i=0;i<n;i++) {
    const t=i/n*tau,d=r*(1+wobble*(Math.sin(3*t+time)*.5+Math.sin(5*t-time*1.3)*.3));
    let px=Math.cos(t)*d*(1+pull),py=Math.sin(t)*d*(1-pull*.12);
    const u=px/(r*(1+pull));py*=1-pinch*Math.exp(-((u/.3)**2));
    out.push([px,py]);
  }
  c.beginPath();
  for (let i=0;i<=n;i++) {
    const [ax,ay]=out[i%n],[bx,by]=out[(i+1)%n],mx=(ax+bx)/2,my=(ay+by)/2,rx=mx*Math.cos(angle)-my*Math.sin(angle),ry=mx*Math.sin(angle)+my*Math.cos(angle);
    const cx=ax*Math.cos(angle)-ay*Math.sin(angle),cy=ax*Math.sin(angle)+ay*Math.cos(angle);
    if (i) c.quadraticCurveTo(x+cx,y+cy,x+rx,y+ry);else c.moveTo(x+rx,y+ry);
  }
  c.closePath();
}
export function drawCell(c,x,y,r,{color='#4aa3a0',nucleus=0,nucleusColor='#7a6fd0',alpha:a=1,...shape}={}) {
  if (a<=0) return;
  c.save();c.globalAlpha*=a;
  cellPath(c,x,y,r,shape);
  const g=c.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r*(1.05+(shape.pull??0)));
  g.addColorStop(0,alpha(light(color,.35),.34));g.addColorStop(.7,alpha(color,.24));g.addColorStop(1,alpha(color,.55));
  c.fillStyle=g;c.fill();c.lineWidth=Math.max(2.4,r*.028);c.strokeStyle=light(color,.42);c.stroke();
  cellPath(c,x,y,r*.972,shape);c.lineWidth=1.2;c.strokeStyle=alpha(light(color,.7),.4);c.stroke();
  if (nucleus>0) {
    const q=r*.52;c.globalAlpha*=nucleus;
    const m=c.createRadialGradient(x-q*.3,y-q*.4,q*.1,x,y,q);m.addColorStop(0,alpha(light(nucleusColor,.4),.42));m.addColorStop(1,alpha(nucleusColor,.5));
    c.beginPath();c.arc(x,y,q,0,tau);c.fillStyle=m;c.fill();c.lineWidth=2.4;c.setLineDash([q*.34,q*.055]);c.strokeStyle=light(nucleusColor,.35);c.stroke();
  }
  c.restore();
}

// The same cell as a ready-made picture, for scenes with hundreds of cells.
// variant gives the outline, and the picture is reused at any size and angle.
const cellPictures=new Map();
export function stampCell(c,x,y,r,{color='#4aa3a0',nucleusColor='#7a6fd0',nucleus=1,variant=0,wobble=.05,angle=0,alpha:a=1}={}) {
  const R=Math.max(12,Math.ceil(r/8)*8),key=[color,nucleusColor,nucleus,variant,wobble,R].join();let art=cellPictures.get(key);
  if (!art) {
    const k=Math.min(2,Math.max(1,devicePixelRatio||1)),half=R*1.2;art=document.createElement('canvas');art.width=art.height=Math.ceil(2*half*k);const g=art.getContext('2d');g.scale(k,k);drawCell(g,half,half,R,{color,nucleusColor,nucleus,wobble,time:variant*2.1});
    if (cellPictures.size>220) cellPictures.clear();cellPictures.set(key,art);
  }
  const s=2.4*r;c.save();c.globalAlpha*=a;c.translate(x,y);if (angle) c.rotate(angle);c.drawImage(art,-s/2,-s/2,s,s);c.restore();
}

// ---------- Small helpers ----------
export const shuffled=list=>{const a=[...list];for (let i=a.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
export const pick=list=>list[Math.floor(Math.random()*list.length)];
export const near=(value,goal,dt,speed=8)=>goal+(value-goal)*Math.exp(-dt*speed);
export const stageButtons=(ctx,html,className='r2-bottom r2-stagebuttons')=>ctx.over(html,className);
export const nb=(value,digits=0)=>value.toLocaleString('nb-NO',{maximumFractionDigits:digits,minimumFractionDigits:digits});
