// One exercise at a time, with a numbered path through the themes of a topic.
const arrow=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

export function bankPathHtml(questions,cards) {
  const groups=[];
  questions.forEach((q,index)=>{
    if (groups.at(-1)?.title!==q.group) groups.push({title:q.group,items:[]});
    groups.at(-1).items.push(`<button type="button" data-bank-open="${q.id}">${index+1}</button>`);
  });
  return `<nav class="bank-path" aria-label="Oppgaver">
    <button type="button" class="bank-arrow" data-bank-go="-1" aria-label="Forrige oppgave">${arrow('M15 5 8 12l7 7')}</button>
    <div class="bank-groups">${groups.map(({title,items})=>`<div class="bank-group" role="group" aria-label="${title}"><span aria-hidden="true">${title}</span><div>${items.join('')}</div></div>`).join('')}</div>
    <button type="button" class="bank-arrow" data-bank-go="1" aria-label="Neste oppgave">${arrow('m9 5 7 7-7 7')}</button>
  </nav>
  <div id="question-list" class="question-list bank-step">${cards}</div>
  <div class="bank-foot"><button type="button" class="bank-next" data-bank-go="1">Neste oppgave</button></div>`;
}

export function mountBankPath(root,questions,{start,isDone,isMarked,onOpen}) {
  const strip=root.querySelector('.bank-groups'),dots=new Map([...root.querySelectorAll('[data-bank-open]')].map(b=>[b.dataset.bankOpen,b]));
  const arrows=[...root.querySelectorAll('[data-bank-go]')],foot=root.querySelector('.bank-next'),order=questions.map(q=>q.id);
  let now='';
  function refresh() {
    for (const [index,id] of order.entries()) {
      const b=dots.get(id),done=isDone(id),marked=isMarked(id);
      b.toggleAttribute('data-done',done);b.toggleAttribute('data-marked',marked);
      if (id===now) b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
      b.setAttribute('aria-label',`Oppgave ${index+1}${done?', løst':''}${marked?', merket':''}`);
    }
    for (const group of strip.children) {
      group.toggleAttribute('data-now',!!group.querySelector('[aria-current]'));
      group.toggleAttribute('data-done',!group.querySelector('button:not([data-done])'));
    }
    const at=order.indexOf(now);
    for (const b of arrows) b.disabled=!order[at+Number(b.dataset.bankGo)];
    foot.hidden=at===order.length-1;foot.toggleAttribute('data-ready',isDone(now));
  }
  function open(id,byUser=false) {
    now=id;
    for (const card of root.querySelectorAll('.q-card')) card.classList.toggle('q-now',card.dataset.question===id);
    const card=root.querySelector('.q-now');
    onOpen(id,card);refresh();
    const dot=dots.get(id),box=strip.getBoundingClientRect(),place=dot.getBoundingClientRect();
    strip.scrollTo({left:strip.scrollLeft+place.left-box.left-box.width/2+place.width/2,behavior:byUser?'smooth':'instant'});
    if (!byUser) return;
    const prompt=card.querySelector('.q-prompt')??card;
    prompt.tabIndex=-1;prompt.focus({preventScroll:true});
    if (root.getBoundingClientRect().top<0) root.scrollIntoView({block:'start',behavior:'instant'});
  }
  root.addEventListener('click',event=>{
    const dot=event.target.closest('[data-bank-open]'),go=event.target.closest('[data-bank-go]');
    if (dot) open(dot.dataset.bankOpen,true);
    else if (go) open(order[order.indexOf(now)+Number(go.dataset.bankGo)],true);
  });
  open(order.includes(start)?start:order[0]);
  return {refresh,open};
}
