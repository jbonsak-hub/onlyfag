// Shared drawing for the atom chapters: the atom with its rings, the energy
// ladder, photons as short waves, and the spectrum they land in.
import {glow,drawBall,label,clamp,lerp,easeInOut,palette} from '../nucleon-engine.js?v=20261230-ko1';
import {wavelengthColor} from '../element-spectra.js?v=20261129-gassfarge';

export const tau=2*Math.PI;
export const top=6;
// The distances are chosen for the drawing. The order and the shrinking steps
// follow hydrogen, so a longer fall always gives a shorter wavelength.
const rings=[0,.2,.37,.53,.68,.82,.95,1.09];
const steps=[0,0,.5,.73,.84,.9,.94,1];
const between=(list,n)=>{const i=clamp(Math.floor(n),0,list.length-2);return lerp(list[i],list[i+1],n-i);};
const inverse=(list,v)=>{for (let i=1;i<list.length-1;i++) if (v<=list[i+1]) return i+clamp((v-list[i])/(list[i+1]-list[i]));return list.length-1;};
export const ringOf=n=>between(rings,n);
export const energyOf=n=>between(steps,n);

export const wavelength=(from,to)=>91.15/(1/to**2-1/from**2);
export const zoneOf=nm=>nm<380?'uv':nm>780?'ir':'visible';
export const colourName=nm=>nm<425?'fiolett':nm<470?'blått':nm<500?'turkis':nm<565?'grønt':nm<590?'gult':nm<625?'oransje':'rødt';
const hues=new Map();
const channels=nm=>wavelengthColor(nm).match(/\d+/g).map(Number);
const hex=rgb=>'#'+rgb.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
// Invisible light has a pale colour of its own, so that it can be drawn at all.
export function hue(nm,light=.16) {
  const key=Math.round(nm*2)+'/'+light;
  if (!hues.has(key)) {
    const zone=zoneOf(nm);
    hues.set(key,zone==='uv'?'#b7a6ff':zone==='ir'?'#e2a184':hex(channels(clamp(nm,408,705)).map(v=>lerp(v,255,light))));
  }
  return hues.get(key);
}

// A photon is a short wave. More waves in the packet mean a shorter wavelength.
export function wavePacket(c,x,y,angle,size,nm,{alpha=1,phase=0,color=hue(nm)}={}) {
  if (alpha<=0) return;
  const waves=nm<380?6.4:nm>780?1.7:lerp(5,2.7,(nm-400)/300);
  c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(angle);
  glow(c,0,0,size*1.25,color,.42);
  c.beginPath();
  for (let i=0;i<=64;i++) {
    const u=i/32-1,py=Math.sin(u*Math.PI*waves-phase)*size*.34*Math.cos(u*Math.PI/2)**1.2;
    if (i) c.lineTo(u*size,py);else c.moveTo(u*size,py);
  }
  c.lineCap=c.lineJoin='round';c.strokeStyle=color;
  c.globalAlpha*=.3;c.lineWidth=Math.max(4,size*.3);c.stroke();
  c.globalAlpha/=.3;c.lineWidth=Math.max(1.7,size*.1);c.stroke();
  c.restore();
}

// Photons on their way. A path is a function, so that it follows the layout.
export class Rays {
  constructor(){this.list=[];}
  add(ray) {this.list.push({t:0,seconds:1,size:17,...ray});}
  clear(){this.list=[];}
  get busy(){return this.list.length>0;}
  step(dt) {
    for (const ray of this.list) ray.t+=dt/ray.seconds;
    const landed=this.list.filter(ray=>ray.t>=1);
    this.list=this.list.filter(ray=>ray.t<1);
    for (const ray of landed) ray.done?.();
  }
  draw(c,time=0) {
    for (const ray of this.list) {
      const path=ray.path(),lengths=path.slice(1).map(([x,y],i)=>Math.hypot(x-path[i][0],y-path[i][1]));
      let rest=ray.t*lengths.reduce((a,b)=>a+b,0),i=0;
      while (i<lengths.length-1&&rest>lengths[i]) rest-=lengths[i++];
      const [x1,y1]=path[i],[x2,y2]=path[i+1],u=lengths[i]?rest/lengths[i]:1;
      wavePacket(c,lerp(x1,x2,u),lerp(y1,y2,u),Math.atan2(y2-y1,x2-x1),ray.size,ray.nm,{phase:time*22,alpha:Math.min(1,ray.t*9)*(ray.fade?clamp((1-ray.t)*3):1),color:ray.color});
    }
  }
}

export class Atom {
  constructor(level=1) {this.level=level;this.angle=-.7;this.move=null;this.held=false;this.still=false;this.free=null;this.flash=0;this.spin=.55;}
  get resting(){return !this.move&&!this.held&&!this.free;}
  go(level,seconds=.3,done) {this.move={from:this.level,to:level,t:0,seconds,done};}
  step(dt,reduced) {
    if (this.move) {
      const m=this.move;m.t=reduced?1:Math.min(1,m.t+dt/m.seconds);
      this.level=lerp(m.from,m.to,easeInOut(m.t));
      if (m.t>=1) {this.level=m.to;this.move=null;this.flash=1;m.done?.();}
    } else if (!this.held&&!this.still&&!reduced) this.angle+=dt*this.spin/Math.sqrt(Math.max(1,this.level));
    this.flash=Math.max(0,this.flash-dt*1.8);
  }
  electron({x,y,R}) {const r=ringOf(this.level)*R;return [x+Math.cos(this.angle)*r,y+Math.sin(this.angle)*r];}
}

const numberAngle=Math.PI*.75;
export function drawAtom(c,place,atom,{seen=()=>1,numbers=true,hot=0,electron=true,alpha=1,charge=false}={}) {
  const {x,y,R}=place;
  c.save();c.globalAlpha*=alpha;
  glow(c,x,y,R*1.15,'#2f7fa8',.34);
  for (let n=1;n<=top;n++) {
    const a=seen(n);if (a<=0) continue;
    const r=ringOf(n)*R,here=electron&&atom.resting&&atom.level===n;
    c.globalAlpha=alpha*a;c.beginPath();c.arc(x,y,r,0,tau);
    c.strokeStyle=here?'#9fe9c6':n===hot?'#ffdf8f':'#54788c';c.lineWidth=here?2.2+atom.flash*2.5:n===hot?2.4:1.4;c.stroke();
    if (here&&atom.flash>0) {c.globalAlpha=alpha*a*atom.flash*.5;c.lineWidth=9;c.stroke();}
    if (numbers) {
      c.globalAlpha=alpha*a;
      const nx=x+Math.cos(numberAngle)*r,ny=y+Math.sin(numberAngle)*r,s=clamp(R*.062,8,11);
      c.fillStyle='#0d2331';c.beginPath();c.arc(nx,ny,s,0,tau);c.fill();
      label(c,n,nx,ny+.5,{size:s*1.42,color:here?'#c5f5de':'#a9c3cf',weight:700,halo:false});
    }
  }
  c.globalAlpha=alpha;
  const core=clamp(R*.075,9,17);
  glow(c,x,y,core*3.4,'#ff9a5c',.75);drawBall(c,'p',x,y,core);
  c.strokeStyle='#fff';c.lineCap='round';c.lineWidth=Math.max(1.8,core*.17);
  c.beginPath();c.moveTo(x-core*.36,y);c.lineTo(x+core*.36,y);c.moveTo(x,y-core*.36);c.lineTo(x,y+core*.36);c.stroke();
  if (charge) label(c,'H⁺',x,y+core+15,{size:16,color:'#ffc39c'});
  if (electron) {
    if (atom.resting&&!atom.still) for (let i=1;i<14;i++) {
      const a=atom.angle-i*.05,r=ringOf(atom.level)*R;
      c.globalAlpha=alpha*(1-i/14)*.5;c.strokeStyle='#76eea4';c.lineWidth=3*(1-i/16);
      c.beginPath();c.arc(x,y,r,a-.05,a+.01);c.stroke();
    }
    c.globalAlpha=alpha;
    drawElectron(c,...atom.electron(place),clamp(R*.058,7.5,12),atom.held);
  }
  c.restore();
}
export function drawElectron(c,x,y,r,held=false) {
  glow(c,x,y,r*(held?4.6:3.4),'#76eea4',held?.95:.7);drawBall(c,'e',x,y,r);
  c.save();c.strokeStyle='#06301c';c.lineCap='round';c.lineWidth=Math.max(1.6,r*.2);c.beginPath();c.moveTo(x-r*.4,y);c.lineTo(x+r*.4,y);c.stroke();c.restore();
}

export const heightOf=(box,energy)=>box.y+box.h*(1-energy);
// The energy ladder. The same green electron stands on the same level as in the atom.
export function drawLadder(c,box,atom,{seen=()=>1,hot=0,electron=true,free=0,alpha=1,ball=.16,title='energi'}={}) {
  const {x,w}=box;
  c.save();c.globalAlpha*=alpha;
  const base=c.globalAlpha,ax=x-13,low=heightOf(box,0),high=heightOf(box,free?1.13:1.02);
  c.strokeStyle='#6d8d9d';c.lineWidth=1.6;c.lineCap='round';
  c.beginPath();c.moveTo(ax,low);c.lineTo(ax,high);c.moveTo(ax-4.5,high+7);c.lineTo(ax,high);c.lineTo(ax+4.5,high+7);c.stroke();
  label(c,title,ax-3,high-11,{size:12.5,color:'#a9c3cf',weight:600,align:'left'});
  let above=Infinity;
  for (let n=1;n<=top;n++) {
    const a=seen(n),y=heightOf(box,energyOf(n)),near=n>4?10.5:12.5,ty=Math.min(y,above-near);above=ty;
    if (a<=0) continue;
    const here=electron&&atom.resting&&atom.level===n;
    c.globalAlpha=base*a;c.strokeStyle=here?'#9fe9c6':n===hot?'#ffdf8f':'#7d9dac';c.lineWidth=here||n===hot?3:2;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.stroke();
    label(c,n,x+w+12,ty,{size:n>4?11.5:13,color:here?'#c5f5de':'#c3d6df',weight:700});
  }
  c.globalAlpha=base;
  if (free) {
    const y=heightOf(box,1);
    c.globalAlpha=base*free;c.setLineDash([5,5]);c.strokeStyle='#ffb287';c.lineWidth=1.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.stroke();c.setLineDash([]);
    label(c,'fritt',x+w-3,y-9,{size:12,color:'#ffc39c',weight:650,align:'right'});
  }
  c.globalAlpha=base;
  if (electron) drawElectron(c,x+w*ball,heightOf(box,energyOf(atom.level)),clamp(box.h*.022,6,9),atom.held);
  c.restore();
}
export function arrow(c,x1,y1,x2,y2,color,{width=2.6,alpha=1,head=7}={}) {
  if (alpha<=0) return;
  const a=Math.atan2(y2-y1,x2-x1);
  c.save();c.globalAlpha*=alpha;c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);
  c.moveTo(x2-head*Math.cos(a-.5),y2-head*Math.sin(a-.5));c.lineTo(x2,y2);c.lineTo(x2-head*Math.cos(a+.5),y2-head*Math.sin(a+.5));c.stroke();
  c.restore();
}

const bands=new Map();
function rainbow(from,to) {
  const key=from+'-'+to;
  if (!bands.has(key)) {
    const canvas=document.createElement('canvas');canvas.width=700;canvas.height=1;
    const g=canvas.getContext('2d'),image=g.createImageData(700,1);
    for (let i=0;i<700;i++) {const [r,gr,b]=channels(clamp(lerp(from,to,i/699),381,779));image.data.set([r,gr,b,255],i*4);}
    g.putImageData(image,0,0);bands.set(key,canvas);
  }
  return bands.get(key);
}
export const across=(box,nm)=>box.x+box.w*(nm-(box.from??380))/((box.to??780)-(box.from??380));
// The dark band where light lands. Bright lines, a full rainbow, or both.
export function drawSpectrum(c,box,{lines=[],full=0,dark=[],ticks=false,radius=6}={}) {
  const {x,y,w,h,from=380,to=780}=box,scale=w/(to-from);
  c.save();c.beginPath();c.roundRect(x,y,w,h,radius);c.fillStyle='#02070b';c.fill();c.save();c.clip();
  if (full>0) {c.globalAlpha=full;c.imageSmoothingEnabled=true;c.drawImage(rainbow(from,to),x,y,w,h);}
  for (const {nm,depth=1,wide=2.4} of dark) {
    const px=across(box,nm);
    const half=Math.max(2.6,wide*scale*1.5),shade=c.createLinearGradient(px-half,0,px+half,0);
    for (let i=0;i<=12;i++) {const u=i/6-1;shade.addColorStop(i/12,`rgba(3,7,12,${(Math.exp(-((u*2.3)**2))*depth).toFixed(3)})`);}
    c.globalAlpha=full;c.fillStyle=shade;c.fillRect(px-half,y,half*2,h);
  }
  for (const {nm,power=1} of lines) {
    if (power<=0) continue;
    const px=across(box,nm),color=hue(nm,.1),wide=clamp(w/260,1.3,2.6);
    c.fillStyle=color;
    c.globalAlpha=.13*power;c.fillRect(px-wide*4.5,y,wide*9,h);
    c.globalAlpha=.32*power;c.fillRect(px-wide*1.8,y,wide*3.6,h);
    c.globalAlpha=Math.min(1,.35+power);c.fillStyle=hue(nm,.3);c.fillRect(px-wide*.62,y,wide*1.24,h);
  }
  c.restore();
  c.globalAlpha=1;c.strokeStyle='#3d596a';c.lineWidth=1.2;c.beginPath();c.roundRect(x,y,w,h,radius);c.stroke();
  if (ticks) for (let nm=Math.ceil(from/100)*100;nm<=to;nm+=100) {
    const px=across(box,nm);
    c.strokeStyle='#6d8d9d';c.beginPath();c.moveTo(px,y+h+2);c.lineTo(px,y+h+6);c.stroke();
    label(c,nm===700||nm+100>to?nm+' nm':nm,px,y+h+14,{size:11.5,color:'#a9c3cf',weight:600});
  }
  c.restore();
}

// Room for the atom, the ladder beside it and a strip below.
export function arrange(w,h,{foot=0,head=0,ladder=1}={}) {
  const H=h-foot-head,R=Math.min(w*lerp(.42,.292,ladder),H*.435),lw=clamp(w*.2,62,150),gap=clamp(w*.09,34,70);
  const total=2*R+ladder*(gap+lw+20),x=(w-total)/2+R,y=head+H*.5;
  return {x,y,R,box:{x:x+R+gap,y:y-R*.9,w:lw,h:R*1.84}};
}

// Moves the electron with a finger or the mouse, in the atom or on the ladder.
export function electronDrag({atom,place,lowest=1,highest=top,enabled=()=>true,start,drop,wake}) {
  let mode=null;
  const track=(x,y)=>{
    const {x:cx,y:cy,R,box}=place();
    let level;
    if (mode==='ladder') level=inverse(steps,(box.y+box.h-y)/box.h);
    else {const d=Math.hypot(x-cx,y-cy);if (d>6) atom.angle=Math.atan2(y-cy,x-cx);level=inverse(rings,d/R);}
    atom.level=clamp(level,lowest,highest);wake?.();
  };
  return {
    down(x,y) {
      if (!enabled()) return;
      const {x:cx,y:cy,R,box}=place();
      mode=box&&x>box.x-24&&x<box.x+box.w+24?'ladder':Math.hypot(x-cx,y-cy)<R*1.12?'ring':null;
      if (!mode) return;
      atom.move=null;atom.held=true;start?.();track(x,y);
    },
    move(x,y) {if (atom.held) track(x,y);},
    up() {
      if (!atom.held) return;
      const at=atom.level,n=clamp(Math.round(at),lowest,highest);
      atom.held=false;atom.go(n,.2,()=>drop?.(n,at));
    },
    cancel() {if (atom.held) {atom.held=false;atom.go(clamp(Math.round(atom.level),lowest,highest),.2,()=>drop?.(Math.round(atom.level),atom.level));}}
  };
}
export {palette};
