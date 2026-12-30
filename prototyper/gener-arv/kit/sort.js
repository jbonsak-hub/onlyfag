// Fields on the stage where statements from the panel are sorted.
import {alpha,mix,roundRect,label,easeOut,shuffled} from './paint.js?v=20261230-ga1';
import {carry} from './carry.js?v=20261230-ga1';
export const wrap=(text,most)=>{const out=[];for (const word of text.split(' ')) {const last=out.at(-1);if (last&&(last+' '+word).length<=most) out[out.length-1]+=' '+word;else out.push(word);}return out;};
// groups: [[name, colour]], items: [[id, text, group, hint]]. onHint gets the hint, onDone runs when all are placed.
export function sorting(ctx,{groups,items,onHint,onDone,name='Utsagn',columns=2}) {
  items=items.map(([id,text,to,hint])=>[id,text,typeof to==='number'?groups[to][0]:to,hint]);
  const placed=[],n=groups.length,zone=(k,w,h)=>{const gap=w*.02,bw=(w-gap*(n+1))/n;return [gap+k*(bw+gap),h*.06,bw,h*.88];};
  const move=carry(ctx,{label:name,columns,chips:shuffled(items).map(([id,html])=>({id,html})),
    spots:groups.map(([id],k)=>({id,label:id,rect:(w,h)=>zone(k,w,h)})),
    onDrop(id,place){const item=items.find(q=>q[0]===id);if (item[2]!==place) {onHint(item[3]);return false;}
      placed.push([id,place,0]);onHint('');if (placed.length===items.length) {move.end();onDone();}return true;}});
  return {all(){for (const [id,,place] of items) if (!placed.some(p=>p[0]===id)) placed.push([id,place,0]);move.end();},end:()=>move.end(),place:(w,h)=>move.place(w,h),
    step(dt){for (const p of placed) p[2]=Math.min(1,p[2]+dt*3);},
    draw(c,w,h) {
      const small=w<520;
      groups.forEach(([title,color],k)=>{
        const [x,y,bw,bh]=zone(k,w,h);roundRect(c,x,y,bw,bh,18);c.fillStyle=alpha(color,.12);c.fill();c.lineWidth=2;c.strokeStyle=alpha(color,.65);c.stroke();label(c,title,x+bw/2,y+(small?20:32),{size:small?14:20,weight:750,color});
        let yy=y+(small?42:66);
        for (const p of placed) {if (p[1]!==title) continue;const u=easeOut(p[2]),size=small?12:16.5,line=small?16:23,lines=wrap(items.find(q=>q[0]===p[0])[1],Math.floor(bw*.84/(size*.56))),hh=line*lines.length+(small?12:22);
          c.save();c.globalAlpha*=u;roundRect(c,x+bw*.05,yy-(1-u)*20,bw*.9,hh,11);c.fillStyle=mix('#12303f',color,.28);c.fill();lines.forEach((l,q)=>label(c,l,x+bw/2,yy+(small?14:22)+q*line-(1-u)*20,{size,weight:650,halo:false}));c.restore();yy+=hh+(small?7:12);}
      });
    }};
}
