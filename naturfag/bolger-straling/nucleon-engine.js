// Shared canvas engine for the interactive nuclear models: shaded spheres,
// a soft-body nucleus in three dimensions, glow, tracks and a frame loop.
const tau = 2*Math.PI;
export const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
export const lerp = (a,b,t) => a+(b-a)*t;
export const smooth = (a,b,t) => {const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
export const easeOut = u => 1-(1-clamp(u))**3;
export const easeInOut = u => {u=clamp(u);return u<.5?4*u**3:1-(-2*u+2)**3/2;};
export const backdropColor = '#0a1b27';

// The colours of the radiation types are the same as in the nuclide chart.
export const palette = {
  proton:'#f58a4e',neutron:'#54a9f0',
  stable:'#3d5bc4',minus:'#38c875',plus:'#38b8e5',alpha:'#f3c743',gamma:'#eef3fb',other:'#5e6d7c',
  ink:'#eaf4f6',muted:'#93abb8',line:'#2a4252'
};

const levels = 6;
const cache = new Map();
function shadedSphere(base, shadow, rim) {
  const size = 128, canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d'), image = c.createImageData(size,size);
  for (let j=0;j<size;j++) for (let i=0;i<size;i++) {
    const x=(i+.5)*2/size-1, y=(j+.5)*2/size-1, d=x*x+y*y;
    if (d>1) continue;
    const z=Math.sqrt(1-d);
    const light=clamp(.36-.36*x-.52*y+.52*z);
    const shine=Math.max(0,-.36*x-.55*y+.755*z);
    const specular=shine**60*.8+shine**9*.2;
    const edge=(1-z)**3*.38;
    const k=4*(i+j*size);
    for (let m=0;m<3;m++) image.data[k+m]=lerp(shadow[m],base[m],light)+255*specular+rim[m]*edge;
    image.data[k+3]=255*Math.min(1,(1-Math.sqrt(d))*size*.42);
  }
  c.putImageData(image,0,0);
  return canvas;
}
const recipes = {
  p:[[255,134,68],[104,26,16],[255,190,130]],
  n:[[78,170,250],[14,42,104],[150,215,255]],
  e:[[118,238,164],[10,84,52],[200,255,220]],
  positron:[[112,214,250],[10,74,112],[210,245,255]],
  beta:[[196,160,248],[62,34,112],[232,214,255]]
};
// Spheres at the back of a nucleus are mixed towards the background colour.
function sprite(kind, level=0) {
  const key = kind+level;
  if (!cache.has(key)) {
    if (level===0) cache.set(key,shadedSphere(...recipes[kind]));
    else {
      const source=sprite(kind,0), canvas=document.createElement('canvas');
      canvas.width=canvas.height=source.width;
      const c=canvas.getContext('2d');
      c.drawImage(source,0,0);
      c.globalCompositeOperation='source-atop';
      c.globalAlpha=level/(levels-1)*.6;
      c.fillStyle=backdropColor;c.fillRect(0,0,canvas.width,canvas.height);
      cache.set(key,canvas);
    }
  }
  return cache.get(key);
}
export function drawBall(c, kind, x, y, r, level=0) {
  c.drawImage(sprite(kind,level),x-r,y-r,2*r,2*r);
}
export function glow(c, x, y, r, color, strength=1) {
  if (r<=0||strength<=0) return;
  const key='glow'+color;
  if (!cache.has(key)) {
    const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
    const g=canvas.getContext('2d'), paint=g.createRadialGradient(64,64,0,64,64,64);
    [1,.66,.4,.23,.13,.07,.035,.014,0].forEach((v,i)=>paint.addColorStop(i/8,color+Math.round(255*v).toString(16).padStart(2,'0')));
    g.fillStyle=paint;g.fillRect(0,0,128,128);cache.set(key,canvas);
  }
  c.save();
  c.globalAlpha*=Math.min(1,strength);c.globalCompositeOperation='lighter';
  c.drawImage(cache.get(key),x-r,y-r,2*r,2*r);
  c.restore();
}
export function streak(c, x1, y1, x2, y2, color, width, alpha=1) {
  if (alpha<=0) return;
  c.save();
  c.globalAlpha*=alpha;c.lineCap='round';
  const g=c.createLinearGradient(x1,y1,x2,y2);
  g.addColorStop(0,color+'00');g.addColorStop(1,color);
  c.strokeStyle=g;c.lineWidth=width;
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  c.restore();
}
// A photon is drawn as a short wave packet that travels along its direction.
export function photon(c, x, y, angle, size, color=palette.gamma, alpha=1, phase=0) {
  if (alpha<=0) return;
  c.save();
  c.globalAlpha*=alpha;c.translate(x,y);c.rotate(angle);
  c.beginPath();
  for (let i=0;i<=40;i++) {
    const u=i/20-1, px=u*size, py=Math.sin(u*Math.PI*3.2-phase)*size*.3*Math.cos(u*Math.PI/2)**1.3;
    if (i) c.lineTo(px,py); else c.moveTo(px,py);
  }
  c.strokeStyle=color;c.lineWidth=Math.max(1.4,size*.11);c.lineCap='round';c.lineJoin='round';c.stroke();
  c.restore();
  glow(c,x,y,size*1.1,color,.28*alpha);
}
export function alphaParticle(c, x, y, r, spin=0) {
  const d=r*.86;
  for (const [i,kind] of ['n','p','n','p'].entries()) {
    const a=spin+Math.PI/4+i*Math.PI/2;
    drawBall(c,kind,x+Math.cos(a)*d*1.12,y+Math.sin(a)*d*1.12,r);
  }
}
export function label(c, text, x, y, {size=14,color=palette.ink,weight=650,align='center',halo=true,alpha=1}={}) {
  if (alpha<=0) return;
  c.save();
  c.globalAlpha*=alpha;
  c.font=`${weight} ${size}px Inter,system-ui,-apple-system,"Segoe UI",sans-serif`;
  c.textAlign=align;c.textBaseline='middle';
  if (halo) {c.strokeStyle='#0a1b27cc';c.lineWidth=4;c.lineJoin='round';c.strokeText(text,x,y);}
  c.fillStyle=color;c.fillText(text,x,y);
  c.restore();
}
export function backdrop(c, w, h, tint='#17405a') {
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#0d2331');g.addColorStop(1,'#081620');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  const r=Math.max(w,h)*.62;
  glow(c,w*.5,h*.46,r,tint,.42);
}
// Reproducible pseudorandom numbers for layouts; Math.random drives the decays.
export function seeded(seed=1) {
  let s=seed>>>0;
  return () => {s=(Math.imul(s,1664525)+1013904223)>>>0;return s/2**32;};
}

const beadGap = 1.86;
export class Nucleus {
  constructor(protons, neutrons, {seed=7,pitch=-.35,yaw=.4}={}) {
    this.random=seeded(seed*7919+protons*131+neutrons*17);
    this.beads=[];this.leaving=[];
    // split is the distance from the middle to each half during fission.
    this.split=0;
    this.yaw=yaw;this.pitch=pitch;this.shake=0;this.time=0;this.spin=.22;
    const kinds=[...Array(protons).fill('p'),...Array(neutrons).fill('n')];
    for (let i=kinds.length-1;i>0;i--) {const j=Math.floor(this.random()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]];}
    const reach=Math.cbrt(kinds.length)*1.05;
    for (const kind of kinds) {
      const [x,y,z]=this.direction(), r=reach*Math.cbrt(this.random());
      this.beads.push(this.bead(kind,x*r,y*r,z*r));
    }
    this.settle();
  }
  direction() {
    const z=this.random()*2-1,a=this.random()*tau,s=Math.sqrt(1-z*z);
    return [s*Math.cos(a),s*Math.sin(a),z];
  }
  bead(kind,x,y,z) {return {kind,x,y,z,vx:0,vy:0,vz:0,flash:0,phase:this.random()*tau};}
  count(kind) {return this.beads.reduce((sum,b)=>sum+(b.kind===kind),0);}
  get size() {return this.beads.length;}
  // Outer radius in units of one nucleon radius.
  get extent() {return this.size<2?1:Math.cbrt(this.size)*1.08+.62;}
  set(protons, neutrons, instant=false) {
    for (const [kind,wanted] of [['p',protons],['n',neutrons]]) {
      while (this.count(kind)<wanted) this.add(kind,instant);
      while (this.count(kind)>wanted) this.remove(kind,instant);
    }
    if (instant) this.settle();
  }
  add(kind, instant=false) {
    const [x,y,z]=this.direction(), d=instant?1:9+this.extent;
    const b=this.bead(kind,x*d,y*d,z*d);
    if (!instant) {b.vx=-x*16;b.vy=-y*16;b.vz=-z*16;}
    this.beads.push(b);
    return b;
  }
  outermost(kind) {
    return this.beads.filter(b=>b.kind===kind).reduce((best,b)=>!best||b.x**2+b.y**2+b.z**2>best.x**2+best.y**2+best.z**2?b:best,null);
  }
  remove(kind, instant=false) {
    const b=this.outermost(kind);
    this.beads.splice(this.beads.indexOf(b),1);
    if (!instant) {
      const d=Math.hypot(b.x,b.y,b.z)||1;
      Object.assign(b,{vx:b.x/d*15||9,vy:b.y/d*15,vz:b.z/d*15,age:0});
      this.leaving.push(b);
    }
    return b;
  }
  // Returns the nucleon that changed, so that a scene can aim the emission.
  convert(from, to) {
    const candidates=this.beads.filter(b=>b.kind===from).map(b=>({b,p:this.project(b)})).sort((a,b)=>b.p[2]-a.p[2]);
    const {b}=candidates[Math.floor(candidates.length*.12)]||candidates[0];
    b.kind=to;b.flash=1;
    return b;
  }
  // Moves the two halves apart along the horizontal direction of the screen.
  stretch(distance) {
    const x=Math.cos(this.yaw)*distance,z=Math.sin(this.yaw)*distance;
    this.split+=distance;
    for (const b of this.beads) if (b.side) {
      const near=this.split<5?smooth(-.6,2.6,b.side*this.project(b)[0]):1;
      b.x+=b.side*x*near;b.z+=b.side*z*near;
    }
  }
  // Joins another nucleus that touches this one at a horizontal distance.
  absorb(other, distance) {
    const flat=(n,shift)=>n.beads.map(b=>{const [x,y,z]=n.project(b);return Object.assign(b,{x:x+shift,y,z,vx:0,vy:0,vz:0});});
    const total=this.size+other.size,part=other.size/total;
    this.beads=[...flat(this,-distance*part),...flat(other,distance*(1-part))];
    this.yaw=this.pitch=0;
  }
  settle(rounds=Math.min(160,60+this.size)) {
    for (let i=0;i<rounds;i++) this.relax(1/60,9);
    for (const b of this.beads) b.vx=b.vy=b.vz=0;
  }
  relax(dt, damping) {
    const beads=this.beads, count=beads.length, pull=46/Math.sqrt(Math.max(1,Math.cbrt(count)));
    const ax=Math.cos(this.yaw)*this.split,az=Math.sin(this.yaw)*this.split;
    for (const b of beads) {
      const side=b.side||0,x=b.x-side*ax,z=b.z-side*az,d=Math.hypot(x,b.y,z), k=pull*Math.min(1,d)/(d||1);
      b.ax=-x*k;b.ay=-b.y*k;b.az=-z*k;
    }
    for (let i=0;i<count;i++) for (let j=i+1;j<count;j++) {
      const a=beads[i],b=beads[j],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,s=x*x+y*y+z*z;
      if (s>=beadGap*beadGap) continue;
      const d=Math.sqrt(s)||.01, f=(beadGap-d)*560/d;
      a.ax-=x*f;a.ay-=y*f;a.az-=z*f;b.ax+=x*f;b.ay+=y*f;b.az+=z*f;
    }
    const keep=Math.exp(-damping*dt);
    for (const b of beads) {
      b.vx=(b.vx+b.ax*dt)*keep;b.vy=(b.vy+b.ay*dt)*keep;b.vz=(b.vz+b.az*dt)*keep;
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    }
  }
  step(dt) {
    this.time+=dt;
    this.yaw+=dt*this.spin;
    const rounds=this.size>90?1:3, part=dt/rounds;
    if (dt>0) for (let i=0;i<rounds;i++) this.relax(Math.min(part,1/60),this.size>90?14:7);
    for (const b of this.beads) b.flash=Math.max(0,b.flash-dt*.8);
    for (const b of this.leaving) {b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;}
    this.leaving=this.leaving.filter(b=>b.age<.8);
  }
  project({x,y,z}) {
    const cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),cx=Math.cos(this.pitch),sx=Math.sin(this.pitch);
    const u=x*cy+z*sy,v=-x*sy+z*cy;
    return [u,y*cx-v*sx,y*sx+v*cx];
  }
  // Screen position of one nucleon.
  locate(b, x, y, unit) {
    const [u,v]=this.project(b);
    return [x+u*unit,y+v*unit];
  }
  draw(c, x, y, unit, {alpha=1,marks=unit>12,level=0}={}) {
    const t=this.time, extent=this.extent, shake=this.shake;
    const wobble=shake*Math.sin(t*23)*.05;
    const list=[...this.beads,...this.leaving].map(b=>{
      const [u,v,z]=this.project(b);
      const jitter=shake*.13;
      return {b,z,u:u*(1+wobble)+jitter*Math.sin(t*47+b.phase*3),v:v*(1-wobble)+jitter*Math.cos(t*41+b.phase*5)};
    }).sort((p,q)=>p.z-q.z);
    c.save();
    for (const {b,z,u,v} of list) {
      const depth=1+z*.018, r=unit*depth, px=x+u*unit*depth, py=y+v*unit*depth;
      const shade=clamp(Math.round((1-(z/extent+1)/2)*(levels-1))+level,0,levels-1);
      c.globalAlpha=alpha*(b.age===undefined?1:1-b.age/.8);
      drawBall(c,b.kind,px,py,r,shade);
      if (marks&&b.kind==='p') {
        c.strokeStyle=`rgba(255,255,255,${.9-shade*.13})`;c.lineWidth=Math.max(1.3,r*.13);c.lineCap='round';
        c.beginPath();c.moveTo(px-r*.27,py);c.lineTo(px+r*.27,py);c.moveTo(px,py-r*.27);c.lineTo(px,py+r*.27);c.stroke();
      }
      if (b.flash>0) glow(c,px,py,r*(1.6+2.2*b.flash),'#fff2b8',b.flash);
    }
    c.restore();
  }
}

// One frame loop per canvas. It runs only while the canvas is on screen, the
// tab is visible and the shared animation clock says that the model may move.
export function createStage(canvas, api, scene) {
  const c=canvas.getContext('2d',{alpha:false});
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let w=0,h=0,frame=0,last=0,visible=false,disposed=false;
  let paused=false;
  const stage={
    canvas,c,time:0,
    get paused(){return paused;},
    pause(value){paused=value;if (paused) stage.paint();else stage.wake();},
    get width(){return w;},get height(){return h;},
    get reduced(){return motion.matches;},
    paint(){
      if (!w||!h) return;
      const dpr=canvas.width/w;
      c.setTransform(dpr,0,0,canvas.height/h,0,0);
      scene.draw(c,w,h,stage);
    },
    wake(){
      if (disposed) return;
      if (running()) {if (!frame) {last=0;frame=requestAnimationFrame(tick);}}
      else stage.paint();
    },
    dispose(){
      disposed=true;cancelAnimationFrame(frame);size.disconnect();seen.disconnect();
      document.removeEventListener('visibilitychange',stage.wake);
      motion.removeEventListener('change',stage.wake);
    }
  };
  const running=()=>visible&&!paused&&!document.hidden&&!disposed;
  function tick(now) {
    frame=0;
    if (!running()) return;
    const dt=last?Math.min(.05,(now-last)/1000):0;
    last=now;stage.time+=dt;
    scene.step?.(dt,stage);
    stage.paint();
    if (scene.idle?.()) {last=0;return;}
    frame=requestAnimationFrame(tick);
  }
  function resize() {
    const cw=canvas.clientWidth,ch=canvas.clientHeight;
    if (!cw||!ch) return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    w=cw;h=ch;
    canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr);
    scene.resize?.(w,h,stage);
    stage.paint();
  }
  const size=new ResizeObserver(resize);
  const seen=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;stage.wake();},{threshold:.02});
  size.observe(canvas);seen.observe(canvas);
  document.addEventListener('visibilitychange',stage.wake);
  motion.addEventListener('change',stage.wake);
  return stage;
}

// A pause button for scenes that run until they are stopped. Visitors who
// prefer less motion get the still version first.
export const stageStyles = `<style>
.topic-page .nk-model.model{max-width:none;padding:0;border:0;background:none}
.nk-stage{position:relative;overflow:hidden;border-radius:12px;background:${backdropColor};color:#eaf4f6}
.topic-page .nk-stage canvas{position:absolute;inset:0;display:block;width:100%;height:100%;max-height:none;border:0;border-radius:0;touch-action:pan-y}
.nk-pause{position:absolute;right:10px;top:10px;display:grid;place-items:center;width:38px;height:38px;min-height:0;padding:0;border:1px solid #ffffff2e;border-radius:50%;background:#0f2b3bb8;color:#e4f1f5}
.nk-pause:hover{filter:none;background:#1c4256}
.topic-page .nk-pause svg{width:17px;height:17px;min-height:0}
.nk-toggle{min-height:42px;padding:7px 15px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--ink);font-size:14px;font-weight:650}
.nk-toggle:hover{filter:none;border-color:var(--green);background:var(--green-soft)}
.nk-toggle[aria-pressed=true]{border-color:var(--green);background:var(--green);color:var(--surface)}
.nk-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.nk-model p.nk-status{margin:0;font-size:14px;line-height:1.5;text-wrap:pretty}
</style>`;
export function addPauseButton(stage, host) {
  const button=document.createElement('button');
  button.type='button';button.className='nk-pause';
  const show=()=>{
    const text=stage.paused?'Fortsett animasjonen':'Pause animasjonen';
    button.setAttribute('aria-label',text);button.title=text;
    button.innerHTML=stage.paused?'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5 16 10 6 16.5Z" fill="currentColor"/></svg>':'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3.5H8.5V16.5H5ZM11.5 3.5H15V16.5H11.5Z" fill="currentColor"/></svg>';
  };
  button.addEventListener('click',()=>{stage.pause(!stage.paused);show();});
  if (stage.reduced) stage.pause(true);
  show();host.append(button);
  return {play(){if (stage.paused) {stage.pause(false);show();}}};
}
