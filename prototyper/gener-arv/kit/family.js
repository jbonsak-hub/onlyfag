// Family trees: a square is a man, a circle is a woman, and a line between two is a couple.
import {label,roundRect,mix,glow,ink,tau,alpha} from './paint.js?v=20261230-ga1';
// people: {id: {x, y, man, sick, half}} with places from 0 to 1. couples: [[a, b, [children]]].
export function drawFamily(c,box,people,couples,{size,color='#ff8a5c',text=()=>'' ,tone=()=>null,names=true,textColor=()=>ink,pulse=1}={}) {
  const [bx,by,bw,bh]=box,at=id=>[bx+people[id].x*bw,by+people[id].y*bh],r=size/2;
  c.save();c.strokeStyle='#8fb0c0';c.lineWidth=Math.max(2,size*.055);c.lineCap='round';
  for (const [a,b,kids] of couples) {
    const A=at(a),B=at(b),mx=(A[0]+B[0])/2;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);
    if (kids.length) {const list=kids.map(at),bar=(A[1]+list[0][1])/2+size*.06,xs=list.map(p=>p[0]);c.moveTo(mx,A[1]);c.lineTo(mx,bar);c.moveTo(Math.min(mx,...xs),bar);c.lineTo(Math.max(mx,...xs),bar);for (const [x,y] of list) {c.moveTo(x,bar);c.lineTo(x,y);}}
    c.stroke();
  }
  for (const id in people) {
    const p=people[id],[x,y]=at(id),t=tone(id);if (t) glow(c,x,y,size*.95,t,.3+.4*pulse);
    c.beginPath();p.man?c.roundRect(x-r,y-r,size,size,size*.12):c.arc(x,y,r,0,tau);
    c.fillStyle=p.sick?color:'#dbe8ee';c.fill();c.lineWidth=t?4:2.5;c.strokeStyle=t??(p.sick?mix(color,'#ffffff',.45):'#ffffff');c.stroke();
    const word=text(id);if (word) label(c,word,x,y+1,{size:size*(word.length>2?.32:.44),weight:800,color:textColor(id)==='#fff'?'#fff':'#0b2130',halo:false});
  }
  c.restore();return at;
}
export const familyRect=(box,p,size)=>[box[0]+p.x*box[2]-size/2,box[1]+p.y*box[3]-size/2,size,size];
// Which pairs of alleles each person can have. Returns the people that cannot be explained.
export function test(people,couples,dominant,{x=false}={}) {
  const all=id=>{const p=people[id];if (x&&p.man) return [[p.sick?'a':'A','Y']];const kinds=[['A','A'],['A','a'],['a','a']];return kinds.filter(k=>{const n=k.filter(q=>q==='A').length;return p.sick===(dominant?n>0:n===0);});};
  const ids=Object.keys(people),own=new Map(ids.map(id=>[id,all(id)])),parents=new Map();for (const [a,b,kids] of couples) for (const k of kids) parents.set(k,[a,b]);
  const solve=(k,state)=>{if (k===order.length) return {...state};const id=order[k],pair=parents.get(id);for (const g of own.get(id)) {if (pair&&!fits(g,state[pair[0]],state[pair[1]],pair)) continue;state[id]=g;const out=solve(k+1,state);if (out) return out;}delete state[id];return null;};
  const fits=(g,p,q)=>p.some(a=>q.some(b=>[a,b].sort().join('')===[...g].sort().join('')));
  const depth=id=>parents.has(id)?1+Math.max(...parents.get(id).map(depth)):0,order=ids.slice().sort((a,b)=>depth(a)-depth(b));
  const found=solve(0,{});
  if (found) {
    // Everyone who could also have been of another type gets a question mark.
    const types={...found},sure={};for (const id of ids) {const list=own.get(id);sure[id]=!list.some(g=>{if (g.join()===found[id].join()) return false;own.set(id,[g]);const other=solve(0,{});own.set(id,list);return !!other;});}
    return {ok:true,types,sure,wrong:[]};
  }
  // The first child that no choice of parents can explain.
  const wrong=order.filter(id=>{const pair=parents.get(id);return pair&&!own.get(id).some(g=>own.get(pair[0]).some(p=>own.get(pair[1]).some(q=>fits(g,p,q))));});
  return {ok:false,types:{},wrong};
}
export const show=type=>[...type].sort((a,b)=>a===b?0:a==='A'?-1:b==='A'?1:a==='Y'?1:-1).join('');
