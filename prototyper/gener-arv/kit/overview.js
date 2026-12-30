// The overview pages: a row of short sections, each with one figure and the
// most important facts. The figures only run while they can be seen.
import {createStage} from '/naturfag/bolger-straling/nucleon-engine.js?v=20261230-bf1';
import {load} from './paint.js?v=20261230-ga1';
import {styles} from './lesson.js?v=20261230-ga1';
import {spots} from './spots.js?v=20261230-ga1';
// part: {id, nav, title, html, art, tall, wide, scene(ctx)} or draw(c,w,h,t) for a picture that only moves.
// scene gets {stage, controls, overlay, describe, spots} and returns {step, draw, idle, end}.
export const overview=parts=>(host,api,section)=>{
  host.className='ov';
  host.innerHTML=`${styles}<nav class="ov-nav" aria-label="På denne siden">${parts.map(p=>`<button type="button" data-to="${p.id}">${p.nav??p.title}</button>`).join('')}</nav>${parts.map(p=>`<section class="ov-part${p.wide?' wide':''}" id="ov-${p.id}" aria-labelledby="h-${p.id}" tabindex="-1"><div class="ov-fig"${p.tall?` style="--tall:${p.tall}"`:''}><canvas role="img" aria-label="${p.alt??p.title}"></canvas><div class="ov-over"></div></div><div class="ov-text"><h2 id="h-${p.id}">${p.title}</h2><div class="ov-body">${p.html}</div><div class="ov-controls"></div></div></section>`).join('')}`;
  const ends=parts.map(p=>{
    const box=host.querySelector('#ov-'+p.id),canvas=box.querySelector('canvas');let scene=null,t=0,fit=[];
    const stage=createStage(canvas,api,{
      resize(w,h){scene?.resize?.(w,h);for (const f of fit) f(w,h);},
      step(dt){t+=stage.reduced?0:dt;scene?.step?.(dt,t);},
      draw(c,w,h){c.fillStyle='#0a1b27';c.fillRect(0,0,w,h);scene?.draw(c,w,h,t);},
      idle:()=>stage.reduced?!(scene?.busy?.()):scene?.idle?.()??false
    });
    load(stage,...p.art??[]);
    const ctx={stage,canvas,overlay:box.querySelector('.ov-over'),controls:box.querySelector('.ov-controls'),body:box.querySelector('.ov-body'),describe:text=>canvas.setAttribute('aria-label',text),
      spots(list,run){const layer=spots({overlay:ctx.overlay,stage},list,run);fit.push(layer.place);return layer;}};
    scene=p.scene?p.scene(ctx):{draw:p.draw};stage.wake();
    return ()=>{scene.end?.();stage.dispose();};
  });
  const go=(id,smoothly)=>{const box=host.querySelector('#ov-'+CSS.escape(id));if (!box) return;box.scrollIntoView({block:'start',behavior:smoothly&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'auto'});box.focus({preventScroll:true});};
  host.querySelector('.ov-nav').addEventListener('click',event=>{const b=event.target.closest('[data-to]');if (b) {api.setSection(b.dataset.to);go(b.dataset.to,true);}});
  if (section) requestAnimationFrame(()=>go(section));
  return ()=>ends.forEach(end=>end());
};
// A row of buttons where one is chosen. run gets the value that was chosen.
export function choice(box,name,list,run,{first=list[0][0]}={}) {
  const row=document.createElement('div');row.className='ov-choice';row.setAttribute('role','group');row.setAttribute('aria-label',name);
  row.innerHTML=list.map(([value,label])=>`<button type="button" data-v="${value}" aria-pressed="${value===first}">${label}</button>`).join('');box.append(row);
  const set=value=>{for (const b of row.children) b.setAttribute('aria-pressed',b.dataset.v===String(value));};
  row.addEventListener('click',event=>{const b=event.target.closest('button');if (!b) return;set(b.dataset.v);run(b.dataset.v);});
  return {row,set};
}
export const note=(box,html='')=>{const p=document.createElement('p');p.className='ov-note';p.setAttribute('role','status');p.innerHTML=html;box.append(p);return p;};
// The choices together with a text for the one that is shown.
export function explained(ctx,name,list,run) {
  const text=new Map(list.map(([value,,html])=>[String(value),html])),buttons=choice(ctx.controls,name,list,value=>{line.innerHTML=text.get(value);ctx.describe(line.textContent);run(value);ctx.stage.wake();}),line=note(ctx.controls,list[0][2]);
  ctx.describe(line.textContent);return buttons;
}
export const slider=(ctx,name,{min=0,max=100,value=min,step=1,show=v=>v},run)=>{
  const label=document.createElement('label');label.innerHTML=`<span>${name}: <output>${show(value)}</output></span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;ctx.controls.append(label);
  const input=label.querySelector('input');input.addEventListener('input',()=>{const v=Number(input.value);label.querySelector('output').innerHTML=show(v);input.setAttribute('aria-valuetext',label.querySelector('output').textContent);run(v);ctx.stage.wake();});return input;
};
