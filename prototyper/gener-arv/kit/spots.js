// Invisible buttons on top of the drawing, so that parts of a figure can be
// chosen with a pointer, a finger or the keyboard.
export function spots(ctx,list,onPick) {
  const layer=document.createElement('div');layer.className='g-spots';
  layer.innerHTML=list.map(({id,label,round})=>`<button type="button" class="g-spot${round?' round':''}" data-spot="${id}" aria-label="${label}"></button>`).join('');
  ctx.overlay.append(layer);
  layer.addEventListener('click',event=>{const b=event.target.closest('.g-spot');if (b) onPick(b.dataset.spot,b);});
  let size=null;
  const place=(w,h)=>{
    size=[w,h];
    for (const {id,rect} of list) {
      const b=layer.querySelector(`[data-spot="${id}"]`),r=rect(w,h);b.style.display=r?'':'none';if (!r) continue;
      const min=26,dw=Math.max(0,min-r[2]),dh=Math.max(0,min-r[3]);
      b.style.left=r[0]-dw/2+'px';b.style.top=r[1]-dh/2+'px';b.style.width=r[2]+dw+'px';b.style.height=r[3]+dh+'px';
    }
  };
  if (ctx.stage.width) place(ctx.stage.width,ctx.stage.height);
  return {layer,place,again:()=>size&&place(...size),get:id=>layer.querySelector(`[data-spot="${id}"]`),end:()=>layer.remove()};
}
// A round field from a centre and a radius given as parts of a picture.
export const around=(box,[x,y],r)=>[box[0]+x*box[2]-r*box[2],box[1]+y*box[3]-r*box[2],2*r*box[2],2*r*box[2]];
