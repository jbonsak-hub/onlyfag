// The places quiz links to its live study list. The MapWiz reference retains its own glossary.
(() => {
 const search=document.getElementById('catalog-search'),count=document.getElementById('catalog-count'),empty=document.getElementById('catalog-empty');
 let sections=[...document.querySelectorAll('[data-catalog-topic]')].map(section=>({section,rows:[...section.querySelectorAll('tbody tr')]}));
 const labels={no:{title:'Kjente steder',intro:'Oppslagsliste med korte forklaringer.',search:'Finn et sted',placeholder:'Søk i navn og forklaringer',empty:'Ingen steder passer søket.',count:(shown,total)=>`${shown} av ${total} steder`,theme:'Bytt mellom lys og mørk modus'},en:{title:'Famous places',intro:'A reference list with short descriptions.',search:'Find a place',placeholder:'Search names and descriptions',empty:'No places match your search.',count:(shown,total)=>`${shown} of ${total} places`,theme:'Switch between light and dark mode'}};
 const quiz=document.documentElement.hasAttribute('data-places-list');
 const content=document.querySelector('#catalog-content'),nav=document.querySelector('.catalog-topics');
 const normalize=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase();
 function filter(){
  const term=normalize(search.value).trim();let shown=0,total=0;
  for(const {section,rows}of sections){let visible=0;for(const row of rows){total++;row.hidden=!!term&&!normalize(row.textContent).includes(term);if(!row.hidden){shown++;visible++;}}section.hidden=!visible;}
  const language=window.QuizLanguage?.language==='en'?'en':'no';count.textContent=labels[language].count(shown,total);empty.hidden=shown>0;
 }
 function applyLanguage(){
  const language=window.QuizLanguage?.language==='en'?'en':'no',copy=labels[language];
  if(quiz) {
   const en=language==='en';
   copy.intro=en?'Places and clues from the quiz.':'Steder og ledetråder fra quizen.';
   for(const a of document.querySelectorAll('.catalog-back')){
    a.href='stedsquiz.html';a.textContent=en?'← Places quiz':'← Stedsquiz';
   }
   if(window.JBDirectory?.bank)renderPlaces(JBDirectory.bank);
  }
  document.querySelectorAll('[data-catalog-label]').forEach(element=>element.textContent=copy[element.dataset.catalogLabel]);
  search.placeholder=copy.placeholder;document.title=copy.title+(quiz?' – Onlyfag':' – MapWiz – Onlyfag');
  document.querySelector('.quiz-page-theme').setAttribute('aria-label',copy.theme);filter();
 }
 function renderPlaces(bank) {
  const en=QuizLanguage.language==='en',tr=QuizLanguage.translate;
  const topics=new Map();
  // Group variants under a single name, even if several JB tasks use it.
  const places=new Map();
  for(const t of bank.items){
   if(!places.has(t.place))places.set(t.place,{name:tr(t.place),topic:t.type==='capitals'?'Hovedsteder':t.theme?'Flere temasteder':t.category,clues:[]});
   places.get(t.place).clues.push(tr(t.explanation));
  }
  const extra={'Flere temasteder':'More places by theme','Delstater i USA':'US states','Hovedsteder':'Capitals'};
  const collator=new Intl.Collator(en?'en':'nb');
  for(const entry of [...places.values()].sort((a,b)=>collator.compare(a.name,b.name))){
   if(!topics.has(entry.topic))topics.set(entry.topic,[]);
   topics.get(entry.topic).push(entry);
  }
  const add=(root,tag,text)=>{
   const el=document.createElement(tag);
   if(text)el.textContent=text;
   root.append(el);
   return el;
  };
  const body=document.createDocumentFragment(),links=document.createDocumentFragment();
  sections=[];
  for(const key of [...topics.keys()].sort((a,b)=>collator.compare(a,b))){
   const title=en?extra[key]||tr(key):key;
   const section=add(body,'section');
   section.className='catalog-topic';section.dataset.catalogTopic='';
   section.id=normalize(key).replace(/[^a-z -]/g,'').replaceAll(' ','-');
   add(links,'a',title).href='#'+section.id;
   add(section,'h2',title);
   const wrap=add(section,'div');wrap.className='catalog-table-wrap';
   const table=add(wrap,'table');table.className='places-table';
   const header=table.createTHead().insertRow();
   add(header,'th',en?'Place':'Sted');add(header,'th',en?'Clues':'Ledetråder');
   const tbody=table.createTBody();
   for(const {name,clues} of topics.get(key)){
    const row=tbody.insertRow();row.insertCell().textContent=name;
    const cell=row.insertCell();
    for(const text of clues)add(cell,'div',text);
   }
   sections.push({section,rows:[...tbody.rows]});
  }
  nav.replaceChildren(links);content.replaceChildren(body);
 }
 async function loadQuizList(){
  // Only load the full bank on the link from Kjente steder.
  content.dataset.noTranslate=nav.dataset.noTranslate='';
  content.replaceChildren();nav.replaceChildren();sections=[];
  const scripts=document.querySelector('#places-reference').content.querySelectorAll('script');
  await Promise.all([...scripts].map(script=>new Promise((resolve,reject)=>{
   const js=document.createElement('script');
   js.async=false;js.src=script.getAttribute('src');js.onload=resolve;js.onerror=reject;document.head.append(js);
  })));
  await JBDirectory.ready;
  if(!JBDirectory.bank)throw Error('JB catalog missing');
  applyLanguage();
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
 }
 const theme=document.querySelector('.quiz-page-theme');
 document.body.classList.toggle('dark-mode',document.documentElement.dataset.theme==='dark');
 theme.onclick=()=>{const dark=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=dark?'dark':'light';document.body.classList.toggle('dark-mode',dark);try{localStorage.setItem('geoDarkMode',dark?'1':'0');}catch(_){}};
 search.addEventListener('input',filter);
 addEventListener('quiz-language-change',()=>queueMicrotask(applyLanguage));
 if(quiz){
  search.disabled=true;count.textContent='…';
  loadQuizList().then(()=>{search.disabled=false;}).catch(()=>{
   count.textContent=QuizLanguage.language==='en'?'Could not load places. Reload the page.':'Kunne ikke hente stedene. Last siden på nytt.';
  });
 }else applyLanguage();
})();
