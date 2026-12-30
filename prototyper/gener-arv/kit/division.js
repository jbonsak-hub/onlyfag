// Cells that divide. Every chromatid has a place it moves towards, so the same
// code shows both an ordinary division and the one that makes egg and sperm.
import {drawCell,chromatid,ball,clamp,lerp,smooth,near,alpha,mother,father,tau,light} from './paint.js?v=20261230-ga1';
export class Division {
  constructor({pairs=[1,.66],kind='mitose'}={}) {
    this.kind=kind;this.pairs=pairs;this.phase='start';this.time=0;this.spindle=0;this.flips=pairs.map(()=>false);this.crossed=pairs.map(()=>false);
    this.threads=[];
    pairs.forEach((len,p)=>[0,1].forEach(side=>[0,1].forEach(s=>this.threads.push({p,side,s,len,x:0,y:0,a:0,b:0,seen:s?0:1,parts:[[0,1,side?father:mother]],to:{}}))));
    this.cells=[{x:0,y:0,r:1,n:1,pull:0,pinch:0,seen:1,to:{}}];
    this.set('start');this.jump();
  }
  of(p,side,s) {return this.threads.find(t=>t.p===p&&t.side===side&&t.s===s);}
  // A chromosome with both halves at (x, y). Turned a quarter, the halves are above and below.
  put(p,side,x,y,a=0,{apart=0,bend=.16}={}) {
    for (const s of [0,1]) {const d=(s?1:-1)*(this.thick*.44+apart);Object.assign(this.of(p,side,s).to,{x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,a,b:(s?1:-1)*bend});}
  }
  get thick(){return .115;}
  set(phase) {
    this.phase=phase;const n=this.pairs.length,row=i=>(i-(n-1)/2)*(1.45/Math.max(2,n)),only=(...cells)=>{while (this.cells.length<cells.length) {const from=this.cells[this.cells.length%Math.max(1,this.cells.length/1)]??this.cells[0];this.cells.push({...from,seen:0,to:{}});}this.cells.forEach((cell,i)=>{cell.to={seen:cells[i]?1:0,n:0,pull:0,pinch:0,r:1,x:0,y:0,...cells[i]};});};
    this.spindleTo=0;for (const t of this.threads) t.show=1;
    if (phase==='start'||phase==='kopi') {
      const spots=[[-.26,-.17,.5],[.24,.2,-.4],[.2,-.24,1.1],[-.2,.26,-1.2],[.02,.02,.2],[-.02,-.36,1.6]];
      this.pairs.forEach((_,p)=>[0,1].forEach(side=>{const [x,y,a]=spots[(p*2+side)%6];this.put(p,side,x,y,a);if (phase==='start') {const t=this.of(p,side,0);Object.assign(t.to,{x,y,a,b:.1});}}));
      for (const t of this.threads) t.show=phase==='kopi'||!t.s?1:0;only({n:1});
    }
    if (phase==='linje') {this.pairs.forEach((_,p)=>[0,1].forEach(side=>this.put(p,side,0,(2*p+side-(2*n-1)/2)*(1.5/(2*n)),Math.PI*0,{})));this.squeeze=.62;only({});this.spindleTo=1;}
    if (phase==='dra') {this.threads.forEach(t=>Object.assign(t.to,{x:t.s?.8:-.8,y:(2*t.p+t.side-(2*n-1)/2)*(1.15/(2*n)),a:0,b:t.s?-.62:.62}));only({pull:.42,pinch:.18});this.spindleTo=.6;}
    if (phase==='to') {this.threads.forEach(t=>{const k=2*t.p+t.side,[dx,dy,a]=[[-.17,-.16,.5],[.16,.16,-.4],[.16,-.18,1.1],[-.16,.2,-1.1],[0,0,.3],[0,.3,1.4]][k];Object.assign(t.to,{x:(t.s?1.12:-1.12)+dx,y:dy,a,b:.1});});only({x:-1.12,r:.86,n:1},{x:1.12,r:.86,n:1});}
    if (phase==='par') {this.pairs.forEach((_,p)=>[0,1].forEach(side=>this.put(p,side,(side?1:-1)*.125,row(p),0,{bend:.1})));only({n:.35});}
    if (phase==='parlinje') {this.pairs.forEach((_,p)=>[0,1].forEach(side=>this.put(p,side,((side===1)!==this.flips[p]?1:-1)*.2,row(p))));only({});this.spindleTo=1;}
    if (phase==='del1') {this.pairs.forEach((_,p)=>[0,1].forEach(side=>this.put(p,side,((side===1)!==this.flips[p]?1:-1)*1.12,row(p)*.8)));only({x:-1.12,r:.86},{x:1.12,r:.86});}
    if (phase==='linje2') {this.pairs.forEach((_,p)=>[0,1].forEach(side=>this.put(p,side,((side===1)!==this.flips[p]?1:-1)*1.12+(p-(n-1)/2)*.62,0,Math.PI/2)));only({x:-1.12,r:.92},{x:1.12,r:.92});this.spindleTo=1;}
    if (phase==='fire') {
      this.pairs.forEach((_,p)=>[0,1].forEach(side=>[0,1].forEach(s=>{const right=(side===1)!==this.flips[p];Object.assign(this.of(p,side,s).to,{x:(right?1:-1)*.95+(p-(n-1)/2)*.32,y:s?.72:-.72,a:.15*(p?1:-1),b:.1});})));
      only({x:-.95,y:-.72,r:.64},{x:.95,y:-.72,r:.64},{x:-.95,y:.72,r:.64},{x:.95,y:.72,r:.64});
    }
  }
  // Two threads in a pair swap the lower part of an arm.
  cross(p,at=.66) {
    if (this.crossed[p]) return false;const a=this.of(p,0,1),b=this.of(p,1,0);
    a.parts=[[0,at,mother],[at,1,father]];b.parts=[[0,at,father],[at,1,mother]];this.crossed[p]=true;return true;
  }
  jump() {this.step(9);}
  step(dt,speed=3.2) {
    this.time+=Math.min(dt,.1);this.spindle=near(this.spindle,this.spindleTo,dt,4);
    for (const t of this.threads) {for (const k of ['x','y','b']) t[k]=near(t[k],t.to[k]??0,dt,speed);t.a=near(t.a,t.to.a??0,dt,speed);t.seen=near(t.seen,t.show??1,dt,3);}
    for (const cell of this.cells) for (const k of ['x','y','r','n','pull','pinch','seen']) cell[k]=near(cell[k],cell.to[k]??0,dt,k==='seen'?6:speed);
  }
  get still(){return this.threads.every(t=>Math.hypot(t.x-t.to.x,t.y-t.to.y)<.02);}
  draw(c,x,y,R,{color='#4aa3a0',poles,scale=1}={}) {
    for (const cell of this.cells) if (cell.seen>.02) drawCell(c,x+cell.x*R,y+cell.y*R,cell.r*R,{color,nucleus:cell.n,alpha:cell.seen,pull:cell.pull,pinch:cell.pinch,wobble:.012,time:this.time});
    const w=this.thick*R*scale;
    if (this.spindle>.03) {
      c.save();c.globalAlpha*=this.spindle*.7;c.strokeStyle='#ffe3a3';c.lineWidth=1.4;
      const upright=this.phase==='linje2',ends=upright?[[-1.12,-.8],[-1.12,.8],[1.12,-.8],[1.12,.8]]:[[-.93,0],[.93,0]];
      for (const t of this.threads) {const cx=x+t.x*R,cy=y+t.y*R,q=upright?ends[(t.x>0?2:0)+(t.s?1:0)]:ends[this.kind==='meiose'&&this.phase==='parlinje'?(t.x>0?1:0):t.s];c.beginPath();c.moveTo(x+q[0]*R*(this.phase==='dra'?1.35:1),y+q[1]*R);c.lineTo(cx,cy);c.stroke();}
      for (const [a,b] of ends) ball(c,x+a*R*(this.phase==='dra'?1.35:1),y+b*R,R*.035,'#ffd98a');
      c.restore();
    }
    for (const t of this.threads) if (t.seen>.02) chromatid(c,x+t.x*R,y+t.y*R,t.len*R*.5*(this.squeeze&&this.phase!=='par'&&this.kind==='mitose'&&(this.phase==='linje'||this.phase==='dra')?this.squeeze:1)*scale,w,{angle:t.a,bend:t.b,parts:t.parts,waist:.45,alpha:t.seen});
    for (let p=0;p<this.pairs.length;p++) for (const side of [0,1]) {
      const a=this.of(p,side,0),b=this.of(p,side,1),d=Math.hypot(a.x-b.x,a.y-b.y);
      if (b.seen>.6&&d<this.thick*1.3) {const len=a.len*R*.5*-.05;ball(c,x+(a.x+b.x)/2*R-Math.sin(a.a)*len,y+(a.y+b.y)/2*R+Math.cos(a.a)*len,w*.3,'#e6eef2');}
    }
  }
}
