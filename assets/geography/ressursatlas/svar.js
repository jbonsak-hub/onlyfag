import {safe,icon} from './ui.js';
import {notebook,answered,answerSheet,answerKey} from './svarlager.js';

const pencil=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16 17 3a2.8 2.8 0 0 1 4 4L8 20l-5 1Z M14 6l4 4M13 20h8"/></svg>`;
const notebookIcon=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="16" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4M11 8h6m-6 4h6m-6 4h3"/></svg>`;
export function reflections(host,sheet,popup,stories,goTo){
 const book=notebook();
 const top=document.createElement('button');
 top.className='rMine';top.dataset.notes='all';top.setAttribute('aria-label','Mine svar');
 top.innerHTML=notebookIcon+'<span>Mine svar</span><b></b>';
 host.querySelector('.kActions').prepend(top);
 let n=0,i=0,s,form;
 const entries=()=>stories[n].steps.map(z=>book.read(n,z));
 const message=a=>a.temporary?'Kun i denne fanen · last ned før du lukker':answered(a)?'Lagret i denne nettleseren':'Lagres i denne nettleseren';
 const field=large=>`<div class="rField">
  <textarea rows="${large?7:2}" aria-label="Mitt svar" placeholder="Skriv svaret ditt her …" spellcheck="true" autocomplete="off"></textarea>
  <div class="rLine"><span class="rStatus" role="status"></span>
  ${large?'':`<button data-notes="edit" title="Større skrivefelt" aria-label="Større skrivefelt">${icon('full',14)}</button>`}</div></div>`;
 function sync(a){
    const rows=entries(),count=rows.filter(answered).length;
    top.querySelector('b').textContent=count||'';
    top.title='Mine svar · '+count+' av '+stories[n].steps.length;
    form.querySelector('.rLabel').textContent=answered(a)?'Mitt svar':'Skriv svar';
    form.querySelector('.rDot').hidden=!a.temporary;
    form.classList.toggle('rWarn',!!a.temporary);
    form.querySelector('.rPeek').textContent=a.text.trim()||'';
    for(const parent of [form,sheet.querySelector('.rEditor')]){
      if(!parent?.querySelector('textarea'))continue;
      const ta=parent.querySelector('textarea'),msg=parent.querySelector('.rStatus');
      if(ta.value!==a.text)ta.value=a.text;
      if(msg.textContent!==message(a))msg.textContent=message(a);
      msg.classList.toggle('rWarn',!!a.temporary)
    }
    host.querySelectorAll('.kVote button').forEach((el,j)=>el.setAttribute('aria-pressed',s.choices[j]===a.choice));
    host.querySelectorAll('.kMeter i').forEach((el,k)=>el.classList.toggle('rDone',answered(rows[k])))
 }
 function previous(){
   return s.revisit?book.read(n,stories[n].steps[s.revisit-1]).text.trim():''
 }
 function mount(index,step){
    n=index;i=step;s=stories[n].steps[i];
    form=document.createElement('div');form.className='rResponse';
    form.innerHTML=field(false)+`<button class="rSmall" data-notes="edit">${pencil}<span class="rLabel"></span><span class="rPeek"></span><span class="rDot" hidden>Kun her</span>${icon('next',14)}</button>`;
    host.querySelector('.kQuestion').append(form);
    if(previous()){
      const compare=document.createElement('button');
      compare.dataset.notes='edit';compare.className='rCompare';
      compare.textContent='Se min første teori';
      host.querySelector('.kInner p').append(' ',compare)
    }
    sync(book.read(n,s))
 }
 function edit(){
    const a=book.read(n,s),before=previous();
    popup('Mitt svar',`<div class="rEditor">
    ${before?`<div class="rEarlier"><b>Min første teori</b><div class="rText">${safe(before)}</div></div>`:''}
    <div class="rQ">${safe(s.q)}</div>
    ${a.choice?`<p>Mitt valg · ${safe(a.choice)}</p>`:''}
    ${field(true)}<div class="rEnd"><button class="rPlain" data-notes="all">Alle svar</button><button class="primary" data-do="close">Ferdig</button></div></div>`,'rSheet');
    sync(a);
    const el=sheet.querySelector('textarea');el.focus();el.setSelectionRange(el.value.length,el.value.length)
 }
 function all(){
    const t=stories[n],rows=entries(),count=rows.filter(answered).length;
    const label=rows.some(a=>a.temporary)?'Nettleseren fikk ikke lagret alt. Last ned en kopi før du lukker fanen.':'Svarene lagres i denne nettleseren. Andre som bruker samme nettleserprofil, kan se dem. Svarene følger ikke med når du deler lenken.';
    popup('Mine svar',`<div class="rReview"><h3>${safe(t.title)}</h3>
    <div class="rTools"><b>${count} av ${rows.length} besvart</b><button data-notes="download" ${count?'':'disabled'}>Last ned svar</button></div>
    <p class="rInfo">${label}</p>
    ${t.steps.map((x,k)=>{
      const a=rows[k];
      if(!answered(a))return `<button class="rEmpty" data-notes="go" data-to="${k}">${k+1}. ${safe(x.title)}<span>Skriv svar →</span></button>`;
      return `<article><div class="rQ">${k+1}. ${safe(x.q)}</div>
      ${a.choice?`<div class="rChoice">Mitt valg · ${safe(a.choice)}</div>`:''}
      <div class="rText">${safe(a.text)}</div>
      <button class="rPlain" data-notes="go" data-to="${k}">Gå til steg ${k+1} →</button></article>`
    }).join('')}
    ${count?'<button class="rRemove" data-notes="ask">Slett svar i dette opplegget</button>':''}</div>`,'rReviewSheet')
 }
 function download(){
   const txt=answerSheet(stories[n],entries()),file=new Blob(['\uFEFF',txt],{type:'text/plain;charset=utf-8'});
   const a=document.createElement('a');a.download='OnlyFag-opplegg-'+(n+1)+'-mine-svar.txt';
   a.href=URL.createObjectURL(file);sheet.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 document.addEventListener('input',e=>{
   if(!s||!e.target.matches('#kurs .rField textarea,#sheet .rEditor textarea'))return;
   sync(book.edit(n,s,{text:e.target.value}))
 });
 document.addEventListener('click',e=>{
   const el=e.target.closest('[data-notes]');if(!el||!s)return;
   switch(el.dataset.notes){
    case 'edit':return edit();
    case 'all':return all();
    case 'download':return download();
    case 'go':sheet.close();goTo(n,+el.dataset.to);return;
    case 'ask':
      popup('Slette svarene?',`<div class="rEditor"><p>Alle dine svar i «${safe(stories[n].title)}» fjernes fra denne nettleseren. Dette kan ikke angres.</p><div class="rEnd"><button class="rPlain" data-notes="all">Avbryt</button><button class="rRemove" data-notes="clear">Slett svarene</button></div></div>`,'rSheet');return;
    case 'clear':{
      const failed=stories[n].steps.map(z=>book.edit(n,z,{text:'',choice:undefined})).some(a=>a.temporary);
      sheet.close();goTo(n,i);
      if(failed)popup('Lagring blokkert','<p>Nettleseren kunne ikke bekrefte sletting. Sjekk lagringsinnstillingene for dette nettstedet.</p>','rSheet');
    }
   }
 });
 window.addEventListener('storage',e=>{
   if(!s||host.hidden||e.key&&e.key!==answerKey(n,s))return;
   if(!document.activeElement.matches('.rField textarea'))sync(book.read(n,s))
 });
 return {mount,read:book.read,answered:(n,z)=>answered(book.read(n,z)),vote(j){
   const choice=s.choices[j];
   sync(book.edit(n,s,{choice:choice===book.read(n,s).choice?undefined:choice}))
 }}
}
