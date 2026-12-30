// The enzyme that copies a gene. DNA runs from right to left through it, is
// opened inside, and the copy leaves at the top.
import {picture,drawBase,tube,clamp,lerp,smooth,easeOut,rnaPair,dnaPair,complement,mix,alpha,glow,dark} from './paint.js?v=20261230-ga1';
export const polymeraseArt=['polymerase-back','polymerase-front'];
// made is how many letters of RNA are finished. The last one may be on its way in (a fraction).
export function drawCopying(c,w,h,{gene,made,x,y,tile=30,letter=34,time=0,front=.0,lit=-1,floating=[],enzyme=1,exit=1,rnaAlpha=1}) {
  const template=complement(gene),open=3.6,k=tile,size=k*13.5,at=i=>x+(i-made+.5)*k;
  // The two strands part inside the enzyme.
  const spread=i=>{const u=i-made+.5;return smooth(-6.2,-3.4,u)*(1-smooth(1.2,3.4,u));};
  const gap=letter*.62,up=i=>y-letter-gap*spread(i)*1.65,down=i=>y+letter+gap*spread(i)*.62;
  if (enzyme>0) picture(c,'polymerase-back',x-k*.6,y-k*.2,size,{alpha:enzyme});
  const from=Math.max(0,Math.floor(made-x/k)-2),to=Math.min(gene.length,Math.ceil(made+(w-x)/k)+2);
  const line=(f,shift)=>{const out=[];for (let i=from-1;i<=to;i+=.5) out.push([at(i),f(i)+shift]);return out;};
  const far=i=>clamp((Math.abs(i-made+.5)-7)/16)*.42;
  tube(c,line(up,-k*.12),k*.27,'#c7d6e2');tube(c,line(down,k*.12),k*.27,'#9fb8cc');
  for (let i=from;i<to;i++) {
    drawBase(c,gene[i],at(i),up(i),k*.92,letter,{dim:far(i)+.25*spread(i)});
    drawBase(c,template[i],at(i),down(i),k*.92,letter,{up:true,dim:far(i),lit:i===lit?1:0});
  }
  // The copy: paired with the template for a stretch, then it peels off.
  const hold=4.2,n=Math.ceil(made),spot=i=>{
    const back=made-i-1,s=Math.max(0,back-hold),px=at(i),py=down(i)-2*letter;
    if (!s) return [px,py,0];
    // Leaves upwards in a soft arc.
    const u=s*k*exit,r=k*5.2,a=Math.min(u/r,Math.PI*.5),x0=at(made-1-hold),y0=down(made-1-hold)-2*letter,rest=Math.max(0,u-r*Math.PI*.5);
    return [x0-r*Math.sin(a)-Math.sin(rest/60+time*.6)*6*smooth(0,60,rest),y0-r*(1-Math.cos(a))-rest,a];
  };
  if (n>0) {
    const points=[];for (let i=0;i<=n-1;i++) {const [px,py,a]=spot(i),q=-k*.12;points.push([px-Math.sin(a)*q,py+Math.cos(a)*q]);}
    if (points.length===1) points.push([points[0][0]-k*.5,points[0][1]]);
    c.save();c.globalAlpha*=rnaAlpha;tube(c,points,k*.27,'#e58bd0');
    for (let i=0;i<n;i++) {
      const [px,py,a]=spot(i),part=i===n-1?clamp(made-i):1;
      if (px<-40||py<-60) continue;
      const come=part<1?1-easeOut(part):0;
      drawBase(c,rnaPair[template[i]],px+come*30,py-come*70,k*.92,letter,{angle:a,alpha:part<1?smooth(0,.3,part):1});
    }
    c.restore();
  }
  if (enzyme>0&&front>0) picture(c,'polymerase-front',x-k*.6,y-k*.2,size,{alpha:front*enzyme});
  return {at,down,up,spot};
}
