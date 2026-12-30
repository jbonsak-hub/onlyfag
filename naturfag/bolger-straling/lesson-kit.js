import {createStage,clamp} from './nucleon-engine.js?v=20261230-ko1';
import {lessonStyles} from './lesson-style.js?v=20261230-ko1';

// Keeps «karbon-14» and «50 000» on one line.
const whole=html=>html.replace(/<[^>]*>|([a-zæøå]{2})-(?=\d)|(\d) (?=\d{3}\b)/gi,(match,letters,digit)=>letters?letters+'\u2011':digit?digit+'\u00a0':match);

const pageHtml=(chapters,styles,name)=>`${lessonStyles}${styles}
<div class="r2" id="r2-lesson" data-lesson="${name}">
  <nav aria-label="Kapitler"><ol class="r2-path">${chapters.map(({id,nav},i)=>
    `<li><button type="button" data-chapter="${id}"><b>${i+1}</b><span>${nav}</span></button></li>`).join('')}</ol></nav>
  <div class="r2-board">
    <div class="r2-panel">
      <div class="r2-body">
        <h2 id="r2-title" tabindex="-1"></h2>
        <div id="r2-text"></div>
        <div class="r2-controls" id="r2-controls"></div>
        <div id="r2-task" aria-live="polite"></div>
        <div id="r2-learn" aria-live="polite"></div>
        <div id="r2-extra" aria-live="polite"></div>
      </div>
      <div class="r2-foot"><button type="button" class="secondary" id="r2-back">Forrige</button><button type="button" id="r2-forward">Neste</button></div>
    </div>
    <div class="r2-stage"><canvas id="r2-canvas" role="img" tabindex="0"></canvas><div id="r2-overlay"></div></div>
  </div>
</div>`;

function mountLesson(chapters,finished,root,api,{section}={}) {
  const lesson=root.querySelector('#r2-lesson'),q=id=>lesson.querySelector('#r2-'+id);
  const canvas=q('canvas'),board=lesson.querySelector('.r2-board'),overlay=q('overlay'),title=q('title'),forward=q('forward'),back=q('back');
  const slots=Object.fromEntries(['text','controls','task','learn','extra'].map(name=>[name,q(name)]));
  const links=[...lesson.querySelectorAll('[data-chapter]')];
  let index=-1,scene={draw(){}},snapshot=null,fade=0;

  const stage=createStage(canvas,api,{
    resize:(w,h)=>scene.resize?.(w,h),
    step(dt) {fade=Math.max(0,fade-dt*3);scene.step?.(dt);},
    draw(c,w,h) {
      scene.draw(c,w,h);
      if (snapshot&&fade>0) {c.save();c.globalAlpha=fade;c.drawImage(snapshot,0,0,w,h);c.restore();}
    }
  });

  function context(chapter) {
    let explanation='';
    const ctx={
      stage,api,overlay,
      describe:text=>canvas.setAttribute('aria-label',text),
      heading:text=>{title.textContent=text;},
      say:html=>{slots.text.innerHTML=whole(html);},
      // A new element each time, so listeners from earlier controls are gone.
      controls(html) {
        const fresh=slots.controls.cloneNode(false);fresh.innerHTML=html;
        slots.controls.replaceWith(fresh);return slots.controls=fresh;
      },
      over(html,className) {
        const box=document.createElement('div');box.className='r2-over '+className;box.innerHTML=html;overlay.append(box);return box;
      },
      // `correct` is one choice, or a list when several choices must be found. One task at a time. The second slot keeps a follow-up below the explanation.
      task(html,{slot='task',choices,correct,wide,row,onRight,onPart,wrong}={}) {
        const host=slots[slot];
        host.innerHTML=`<div class="r2-task"><i aria-hidden="true"></i><div>${whole(html)}</div>${choices?`<div class="r2-pick${wide?' wide':row?' row':''}">${choices.map((choice,i)=>`<button type="button" data-pick="${i}">${choice}</button>`).join('')}</div>`:''}<div class="r2-hint"></div></div>`;
        const box=host.firstElementChild,hint=box.querySelector('.r2-hint');
        const task={
          box,
          get done(){return box.hasAttribute('data-done');},
          complete(html) {box.setAttribute('data-done','');hint.textContent='';if (html) box.children[1].innerHTML=whole(html);},
          hint:text=>{hint.textContent=text;}
        };
        box.addEventListener('click',event=>{
          const button=event.target.closest('[data-pick]');
          if (!button||task.done) return;
          const choice=Number(button.dataset.pick),answers=[correct].flat(),all=[...box.querySelectorAll('[data-pick]')];
          const right=answers.includes(choice);
          button.dataset.result=right?'right':'wrong';
          if (!right) {task.hint(typeof wrong==='function'?wrong(choice):wrong||'Prøv igjen.');return;}
          if (answers.some(i=>all[i].dataset.result!=='right')) {task.hint(onPart?.(choice)??'');return;}
          all.forEach(b=>{b.disabled=b.dataset.result!=='right';});
          task.complete();onRight?.(choice);
        });
        return task;
      },
      // The explanation is waiting behind a small button until the task is solved.
      lesson(html) {
        explanation=whole(html);slots.extra.replaceChildren();
        slots.learn.innerHTML='<button type="button" class="r2-reveal">Vis forklaringen</button>';
        slots.learn.firstElementChild.addEventListener('click',()=>ctx.reveal());
      },
      reveal() {if (explanation) {slots.learn.innerHTML=`<div class="r2-learn">${explanation}</div>`;explanation='';}},
      explain(html) {slots.learn.innerHTML=`<div class="r2-learn">${whole(html)}</div>`;explanation='';},
      extra(node) {slots.extra.replaceChildren(node);},
      clear(...names) {for (const name of names) slots[name].replaceChildren();},
      finish() {
        const first=!finished.has(chapter.id);
        finished.add(chapter.id);marks();
        if (first) {forward.removeAttribute('data-ready');requestAnimationFrame(()=>forward.setAttribute('data-ready',''));}
      }
    };
    return ctx;
  }
  function marks() {
    links.forEach((button,i)=>{
      const id=button.dataset.chapter;
      button.toggleAttribute('data-done',finished.has(id));
      button.parentElement.toggleAttribute('data-reached',i>0&&finished.has(chapters[i-1].id));
      if (i===index) button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
      button.setAttribute('aria-label',`${i+1}. ${chapters[i].nav}${finished.has(id)?' (gjennomført)':''}`);
    });
  }
  function open(next,{focus=false,announce=true}={}) {
    if (next===index||next<0||next>=chapters.length) return;
    scene.leave?.();
    if (index>=0&&canvas.width) {
      snapshot=document.createElement('canvas');snapshot.width=canvas.width;snapshot.height=canvas.height;
      snapshot.getContext('2d').drawImage(canvas,0,0);fade=1;
    }
    index=next;
    const chapter=chapters[index];
    for (const slot of Object.values(slots)) slot.replaceChildren();
    overlay.replaceChildren();
    for (const flag of ['grab','tap']) delete canvas.dataset[flag];
    title.textContent=chapter.title;board.dataset.shown=chapter.id;delete board.dataset.steady;
    scene=chapter.mount(context(chapter));
    if (stage.width) scene.resize?.(stage.width,stage.height);
    back.hidden=index===0;
    forward.hidden=index===chapters.length-1;
    forward.removeAttribute('data-ready');
    marks();
    stage.wake();
    if (announce) api.setSection?.(chapter.id);
    if (focus) {
      title.focus({preventScroll:true});
      if (lesson.getBoundingClientRect().top<-20) lesson.scrollIntoView({block:'start',behavior:'instant'});
    }
  }

  links.forEach((button,i)=>button.addEventListener('click',()=>open(i)));
  back.addEventListener('click',()=>open(index-1,{focus:true}));
  forward.addEventListener('click',()=>open(index+1,{focus:true}));

  const place=event=>{const r=canvas.getBoundingClientRect();return [event.clientX-r.left,event.clientY-r.top];};
  canvas.addEventListener('pointerdown',event=>{
    if (event.button) return;
    const [x,y]=place(event);
    if (scene.pointer?.down) {canvas.setPointerCapture(event.pointerId);scene.pointer.down(x,y,event.pointerId);}
  });
  canvas.addEventListener('pointermove',event=>{const [x,y]=place(event);scene.pointer?.move?.(x,y,event.pointerId);scene.hover?.(x,y);});
  canvas.addEventListener('pointerup',event=>{const [x,y]=place(event);scene.pointer?.up?.(x,y,event.pointerId);});
  canvas.addEventListener('pointercancel',event=>scene.pointer?.cancel?.(event.pointerId));
  canvas.addEventListener('pointerleave',()=>scene.hover?.(-1,-1));
  canvas.addEventListener('wheel',event=>{const [x,y]=place(event);if (scene.pointer?.wheel?.(event,x,y)) event.preventDefault();},{passive:false});
  canvas.addEventListener('keydown',event=>{if (scene.key?.(event)) event.preventDefault();});

  open(clamp(chapters.findIndex(({id})=>id===section),0,chapters.length-1),{announce:false});
  return ()=>{scene.leave?.();stage.dispose();};
}

// A guided introduction: chapters that are opened one at a time. Finished
// chapters are remembered until the page is reloaded, like the question bank.
export function createLesson(chapters,{styles='',name=''}={}) {
  const finished=new Set();
  return {
    page:pageHtml(chapters,styles,name),sections:chapters.map(({id,title})=>({title,anchor:id})),
    animationControls:false,mount:(...args)=>mountLesson(chapters,finished,...args)
  };
}
