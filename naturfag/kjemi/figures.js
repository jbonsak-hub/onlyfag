// Original vector figures for the chemistry tasks. Colours of paper, lines and text come from the page theme; the balls keep theirs.
import {by,ion,chargeOf,signed,wall,molecules} from './data.js?v=20261231-kj2';
const shades={
  H:['#ffffff','#dfe6ea','#98a7b0'],C:['#8f99a1','#4a555d','#1b2227'],O:['#ffb3a4','#e2492f','#8a1a0b'],N:['#a9c4ff','#3f6fe0','#1b3587'],
  F:['#d8f7b4','#86c843','#3f7415'],Cl:['#b9f2c4','#37ab58','#125c2b'],Br:['#eab09a','#a8492a','#541c0a'],I:['#d9b6ef','#8a4bb5','#45206a'],S:['#fff0a3','#e6bb1e','#8a6700'],P:['#ffd2a1','#ec8a2b','#8c4706'],
  Na:['#d8c3ff','#8f66dd','#472a8b'],K:['#d0b6f8','#7a4fc9','#3a1f7a'],Li:['#e4c9ff','#a57be6','#553092'],Mg:['#c8f0c6','#62b45e','#2a6727'],Ca:['#c4ecd6','#46a87b','#1a5f41'],Al:['#eceff2','#a9b4bd','#5c6871'],
  metal:['#f4f1e6','#c4b88f','#75683d'],copper:['#ffd9b8','#d07f45','#7a3d13'],plus:['#ffc9b5','#e2694a','#8e2c14'],minus:['#b8dcff','#3d86cf','#17477f'],core:['#ffc7a8','#dd6a41','#8a2d12'],electron:['#d5f0ff','#3a9bdc','#14578c'],
  plain:['#e3ece8','#9fb3aa','#5b7067'],oil:['#fff0b5','#eec64e','#a47c12'],
};
const shadeOf=name=>shades[name]?name:'plain';
export function defs() {
  if (document.getElementById('kx-defs')) return;
  document.body.insertAdjacentHTML('beforeend',`<svg id="kx-defs" width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><defs>${Object.entries(shades).map(([k,[a,b,c]])=>`<radialGradient id="kx-${k}" cx=".34" cy=".3" r=".78"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')}<marker id="kx-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z" fill="context-stroke"/></marker></defs></svg>`);
}
const f=n=>+n.toFixed(2);
export const ball=(name,x,y,r,extra='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#kx-${shadeOf(name)})" ${extra}/>`;
export const text=(t,x,y,size=14,extra='')=>`<text x="${f(x)}" y="${f(y+size*.35)}" font-size="${size}" ${extra}>${t}</text>`;
export const svg=(w,h,body,{label='',cls='',box}={})=>`<svg class="kx-svg ${cls}" style="--w:${Math.round(w)}px" viewBox="${box||`${-w/2} ${-h/2} ${w} ${h}`}" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${body}</svg>`;

// Electrons sit in pairs from the fifth one, so that a full outer shell is easy to see.
function spots(n,shell) {
  if (n>8) return Array.from({length:n},(_,k)=>k/n*360);
  if (n<=4) return Array.from({length:n},(_,k)=>k/n*360);
  const gap=[0,17,13,11,9.5,8.5,8][shell]||10,out=[];
  for (let k=0;k<4;k++) if (n>=5+k) out.push(k*90-gap,k*90+gap);else out.push(k*90);
  return out;
}
export const shellRadius=(si,total)=>{const inner=total>5?37:42,outer=total<3?(total===1?72:108):172;return total===1?72:inner+(outer-inner)*si/(total-1);};
// core: text in the nucleus. held: electrons that are drawn as empty places.
export function atom(shells,{core='',label='Skallmodell av et atom',cls='',charge='',outer=true,places=null,still=false,wide=0,of=0}={}) {
  // of: draw at the scale of an atom with this many shells, so that before and after can be compared.
  const n=places?places.length:shells.length,span=Math.max(n,of),big=span>5,last=shells.length-1;let body='',k=0;
  for (let si=0;si<n;si++) {const r=shellRadius(si,span);body+=`<circle class="atom-shell kx-shell${outer&&si===last?' is-outer':''}" r="${f(r)}" style="--d:${si*50}ms"/>`;}
  for (let si=0;si<n;si++) {
    const r=shellRadius(si,span),have=shells[si]||0,room=places?places[si]:have,all=spots(room,si);
    all.forEach((a,i)=>{const t=(a-90)*Math.PI/180,x=r*Math.cos(t),y=r*Math.sin(t);if (i<have) {const size=big?(have>8?4.6:6.2):have>8?5.6:7.6;body+=`<g class="electron kx-e${si===last?' is-outer':''}" style="--d:${still?0:120+k++*14}ms" data-shell="${si}" data-i="${i}" transform="translate(${f(x)} ${f(y)})">${ball('electron',0,0,size)}</g>`;}
      else body+=`<circle class="kx-hole" cx="${f(x)}" cy="${f(y)}" r="7" data-shell="${si}"/>`;});
  }
  const c=big?25:28;body+=ball('core',0,0,c)+(core?text(core,0,0,core.length>3?15:19,'class="kx-core"'):'');
  const tight=shellRadius(n-1,span)+16,reach=(of?shellRadius(span-1,span):n?shellRadius(n-1,n):40)+18+wide;
  if (charge) body+=`<g class="kx-brackets"><path d="M${-tight+7} ${-tight}h-9v${2*tight}h9M${tight-7} ${-tight}h9v${2*tight}h-9"/>${text(charge,tight+24,-tight+10,28,'class="kx-charge"')}</g>`;
  const side=charge?reach+42:reach;
  return svg(2*side,2*reach+(charge?10:0),body,{label,cls:`atom-svg kx-atom ${still?'is-still':''} ${cls}`});
}

const size={H:.27,C:.37,N:.36,O:.36,F:.35,Cl:.45,Br:.48,S:.44,P:.44};
export const atomSize=s=>size[s]||.4;
// letters: element symbols on the balls. delta: partial charges. marks: extra drawing on top, given the scale.
export function molecule(m,{scale=60,letters=false,delta=false,label='',cls='',marks,pad=8,only=false,turn=0,hide=[]}={}) {
  const c=Math.cos(turn),s=Math.sin(turn),atoms=m.atoms.map(([el,x,y,q])=>[el,(x*c-y*s)*scale,(x*s+y*c)*scale,q]);
  let body='';
  for (const [a,b,o] of m.bonds) {
    const [,x1,y1]=atoms[a],[,x2,y2]=atoms[b],l=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/l,ny=(x2-x1)/l,w=scale*(o===1?.13:.085),gap=scale*(o===2?.1:.15);
    for (const k of o===1?[0]:o===2?[-1,1]:[-1,0,1]) body+=`<line class="kx-stick" x1="${f(x1+nx*gap*k)}" y1="${f(y1+ny*gap*k)}" x2="${f(x2+nx*gap*k)}" y2="${f(y2+ny*gap*k)}" stroke-width="${f(w)}"/>`;
  }
  atoms.map((a,i)=>[...a,i]).sort((p,q)=>(p[0]==='H')-(q[0]==='H')).forEach(([el,x,y,,i])=>{if (hide.includes(i)) return;const r=atomSize(el)*scale;body+=`<g class="kx-ball" data-atom="${i}">${ball(el,x,y,r)}${letters?text(el,x,y,Math.max(9,r*(el.length>1?.86:1.02)),`class="kx-letter is-${el}"`):''}</g>`;});
  if (delta) atoms.forEach(([el,x,y,q])=>{if (!q) return;const r=(atomSize(el)+.27)*scale,l=Math.hypot(x,y)||1,ux=Math.abs(x)<4&&Math.abs(y)<4?0:x/l,uy=Math.abs(x)<4&&Math.abs(y)<4?-1:y/l;body+=text(q>0?'δ+':'δ−',x+ux*r,y+uy*r,Math.max(12,scale*.3),`class="kx-delta ${q>0?'is-plus':'is-minus'}"`);});
  if (marks) body+=marks(atoms,scale);
  if (only) return body;
  const reach=atoms.map(([el,x,y])=>[Math.abs(x)+atomSize(el)*scale,y-atomSize(el)*scale,y+atomSize(el)*scale]),extra=delta?scale*.36:0;
  const w=2*Math.max(...reach.map(r=>r[0]))+2*(pad+extra),top=Math.min(...reach.map(r=>r[1]))-pad-extra,bottom=Math.max(...reach.map(r=>r[2]))+pad+extra;
  return svg(w,bottom-top,body,{label,cls:'kx-mol '+cls,box:`${f(-w/2)} ${f(top)} ${f(w)} ${f(bottom-top)}`});
}
// The same molecule as letters and lines, as in a textbook.
export function structure(m,{scale=40,label='',cls=''}={}) {
  const at=m.atoms.map(([el,x,y])=>[el,x*scale,y*scale]);let body='';
  for (const [a,b,o] of m.bonds) {const [ea,x1,y1]=at[a],[eb,x2,y2]=at[b],l=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/l,uy=(y2-y1)/l,g=scale*.1,cut=scale*.3;
    for (const k of o===1?[0]:o===2?[-.6,.6]:[-1,0,1]) body+=`<line class="kx-bond" x1="${f(x1+ux*cut-uy*g*k)}" y1="${f(y1+uy*cut+ux*g*k)}" x2="${f(x2-ux*cut-uy*g*k)}" y2="${f(y2-uy*cut+ux*g*k)}"/>`;}
  for (const [el,x,y] of at) body+=text(el,x,y,scale*.44,`class="kx-atomletter is-${el}"`);
  const xs=at.map(a=>a[1]),ys=at.map(a=>a[2]),p=scale*.42,w=Math.max(...xs)-Math.min(...xs)+2*p,h=Math.max(...ys)-Math.min(...ys)+2*p;
  return svg(w,h,body,{label,cls:'kx-structure '+cls,box:`${f(Math.min(...xs)-p)} ${f(Math.min(...ys)-p)} ${f(w)} ${f(h)}`});
}

// One ion as a ball with its charge.
export const ionBall=(e,x,y,r,{q=chargeOf(e),name=true}={})=>ball(q>0?'plus':'minus',x,y,r)+text(name?ion(e,q):q>0?'+':'−',x,y,name?r*.72:r*1.15,'class="kx-onball"');
export function ionCrowd(list,{r=22,perRow=5,label='',gap=7}={}) {
  const step=2*r+gap,rowsN=Math.ceil(list.length/perRow),w=Math.min(perRow,list.length)*step,h=rowsN*step;
  return svg(w,h,list.map((e,i)=>{const row=Math.floor(i/perRow),inRow=Math.min(perRow,list.length-row*perRow);return ionBall(e,((i%perRow)-(inRow-1)/2)*step,(row-(rowsN-1)/2)*step,r);}).join(''),{label,cls:'kx-crowd'});
}
export function lattice({rows=4,cols=5,shift=0,label='',a=19,b=25,cls=''}={}) {
  const step=a+b+1;let body='';
  for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {const plus=(x+y)%2===0,moved=shift&&y<rows/2?shift*step:0,cx=(x-(cols-1)/2)*step+moved,cy=(y-(rows-1)/2)*step-(shift&&y<rows/2?8:0);body+=ball(plus?'plus':'minus',cx,cy,plus?a:b)+text(plus?'+':'−',cx,cy,22,'class="kx-onball"');}
  return svg(cols*step+Math.abs(shift)*2*step+6,rows*step+(shift?20:6),body,{label,cls:'kx-lattice '+cls});
}
export function metal({rows=3,cols=5,label='',cls='',r=20,kind='metal'}={}) {
  const step=2*r+10;let body='';
  for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {const cx=(x-(cols-1)/2)*step,cy=(y-(rows-1)/2)*step;body+=ball(kind,cx,cy,r)+text('+',cx,cy,20,'class="kx-onball"');}
  const w=cols*step,h=rows*step;
  for (let k=0;k<cols*rows;k++) {const x=((k%cols)-(cols-1)/2)*step+(k%2?step*.5:-step*.42),y=(Math.floor(k/cols)-(rows-1)/2)*step+(k%3-1)*step*.46;
    body+=`<g class="kx-free" style="--dx:${(k*37%60)-30}px;--dy:${(k*53%50)-25}px;--t:${2.6+k*.31%2.4}s">${ball('electron',Math.max(-w/2+6,Math.min(w/2-6,x)),Math.max(-h/2+6,Math.min(h/2-6,y)),5)}</g>`;}
  return svg(w+18,h+18,body,{label,cls:'kx-metal '+cls});
}
export function crowd(list,{w=280,h=190,label='',cls='',turns=true}={}) {
  return svg(w,h,list.map(([m,x,y,scale=26,turn=0,opt={}])=>`<g transform="translate(${x} ${y})">${molecule(m,{scale,only:true,turn:turns?turn:0,...opt})}</g>`).join(''),{label,cls:'kx-many '+cls});
}
// Two liquids in a glass, or one mixed liquid. layers: [[colour, share], …] from the top.
export function glass(layers,{label='',cls='',bits=''}={}) {
  const top=-62,bottom=82,wide=64;let y=top,body='';
  body+=`<path class="kx-glass-back" d="M-72 -92V74q0 16 16 16H56q16 0 16-16V-92"/>`;
  layers.forEach(([color,share],i)=>{const h=(bottom-top)*share,last=i===layers.length-1;body+=last?`<path class="kx-liquid is-${color}" d="M${-wide} ${f(y)}H${wide}V${bottom-14}q0 14-14 14H${-wide+14}q-14 0-14-14Z"/>`:`<rect class="kx-liquid is-${color}" x="${-wide}" y="${f(y)}" width="${2*wide}" height="${f(h+.6)}"/>`;if (i===0) body+=`<ellipse class="kx-surface is-${color}" cx="0" cy="${f(y)}" rx="${wide}" ry="6"/>`;else body+=`<ellipse class="kx-surface is-${color}" cx="0" cy="${f(y)}" rx="${wide}" ry="5"/>`;y+=h;});
  return svg(160,196,body+bits+`<path class="kx-glass" d="M-72 -92V74q0 16 16 16H56q16 0 16-16V-92"/><path class="kx-shine" d="M-58 -78V58"/>`,{label,cls:'kx-glassware '+cls});
}

// The whole periodic table as cells, always with the transition metals. Every cell can be a button. The cells are neutral until a
// task marks them, because the usual colours give away what is a metal.
export function table({mark={},labels='none',click=false,heads=true,headMark=null,cls=''}={}) {
  const cell=c=>{if (c.s==='*') return `<span class="kx-cell is-series" style="grid-column:${c.group+1};grid-row:${c.period+1}" aria-hidden="true"></span>`;
    const m=mark[c.s],shown=labels==='all'||(Array.isArray(labels)&&labels.includes(c.s))||m?.show,inside=m?.text??(shown?c.s:''),name=`${m?.text?m.text+': r':shown?c.s+': r':'R'}ute i gruppe ${c.group}, periode ${c.period}`;
    return `<${click?'button type="button"':'span'} class="kx-cell ${c.group>2&&c.group<13?'is-trans':''} ${m?.cls||''}" data-el="${c.s}" style="grid-column:${c.group+1};grid-row:${c.period+1}" ${click?`aria-label="${name}"`:''}>${inside}</${click?'button':'span'}>`;};
  return `<div class="kx-table ${cls}" ${click?'role="group"':'role="img"'} aria-label="Periodesystemet">${heads?Array.from({length:18},(_,i)=>`<span class="kx-head ${i>1&&i<12?'is-trans':''} ${headMark===i+1?'is-mark':''}" style="grid-column:${i+2};grid-row:1">${i+1}</span>`).join('')+Array.from({length:7},(_,i)=>`<span class="kx-head is-period" style="grid-column:1;grid-row:${i+2}">${i+1}</span>`).join(''):''}${wall.map(cell).join('')}</div>`;
}
export const tile=(e,{z=true,name=true}={})=>`<span class="kx-tile is-${e.kind==='metall'?'metal':e.kind==='edelgass'?'noble':e.kind==='halvmetall'?'semi':'nonmetal'}">${z?`<small>${e.z}</small>`:''}<b>${e.s}</b>${name?`<i>${e.n}</i>`:''}</span>`;

// Water around an ion. inward: which end of each molecule points at the ion ('O' or 'H').
export function hydrated(charge,inward,{name='',label='',cls='',scale=33,reach=78,buttons=false}={}) {
  const M=molecules.H2O,n=inward.length,plus=charge>0;let body=ball(plus?'plus':'minus',0,0,plus?25:33)+text(name,0,0,name.length>2?18:20,'class="kx-onball"');
  inward.forEach((end,i)=>{const a=i/n*2*Math.PI-Math.PI/2+.26,r=reach+(plus?0:7),t=a+(end==='O'?-1:1)*Math.PI/2;body+=`<g class="kx-water" data-i="${i}" transform="translate(${f(Math.cos(a)*r)} ${f(Math.sin(a)*r)})"><circle class="kx-hit" r="${f(scale*1.05)}"/><g style="transform:rotate(${f(t*180/Math.PI)}deg)">${molecule(M,{scale,only:true})}</g></g>`;});
  return svg(2*(reach+scale*1.25),2*(reach+scale*1.25),body,{label,cls:'kx-hydrated '+cls});
}
// A bag of small molecules, for counting.
export const bag=(list,scale=list.length>7?27:list.length>4?31:36)=>`<div class="kx-bag">${list.map(m=>molecule(molecules[m]||m,{scale,pad:2})).join('')}</div>`;

// Carbon in three dimensions: the coordinates are built from the real structures and turned before drawing.
const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
const sheet=(nx,ny,z=0,shift=0)=>{const out=[];for (let i=-nx;i<=nx;i++) for (let j=-ny;j<=ny;j++) for (const k of [0,1]) {const x=1.5*i+k,y=Math.sqrt(3)*(j+(i&1?.5:0));out.push([x+shift,y,z]);}return out.filter(([x,y])=>Math.abs(x-shift)<nx*1.35&&Math.abs(y)<ny*1.5);};
const shapes={
  graphene:()=>sheet(4,3),
  graphite:()=>[-1,0,1].flatMap(k=>sheet(3,2,k*2.3,k?1:0)),
  tube:()=>{const n=6,out=[],R=3*n/(2*Math.PI);for (let j=-5;j<=5;j++) for (let i=0;i<2*n;i++) for (const k of [0,1]) {const x=1.5*i+k,y=Math.sqrt(3)*(j+(i%2?.5:0)),a=x/(3*n)*2*Math.PI;out.push([y,Math.cos(a)*R*1.04,Math.sin(a)*R*1.04]);}return out.filter(p=>Math.abs(p[0])<6.4);},
  fullerene:()=>{const g=(1+Math.sqrt(5))/2,out=[],add=(a,b,c)=>{for (const x of a?[a,-a]:[0]) for (const y of [b,-b]) for (const z of [c,-c]) for (const p of [[x,y,z],[z,x,y],[y,z,x]]) if (!out.some(q=>len(p,q)<.01)) out.push(p);};add(0,1,3*g);add(1,2+g,2*g);add(g,2,2*g+1);return out.map(p=>p.map(v=>v*.5));},
  diamond:()=>{const c=4/Math.sqrt(3),out=[];for (let x=-1;x<=1;x++) for (let y=-1;y<=1;y++) for (let z=-1;z<=1;z++) for (const [a,b,d] of [[0,0,0],[0,.5,.5],[.5,0,.5],[.5,.5,0]]) for (const t of [0,.25]) out.push([(x+a+t-.375)*c,(y+b+t-.375)*c,(z+d+t-.375)*c]);const near=out.filter(p=>Math.max(...p.map(Math.abs))<2.05);return near.filter(p=>near.filter(q=>q!==p&&len(p,q)<1.1).length>1);},
};
// A view where every bond of the chosen atom can be told apart.
const clearest=near=>{let best=-1,view;for (let ax=0;ax<3.1;ax+=.13) for (let ay=0;ay<3.1;ay+=.13) {const flat=near.map(([x,y,z])=>{const Y=y*Math.cos(ax)-z*Math.sin(ax),Z=y*Math.sin(ax)+z*Math.cos(ax);return [x*Math.cos(ay)+Z*Math.sin(ay),Y];});let least=Math.min(...flat.map(p=>Math.hypot(...p)));flat.forEach((p,i)=>flat.forEach((q,k)=>{if (k>i) least=Math.min(least,Math.hypot(p[0]-q[0],p[1]-q[1])*.62);}));if (least>best) {best=least;view=[ax,ay,0];}}return view;};
const views={graphene:[1.02,.16,.1],graphite:[1.3,.22,0],tube:[.36,.42,-.2],fullerene:[.3,.2,.1],diamond:[.32,.62,.06]};
export function carbonForm(kind,{label='',cls='',focus=false,size=190}={}) {
  const raw=shapes[kind](),near0=focus&&kind==='diamond'?raw.map(p=>[p,raw.filter(q=>q!==p&&len(p,q)<1.12)]).filter(([,n])=>n.length===4).sort((a,b)=>Math.hypot(...a[0])-Math.hypot(...b[0]))[0]:null;
  const [ax,ay,az]=near0?clearest(near0[1].map(q=>q.map((v,i)=>v-near0[0][i]))):views[kind],turned=raw.map(([x,y,z])=>{[x,y]=[x*Math.cos(az)-y*Math.sin(az),x*Math.sin(az)+y*Math.cos(az)];[y,z]=[y*Math.cos(ax)-z*Math.sin(ax),y*Math.sin(ax)+z*Math.cos(ax)];[x,z]=[x*Math.cos(ay)+z*Math.sin(ay),-x*Math.sin(ay)+z*Math.cos(ay)];return [x,y,z];});
  const xs=turned.map(p=>p[0]),ys=turned.map(p=>p[1]),zs=turned.map(p=>p[2]),lo=Math.min(...zs),hi=Math.max(...zs),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,W=Math.max(...xs)-Math.min(...xs),H=Math.max(...ys)-Math.min(...ys),S=Math.min(size*1.35/W,size/H),depth=z=>(z-lo)/((hi-lo)||1);
  const links=[];turned.forEach((p,i)=>turned.forEach((q,k)=>{if (k>i&&len(p,q)<(kind==='fullerene'?1.05:1.12)) links.push([i,k]);}));
  const near=i=>links.some(l=>l.includes(i)&&l.includes(chosen)),degree=i=>links.filter(l=>l.includes(i)).length,want=Math.max(...turned.map((_,i)=>degree(i))),chosen=near0?raw.indexOf(near0[0]):focus?turned.map((p,i)=>i).filter(i=>degree(i)===want).sort((a,b)=>Math.hypot(turned[a][0]-cx,turned[a][1]-cy)-depth(turned[a][2])*1.6-Math.hypot(turned[b][0]-cx,turned[b][1]-cy)+depth(turned[b][2])*1.6)[0]:-1;
  const things=[...links.map(([i,k])=>{const p=turned[i],q=turned[k],z=(p[2]+q[2])/2,on=i===chosen||k===chosen;return [z-.05+(on?9:0),`<line class="kx-cbond ${on?'is-on':''}" style="--z:${f(depth(z))}" x1="${f((p[0]-cx)*S)}" y1="${f((p[1]-cy)*S)}" x2="${f((q[0]-cx)*S)}" y2="${f((q[1]-cy)*S)}"/>`];}),
    ...turned.map((p,i)=>{const on=i===chosen,r=S*(.17+.06*depth(p[2]))*(on?1.35:1);return [p[2]+(on?10:near(i)?9.5:0),`<g class="kx-catom ${on||near(i)?'is-near':''}" style="--z:${f(depth(p[2]))}">${ball(on?'plus':'C',(p[0]-cx)*S,(p[1]-cy)*S,r)}</g>`];})].sort((a,b)=>a[0]-b[0]);
  return svg(W*S+34,H*S+34,things.map(t=>t[1]).join(''),{label,cls:`kx-carbon ${focus?'has-focus':''} ${cls}`});
}
export {by,signed};
