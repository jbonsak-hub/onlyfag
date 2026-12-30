// A chain that folds itself. Every stretch of the chain is pulled towards the
// shape it has in the measured protein, first the short stretches, then all of it.
import {globinShape,globinChain,hemeAtoms} from './globin-shape.js?v=20261230-ga1';
import {ball,clamp,lerp,smooth,mix,light,seeded} from './paint.js?v=20261230-ga1';
import {aminoColor} from './code.js?v=20261230-ga1';
const bond=3.8;
export class Folding {
  constructor({shape=globinShape,chain=globinChain,heme=hemeAtoms}={}) {
    this.rest=shape;this.names=chain;this.hemeRest=heme;const n=this.n=shape.length;
    this.p=new Float64Array(3*n);this.v=new Float64Array(3*n);this.q=new Float64Array(3*n);
    this.pull=0;this.heat=0;this.time=0;this.held=null;this.turn=0;this.tilt=-.15;this.random=seeded(5);
    this.groups=[];
    for (const [size,stepBy,level] of [[9,4,0],[34,12,1]]) for (let i=0;i<n-3;i+=stepBy) {this.groups.push(this.group(i,Math.min(n,i+size),level));if (i+size>=n) break;}
    this.groups.push(this.group(0,n,2));
    this.spread();
  }
  group(from,to,level) {
    const m=to-from,centre=[0,0,0];for (let i=from;i<to;i++) for (let k=0;k<3;k++) centre[k]+=this.rest[i][k]/m;
    return {from,to,level,centre,r:Array.from({length:m},(_,i)=>this.rest[from+i].map((x,k)=>x-centre[k])),q:[0,0,0,1]};
  }
  // A loose, wavy thread across the picture.
  spread(width=1) {
    let x=0,y=0;const wave=2.02*width;
    for (let i=0;i<this.n;i++) {const turn=wave*Math.sin(i*.27+.4);this.p[3*i]=x;this.p[3*i+1]=y;this.p[3*i+2]=Math.sin(i*.19)*12;x+=bond*.97*Math.cos(turn);y+=bond*.97*Math.sin(turn);}
    for (let i=0;i<this.n;i++) {this.p[3*i]-=x/2;this.p[3*i+1]-=y*i/this.n;}
    this.v.fill(0);for (const g of this.groups) g.q=[0,0,0,1];
  }
  // Iterative best rotation (Müller et al. 2016).
  rotate(g,A) {
    let [x,y,z,w]=g.q;
    for (let it=0;it<6;it++) {
      const R=[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)];
      let ox=0,oy=0,oz=0,d=0;
      for (let k=0;k<3;k++) {const a=[R[k],R[3+k],R[6+k]],b=[A[k],A[3+k],A[6+k]];ox+=a[1]*b[2]-a[2]*b[1];oy+=a[2]*b[0]-a[0]*b[2];oz+=a[0]*b[1]-a[1]*b[0];d+=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
      const f=1/(Math.abs(d)+1e-6);ox*=f;oy*=f;oz*=f;const angle=Math.hypot(ox,oy,oz);if (angle<1e-7) break;
      const s=Math.sin(angle/2)/angle,ax=ox*s,ay=oy*s,az=oz*s,aw=Math.cos(angle/2);
      [x,y,z,w]=[aw*x+ax*w+ay*z-az*y,aw*y-ax*z+ay*w+az*x,aw*z+ax*y-ay*x+az*w,aw*w-ax*x-ay*y-az*z];
      const l=Math.hypot(x,y,z,w);x/=l;y/=l;z/=l;w/=l;
    }
    g.q=[x,y,z,w];
    return [1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)];
  }
  step(dt) {
    const {p,v,q,n}=this;dt=Math.min(dt,.033);this.time+=dt;
    const sub=2,h=dt/sub;
    for (let s=0;s<sub;s++) {
      const shake=6+this.heat*95,damp=Math.exp(-h*(2.6-1.2*this.heat));
      for (let i=0;i<3*n;i++) {v[i]=v[i]*damp+(this.random()-.5)*shake*Math.sqrt(h)*4;q[i]=p[i];p[i]+=v[i]*h;}
      if (this.held) {const i=this.held.i;for (let k=0;k<3;k++) p[3*i+k]=lerp(p[3*i+k],this.held.at[k],.35);}
      const fold=this.pull*(1-smooth(.35,.75,this.heat));
      const strength=[.32*smooth(0,.35,fold),.085*smooth(.25,.7,fold),.045*smooth(.5,1,fold)];
      for (const g of this.groups) {
        const near=this.held&&this.held.i>=g.from-3&&this.held.i<g.to+3,k=strength[g.level]*(near?[.22,.05,.12][g.level]:1);if (k<=.0005) continue;
        const m=g.to-g.from;let cx=0,cy=0,cz=0;
        for (let i=g.from;i<g.to;i++) {cx+=p[3*i];cy+=p[3*i+1];cz+=p[3*i+2];}cx/=m;cy/=m;cz/=m;
        const A=[0,0,0,0,0,0,0,0,0];
        for (let i=0;i<m;i++) {const [a,b,d]=g.r[i],j=3*(g.from+i),x=p[j]-cx,y=p[j+1]-cy,z=p[j+2]-cz;A[0]+=x*a;A[1]+=x*b;A[2]+=x*d;A[3]+=y*a;A[4]+=y*b;A[5]+=y*d;A[6]+=z*a;A[7]+=z*b;A[8]+=z*d;}
        const R=this.rotate(g,A);if (g.level===2) {this.R=R;this.C=[cx,cy,cz];}
        for (let i=0;i<m;i++) {const [a,b,d]=g.r[i],j=3*(g.from+i);p[j]+=k*(cx+R[0]*a+R[1]*b+R[2]*d-p[j]);p[j+1]+=k*(cy+R[3]*a+R[4]*b+R[5]*d-p[j+1]);p[j+2]+=k*(cz+R[6]*a+R[7]*b+R[8]*d-p[j+2]);}
      }
      for (let it=0;it<5;it++) for (let i=0;i<n-1;i++) {
        const a=3*i,b=a+3,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],d=Math.hypot(x,y,z)||1,f=.5*(d-bond)/d;
        p[a]+=f*x;p[a+1]+=f*y;p[a+2]+=f*z;p[b]-=f*x;p[b+1]-=f*y;p[b+2]-=f*z;
      }
      // Keeps the chain in the middle of the picture.
      let mx=0,my=0,mz=0;for (let i=0;i<n;i++) {mx+=p[3*i];my+=p[3*i+1];mz+=p[3*i+2];}
      const keep=.03/n;for (let i=0;i<n;i++) {p[3*i]-=mx*keep;p[3*i+1]-=my*keep;p[3*i+2]-=mz*keep;}
      for (let i=0;i<3*n;i++) v[i]=clamp((p[i]-q[i])/h,-260,260);
    }
    this.error=this.measure();
  }
  // Mean distance from the finished shape, in ångström.
  measure() {
    const g=this.groups.at(-1),{p,n}=this;if (!this.R) return 99;let e=0;
    for (let i=0;i<n;i++) {const [a,b,d]=g.r[i],R=this.R,C=this.C;e+=Math.hypot(C[0]+R[0]*a+R[1]*b+R[2]*d-p[3*i],C[1]+R[3]*a+R[4]*b+R[5]*d-p[3*i+1],C[2]+R[6]*a+R[7]*b+R[8]*d-p[3*i+2]);}
    return e/n;
  }
  finish() {const {p,n}=this;for (let i=0;i<n;i++) for (let k=0;k<3;k++) p[3*i+k]=this.rest[i][k];this.v.fill(0);this.R=[1,0,0,0,1,0,0,0,1];this.C=[0,0,0];for (const g of this.groups) g.q=[0,0,0,1];this.error=0;}
  project(x,y,scale,at) {
    const [px,py,pz]=at,ca=Math.cos(this.turn),sa=Math.sin(this.turn),ct=Math.cos(this.tilt),st=Math.sin(this.tilt),a=px*ca+pz*sa,b=-px*sa+pz*ca,d=py*ct-b*st,z=py*st+b*ct,f=1+z/420;
    return [x+a*scale*f,y-d*scale*f,z,f];
  }
  unproject(x,y,scale,sx,sy,z) {
    const f=1+z/420,a=(sx-x)/(scale*f),d=-(sy-y)/(scale*f),ca=Math.cos(this.turn),sa=Math.sin(this.turn),ct=Math.cos(this.tilt),st=Math.sin(this.tilt);
    const py=d*ct+z*st,b=-d*st+z*ct;return [a*ca-b*sa,py,a*sa+b*ca];
  }
  draw(c,x,y,scale,{alpha=1,heme=0,names=false,plain}={}) {
    const items=[],pts=[];
    for (let i=0;i<this.n;i++) pts.push(this.project(x,y,scale,[this.p[3*i],this.p[3*i+1],this.p[3*i+2]]));
    const fog=z=>clamp(.5-z/64)*.55;
    for (let i=0;i<this.n-1;i++) {const a=pts[i],b=pts[i+1],z=(a[2]+b[2])/2;items.push([z-1.5,()=>{c.strokeStyle=mix('#eef4f6','#12303f',fog(z));c.lineWidth=scale*1.5*a[3];c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();}]);}
    pts.forEach((p,i)=>items.push([p[2],()=>ball(c,p[0],p[1],scale*2.15*p[3],shade(plain??aminoColor(this.names[i]),fog(p[2])))]));
    if (heme>0&&this.R) for (const a of this.hemeRest) {
      const R=this.R,C=this.C,r=a.map((v,k)=>v-this.groups.at(-1).centre[k]),w=[C[0]+R[0]*r[0]+R[1]*r[1]+R[2]*r[2],C[1]+R[3]*r[0]+R[4]*r[1]+R[5]*r[2],C[2]+R[6]*r[0]+R[7]*r[1]+R[8]*r[2]],p=this.project(x-(1-heme)*260,y-(1-heme)*170,scale,w);
      items.push([p[2],()=>ball(c,p[0],p[1],scale*1.15*p[3],shade('#e02b3a',fog(p[2])),heme)]);
    }
    c.save();c.globalAlpha*=alpha;for (const [,run] of items.sort((a,b)=>a[0]-b[0])) run();c.restore();
    return pts;
  }
}
const shades=new Map();
// A few steps only, so that the drawn balls can be reused.
function shade(color,fog) {const level=Math.round(fog*8),key=color+level;if (!shades.has(key)) shades.set(key,mix(color,'#0c2230',level/8));return shades.get(key);}
