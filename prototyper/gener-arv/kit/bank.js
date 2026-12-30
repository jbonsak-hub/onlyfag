// The exercise bank. An exercise uses the same board as the lessons: the
// question and the answer on the left, and a drawing on the right.
//
// { id, group, level: 1–3, q: html, why: html, hint: text, art: [pictures],
//   draw(c, w, h, t, ctx) or scene(ctx) → {draw, step, …}, alt: text }
// and one way of answering:
//   a: [right, wrong, …]  no: text or [texts]     one right choice (keep: true keeps the order)
//   a: [...], right: n                            the first n choices are right
//   rows: [[html, column, why]], cols: [names]    one column for each row
//   num: [value, unit, tolerance]                 a number
//   code: 'AUG', letters: 'AUGC'                  letters in the right order
//   order: [first, …, last], ends: [text, text]   the right order
//   pairs: [[left, right, picture]]               what belongs together
//   sort: {groups: [[name, colour]], items: [[id, text, group, hint]]}
//   pick(ctx) → [{id, label, round, rect}], right: [ids]   places in the drawing (anyOf: one of these is enough, plain: the drawing shows the answer itself)
//   chips: {columns, items: [[id, html]], spots(ctx) → [{id, label, rect}], fits(id, spot) → true or text}
//   open: html                                    own words, with an answer to compare with
//   play(ctx) → scene                             anything else; calls ctx.ok() and ctx.miss(text)
// make() → {…} gives new numbers or letters each time the exercise is shown.
import {createStage} from '/naturfag/bolger-straling/nucleon-engine.js?v=20261230-bf1';
import {lessonStyles} from '/naturfag/bolger-straling/lesson-style.js?v=20261230-bf1';
import {bankPathHtml} from '/naturfag/bolger-straling/bank-path.js?v=20261230-bf1';
import {store} from '../store.js?v=20261230-ga1';
import {styles,letterButtons,letters as code,on} from './lesson.js?v=20261230-ga1';
import {load,shuffled,backdrop,picture,label,roundRect,ball,easeOut,artUrl,alpha} from './paint.js?v=20261230-ga1';
import {carry} from './carry.js?v=20261230-ga1';
import {spots} from './spots.js?v=20261230-ga1';
import {sorting,wrap} from './sort.js?v=20261230-ga1';

const board=`<div class="r2 bk"><div class="r2-board"><div class="r2-panel">
  <div class="bk-top"><span class="bk-level" role="img"></span><span class="bk-topic"></span><button type="button" class="bk-mark" aria-pressed="false" aria-label="Merk oppgaven">☆</button></div>
  <div class="r2-body"><div class="bk-q" tabindex="-1"></div><div class="r2-controls" data-slot="controls"></div><div data-slot="answer"></div><p class="bk-say" aria-live="polite"></p><div data-slot="why" aria-live="polite"></div></div>
  <div class="r2-foot bk-foot"><button type="button" class="bk-help" data-hint>Hint</button><button type="button" class="bk-help" data-show>Vis svaret</button><button type="button" class="secondary" data-again>Ny variant</button><button type="button" data-next></button></div>
</div><div class="r2-stage"><canvas role="img" tabindex="0"></canvas><div class="bk-overlay"></div></div></div></div>`;
const levels=['','lett','middels','vanskelig'];
const row=(html,attr='')=>`<div class="g-row"><button type="button" ${attr}>${html}</button></div>`;

// ---------- Ways of answering ----------
const kinds={
  choice(q,ctx) {
    const list=q.keep?q.a.map((_,i)=>i):shuffled(q.a.map((_,i)=>i)),box=ctx.answer(`<div class="bk-pick">${list.map(i=>`<button type="button" data-i="${i}">${q.a[i]}</button>`).join('')}</div>`),all=[...box.querySelectorAll('button')];
    const right=()=>{for (const b of all) {b.disabled=true;if (b.dataset.i==='0') b.dataset.result='right';}};
    on(box,'[data-i]',b=>{const i=Number(b.dataset.i);if (i===0) {right();ctx.ok();}else {b.dataset.result='wrong';b.disabled=true;ctx.miss(Array.isArray(q.no)?q.no[i-1]:q.no);}});
    return {show:right};
  },
  several(q,ctx) {
    const list=shuffled(q.a.map((_,i)=>i)),box=ctx.answer(`<div class="bk-pick several">${list.map(i=>`<button type="button" data-i="${i}" aria-pressed="false">${q.a[i]}</button>`).join('')}</div>${row('Sjekk svaret','data-check')}`),all=[...box.querySelectorAll('[data-i]')];
    const right=()=>{for (const b of all) {const is=Number(b.dataset.i)<q.right;b.setAttribute('aria-pressed',String(is));b.dataset.result=is?'right':'';b.disabled=true;}box.querySelector('.g-row').remove();};
    on(box,'[data-i]',b=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));delete b.dataset.result;});
    on(box,'[data-check]',()=>{const chosen=all.filter(b=>b.getAttribute('aria-pressed')==='true');if (!chosen.length) {ctx.say('Velg minst ett svar.');return;}
      const good=chosen.filter(b=>Number(b.dataset.i)<q.right);if (good.length===q.right&&chosen.length===q.right) {right();ctx.ok();return;}
      for (const b of chosen) if (!good.includes(b)) b.dataset.result='wrong';ctx.miss(chosen.length>good.length?'De røde stemmer ikke.':`Du har ${good.length} av ${q.right}.`);});
    return {show:right};
  },
  rows(q,ctx) {
    const cols=q.cols??['Riktig','Galt'],picked=[],box=ctx.answer(`<div class="bk-rows${cols.length>2?' three':''}">${q.rows.map(([text],i)=>`<div data-row="${i}" role="group" aria-label="${text.replace(/<[^>]+>/g,'').replaceAll('"','')}"><p>${text}</p><span>${cols.map((name,k)=>`<button type="button" data-k="${k}" aria-pressed="false">${name}</button>`).join('')}</span><small></small></div>`).join('')}</div>${row('Sjekk svaret','data-check disabled')}`),lines=[...box.querySelectorAll('[data-row]')],check=box.querySelector('[data-check]');
    const set=(line,k)=>{picked[line.dataset.row]=k;for (const b of line.querySelectorAll('button')) b.setAttribute('aria-pressed',String(Number(b.dataset.k)===k));};
    const mark=full=>{let good=0;for (const line of lines) {const [,right,why]=q.rows[line.dataset.row],is=picked[line.dataset.row]===right;line.dataset.result=is?'right':'wrong';line.querySelector('small').textContent=!is||full?why??'':'';good+=is;}return good;};
    const right=()=>{for (const line of lines) {set(line,q.rows[line.dataset.row][1]);for (const b of line.querySelectorAll('button')) b.disabled=true;}mark(true);box.querySelector('.bk-rows').classList.add('solved');check.parentElement.remove();};
    on(box,'[data-k]',b=>{const line=b.closest('[data-row]');set(line,Number(b.dataset.k));delete line.dataset.result;line.querySelector('small').textContent='';check.disabled=lines.some(l=>picked[l.dataset.row]===undefined);});
    on(box,'[data-check]',()=>{const good=mark(false);if (good===lines.length) {right();ctx.ok();}else ctx.miss(`${good} av ${lines.length} er riktige.`);});
    return {show:right};
  },
  number(q,ctx) {
    const [value,unit='',off=0]=q.num,text=value.toLocaleString('nb-NO'),box=ctx.answer(`<form class="bk-number"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Svar${unit?' i '+unit:''}"><span>${unit}</span><button>Sjekk</button></form>`),input=box.querySelector('input');
    const right=()=>{input.value=text;input.readOnly=true;box.dataset.result='right';box.querySelector('button').hidden=true;};
    box.querySelector('form').addEventListener('submit',event=>{event.preventDefault();if (input.readOnly) return;const n=Number(input.value.replace(/[\s%]/g,'').replace(',','.'));if (!input.value.trim()||!Number.isFinite(n)) {ctx.say('Skriv et tall.');return;}if (Math.abs(n-value)<=off+1e-9) {right();ctx.ok();}else {box.dataset.result='wrong';ctx.miss(typeof q.no==='function'?q.no(n):q.no);input.select();}});
    input.addEventListener('input',()=>{delete box.dataset.result;});
    return {show:right};
  },
  letters(q,ctx) {
    const box=ctx.controls(`<div class="bk-typed" aria-live="polite"></div>${letterButtons(q.letters??'AUGC')}<div class="g-row"><button type="button" class="secondary" data-undo>Slett siste</button></div>`),typed=box.querySelector('.bk-typed');let text='';
    const draw=()=>{typed.innerHTML=code(text)+'<i></i>'.repeat(q.code.length-text.length);ctx.typed=text;ctx.stage.wake();};
    const end=()=>{text=q.code;draw();for (const b of box.querySelectorAll('button')) b.disabled=true;};draw();
    on(box,'[data-undo]',()=>{text=text.slice(0,-1);draw();});
    on(box,'[data-base]',b=>{if (text.length>=q.code.length) return;text+=b.dataset.base;draw();if (text.length<q.code.length) return;if (text===q.code) {end();ctx.ok();return;}const wrong=[...q.code].findIndex((x,i)=>x!==text[i]),good=[...q.code].filter((x,i)=>x===text[i]).length;ctx.miss(q.no??`${good} av ${q.code.length} er riktige. Se på bokstav nummer ${wrong+1}.`);text=text.slice(0,wrong);setTimeout(draw,500);});
    return {show:end};
  },
  order(q,ctx) {
    const n=q.order.length,at={},small=w=>w<520,rect=(i,w,h)=>{const m=q.ends?h*.075:h*.03,hh=(h-2*m)/n;return [w*.06,m+i*hh+4,w*.88,hh-8];};
    const move=carry(ctx,{label:'Trinn',columns:q.columns??1,chips:shuffled(q.order.map((_,i)=>i)).map(i=>({id:String(i),html:q.order[i]})),spots:q.order.map((_,i)=>({id:String(i),label:`Plass ${i+1}`,rect:(w,h)=>rect(i,w,h)})),
      onDrop(id,k){if (id!==k) {ctx.miss(q.no??'Ikke der. Hva må komme før?');return false;}put(k);ctx.say('');if (Object.keys(at).length===n) {move.end();ctx.ok();}return true;}});
    const put=k=>{at[k]=0;move.done(k);},right=()=>{for (let i=0;i<n;i++) if (at[i]===undefined) at[i]=0;move.end();ctx.clear();};
    return {show:right,end:()=>move.end(),resize:(w,h)=>move.place(w,h),step(dt){for (const k in at) at[k]=Math.min(1,at[k]+dt*4);},draw(c,w,h){
      backdrop(c,w,h,q.tint??'#1f4a55');const s=small(w)?12.5:17;if (q.ends) {label(c,q.ends[0],w/2,h*.035,{size:s*.92,weight:700,color:'#ffe08a'});label(c,q.ends[1],w/2,h*.967,{size:s*.92,weight:700,color:'#ffe08a'});}
      for (let i=0;i<n;i++) {const [x,y,W,H]=rect(i,w,h),is=at[i]!==undefined,u=is?easeOut(at[i]):0;roundRect(c,x,y,W,H,14);c.fillStyle=is?'#2a6b52':'#0b1f2cb8';c.fill();if (!is) {c.setLineDash([7,7]);c.lineWidth=2;c.strokeStyle='#ffffff55';c.stroke();c.setLineDash([]);}ball(c,x+30,y+H/2,Math.min(15,H*.32),is?'#dff7ea':'#4d6a78');label(c,String(i+1),x+30,y+H/2+1,{size:15,weight:800,color:'#10303a',halo:false});if (is) {const lines=wrap(q.order[i].replace(/<[^>]+>/g,''),Math.floor((W-75)/(s*.54)));lines.forEach((line,k)=>label(c,line,x+58,y+H/2+(k-(lines.length-1)/2)*s*1.25,{size:s,weight:650,align:'left',alpha:u,halo:false}));}}
    }};
  },
  pairs(q,ctx) {
    const n=q.pairs.length,at={},rect=(i,w,h)=>{const m=h*.035,hh=(h-2*m)/n;return [w*.04,m+i*hh+5,w*.92,hh-10];},slot=(i,w,h)=>{const [x,y,W,H]=rect(i,w,h);return [x+W*.58,y+H*.12,W*.4,H*.76];};
    load(ctx.stage,...q.pairs.map(p=>p[2]).filter(Boolean));
    const move=carry(ctx,{label:'Begreper',columns:q.columns??2,chips:shuffled(q.pairs.map((_,i)=>i)).map(i=>({id:String(i),html:q.pairs[i][1]})),spots:q.pairs.map(([left],i)=>({id:String(i),label:left,rect:(w,h)=>slot(i,w,h)})),
      onDrop(id,k){if (q.pairs[id][1]!==q.pairs[k][1]) {ctx.miss(q.no??'De to hører ikke sammen.');return false;}at[k]=0;move.done(k);ctx.say('');if (Object.keys(at).length===n) {move.end();ctx.ok();}return true;}});
    return {show(){for (let i=0;i<n;i++) at[i]??=0;move.end();ctx.clear();},end:()=>move.end(),resize:(w,h)=>move.place(w,h),step(dt){for (const k in at) at[k]=Math.min(1,at[k]+dt*4);},draw(c,w,h){
      backdrop(c,w,h,q.tint??'#22405e');const small=w<520,s=small?12.5:16.5;
      q.pairs.forEach(([left,right,pic],i)=>{const [x,y,W,H]=rect(i,w,h),[sx,sy,sw,sh]=slot(i,w,h),is=at[i]!==undefined;roundRect(c,x,y,W,H,16);c.fillStyle='#ffffff10';c.fill();const px=pic?Math.min(H*.86,W*.2):0;if (pic) picture(c,pic,x+px*.5+8,y+H/2,px*(q.zoom?.[i]??1));const room=W*.56-px-26,lines=wrap(left,Math.floor(room/(s*.52)));lines.forEach((line,k)=>label(c,line,x+px+16,y+H/2+(k-(lines.length-1)/2)*s*1.28,{size:s,weight:600,align:'left'}));
        roundRect(c,sx,sy,sw,sh,13);c.fillStyle=is?'#2a6b52':'#0b1f2cb8';c.fill();if (!is) {c.setLineDash([7,7]);c.lineWidth=2;c.strokeStyle='#ffffff55';c.stroke();c.setLineDash([]);}else {const words=wrap(right.replace(/<[^>]+>/g,''),Math.floor((sw-12)/(s*.56)));words.forEach((line,k)=>label(c,line,sx+sw/2,sy+sh/2+(k-(words.length-1)/2)*s*1.2,{size:s,weight:750,alpha:easeOut(at[i]),halo:false}));}});
    }};
  },
  sort(q,ctx) {
    let done=false;const field=sorting(ctx,{...q.sort,columns:q.columns??2,onHint:text=>text?ctx.miss(text):ctx.say(''),onDone(){done=true;ctx.ok();}});
    return {show(){field.all();ctx.clear();},end:()=>field.end(),resize:(w,h)=>field.place(w,h),step:dt=>field.step(dt),draw(c,w,h){backdrop(c,w,h,q.tint??'#26405a');field.draw(c,w,h);}};
  },
  pick(q,ctx) {
    const list=q.pick(ctx),right=[q.right].flat().map(String),found=new Set(),layer=spots(ctx,list,(id,b)=>{if (ctx.solved||found.has(id)) return;if (q.anyOf?.includes(id)) {if (!q.plain) b.dataset.ok='';ctx.ok();layer.lock?.();return;}if (!right.includes(String(id))) {b.dataset.no='';setTimeout(()=>delete b.dataset.no,900);ctx.miss(typeof q.no==='function'?q.no(id):q.no);return;}
      found.add(id);b.dataset.ok='';if (found.size===right.length) {ctx.ok();}else ctx.say(`${found.size} av ${right.length}`);});
    return {show(){if (!q.plain) for (const id of right) layer.get(id).dataset.ok='';},end:()=>layer.end(),resize:(w,h)=>layer.place(w,h)};
  },
  chips(q,ctx) {
    const {columns=2,items,fits}=q.chips,places=q.chips.spots(ctx),home=ctx.home={},move=carry(ctx,{label:q.chips.label??'Brikker',columns,chips:(q.chips.keep?items:shuffled(items)).map(([id,html])=>({id,html})),spots:places,
      onDrop(id,k){const answer=fits(id,k,home);if (answer!==true) {ctx.miss(answer);return false;}home[k]=id;move.done(k);ctx.say('');ctx.stage.wake();if (Object.keys(home).length===places.length) {move.end();ctx.ok();}return true;}});
    return {show(){for (const {id:k} of places) if (!home[k]) home[k]=items.find(([id])=>!Object.values(home).includes(id)&&fits(id,k,home)===true)?.[0];move.end();ctx.clear();ctx.stage.wake();},end:()=>move.end(),resize:(w,h)=>move.place(w,h)};
  },
  own(q,ctx) {
    const box=ctx.answer(`<textarea class="bk-open" rows="5" aria-label="Svaret ditt" placeholder="Skriv, eller si det høyt til noen."></textarea>${row('Sammenlikn med et godt svar','data-compare')}`);
    const compare=()=>{box.querySelector('.g-row')?.remove();const div=document.createElement('div');div.className='r2-learn';div.innerHTML=`<p>${q.open}</p>`;box.append(div);ctx.own();};
    on(box,'[data-compare]',compare);return {show:compare,free:true};
  }
};
const kindOf=q=>q.play?'play':q.open?'own':q.a?(q.right?'several':'choice'):q.rows?'rows':q.num?'number':q.code?'letters':q.order?'order':q.pairs?'pairs':q.sort?'sort':q.pick?'pick':'chips';

// ---------- The board ----------
function player(host,{onDone,onNext}) {
  const $=selector=>host.querySelector(selector),canvas=$('.bk canvas'),overlay=$('.bk-overlay'),slot=name=>host.querySelector(`[data-slot="${name}"]`);
  let parts=[],now=null,ctx=null,t=0;
  const stage=createStage(canvas,{},{
    resize:(w,h)=>{for (const p of parts) p.resize?.(w,h);},
    step(dt){t+=stage.reduced?0:dt;for (const p of parts) p.step?.(dt);},
    draw(c,w,h){c.fillStyle='#0a1b27';c.fillRect(0,0,w,h);for (const p of parts) p.draw?.(c,w,h);}
  });
  const fresh=(name,html)=>{const old=slot(name),box=old.cloneNode(false);box.innerHTML=html;old.replaceWith(box);return box;};
  function open(source,topic) {
    for (const p of parts) (p.end??p.leave)?.();parts=[];overlay.replaceChildren();delete overlay.dataset.solved;for (const flag of ['grab','tap']) delete canvas.dataset[flag];
    const q=now={...source,...source.make?.()};let judged=false,helped=false,tries=0;
    const say=text=>{$('.bk-say').textContent=text??'';};
    const first=ok=>{if (judged) return;judged=true;if (!helped) store.record(topic.id,ok);};
    const solved=()=>{ctx.solved=true;overlay.dataset.solved='';slot('controls').querySelector('.cy-tray')?.remove();store.done(q.id);say('');if (q.why) slot('why').innerHTML=`<div class="r2-learn"><p>${q.why}</p></div>`;$('[data-hint]').hidden=$('[data-show]').hidden=true;$('[data-again]').hidden=!source.make;$('[data-next]').toggleAttribute('data-ready',true);stage.wake();onDone?.(q);};
    ctx={
      stage,overlay,solved:false,typed:'',get t(){return t;},
      describe:text=>canvas.setAttribute('aria-label',text),say,
      controls:html=>fresh('controls',html),answer:html=>fresh('answer',html),clear(){fresh('controls','');},
      over(html,name){const box=document.createElement('div');box.className='r2-over '+name;box.innerHTML=html;overlay.append(box);return box;},
      ok(){if (ctx.solved) return;first(true);solved();},
      miss(text){first(false);tries++;say(text||'Prøv igjen.');$('[data-show]').hidden=false;},
      own(){solved();}
    };
    for (const name of ['controls','answer','why']) fresh(name,'');say('');
    $('.bk-q').innerHTML=q.q;$('.bk-level').dataset.level=q.level;$('.bk-level').setAttribute('aria-label',`Vanskelighetsgrad: ${levels[q.level]}`);
    const mark=$('.bk-mark'),paintMark=()=>{const is=store.marked(q.id);mark.textContent=is?'★':'☆';mark.setAttribute('aria-pressed',String(is));};paintMark();mark.onclick=()=>{store.mark(q.id);paintMark();onDone?.();};
    $('[data-hint]').hidden=!q.hint;$('[data-show]').hidden=true;$('[data-again]').hidden=true;$('[data-next]').removeAttribute('data-ready');
    ctx.describe(q.alt??'');if (q.art) load(stage,...q.art);if (q.pic) load(stage,q.pic);
    const base=q.scene?.(ctx)??{draw:q.draw?(c,w,h)=>q.draw(c,w,h,t,ctx):q.pic?(c,w,h)=>{backdrop(c,w,h,q.tint??'#1f4a55');picture(c,q.pic,w/2,h*.5+Math.sin(t*1.2)*5,Math.min(w,h)*(q.size??.62));}:undefined};
    const kind=kindOf(q),way=kind==='play'?{...q.play(ctx)}:kinds[kind](q,ctx);parts=[base,way];if (stage.width) for (const p of parts) p.resize?.(stage.width,stage.height);
    $('[data-hint]').onclick=()=>{if (!judged) helped=true;say(q.hint);};
    $('[data-show]').onclick=()=>{helped=true;judged=true;way.show?.();solved();};
    $('[data-again]').onclick=()=>{open(source,topic);$('.bk-q').focus({preventScroll:true});};
    store.see(q.id);stage.wake();
  }
  const at=event=>{const r=canvas.getBoundingClientRect();return [event.clientX-r.left,event.clientY-r.top];},each=(name,...args)=>{for (const p of parts) p.pointer?.[name]?.(...args);};
  canvas.addEventListener('pointerdown',event=>{if (event.button) return;if (parts.some(p=>p.pointer?.down)) canvas.setPointerCapture(event.pointerId);each('down',...at(event),event.pointerId);});
  canvas.addEventListener('pointermove',event=>each('move',...at(event),event.pointerId));canvas.addEventListener('pointerup',event=>each('up',...at(event),event.pointerId));canvas.addEventListener('pointercancel',event=>each('cancel',event.pointerId));
  canvas.addEventListener('keydown',event=>{for (const p of parts) if (p.key?.(event)) event.preventDefault();});
  $('[data-next]').onclick=()=>onNext();
  return {open,get now(){return now;},next:text=>{$('[data-next]').textContent=text??'';$('[data-next]').hidden=!text;},title:text=>{$('.bk-topic').textContent=text;},focus(){$('.bk-q').focus({preventScroll:true});},end(){for (const p of parts) (p.end??p.leave)?.();stage.dispose();}};
}

// ---------- One topic, with a numbered path ----------
export function mountBank(host,topic,questions,{api,section}) {
  host.innerHTML=lessonStyles+styles+bankPathHtml(questions,board).replace(/<div class="bank-foot">.*$/s,'');
  const strip=host.querySelector('.bank-groups'),order=questions.map(q=>q.id),dots=new Map([...host.querySelectorAll('[data-bank-open]')].map(b=>[b.dataset.bankOpen,b]));let now='';
  const refresh=()=>{
    order.forEach((id,i)=>{const b=dots.get(id),done=store.isDone(id),marked=store.marked(id);b.toggleAttribute('data-done',done);b.toggleAttribute('data-marked',marked);if (id===now) b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.setAttribute('aria-label',`Oppgave ${i+1}${done?', løst':''}${marked?', merket':''}`);});
    for (const g of strip.children) {g.toggleAttribute('data-now',!!g.querySelector('[aria-current]'));g.toggleAttribute('data-done',!g.querySelector('button:not([data-done])'));}
    const at=order.indexOf(now);for (const b of host.querySelectorAll('[data-bank-go]')) b.disabled=!order[at+Number(b.dataset.bankGo)];
  };
  const play=player(host,{onDone(){refresh();api.scored?.();},onNext:()=>go(order[order.indexOf(now)+1],true)});
  function go(id,user=false) {
    now=id;play.open(questions.find(q=>q.id===id),topic);play.next(order.at(-1)===id?'':'Neste oppgave');refresh();store.setLast(topic.id,id);api.setSection?.(id);
    const dot=dots.get(id),box=strip.getBoundingClientRect(),place=dot.getBoundingClientRect();strip.scrollTo({left:strip.scrollLeft+place.left-box.left-box.width/2+place.width/2,behavior:user?'smooth':'instant'});
    if (user) {play.focus();if (scrollY>host.offsetTop) scrollTo({top:0,behavior:'instant'});}
  }
  host.addEventListener('click',event=>{const dot=event.target.closest('[data-bank-open]'),step=event.target.closest('[data-bank-go]');if (dot) go(dot.dataset.bankOpen,true);else if (step) go(order[order.indexOf(now)+Number(step.dataset.bankGo)],true);});
  const start=[section,store.last(topic.id)].find(id=>order.includes(id))??order[0];go(start);
  return ()=>play.end();
}

// ---------- All topics mixed ----------
export function mountMixed(host,all,{api}) {
  host.innerHTML=lessonStyles+styles+board;let last=null;
  const play=player(host,{onDone:()=>api.scored?.(),onNext:next});
  function next() {
    // Exercises shown lately wait, and the same topic does not come twice in a row.
    const rest=new Set(store.seen.slice(-Math.min(40,Math.floor(all.length*.6))));let pool=all.filter(q=>!rest.has(q.id)&&q.topic!==last);if (!pool.length) pool=all.filter(q=>q.id!==play.now?.id);
    const fresh=pool.filter(q=>!store.isDone(q.id)),from=fresh.length&&Math.random()<.75?fresh:pool,q=from[Math.floor(Math.random()*from.length)];last=q.topic;
    play.open(q,q.topic);play.title(q.topic.title);play.next('Neste oppgave');play.focus();if (scrollY>host.offsetTop) scrollTo({top:0,behavior:'instant'});
  }
  next();return ()=>play.end();
}
