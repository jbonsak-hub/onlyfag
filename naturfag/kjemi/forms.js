// The ways to answer: one click, several ticks, chips on places, numbers, a cell in the table, or a small build of its own.
import {chem,shuffled} from './data.js?v=20261231-kj2';
const el=html=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild;};
const text=v=>typeof v==='string'?chem(v):v;

export function render(area,task,api) {
  const side=task.figure&&!task.top,root=el(`<div class="kx ${side?'has-side':task.figure?'has-top':'is-plain'} kx-form-${task.form} ${task.cls||''}">
    ${task.figure?`<div class="kx-fig">${task.figure}</div>`:''}
    <div class="kx-ask"><div class="question">${text(task.q)}</div><div class="kx-answer"></div><div class="kx-actions" hidden></div><div class="feedback" role="status"></div><div class="explain"></div></div></div>`);
  area.replaceChildren(root);
  const q=s=>root.querySelector(s),say=q('.feedback'),explain=q('.explain'),actions=q('.kx-actions'),answer=q('.kx-answer');let recorded=false,over=false;
  const kit={root,answer,task,
    record(ok) {if (recorded) return;recorded=true;api.record(ok);},
    say(message,ok) {say.textContent=message;say.className='feedback '+(ok===true?'good':ok===false?'bad':'');},
    next() {api.next(q('.kx-ask'));},
    end(ok,{shown=false}={}) {
      if (over) return;over=true;kit.record(ok&&!shown);root.classList.add('is-done',ok&&!shown?'is-right':'is-wrong');
      kit.say(shown?'Slik blir det.':ok?'Riktig.':'Ikke helt.',shown?null:ok);
      if (task.e) {explain.innerHTML=text(task.e);explain.classList.add('show');}
      actions.hidden=true;task.after?.(root,ok);kit.next();
    },
    // «Sjekk svar» can be used again after a mistake; only the first answer counts.
    graded({check,solve,ready=()=>true}) {
      actions.hidden=false;actions.innerHTML='<button class="btn" type="button" data-check>Sjekk svar</button><button class="btn secondary" type="button" data-solve>Vis svar</button>';
      const button=q('[data-check]');kit.refresh=()=>{button.disabled=!ready();};kit.refresh();
      button.onclick=()=>{if (over) return;const {ok,message}=check();if (ok) {kit.end(true);return;}kit.record(false);kit.say(message||'Ikke helt ennå. Endre og sjekk igjen.',false);kit.next();};
      q('[data-solve]').onclick=()=>{if (over) return;kit.record(false);solve();kit.end(true,{shown:true});};
      kit.check=()=>{if (!button.disabled) button.click();};
    },
    get over() {return over;}};
  root.kit=kit;forms[task.form](kit);
  // Beside a tall figure the task starts in the middle, and later feedback only adds below it.
  if (side) {const fig=q('.kx-fig'),ask=q('.kx-ask'),settle=()=>{ask.style.marginTop='0';if (fig.getBoundingClientRect().right<=ask.getBoundingClientRect().left+2) ask.style.marginTop=Math.max(0,Math.round((fig.offsetHeight-ask.offsetHeight)*.46))+'px';};settle();root.settle=settle;}
  return root;
}

const forms={
  // options: strings, or {v, html} where html may be a figure.
  choice(kit) {
    const {task,answer}=kit,options=task.keep?task.options:shuffled(task.options),pictures=options.some(o=>o.html),long=!pictures&&Math.max(...options.map(o=>String(o).length))>34;
    answer.innerHTML=pictures?`<div class="kx-picks n${options.length} ${task.picks||''}">${options.map((o,i)=>`<button type="button" class="option kx-pick" data-v="${i}" aria-label="${o.label||'Figur '+'ABCDEF'[i]}">${o.html}${task.letters?`<b class="kx-letter-tag">${'ABCDEF'[i]}</b>`:''}</button>`).join('')}</div>`
      :`<div class="kx-options ${long?'is-long':''} n${options.length}">${options.map((o,i)=>`<button type="button" class="option" data-v="${i}">${text(String(o))}</button>`).join('')}</div>`;
    const value=o=>o.html?o.v:o,buttons=[...answer.querySelectorAll('.option')],right=i=>value(options[i])===task.a;
    kit.show=()=>buttons[options.findIndex((_,i)=>right(i))].click();
    buttons.forEach((b,i)=>b.onclick=()=>{if (kit.over) return;b.classList.add(right(i)?'correct':'wrong');buttons.forEach((x,k)=>{if (right(k)) x.classList.add('correct');});kit.end(right(i));});
  },
  // options: [{html or text, ok}]
  multi(kit) {
    const {task,answer}=kit,options=task.keep?task.options:shuffled(task.options);
    answer.innerHTML=`<div class="kx-ticks ${options.some(o=>o.html)?'has-pictures':''}">${options.map((o,i)=>`<button type="button" class="option kx-tick" role="checkbox" aria-checked="false" data-v="${i}"><i aria-hidden="true"></i><span>${o.html||text(o.text)}</span></button>`).join('')}</div>`;
    const buttons=[...answer.querySelectorAll('.kx-tick')],on=b=>b.getAttribute('aria-checked')==='true';
    buttons.forEach(b=>b.onclick=()=>{if (kit.over) return;b.setAttribute('aria-checked',String(!on(b)));kit.refresh();});
    const mark=()=>buttons.forEach((b,i)=>{b.classList.add(options[i].ok?'correct':on(b)?'wrong':'is-left');});
    kit.graded({ready:()=>buttons.some(on),
      check() {const ok=buttons.every((b,i)=>on(b)===!!options[i].ok);if (!ok) {mark();kit.end(false);}else mark();return {ok};},
      solve() {buttons.forEach((b,i)=>b.setAttribute('aria-checked',String(!!options[i].ok)));mark();}});
  },
  // chips: [{html or text, to}], places: [{id, title, room, html}]. look: bins, slots, row, lines or grid.
  // loose: some chips fit nowhere (to: null) and stay in the tray.
  place(kit) {
    const {task,answer}=kit,chips=(task.keep?task.chips:shuffled(task.chips)).map((c,i)=>({...c,i,at:null})),places=task.places,look=task.look||'bins';
    answer.innerHTML=`<div class="kx-place is-${look} n${places.length}">${task.before||''}<div class="kx-tray" data-tray></div><div class="kx-spots">${task.ends?`<span class="kx-end">${task.ends[0]}</span>`:''}${task.grid||''}${task.grid?'':places.map((p,k)=>spot(p,k)).join('')}${task.ends?`<span class="kx-end">${task.ends[1]}</span>`:''}</div></div>`;
    function spot(p,k) {return `<div class="kx-spot" data-spot="${k}">${p.title?`<h4>${text(p.title)}</h4>`:''}${p.html||''}<div class="kx-hold"></div></div>`;}
    if (task.grid) answer.querySelectorAll('[data-place]').forEach(cell=>{const k=places.findIndex(p=>p.id===cell.dataset.place);cell.replaceWith(el(spot(places[k],k)));});
    const tray=answer.querySelector('[data-tray]'),spots=places.map((_,k)=>answer.querySelector(`[data-spot="${k}"]`)),room=k=>places[k].room??(look==='bins'?99:1);let held=null;
    for (const c of chips) {c.node=el(`<button type="button" class="kx-chip ${c.html?'has-picture':''}">${c.html||text(c.text)}</button>`);if (c.label) c.node.setAttribute('aria-label',c.label);tray.append(c.node);drag(c);}
    const hold=c=>{held=c;for (const x of chips) x.node.classList.toggle('is-held',x===c);answer.classList.toggle('is-holding',!!c);spots.forEach((s,k)=>{if (c) {s.tabIndex=0;s.setAttribute('role','button');s.setAttribute('aria-label','Plasser her: '+(places[k].name||places[k].title||'plass '+(k+1)));}else {s.removeAttribute('tabindex');s.removeAttribute('role');s.removeAttribute('aria-label');}});};
    const put=(c,k)=>{
      if (kit.over||c.fixed) return;
      if (k!==null) {const inside=chips.filter(x=>x.at===k&&x!==c);if (inside.length>=room(k)) {const old=inside.at(-1);if (old.fixed) return;old.at=null;tray.append(old.node);old.node.classList.remove('is-wrong');}}
      c.at=k;(k===null?tray:spots[k].querySelector('.kx-hold')).append(c.node);c.node.classList.remove('is-wrong');hold(null);tray.classList.toggle('is-empty',!chips.some(x=>x.at===null));kit.refresh();
    };
    spots.forEach((s,k)=>{s.onclick=e=>{if (!held||e.target.closest('.kx-chip')&&held.node===e.target.closest('.kx-chip')) return;const c=held,byKey=e.detail===0;put(c,k);if (byKey) {const check=kit.root.querySelector('[data-check]');(task.loose&&!check.disabled?check:chips.find(x=>x.at===null)?.node||check).focus();}};
      s.onkeydown=e=>{if (e.target!==s) return;if (e.key==='Enter'||e.key===' ') {e.preventDefault();s.click();}if (e.key==='Escape') {const n=held?.node;hold(null);n?.focus();}const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if (step) {e.preventDefault();spots[(k+step+spots.length)%spots.length].focus();}};});
    tray.onclick=e=>{if (held&&!e.target.closest('.kx-chip')) put(held,null);};
    function drag(c) {
      let start=null,moved=false,over=null;const node=c.node;
      const aim=e=>{node.style.visibility='hidden';const hit=document.elementFromPoint(e.clientX,e.clientY);node.style.visibility='';return hit;};
      const show=k=>{if (k===over) return;over=k;spots.forEach((s,i)=>s.classList.toggle('is-over',i===k));};
      node.onpointerdown=e=>{if (kit.over||c.fixed||e.button) return;start=[e.clientX,e.clientY];moved=false;node.setPointerCapture(e.pointerId);};
      node.onpointermove=e=>{if (!start) return;const dx=e.clientX-start[0],dy=e.clientY-start[1];if (!moved&&Math.hypot(dx,dy)<6) return;if (!moved) {moved=true;hold(null);node.classList.add('is-dragged');}node.style.transform=`translate(${dx}px,${dy}px)`;const s=aim(e)?.closest?.('[data-spot]');show(s&&answer.contains(s)?+s.dataset.spot:null);};
      const stop=e=>{if (!start) return;start=null;if (!moved) return;node.classList.remove('is-dragged');node.style.transform='';const k=over;show(null);node.dataset.quiet='1';setTimeout(()=>delete node.dataset.quiet,0);if (e.type==='pointerup'&&k!==null) put(c,k);else if (e.type==='pointerup'&&aim(e)?.closest?.('[data-tray]')) put(c,null);};
      node.onpointerup=stop;node.onpointercancel=stop;
      node.onclick=e=>{e.stopPropagation();if (node.dataset.quiet||kit.over||c.fixed) return;
        if (held&&held!==c&&c.at!==null) {put(held,c.at);return;}
        const again=held===c;if (again&&c.at!==null) {put(c,null);return;}hold(again?null:c);if (e.detail===0&&held) spots[0].focus();};
    }
    const fits=c=>{const id=places[c.at]?.id;return Array.isArray(c.to)?c.to.includes(id):c.to===id;};
    kit.graded({ready:()=>task.loose?places.every((_,k)=>chips.some(c=>c.at===k)):chips.every(c=>c.at!==null),
      check() {const wrong=chips.filter(c=>c.at!==null?!fits(c):c.to!==null),good=chips.filter(c=>c.at!==null&&fits(c));for (const c of good) {c.fixed=true;c.node.classList.add('is-right');}for (const c of wrong) if (c.at!==null) c.node.classList.add('is-wrong');
        hold(null);return {ok:!wrong.length,message:`${good.length} av ${task.loose?places.length:chips.length} er riktig plassert. ${task.loose?'Bytt ut':'Flytt'} resten.`};},
      solve() {hold(null);for (const c of chips) if (c.to===null) {c.at=null;tray.append(c.node);c.node.classList.remove('is-wrong');c.node.disabled=true;}for (const c of chips) {if (c.fixed||c.to===null) continue;const free=places.findIndex((p,k)=>(Array.isArray(c.to)?c.to.includes(p.id):c.to===p.id)&&chips.filter(x=>x!==c&&(x.fixed?x.at:x.goal)===k).length<room(k));c.at=null;c.goal=free;}
        for (const c of chips) {if (c.to===null) continue;if (!c.fixed) {c.at=c.goal;spots[c.goal].querySelector('.kx-hold').append(c.node);c.fixed=true;}c.node.classList.remove('is-wrong');c.node.classList.add('is-right');}tray.classList.toggle('is-empty',!task.loose);}});
  },
  // fields: [{label, a, max}]. Type a number or use the buttons.
  numbers(kit) {
    const {task,answer}=kit,fields=task.fields;
    answer.innerHTML=`<div class="kx-numbers ${task.inline?'is-inline':''}">${fields.map((n,i)=>`${n.before||''}<div class="kx-number" data-field="${i}">${n.label?`<label for="kx-n${i}">${text(n.label)}</label>`:''}<span class="kx-stepper"><button type="button" data-step="-1" aria-label="Færre: ${n.name||n.label||''}">−</button><input id="kx-n${i}" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="${n.name||n.label||''}"><button type="button" data-step="1" aria-label="Flere: ${n.name||n.label||''}">+</button></span>${n.after||''}</div>`).join('')}</div>`;
    const inputs=[...answer.querySelectorAll('input')],read=i=>inputs[i].value.trim()===''?null:Number(inputs[i].value),touch=i=>{inputs[i].closest('.kx-number').classList.remove('is-wrong','is-right');task.live?.(kit.root,inputs.map((_,k)=>read(k)));kit.refresh();};
    inputs.forEach((input,i)=>{input.oninput=()=>{input.value=input.value.replace(/\D/g,'');touch(i);};input.onkeydown=e=>{if (e.key==='Enter') {e.preventDefault();const empty=inputs.findIndex((_,k)=>read(k)===null);if (empty>=0) inputs[empty].focus();else kit.check();}
        if (e.key==='ArrowUp'||e.key==='ArrowDown') {e.preventDefault();step(i,e.key==='ArrowUp'?1:-1);}};
      input.closest('.kx-stepper').querySelectorAll('button').forEach(b=>b.onclick=()=>step(i,+b.dataset.step));});
    const step=(i,by)=>{if (kit.over) return;const now=read(i),min=fields[i].min??0;inputs[i].value=String(Math.max(min,Math.min(fields[i].max??99,now===null?(by>0?Math.max(1,min):min):now+by)));touch(i);};
    task.live?.(kit.root,fields.map(()=>null));
    const paint=()=>fields.forEach((n,i)=>inputs[i].closest('.kx-number').classList.add(read(i)===n.a?'is-right':'is-wrong')),lock=()=>answer.querySelectorAll('input,button').forEach(x=>x.disabled=true);
    kit.graded({ready:()=>inputs.every((_,i)=>read(i)!==null),
      check() {answer.querySelectorAll('.kx-number').forEach(x=>x.classList.remove('is-wrong','is-right'));paint();const values=inputs.map((_,i)=>read(i)),ok=fields.every((n,i)=>values[i]===n.a);if (ok) lock();return {ok,message:task.miss?.(values)};},
      solve() {fields.forEach((n,i)=>{inputs[i].value=String(n.a);});answer.querySelectorAll('.kx-number').forEach(x=>x.classList.remove('is-wrong'));paint();task.live?.(kit.root,fields.map(n=>n.a));lock();}});
  },
  // One click in the table of main groups. a: accepted symbols.
  table(kit) {
    const {task,answer}=kit;answer.innerHTML=task.table;const cells=[...answer.querySelectorAll('button.kx-cell')];
    cells.forEach(b=>{if (task.only&&!task.only.includes(b.dataset.el)) {b.disabled=true;return;}b.onclick=()=>{if (kit.over) return;const ok=task.a.includes(b.dataset.el);b.classList.add(ok?'is-right':'is-wrong');cells.forEach(x=>{if (task.a.includes(x.dataset.el)) x.classList.add('is-right');if (task.reveal&&(task.reveal===true||task.reveal.includes(x.dataset.el))) x.textContent=x.dataset.el;});kit.end(ok);};});
    kit.show=()=>cells.find(b=>task.a.includes(b.dataset.el)).click();
    answer.querySelector('.kx-table').onkeydown=e=>{const way={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key],from=e.target.closest('button.kx-cell');if (!way||!from) return;e.preventDefault();
      const spot=x=>[+x.style.gridColumn,+x.style.gridRow],[c,r]=spot(from),on=cells.filter(x=>!x.disabled).map(x=>[x,...spot(x)]).filter(([,x,y])=>way[0]?y===r&&Math.sign(x-c)===way[0]:x===c&&Math.sign(y-r)===way[1]).sort((p,q)=>Math.abs(p[1]-c)+Math.abs(p[2]-r)-Math.abs(q[1]-c)-Math.abs(q[2]-r));on[0]?.[0].focus();};
  },
  // A build of its own. mount returns {check, solve, ready}.
  custom(kit) {kit.graded(kit.task.mount(kit));},
};
