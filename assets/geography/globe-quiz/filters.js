import {createPractice} from './practice.js?v=7ea1250f7a71';
import {localCatalog} from './online.js?v=g41-446f283c';

const groups=[
  ['areas','Verdensdeler',[
    ['EU','Europa'],['AS','Asia'],['AF','Afrika'],['OC','Oseania'],
    ['NA','Nord-Amerika'],['SA','Sør-Amerika']
  ]],
  ['topics','Temaer',[
    ['countries','Land'],['cities','Byer'],['nature','Naturgeografi'],
    ['sights','Severdigheter'],['regions','Områder'],['trivia','Kuriosa']
  ]]
];

// Reuse the geography dialog, including its native Escape and outside click.
export function setupFilters(info,options,start,getQuiz,refresh) {
  const menu=options.querySelector('#globe-filters');
  const layers=options.querySelector('#globe-layers');
  const toggle=options.querySelector('#globe-filter-toggle');
  const heading=info.querySelector('h2');
  const back=document.createElement('button');
  back.type='button';
  back.id='globe-filter-back';
  back.setAttribute('aria-label','Tilbake til kartlag');
  back.append(toggle.querySelector('svg').cloneNode(true));
  back.hidden=true;
  heading.before(back);

  menu.innerHTML='<div class="filter-columns">'+groups.map(([key,title,entries])=>`
    <div role="group" aria-label="${title}" class="filter-group">
      <label class="filter-all"><input type="checkbox" data-all="${key}" aria-label="Alle ${title.toLowerCase()}" autocomplete="off" checked>Alle</label>
      ${entries.map(([value,label])=>`<label><input type="checkbox" name="${key}" value="${value}" autocomplete="off" checked>${label}</label>`).join('')}
    </div>`).join('')+`
    </div>
    <label class="filter-view"><input type="checkbox" id="globe-visible-only" autocomplete="off">Kun synlig kartutsnitt</label>
    <div class="filter-actions">
      <span role="status"></span>
      <button type="button" id="globe-filter-play">Start quiz</button>
    </div>`;
  const visible=menu.querySelector('#globe-visible-only');
  const play=menu.querySelector('#globe-filter-play');
  const note=menu.querySelector('[role=status]');
  const boxes=groups.map(([key])=>({
    key,all:menu.querySelector('[data-all='+key+']'),items:[...menu.querySelectorAll('[name='+key+']')]
  }));
  let selected,filtered=false,catalog,loading,problem='',title,deck;

  function sync(){
    const quiz=getQuiz();
    const active=quiz?.active;
    const trying=filtered||quiz?.practice;
    if(!trying)problem='';
    const blocked=!active && !filtered && options.querySelector('#globe-names').checked;
    play.textContent=active?'Fortsett':'Start quiz';
    play.disabled=!!problem||(!active && start.disabled);
    note.textContent=problem || (blocked?'Slå av landsnavn':'');
  }
  function apply(){
    const quiz=getQuiz();
    const needsPool=filtered||quiz?.playing;
    deck=null;
    problem='';
    if(needsPool){
      if(!selected.areas.length)problem='Velg en verdensdel';
      else if(!selected.topics.length)problem='Velg et tema';
      else if(!catalog){
        problem='Henter steder …';
        if(!loading){
          loading=localCatalog().then(data=>{
            catalog=data;
            if(filtered||getQuiz()?.practice)apply(); // The selection may have changed while loading.
          },()=>{
            if(problem==='Henter steder …'){
              problem='Velg på nytt';
              getQuiz()?.changePractice(null,problem);
              refresh();
            }
          }).finally(()=>{loading=null;});
        }
      }else{
        deck=createPractice(catalog,selected);
        if(!deck)problem='Ingen treff';
      }
    }
    if(quiz?.playing)quiz.changePractice(deck,problem);
    refresh();
  }
  menu.addEventListener('change',event=>{
    selected={visibleOnly:visible.checked};
    filtered=visible.checked;
    for(const {key,all,items} of boxes){
      if(event.target===all)for(const item of items)item.checked=all.checked;
      const values=items.filter(item=>item.checked).map(item=>item.value);
      all.checked=values.length===items.length;
      all.indeterminate=!all.checked && values.length>0;
      // The world selection still includes the open seas and polar regions.
      if(key==='areas' && all.checked)values.push('AN','XX');
      selected[key]=values;
      if(!all.checked)filtered=true;
    }
    apply();
  });

  function show(){
    title=heading.textContent;
    heading.textContent='Quiz';
    toggle.setAttribute('aria-expanded','true');
    layers.hidden=true;
    menu.hidden=back.hidden=false;
    info.scrollTop=0;
    sync();
    back.focus({preventScroll:true});
  }
  function hide(){
    if(menu.hidden)return;
    heading.textContent=title;
    toggle.setAttribute('aria-expanded','false');
    menu.hidden=back.hidden=true;
    layers.hidden=false;
    info.scrollTop=0;
    if(info.open)toggle.focus({preventScroll:true});
  }
  back.onclick=hide;
  info.addEventListener('close',hide);
  play.onclick=()=>{
    info.close();
    if(!getQuiz()?.active)start.click();
  };
  return {
    show,sync,
    get filtered(){return filtered;},
    get ready(){return !!deck;},
    get session(){return filtered ? deck : null;}
  };
}
