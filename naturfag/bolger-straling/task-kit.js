// Shared parts for exercises that are solved by doing something: chips that
// can be placed on targets, and small lists of goals.
import {iconSvg} from './figures.js?v=20261230-ra3';

const shuffled=list=>{const a=[...list];for (let i=a.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
export const chip=(id,text,icon='')=>`<button type="button" class="pl-chip" data-pl-chip="${id}" aria-pressed="false">${icon?iconSvg(icon):''}<span>${text}</span></button>`;
export const bin=(id,title,icon='')=>`<div class="pl-target pl-bin" data-pl-target="${id}" data-pl-name="${title}"><h3>${icon?iconSvg(icon):''}${title}</h3></div>`;
export const slot=(id,text,name)=>`<li class="pl-slot"><span>${text}</span><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="${name}"></div></li>`;
export const placeHtml=({chips,board,after=''})=>`<div class="tk pl"><div class="pl-tray" role="group" aria-label="Brikker">${chips.join('')}</div>${board}<div class="tk-row"><button type="button" class="tk-check" disabled>Sjekk</button>${after}<p class="tk-say" role="status"></p></div></div>`;

// answers maps every chip to the target, or the list of targets, that fits.
export function mountPlace(root,answers,{onCheck,explain,draft,onDraft,done='Riktig!',hint=n=>`${n===1?'Én brikke':`${n} brikker`} ligger feil. Flytt ${n===1?'den røde':'de røde'}.`}={}) {
  const box=root.querySelector('.pl'),tray=box.querySelector('.pl-tray'),check=box.querySelector('.tk-check'),say=box.querySelector('.tk-say');
  const targets=[...box.querySelectorAll('[data-pl-target]')],chips=[...box.querySelectorAll('[data-pl-chip]')],life=new AbortController(),{signal}=life;
  for (const t of targets) t.insertAdjacentHTML('beforeend',`<div class="pl-hold"></div><button type="button" class="pl-put" tabindex="-1" aria-label="Legg i ${t.dataset.plName}"></button>`);
  let picked=null,drag=null,dropped=false;
  const hold=t=>t.querySelector('.pl-hold'),where=c=>c.closest('[data-pl-target]');
  const fits=c=>[answers[c.dataset.plChip]].flat().includes(where(c)?.dataset.plTarget);
  function pick(c) {
    picked=c;box.toggleAttribute('data-picked',!!c);
    for (const other of chips) other.setAttribute('aria-pressed',String(other===c));
    for (const t of targets) t.querySelector('.pl-put').tabIndex=c?0:-1;
  }
  function changed() {
    for (const c of chips) delete c.dataset.ok;
    say.textContent='';delete say.dataset.ok;check.disabled=tray.childElementCount>0;
    onDraft?.(Object.fromEntries(chips.map(c=>[c.dataset.plChip,where(c)?.dataset.plTarget??''])));
  }
  function move(c,t) {
    const from=where(c);
    if (!t) tray.append(c);
    else if (t!==from) {
      const old=t.hasAttribute('data-pl-one')&&hold(t).firstElementChild;
      hold(t).append(c);
      if (old) (from&&from.hasAttribute('data-pl-one')?hold(from):tray).append(old);
    }
    pick(null);changed();
  }
  tray.replaceChildren(...shuffled(chips));
  if (draft&&typeof draft==='object') {for (const c of chips) {const t=targets.find(t=>t.dataset.plTarget===draft[c.dataset.plChip]);if (t) hold(t).append(c);}check.disabled=tray.childElementCount>0;}
  box.addEventListener('click',event=>{
    const c=event.target.closest('[data-pl-chip]'),put=event.target.closest('.pl-put');
    // The click that ends a drag is not a new choice.
    if (dropped&&event.detail) {dropped=false;return;}
    if (put&&picked) {const c=picked;move(c,put.closest('[data-pl-target]'));(event.detail?c:tray.firstElementChild??check).focus({preventScroll:true});}
    else if (c) pick(picked===c?null:c);
    else if (picked&&event.target.closest('.pl-tray')) move(picked,null);
  },{signal});
  box.addEventListener('keydown',event=>{
    if (event.key==='Escape') pick(null);
    const c=event.target.closest('[data-pl-chip]');
    if (c&&where(c)&&(event.key==='Backspace'||event.key==='Delete')) {event.preventDefault();move(c,null);c.focus();}
  },{signal});
  box.addEventListener('pointerdown',event=>{
    dropped=false;
    const c=event.target.closest('[data-pl-chip]');
    if (c&&event.button===0&&!drag) drag={c,id:event.pointerId,x:event.clientX,y:event.clientY,on:false};
  },{signal});
  const under=event=>{drag.c.style.pointerEvents='none';const hit=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-pl-target]');drag.c.style.pointerEvents='';return hit&&box.contains(hit)?hit:null;};
  addEventListener('pointermove',event=>{
    if (!drag||event.pointerId!==drag.id) return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if (!drag.on) {if (Math.hypot(dx,dy)<6) return;drag.on=true;pick(null);drag.c.dataset.drag='';}
    drag.c.style.transform=`translate(${dx}px,${dy}px) rotate(1.5deg)`;
    const t=under(event);for (const other of targets) other.toggleAttribute('data-over',other===t);
  },{signal});
  const drop=event=>{
    if (!drag||event.pointerId!==drag.id) return;
    const {c,on}=drag,t=on&&event.type==='pointerup'?under(event):null;drag=null;
    if (!on) return;
    dropped=true;c.style.transform='';delete c.dataset.drag;for (const other of targets) other.removeAttribute('data-over');
    if (event.type==='pointerup'&&(t||where(c))) move(c,t);
  };
  addEventListener('pointerup',drop,{signal});addEventListener('pointercancel',drop,{signal});
  check.addEventListener('click',()=>{
    let wrong=0;
    for (const c of chips) {const ok=fits(c);if (!ok) wrong++;c.dataset.ok=String(ok);}
    say.textContent=wrong?hint(wrong):done;say.dataset.ok=String(!wrong);
    onCheck?.(!wrong);if (!wrong) explain?.();
  },{signal});
  return ()=>life.abort();
}

export const goalsHtml=(goals,{hideLater=false}={})=>`<ol class="tk-goals">${goals.map((text,i)=>`<li${hideLater&&i?' data-later':''}><i aria-hidden="true">${String.fromCharCode(97+i)}</i><span>${text}</span></li>`).join('')}</ol>`;
export function tickGoal(root,index,next=true) {
  const rows=root.querySelectorAll('.tk-goals li'),row=rows[index];
  if (!row||row.hasAttribute('data-done')) return false;
  row.setAttribute('data-done','');row.querySelector('i').textContent='✓';row.insertAdjacentHTML('beforeend','<span class="sr-only">Klart</span>');
  if (next) rows[index+1]?.removeAttribute('data-later');
  return true;
}
export function speak(node,text,ok) {node.innerHTML=text;if (ok===undefined) delete node.dataset.ok;else node.dataset.ok=String(ok);}
export {shuffled};
