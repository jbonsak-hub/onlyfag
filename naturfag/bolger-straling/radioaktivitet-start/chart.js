import {nuclideRows} from '../nuclide-map-data.js?v=20261230-bs1';
import {elementNames} from '../practice-isotopes.js?v=20261215-bank';
import {clamp,lerp,easeInOut,label,palette} from '../nucleon-engine.js?v=20261230-bs1';

const rows=new Map(nuclideRows.map(([z,symbol,first,classes])=>[z,{symbol,first,classes}]));
export const tiles=[];
for (const [z,{symbol,first,classes}] of rows) for (let i=0;i<classes.length;i++) {
  if (classes[i]!==' ') tiles.push({z,n:first+i,symbol,kind:classes[i]});
}
export const kindAt=(z,n)=>{const row=rows.get(z);return row?.classes[n-row.first]?.trim()||'';};
export const symbolOf=z=>rows.get(z)?.symbol??'';
export const elementName=z=>elementNames[z]?.[1].toLowerCase()??'';
export const isotopeName=(z,n)=>`${elementName(z)}-${z+n}`;
export const shortName=(z,n)=>`${symbolOf(z)}-${z+n}`;
export const stableCount=tiles.filter(tile=>tile.kind==='s').length;
export const kindColors={s:palette.stable,m:palette.minus,p:palette.plus,a:palette.alpha,o:palette.other};
export const moves={'β⁻':[1,-1],'β⁺':[-1,1],'α':[-2,-2],'γ':[0,0]};
export const modeOf={m:'β⁻',p:'β⁺',a:'α'};

const wholeMap={n0:-4,n1:181,z0:-3,z1:120};

// Camera and drawing for any part of the nuclide chart. Cells are counted in
// neutrons (x) and protons (y); the camera centre is given in the same units.
export class ChartView {
  constructor(area) {this.cam=null;this.move=null;this.area=area;this.insets={left:44,right:14,top:14,bottom:38};}
  fitted(area,w,h) {
    const {left,right,top,bottom}=this.insets, iw=w-left-right, ih=h-top-bottom;
    return {n:(area.n0+area.n1)/2,z:(area.z0+area.z1)/2,s:Math.min(iw/(area.n1-area.n0+1),ih/(area.z1-area.z0+1))};
  }
  resize(w,h) {this.w=w;this.h=h;this.move=null;this.cam=this.fitted(this.area,w,h);}
  go(area,seconds=1.2) {
    this.area=area;
    if (!this.w) return;
    const to=this.fitted(area,this.w,this.h);
    if (seconds<=0) {this.cam=to;this.move=null;return;}
    this.move={from:{...this.cam},to,t:0,seconds};
  }
  get moving() {return !!this.move;}
  step(dt) {
    if (!this.move) return;
    const m=this.move;m.t+=dt/m.seconds;
    const u=easeInOut(m.t);
    // Zoom exponentially so that the speed feels constant.
    this.cam={n:lerp(m.from.n,m.to.n,u),z:lerp(m.from.z,m.to.z,u),s:m.from.s*(m.to.s/m.from.s)**u};
    if (m.t>=1) {this.cam=m.to;this.move=null;}
  }
  get origin() {
    const {left,right,top,bottom}=this.insets;
    return [left+(this.w-left-right)/2,top+(this.h-top-bottom)/2];
  }
  at(z,n) {const [ox,oy]=this.origin;return [ox+(n-this.cam.n)*this.cam.s,oy-(z-this.cam.z)*this.cam.s];}
  pick(x,y) {
    const [ox,oy]=this.origin;
    return {n:Math.round((x-ox)/this.cam.s+this.cam.n),z:Math.round(this.cam.z-(y-oy)/this.cam.s)};
  }
  zoom(factor,x,y) {
    const [ox,oy]=this.origin,s=clamp(this.cam.s*factor,this.fitted(wholeMap,this.w,this.h).s*.95,74);
    const n=(x-ox)/this.cam.s+this.cam.n,z=this.cam.z-(y-oy)/this.cam.s;
    this.move=null;
    this.cam={s,n:n-(x-ox)/s,z:z+(y-oy)/s};
    this.limit();
  }
  pan(dx,dy) {
    this.move=null;
    this.cam={...this.cam,n:this.cam.n-dx/this.cam.s,z:this.cam.z+dy/this.cam.s};
    this.limit();
  }
  limit() {this.cam.n=clamp(this.cam.n,0,178);this.cam.z=clamp(this.cam.z,0,118);}
  // options: show(tile) gives opacity 0-1, dy(tile) moves a tile while it lands,
  // dim(tile) fades tiles out of focus, labels and axis control the text.
  draw(c,{show,offset,dim,axis=1,hideMass=false,axisTitles=true,clipTop=0}={}) {
    const {w,h,cam}=this,s=cam.s,gap=s>14?1.5:s>6?.7:0,round=s>14?Math.min(7,s*.13):0;
    const {left,bottom}=this.insets;
    c.save();
    c.beginPath();c.rect(left*axis,clipTop,w,h-bottom*axis-clipTop);c.clip();
    // Small squares have room for the symbol only.
    const text=clamp((s-13)/4),mass=!hideMass&&s>=25;
    for (const tile of tiles) {
      let [x,y]=this.at(tile.z,tile.n);
      if (x<-s||x>w+s||y<-s||y>h+s) continue;
      const visible=show?show(tile):1;
      if (visible<=0) continue;
      if (offset) {const [dx,dy]=offset(tile);x+=dx;y+=dy;}
      const faded=dim?dim(tile):0;
      c.globalAlpha=visible*(1-faded*.72);
      c.fillStyle=kindColors[tile.kind];
      const size=Math.max(1,s-gap);
      if (round) {c.beginPath();c.roundRect(x-size/2,y-size/2,size,size,round);c.fill();}
      else c.fillRect(x-size/2,y-size/2,size,size);
      if (text>0) {
        c.globalAlpha*=text;
        c.fillStyle=tile.kind==='s'||tile.kind==='o'?'#fff':'#0c2320';
        c.textAlign='center';c.textBaseline='middle';
        c.font=`750 ${s*(mass?.36:.44)}px Inter,system-ui,sans-serif`;
        c.fillText(tile.symbol,x,y+(mass?s*.14:0));
        if (mass) {
          c.font=`650 ${s*.24}px Inter,system-ui,sans-serif`;
          c.fillText(tile.z+tile.n,x,y-s*.24);
        }
      }
    }
    c.restore();
    if (axis>0) this.axes(c,axis,axisTitles);
  }
  axes(c,alpha,titles) {
    const {w,h,cam}=this,{left,bottom,top}=this.insets,s=cam.s;
    const every=[1,2,5,10,20,50].find(k=>k*s>=27)||50;
    c.save();c.globalAlpha=alpha;
    c.fillStyle=palette.muted;c.font='600 11.5px Inter,system-ui,sans-serif';c.textBaseline='middle';
    c.textAlign='center';
    for (let n=0;n<=178;n+=every) {const [x]=this.at(0,n);if (x>left+6&&x<w-8) c.fillText(n,x,h-bottom+11);}
    c.textAlign='right';
    for (let z=0;z<=118;z+=every) {const [,y]=this.at(z,0);if (y>top-4&&y<h-bottom-4) c.fillText(z,left-7,y);}
    c.strokeStyle=palette.line;c.lineWidth=1;c.beginPath();c.moveTo(left+.5,0);c.lineTo(left+.5,h-bottom+.5);c.lineTo(w,h-bottom+.5);c.stroke();
    if (titles) {
      c.fillStyle='#c9dbe2';c.font='650 12.5px Inter,system-ui,sans-serif';c.textAlign='center';
      c.fillText('Antall nøytroner →',left+(w-left)/2,h-bottom+28);
      c.translate(10,top+(h-bottom-top)/2);c.rotate(-Math.PI/2);c.fillText('Antall protoner →',0,0);
    }
    c.restore();
  }
  ring(c,z,n,color='#fff',width=2.5,grow=0) {
    const [x,y]=this.at(z,n),s=Math.max(9,this.cam.s)+2+grow*2;
    c.save();c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.roundRect(x-s/2,y-s/2,s,s,Math.min(9,s*.16));c.stroke();c.restore();
  }
  arrow(c,from,to,{color='#fff',progress=1,bend=0,width=2.6}={}) {
    const [x1,y1]=this.at(...from),[x2,y2]=this.at(...to),d=Math.hypot(x2-x1,y2-y1);
    if (d<2||progress<=0) return;
    const ux=(x2-x1)/d,uy=(y2-y1)/d,start=Math.min(this.cam.s*.3,d*.3),stop=lerp(start,d-Math.min(this.cam.s*.3,d*.3),progress);
    const ax=x1+ux*start,ay=y1+uy*start,bx=x1+ux*stop,by=y1+uy*stop,mx=(ax+bx)/2-uy*bend*d,my=(ay+by)/2+ux*bend*d;
    const angle=Math.atan2(by-my,bx-mx),head=Math.min(10,4+this.cam.s*.14);
    c.save();c.strokeStyle=c.fillStyle=color;c.lineWidth=width;c.lineCap='round';
    for (const under of [true,false]) {
      if (under) {c.strokeStyle='#081620cc';c.lineWidth=width+3;} else {c.strokeStyle=color;c.lineWidth=width;}
      c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(mx,my,bx-Math.cos(angle)*head*.7,by-Math.sin(angle)*head*.7);c.stroke();
    }
    c.beginPath();c.moveTo(bx,by);c.lineTo(bx-Math.cos(angle-.48)*head,by-Math.sin(angle-.48)*head);c.lineTo(bx-Math.cos(angle+.48)*head,by-Math.sin(angle+.48)*head);c.closePath();c.fill();
    c.restore();
  }
}
export const wholeArea=wholeMap;

// Tap, drag, pinch and wheel on a chart. pick(z,n) is called for a tap only.
export function chartPointer(view,{pick,free=()=>true,changed=()=>{}}) {
  const active=new Map();let travelled=0;
  return {
    down(x,y,id) {active.set(id,[x,y]);if (active.size===1) travelled=0;},
    move(x,y,id) {
      const before=active.get(id);
      if (!before) return;
      const others=[...active].filter(([key])=>key!==id);
      travelled+=Math.hypot(x-before[0],y-before[1]);
      if (free()&&(travelled>6||others.length)) {
        if (others.length) {
          const [ox,oy]=others[0][1],d0=Math.hypot(before[0]-ox,before[1]-oy)||1,d1=Math.hypot(x-ox,y-oy)||1;
          view.zoom(d1/d0,(x+ox)/2,(y+oy)/2);travelled=99;
        } else view.pan(x-before[0],y-before[1]);
        changed();
      }
      active.set(id,[x,y]);
    },
    up(x,y,id) {
      const known=active.delete(id);
      if (known&&travelled<=6&&!active.size) {const {z,n}=view.pick(x,y);pick(z,n);}
    },
    cancel(id) {active.delete(id);travelled=99;},
    wheel(event,x,y) {if (!free()) return false;view.zoom(Math.exp(-event.deltaY*(event.ctrlKey?.01:.0016)),x,y);changed();return true;}
  };
}
