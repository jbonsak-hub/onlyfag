// Shared parts for the lesson about waves: a record of what the source did, and
// drawings that are used in several chapters.
import {clamp} from '../nucleon-engine.js?v=20261230-bs1';
export const tau=2*Math.PI;
export const num=(value,digits=0)=>value.toLocaleString('nb-NO',{minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:Math.abs(value)>=10000}).replace('-','−');

// A wave repeats what the source did a little earlier. The track remembers the
// source, so the shape at any place is the source at an earlier time.
export class Track {
  constructor(seconds=6,rate=120){this.rate=rate;this.values=new Float32Array(Math.ceil(seconds*rate));this.head=0;this.rest=0;this.last=0;}
  push(value,dt) {
    const {values,rate}=this,steps=dt*rate,from=this.last;let t=1-this.rest;
    this.rest+=steps;
    while (this.rest>=1) {this.rest--;this.head=(this.head+1)%values.length;values[this.head]=from+(value-from)*clamp(t/steps);t++;}
    this.last=value;
  }
  at(delay) {
    const {values}=this,n=values.length,k=delay*this.rate-this.rest;
    if (k<=0) return this.last;
    if (k>=n-2) return 0;
    const i=Math.floor(k),a=values[(this.head-i+n)%n],b=values[(this.head-i-1+n)%n];
    return a+(b-a)*(k-i);
  }
  fill(fn) {for (let i=0;i<this.values.length;i++) this.values[(this.head-i+this.values.length)%this.values.length]=fn(i/this.rate);}
}

export function meadow(c,w,h,ground,time=0) {
  const sky=c.createLinearGradient(0,0,0,ground);sky.addColorStop(0,'#5fb2dd');sky.addColorStop(1,'#d8f0ee');c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.fillStyle='#ffffffcc';for (const [x,y,r] of [[.2,.13,.05],[.68,.09,.06],[.93,.2,.04]]) {const px=((x+time*.0022)%1.15)*w-w*.05,k=r*Math.min(w,h*1.4);c.beginPath();c.ellipse(px,y*h,k*1.9,k*.5,0,0,tau);c.ellipse(px-k*.55,y*h-k*.3,k*.8,k*.55,0,0,tau);c.ellipse(px+k*.45,y*h-k*.42,k,k*.7,0,0,tau);c.fill();}
  for (const [color,base,a,b] of [['#8fbfb1',.17,.05,2.1],['#6ba98b',.09,.035,3.7]]) {c.fillStyle=color;c.beginPath();c.moveTo(0,ground);for (let x=0;x<=w;x+=8) c.lineTo(x,ground-h*(base+a*Math.sin(x/w*b*3+b)+a*.4*Math.sin(x/w*b*8)));c.lineTo(w,ground);c.fill();}
  const grass=c.createLinearGradient(0,ground,0,h);grass.addColorStop(0,'#5da35a');grass.addColorStop(1,'#3b7a47');c.fillStyle=grass;c.fillRect(0,ground,w,h-ground);
}
// A child who holds something at (hx, hy) with both hands.
export function kid(c,x,ground,s,hx,hy,{shirt='#e2574c',trousers='#34507a',hair='#5a3a26',skin='#e8b48c'}={}) {
  const shoulder=[x+4*s,ground-104*s];c.save();c.lineCap=c.lineJoin='round';
  c.strokeStyle=trousers;c.lineWidth=15*s;c.beginPath();c.moveTo(x-4*s,ground-52*s);c.lineTo(x-13*s,ground-5*s);c.moveTo(x+3*s,ground-52*s);c.lineTo(x+13*s,ground-5*s);c.stroke();
  c.fillStyle='#26303d';c.beginPath();c.ellipse(x-9*s,ground-2*s,12*s,5*s,0,0,tau);c.ellipse(x+18*s,ground-2*s,12*s,5*s,0,0,tau);c.fill();
  const arm=(ox,color)=>{const [sx,sy]=[shoulder[0]+ox*s,shoulder[1]],mx=(sx+hx)/2,my=(sy+hy)/2,d=Math.hypot(hx-sx,hy-sy)||1,bend=Math.sqrt(Math.max(0,(34*s)**2-(d/2)**2)),ex=mx-(hy-sy)/d*bend*-1,ey=my+(hx-sx)/d*bend;c.strokeStyle=color;c.lineWidth=11*s;c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.stroke();c.strokeStyle=skin;c.lineWidth=8.5*s;c.beginPath();c.moveTo(ex,ey);c.lineTo(hx,hy);c.stroke();};
  arm(-5,'#b8433b');
  c.strokeStyle=shirt;c.lineWidth=29*s;c.beginPath();c.moveTo(x,ground-64*s);c.lineTo(x+2*s,ground-98*s);c.stroke();
  c.fillStyle=skin;c.fillRect(x-3*s,ground-124*s,10*s,12*s);c.beginPath();c.arc(x+4*s,ground-136*s,16*s,0,tau);c.fill();
  c.fillStyle=hair;c.beginPath();c.arc(x+2*s,ground-139*s,16.6*s,Math.PI*.78,Math.PI*1.93);c.closePath();c.fill();
  c.fillStyle='#26201c';c.beginPath();c.arc(x+12*s,ground-136*s,1.9*s,0,tau);c.fill();c.strokeStyle='#8a4a3a';c.lineWidth=1.7*s;c.beginPath();c.arc(x+11*s,ground-131*s,5*s,.25,1.4);c.stroke();
  arm(3,shirt);c.fillStyle=skin;c.beginPath();c.arc(hx,hy,7.5*s,0,tau);c.fill();c.restore();
}
export function ropeLine(c,x0,x1,y,width) {
  const trace=()=>{c.beginPath();for (let x=x0;x<=x1;x+=3) c[x===x0?'moveTo':'lineTo'](x,y(x));c.lineTo(x1,y(x1));};
  c.save();c.lineCap=c.lineJoin='round';
  c.strokeStyle='#6d4a22';c.lineWidth=width+2.4;trace();c.stroke();c.strokeStyle='#e0b06a';c.lineWidth=width;trace();c.stroke();
  c.strokeStyle='#a9763a';c.lineWidth=width*.62;c.setLineDash([1.5,width*.95]);trace();c.stroke();c.restore();
}
// A double arrow with a value, readable on every background.
export function span(c,x1,y1,x2,y2,color='#0a2b3a',width=2.6) {
  const a=Math.atan2(y2-y1,x2-x1),l=Math.hypot(x2-x1,y2-y1),k=Math.min(9,l*.4);c.save();c.lineCap=c.lineJoin='round';
  for (const [paint,lw] of [['#ffffffd0',width+4],[color,width]]) {c.strokeStyle=paint;c.lineWidth=lw;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);for (const [x,y,d] of [[x1,y1,1],[x2,y2,-1]]) {c.moveTo(x+d*k*Math.cos(a-.55),y+d*k*Math.sin(a-.55));c.lineTo(x,y);c.lineTo(x+d*k*Math.cos(a+.55),y+d*k*Math.sin(a+.55));}c.stroke();}
  c.restore();
}
export const slider=(name,text,{min=0,max=100,step=1,value=50}={})=>`<label class="w2-range"><span>${text}</span><input type="range" data-w="${name}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
export const setTask=(task,html)=>{task.box.children[1].innerHTML=html;};
// One quiet tone. It stops when the chapter is left or the page is hidden.
export class Tone {
  constructor(type='sine'){this.type=type;this.hide=()=>{if (document.hidden) this.stop();};document.addEventListener('visibilitychange',this.hide);}
  get on(){return !!this.audio;}
  open(){const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if (!Audio) return null;return this.context??=new Audio();}
  start(hz,level=.05) {
    const audio=this.open();if (!audio||this.audio) return this.set(hz,level);
    this.audio=audio;this.source=audio.createOscillator();this.gain=audio.createGain();this.source.type=this.type;this.source.frequency.value=hz;this.gain.gain.value=0;
    this.source.connect(this.gain).connect(audio.destination);this.source.start();audio.resume?.();this.set(hz,level);
  }
  set(hz,level) {if (!this.audio) return;const now=this.context.currentTime;this.source.frequency.setTargetAtTime(hz,now,.015);this.gain.gain.setTargetAtTime(level,now,.05);}
  stop() {if (!this.audio) return;const {source,gain}=this;gain.gain.setTargetAtTime(0,this.context.currentTime,.03);source.stop(this.context.currentTime+.2);this.audio=null;this.onstop?.();}
  // A plucked string: the high overtones fade first.
  pluck(hz,level=.16) {
    const audio=this.open();if (!audio) return;audio.resume?.();const now=audio.currentTime+.01;
    [1,.55,.36,.2,.12,.07].forEach((part,i)=>{const o=audio.createOscillator(),g=audio.createGain(),time=1.5/(1+i*.75);o.frequency.value=hz*(i+1)*(1+i*i*.00025);g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(level*part,now+.006);g.gain.setTargetAtTime(0,now+.008,time*.42);o.connect(g).connect(audio.destination);o.start(now);o.stop(now+time*3);});
  }
  close() {this.onstop=null;this.stop();document.removeEventListener('visibilitychange',this.hide);const {context}=this;this.context=null;if (context) setTimeout(()=>context.close(),260);}
}
