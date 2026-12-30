// Figures that several exercises and overview pages share.
import {label,backdrop,picture,drawStrand,drawBase,complement,rnaPair,dnaPair,bases,roundRect,ball,tau,alpha,mix,ink,muted,mother,father,easeOut,clamp,pick,shuffled,arrow,chromatid,drawCell} from './paint.js?v=20261230-ga1';
import {wrap} from './sort.js?v=20261230-ga1';
export const letters=(n,set='ATGC')=>{let s='';while (s.length<n) {const b=pick([...set]);if (s.length<2||b!==s.at(-1)||b!==s.at(-2)) s+=b;}return s;};
export const size=(w,small=12.5,large=16.5)=>w<520?small:large;

// Two strands above each other. top and low can hold '?' for a letter that is hidden.
export function twoStrands(w,h,n,{wide=52,share=.92,y=.5,gap=0,group=0}={}) {
  const extra=group?Math.floor((n-1)/3)*group:0,tile=Math.min(w*share/(n+extra),wide,h*.13),L=tile*1.28,x0=(w-tile*(n+extra))/2;
  return {tile,L,x:i=>x0+i*tile+(group?Math.floor(i/3)*group*tile:0),top:h*y-L-gap/2,low:h*y+L+gap/2,rect:(i,row)=>[x0+i*tile+(group?Math.floor(i/3)*group*tile:0),row?h*y+gap/2:h*y-L-gap/2,tile,L]};
}
const hole=(c,x,y,w,h)=>{c.setLineDash([5,5]);c.strokeStyle='#ffe08a';c.lineWidth=2;roundRect(c,x+3,y+2,w-6,h-4,6);c.stroke();c.setLineDash([]);};
export function drawTwo(c,g,top,low,{topKind='dna',lowKind='dna',names=[],s=14,lit=()=>null}={}) {
  const line=(text,y,up,kind)=>{const back=kind==='rna'?'#e58bd0':'#c7d6e2';for (let i=0;i<text.length;i++) {const x=g.x(i);c.fillStyle=back;c.fillRect(x-.5,up?y-1:y-7,g.tile+1,8);if (text[i]==='?') hole(c,x,up?y-g.L:y,g.tile,g.L);else if (text[i]!==' ') drawBase(c,text[i],x+g.tile/2,y,g.tile*.92,g.L*.98,{up});}};
  line(top,g.top,false,topKind);line(low,g.low,true,lowKind);
  for (let i=0;i<Math.max(top.length,low.length);i++) for (const row of [0,1]) {const color=lit(i,row);if (color) {const [x,y,w,h]=g.rect(i,row);c.strokeStyle=color;c.lineWidth=3;roundRect(c,x+1,y,w-2,h,6);c.stroke();}}
  if (names[0]) label(c,names[0],g.x(0),g.top-s*1.7,{size:s,weight:700,align:'left',color:topKind==='rna'?'#f2b3e3':'#c7d6e2'});
  if (names[1]) label(c,names[1],g.x(0),g.low+s*1.8,{size:s,weight:700,align:'left',color:lowKind==='rna'?'#f2b3e3':'#c7d6e2'});
}
// One strand, in groups of three when group is set.
export function drawRow(c,g,text,y,{kind='rna',name,s=14,lit=()=>null}={}) {
  const back=kind==='rna'?'#e58bd0':'#c7d6e2';
  for (let i=0;i<text.length;i++) {const x=g.x(i);c.fillStyle=back;c.fillRect(x-.5,y-7,g.tile+1,8);if (text[i]==='?') hole(c,x,y,g.tile,g.L);else drawBase(c,text[i],x+g.tile/2,y,g.tile*.92,g.L,{});const color=lit(i);if (color) {c.strokeStyle=color;c.lineWidth=3;roundRect(c,x+1,y-9,g.tile-2,g.L+12,6);c.stroke();}}
  if (name) label(c,name,g.x(0),y-s*1.9,{size:s,weight:700,align:'left',color:kind==='rna'?'#f2b3e3':'#c7d6e2'});
}

// Bars: [[name, value, colour]].
export function bars(c,w,h,list,{unit='',max=Math.max(...list.map(l=>l[1])),show=1,values=true,title}={}) {
  const s=size(w),n=list.length,x0=w*.08,W=w*.84,y0=h*.83,H=h*(title?.58:.66),bw=W/n;
  if (title) wrap(title,w<520?38:60).forEach((line,i)=>label(c,line,w/2,h*.07+i*s*1.3,{size:s*1.05,weight:700}));
  c.strokeStyle='#8fa9b7';c.lineWidth=2;c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+W,y0);c.stroke();
  list.forEach(([name,value,color],i)=>{const v=value/max*H*easeOut(clamp(show)),x=x0+(i+.5)*bw,ww=Math.min(bw*.62,110),g=c.createLinearGradient(x-ww/2,0,x+ww/2,0);g.addColorStop(0,mix(color,'#ffffff',.2));g.addColorStop(1,mix(color,'#071722',.2));c.fillStyle=g;c.beginPath();c.roundRect(x-ww/2,y0-v,ww,v,[8,8,0,0]);c.fill();if (values) label(c,`${value.toLocaleString('nb-NO')}${unit?' '+unit:''}`,x,y0-v-s*.95,{size:s*1.08,weight:750});wrap(name,Math.max(8,Math.floor(bw/(s*.56)))).forEach((line,k)=>label(c,line,x,y0+s*1.25+k*s*1.2,{size:s*.95,weight:650}));});
}
// A table on the stage. rows[0] is the head.
export function table(c,w,h,rows,{lit=()=>null,widths}={}) {
  const s=size(w,12.5,17),n=rows[0].length,W=w*.88,rh=Math.min(h*.84/rows.length,68),x0=(w-W)/2,y0=(h-rh*rows.length)/2,cw=widths??rows[0].map(()=>1/n);let acc=0;const xs=cw.map(v=>{const x=x0+acc*W;acc+=v;return [x,v*W];});
  rows.forEach((row,r)=>{const y=y0+r*rh;roundRect(c,x0,y+3,W,rh-6,10);c.fillStyle=r?'#ffffff12':'#ffffff26';c.fill();row.forEach((text,k)=>{const color=lit(r,k),[x,ww]=xs[k];if (color) {roundRect(c,x+4,y+6,ww-8,rh-12,8);c.fillStyle=color;c.fill();}const lines=wrap(String(text),Math.floor(ww/(s*.55)));lines.forEach((line,i)=>label(c,line,x+ww/2,y+rh/2+(i-(lines.length-1)/2)*s*1.15,{size:s,weight:r&&k?600:750,color:r?ink:'#ffe08a'}));});});
}
// A statement from somebody, in a speech bubble.
export function quote(c,w,h,text,{y=.46,tint='#ffffff'}={}) {
  const s=size(w,16.5,25),bw=Math.min(w*.84,640),lines=wrap(text,Math.floor((bw-50)/(s*.53))),bh=lines.length*s*1.42+s*2,x=(w-bw)/2,yy=h*y-bh/2;
  c.save();c.shadowColor='#0006';c.shadowBlur=26;c.shadowOffsetY=10;roundRect(c,x,yy,bw,bh,24);c.fillStyle='#f3f7f5';c.fill();c.restore();c.fillStyle='#f3f7f5';c.beginPath();c.moveTo(x+bw*.16,yy+bh-1);c.lineTo(x+bw*.13,yy+bh+s*1.5);c.lineTo(x+bw*.26,yy+bh-1);c.closePath();c.fill();
  lines.forEach((line,i)=>label(c,line,w/2,yy+s*1.7+i*s*1.42,{size:s,weight:650,color:'#16302a',halo:false}));
}
// Pictures side by side with names: [[picture, name, options]].
export function gallery(c,w,h,list,{y=.47,scale=.8,lift=0}={}) {
  const n=list.length,cols=w<h*1.05&&n>3?2:n>4?3:n,rows=Math.ceil(n/cols),cw=w/cols,ch=h/rows,s=size(w,13,17);
  list.forEach(([name,text,o={}],i)=>{const x=(i%cols+.5)*cw,yy=(Math.floor(i/cols)+y)*ch,ww=Math.min(cw,ch)*scale*(o.k??1);if (typeof name==='function') name(c,x,yy,ww);else picture(c,name,x,yy,ww,o);if (text) label(c,text,x,(Math.floor(i/cols)+.93)*ch-6,{size:s,weight:700});});
}
export const galleryRect=(n,i,w,h)=>{const cols=w<h*1.05&&n>3?2:n>4?3:n,rows=Math.ceil(n/cols),cw=w/cols,ch=h/rows;return [(i%cols)*cw+cw*.05,Math.floor(i/cols)*ch+ch*.04,cw*.9,ch*.92];};

// A crossing table with the parents along the edges. show 0–1 fills the squares.
export function punnett(c,w,h,m,f,{show=()=>0,draw,colors=['#ffd84d','#8bd45f'],dark=['#0b2130','#0b2130'],names=['mor','far'],k=1,cx=.56,cy=.57,edge}={}) {
  const s=Math.min(w*.3,h*.33)*k,x=w*cx-s,y=h*cy-s,r=s*.17,fs=size(w,13,17),disc=(a,px,py,ring)=>{const D=a===a.toUpperCase();c.beginPath();c.arc(px,py,r,0,tau);c.fillStyle=colors[D?0:1];c.fill();c.lineWidth=3;c.strokeStyle=ring;c.stroke();label(c,a,px,py+1,{size:r*1.25,weight:800,color:dark[D?0:1],halo:false});};
  const rim=(a,px,py,ring)=>{if (a) return disc(a,px,py,ring);c.setLineDash([5,5]);c.lineWidth=2.5;c.strokeStyle=ring;c.beginPath();c.arc(px,py,r,0,tau);c.stroke();c.setLineDash([]);};
  for (const i of [0,1]) {rim(edge?edge('f',i):f[i],x+(i+.5)*s,y-r*1.4,father);rim(edge?edge('m',i):m[i],x-r*1.4,y+(i+.5)*s,mother);}
  label(c,names[1],x+s,y-r*1.4,{size:fs,weight:700,color:'#a9d2ff'});label(c,names[0],x-r*1.4,y+s,{size:fs,weight:700,color:'#ffb3a5'});
  for (let i=0;i<4;i++) {const X=x+(i%2)*s,Y=y+(i>>1)*s,word=[f[i%2],m[i>>1]].sort().join(''),u=easeOut(clamp(show(i)));c.fillStyle='#ffffff12';roundRect(c,X+3,Y+3,s-6,s-6,12);c.fill();c.lineWidth=2;c.strokeStyle='#8fb79a';c.stroke();if (u>0) {if (draw) {draw(c,X+s/2,Y+s*.42,s*.66*u,word);label(c,word,X+s/2,Y+s*.87,{size:s*.15,weight:800,alpha:u});}else label(c,word,X+s/2,Y+s/2,{size:s*.3,weight:800,alpha:u});}}
}
export const punnettRect=(i,w,h,{k=1,cx=.56,cy=.57}={})=>{const s=Math.min(w*.3,h*.33)*k,x=w*cx-s,y=h*cy-s;return [x+(i%2)*s+4,y+(i>>1)*s+4,s-8,s-8];};
export const punnettEdge=(side,i,w,h,{k=1,cx=.56,cy=.57}={})=>{const s=Math.min(w*.3,h*.33)*k,x=w*cx-s,y=h*cy-s,r=s*.17,[X,Y]=side==='f'?[x+(i+.5)*s,y-r*1.4]:[x-r*1.4,y+(i+.5)*s],R=Math.max(r,22);return [X-R,Y-R,2*R,2*R];};
export const crossing=(m,f)=>[0,1,2,3].map(i=>[f[i%2],m[i>>1]].sort().join(''));

// A cell with chromosomes: [[length, parts]].
export const M=[[0,1,mother]],F=[[0,1,father]],MF=[[0,.62,mother],[.62,1,father]],FM=[[0,.62,father],[.62,1,mother]];
export function cellWith(c,x,y,r,list,{color='#4aa3a0',double=false,t=0}={}) {
  drawCell(c,x,y,r,{color,nucleus:1,wobble:.015,time:t+x});const n=list.length,cols=n>4?Math.ceil(n/2):n,k=n>4?.62:1;
  list.forEach(([len,parts,parts2],i)=>{const px=x+(i%cols-(cols-1)/2)*r*(double?.36:.27)*(n>4?1:1),py=y+(n>4?(Math.floor(i/cols)-.5)*r*.52:0),L=r*.66*len*k,wd=r*.1;if (double) {for (const s of [-1,1]) chromatid(c,px+s*wd*.5,py,L,wd,{parts:s>0?parts2??parts:parts,bend:s*.14,waist:.45});ball(c,px,py-L*.05,wd*.32,'#e6eef2');}else chromatid(c,px,py,L,wd*1.15,{parts,angle:i%2?.1:-.1});});
}

// A family tree of species. spec is nested pairs, and each leaf is [picture sign, name]. The root is at the bottom.
export function relatives(w,h,spec) {
  const leaves=[],nodes=[],count=q=>typeof q[0]==='string'?1:count(q[0])+count(q[1]),total=count(spec),small=w<520,top=h*.27,bottom=h*.93;
  const deep=q=>typeof q[0]==='string'?0:1+Math.max(deep(q[0]),deep(q[1])),most=deep(spec);
  const walk=q=>{if (typeof q[0]==='string') {const p={icon:q[0],name:q[1],x:w*(leaves.length+.5)/total,y:top,members:[leaves.length]};leaves.push(p);return p;}const a=walk(q[0]),b=walk(q[1]),p={x:(a.x+b.x)/2,y:top+(bottom-h*.05-top)*(deep(q)/most)*.94,a,b,members:[...a.members,...b.members],id:String(nodes.length)};nodes.push(p);return p;};
  const root=walk(spec);return {leaves,nodes,root,small,bottom};
}
export function drawRelatives(c,w,h,tree,{lit=[],hideNodes=false,path=null}={}) {
  const {leaves,nodes,root,small,bottom}=tree,lw=small?6:10;c.save();c.lineCap='round';c.lineJoin='round';
  const branch=(from,to)=>{const on=path?.some(i=>to.members.includes(i))&&path.every(i=>from.members.includes(i))&&!path.every(i=>to.members.includes(i))||path?.length&&to.members.length<from.members.length&&path.some(i=>to.members.includes(i))&&lit.length&&nodes.find(n=>n.id===lit[0])?.members.length>=from.members.length;c.strokeStyle=on?'#ffe08a':'#8fae6a';c.lineWidth=lw;c.beginPath();c.moveTo(from.x,from.y);c.lineTo(to.x,from.y);c.lineTo(to.x,to.y);c.stroke();};
  c.strokeStyle='#8fae6a';c.lineWidth=lw;c.beginPath();c.moveTo(root.x,root.y);c.lineTo(root.x,bottom);c.stroke();
  for (const n of nodes.slice().reverse()) {branch(n,n.a);branch(n,n.b);}
  if (!hideNodes) for (const n of nodes) ball(c,n.x,n.y,lw*1.15,lit.includes(n.id)?'#ffe08a':'#dfeccc');
  c.restore();const r=Math.min(w/leaves.length*.36,h*.1,52),s=size(w,13,17);
  for (const p of leaves) {c.beginPath();c.arc(p.x,h*.13,r,0,tau);c.fillStyle='#eef5ee';c.fill();label(c,p.icon,p.x,h*.13+2,{size:r*1.1,halo:false});label(c,p.name,p.x,h*.13+r+s,{size:s,weight:700});}
}

// Names around a picture, with a line to the place they belong to. list: [[text, x, y, x of the name, below]], all as parts of the box and the stage.
export function callouts(c,w,h,[bx,by,bw,bh],list) {
  const s=size(w,12.5,15.5);
  for (const [text,px,py,tx,below] of list) {const x=bx+px*bw,y=by+py*bh,X=tx*w,Y=below?h-s*1.05:s*1.15;c.strokeStyle='#ffffffb0';c.lineWidth=1.5;c.beginPath();c.moveTo(X,Y+(below?-1:1)*s*.75);c.lineTo(x,y);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(x,y,3.2,0,tau);c.fill();label(c,text,X,Y,{size:s,weight:700});}
}
