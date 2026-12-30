// Blood that flows through a narrow vessel. bend 0 is round cells and 1 is bent cells that get stuck.
import {picture,clamp,lerp,smooth,near,seeded,tau,label} from './paint.js?v=20261230-ga1';
export class Vessel {
  constructor(seed=5,count=30) {
    const r=this.random=seeded(seed);this.bend=1;this.t=0;
    this.cells=Array.from({length:count},()=>({x:r()*1.2-.1,l:r()*1.7-.85,v:.09+r()*.05,a:r()*tau,z:.75+r()*.4,j:[.47-.34*Math.pow(r(),.8),r()*1.6-.8],s:r()}));
    this.fibres=Array.from({length:22},(_,i)=>({x:r()*1.7-.85,y:r()*1.7-.85,a:r()*tau,k:i}));
  }
  spread() {for (const q of this.cells) {q.x=this.random()*1.2-.1;q.l=this.random()*1.7-.85;}}
  step(dt,goal,reduced) {
    if (!reduced) this.t+=dt;this.bend=near(this.bend,goal,reduced?9:dt,1.1);const go=reduced?0:dt,free=1-smooth(.4,.9,this.bend);
    for (const q of this.cells) {
      q.x+=q.v*go*lerp(.12,1,free)*(q.s>.72?1:free);
      if (this.bend>.4&&q.s<=.72) {q.x=near(q.x,q.j[0],reduced?9:dt,1.1*this.bend);q.l=near(q.l,q.j[1],dt,1.1);}
      if (q.x>1.12) {q.x=-.12;q.l=this.random()*1.7-.85;}
      q.a+=go*.25*free;
    }
  }
  draw(c,w,h,bottom,{big=.56,inset=.29,name='inni en celle'}={}) {
    const small=w<520,mid=bottom/2,half=bottom*.42,wall=x=>half*(1-.62*Math.exp(-(((x-.58)/.13)**2)));
    const path=grow=>{c.beginPath();for (let i=0;i<=40;i++) {const x=i/40;c.lineTo(x*w,mid-(wall(x)+grow));}for (let i=40;i>=0;i--) {const x=i/40;c.lineTo(x*w,mid+wall(x)+grow);}c.closePath();};
    path(14);c.fillStyle='#c76a66';c.fill();path(0);const g=c.createLinearGradient(0,mid-half,0,mid+half);g.addColorStop(0,'#4d0d14');g.addColorStop(.5,'#8a1a22');g.addColorStop(1,'#4d0d14');c.fillStyle=g;c.fill();
    const size=half*big,sick=smooth(.35,.8,this.bend);
    for (const q of [...this.cells].sort((a,b)=>a.z-b.z)) {const squeeze=clamp(wall(q.x)/half+.25),y=mid+q.l*(wall(q.x)-size*.3);
      if (sick<1) picture(c,'rbc',q.x*w,y,size*q.z*(1-.12*sick),{angle:q.a,alpha:(1-sick)*.97,h:size*q.z*.73*lerp(.7,1,squeeze)});
      if (sick>0) picture(c,'sickle',q.x*w,y,size*q.z*1.1,{angle:q.a,alpha:sick});}
    if (!inset) return;
    // What the haemoglobin does inside one cell.
    const r=Math.min(bottom*inset,w*.19),ix=w-r-(small?10:20),iy=r+(small?6:12),s=r*.5,k=smooth(.1,.8,this.bend),t=this.t;
    c.save();c.beginPath();c.arc(ix,iy,r,0,tau);c.fillStyle='#5d0f18';c.fill();c.lineWidth=3;c.strokeStyle='#ffd9cf';c.stroke();c.clip();
    this.fibres.forEach((f,i)=>{const row=i%3,col=Math.floor(i/3),fx=(col-3.4)*.31+row*.12,fy=(row-1)*.62+fx*.18*(row-1)*.4,wx=f.x+Math.sin(t*.8+f.k)*.06,wy=f.y+Math.cos(t*.7+f.k)*.06,x=lerp(wx,fx,k),y=lerp(wy,fy,k);if (k<.5&&Math.hypot(x,y)>1.05) return;picture(c,'hemoglobin',ix+x*r,iy+y*r,s,{angle:lerp(f.a+t*.15,.35*(i%2),k)});});
    c.restore();label(c,name,ix,iy+r+(small?11:15),{size:small?11:13.5,weight:650});
  }
}
