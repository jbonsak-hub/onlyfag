// Pieces in the panel that are moved to places on the stage: by dragging, by
// tapping the piece and then the place, or with the keyboard.
export function carry(ctx,{chips,spots,onDrop,label='Brikker',columns=2}) {
  const {stage,overlay}=ctx,life=new AbortController(),{signal}=life;
  const box=ctx.controls(`<div class="cy-tray" style="--n:${columns}" role="group" aria-label="${label}">${chips.map(({id,html})=>`<button type="button" class="cy-chip" data-chip="${id}" aria-pressed="false">${html}</button>`).join('')}</div>`);
  const layer=document.createElement('div');layer.className='cy-spots';
  layer.innerHTML=spots.map(({id,label:name})=>`<button type="button" class="cy-spot" data-spot="${id}" aria-label="${name}"></button>`).join('');
  overlay.append(layer);
  const chip=id=>box.querySelector(`[data-chip="${id}"]`),spot=id=>layer.querySelector(`[data-spot="${id}"]`);
  let picked=null,drag=null,ghost=null,moved=false;
  function pick(id) {
    picked=id;layer.toggleAttribute('data-ready',picked!==null);
    for (const b of box.querySelectorAll('.cy-chip')) b.setAttribute('aria-pressed',String(b.dataset.chip===id));
    stage.wake();
  }
  function drop(id,place) {
    pick(null);
    const b=chip(id),ok=onDrop(id,place);if (!b.isConnected) return stage.wake();
    if (ok) {b.dataset.used='';b.disabled=true;}
    else if (ok===false) {b.removeAttribute('data-no');void b.offsetWidth;b.setAttribute('data-no','');}
    stage.wake();
  }
  box.addEventListener('click',event=>{
    const b=event.target.closest('.cy-chip');if (!b||b.disabled) return;
    if (moved&&event.detail) {moved=false;return;}
    pick(picked===b.dataset.chip?null:b.dataset.chip);
  },{signal});
  layer.addEventListener('click',event=>{const s=event.target.closest('.cy-spot');if (s&&picked!==null) drop(picked,s.dataset.spot);},{signal});
  box.addEventListener('pointerdown',event=>{
    moved=false;const b=event.target.closest('.cy-chip');
    if (b&&!b.disabled&&!event.button) drag={b,x:event.clientX,y:event.clientY,id:event.pointerId};
  },{signal});
  const under=event=>[...layer.children].find(s=>{const r=s.getBoundingClientRect();return !s.hidden&&event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom;});
  addEventListener('pointermove',event=>{
    if (!drag||event.pointerId!==drag.id) return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if (!ghost) {
      if (Math.hypot(dx,dy)<7) return;
      const r=drag.b.getBoundingClientRect();ghost=drag.b.cloneNode(true);ghost.classList.add('cy-ghost');ghost.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
      box.closest('.r2').append(ghost);moved=true;pick(drag.b.dataset.chip);drag.b.dataset.away='';
    }
    ghost.style.transform=`translate(${dx}px,${dy}px) rotate(1.5deg)`;
    const over=under(event);for (const s of layer.children) s.toggleAttribute('data-over',s===over);
  },{signal});
  const end=event=>{
    if (!drag||event.pointerId!==drag.id) return;
    const {b}=drag,place=ghost&&event.type==='pointerup'?under(event):null;drag=null;
    if (!ghost) return;
    ghost.remove();ghost=null;delete b.dataset.away;for (const s of layer.children) s.removeAttribute('data-over');
    if (place) drop(b.dataset.chip,place.dataset.spot);else pick(null);
  };
  addEventListener('pointerup',end,{signal});addEventListener('pointercancel',end,{signal});
  const api={
    box,layer,get picked(){return picked;},
    // Moves the places when the stage gets a new size.
    place(w,h) {for (const {id,rect} of spots) {const r=rect(w,h),s=spot(id);if (!r) {s.hidden=true;continue;}s.hidden=false;s.style.left=r[0]+'px';s.style.top=r[1]+'px';s.style.width=r[2]+'px';s.style.height=r[3]+'px';}},
    free(id) {const b=chip(id);b.disabled=false;delete b.dataset.used;},
    done(id) {spot(id).disabled=true;},
    end() {life.abort();ghost?.remove();layer.remove();}
  };
  if (stage.width) api.place(stage.width,stage.height);
  return api;
}
