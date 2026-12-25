// One row per place. A question, a flag and a historical name can all
// refer to the same place, but their levels and topics belong to the tasks.
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const search=$('catalog-search'),level=$('catalog-level'),topicSelect=$('catalog-topic'),count=$('catalog-count');
  const content=$('catalog-content'),nav=document.querySelector('.catalog-topics');
  const quiz=document.documentElement.hasAttribute('data-places-list');
  const newest='Nye',historyTopic='Historiske riker og gamle navn';
  const themes={events:'Historiske hendelser',film:'Film og TV',sport:'Sport',oldnames:historyTopic,
    industry:'Næring og industri',mystery:'Gåter',records:'Rekorder',curiosities:'Kuriositeter'};
  const titleEN={'Trippelgrenser':'Tripoints','Alle':'All','Nye':'New','Søkeresultater':'Search results','Hovedsteder':'Capitals','Land og flagg':'Countries and flags',
    'Delstater i USA':'US states','Flere temasteder':'More places by theme','Historiske hendelser':'Historical events',
    'Film og TV':'Film and TV','Næring og industri':'Industry','Gåter':'Mysteries','Rekorder':'Records','Kuriositeter':'Curiosities'};
  const oldNames=new Map([['Burma','Myanmar'],['Konstantinopel','Istanbul'],['Persia','Iran'],
    ['Seylon','Sri Lanka'],['Siam','Thailand'],['Zaire','DR Kongo']]);
  const alsoKnownAs={
    'Istanbul':['Miklagard'],'Jerusalem':['Jorsal'],'Ho Chi Minh-byen':['Saigon'],'Mumbai':['Bombay'],
    'Trondheim':['Nidaros'],'St. Petersburg':['Leningrad'],'Volgograd':['Stalingrad'],'New York':['New Amsterdam'],
    'Sri Lanka':['Ceylon'],'Østersjøen':['Baltiske hav'],'Tanaelva':['Tana'],'Everest':['Mount Everest'],
    'Challengerdypet i Marianergropa':['Challengerdypet'],'Angkor Vat':['Angkor Wat']
  };
  // The same spelling can denote two distinct locations. Do not merge them.
  const distinct={'states:Georgia':['Georgia (USA)','Georgia (USA)'],'rivers:Jordan':['Jordanelva','Jordan River'],
    'capitals:Djibouti':['Djibouti by','Djibouti City'],'capitals:Luxemburg':['Luxemburg by','Luxembourg City']};
  const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const slug=s=>clean(s).replace(/[^a-z -]/g,'').replaceAll(' ','-');
  // These quiz prompts are questions. A glossary entry needs to make sense
  // without the original prompt (and without playing a round first).
  const descriptions={
    324:'Landet med verdens lengste kystlinje har kyst mot tre verdenshav.',
    326:'Med oversjøiske områder har landet flere tidssoner enn noe annet land.',
    327:'Verdens minst tettbefolkede selvstendige land har rundt to innbyggere per km².',
    329:'Nasjonalflagget består av to trekantede vimpler med en måne og en sol.',
    330:'Flagget viser en AK-47 og en hakke over en åpen bok.',
    331:'På flagget ser du et kart over øya og to olivengrener.',
    334:'USA kjøpte området av Russland i 1867 for 7,2 millioner dollar.',
    335:'Italias hovedstad omgir et helt annet land, Vatikanstaten.',
    336:'Indonesia, Malaysia og Brunei deler verdens tredje største øy.',
    337:'Slovakias hovedstad grenser til både Østerrike og Ungarn.',
    338:'Ekvator og nullmeridianen møtes her i Guineabukta. Øya finnes bare på kartet.',
    339:'To øyer i Beringstredet der det er under fire kilometer mellom USA og Russland.',
    343:'Punktet i havet lengst fra land. Nærmeste land ligger omtrent 2 688 km unna.',
    344:'Verdens lavestliggende strand ligger mer enn 400 meter under havnivå.',
    345:'Elva renner gjennom fire hovedsteder – Wien, Bratislava, Budapest og Beograd.',
    346:'Den blå og Den hvite Nilen møtes ved Sudans hovedstad.',
    347:'Bukt øst i Canada med verdens største forskjell mellom flo og fjære.',
    348:'Ved denne byen i Brasil renner mørkt vann fra Rio Negro side om side med brunt vann fra Solimões.',
    349:'Verdens største saltslette ligger i Bolivia og blir som et speil etter regn.',
    350:'Ørkenen nord i Chile er verdens tørreste utenfor polarområdene.',
    352:'Verdens lengste ferskvannssjø ligger i en riftdal i Øst-Afrika.',
    353:'Verdens største øy i en innsjø ligger i Huronsjøen i Canada.',
    354:'Vulkanen ved Napolibukta begravde Pompeii i år 79.',
    355:'Aske fra denne islandske vulkanen lammet europeisk flytrafikk i 2010.',
    356:'Nedslagskrater på Yucatán etter asteroiden som traff jorda for 66 millioner år siden.',
    357:'Byen i Chile ga navn til det kraftigste jordskjelvet som er målt, med styrke 9,5 i 1960.',
    359:'Fjellet på Hawaii er over 10 000 meter høyt målt fra foten på havbunnen.',
    361:'På klippen ved innseilingen til Middelhavet lever det ville berberaper.',
    367:'Havnebyen på Kolahalvøya er den største byen nord for polarsirkelen.',
    368:'Tempelområdet i Kambodsja er verdens største religiøse byggverk målt i areal.',
    369:'Her i Mexico ligger verdens største pyramide målt i volum.'
  };
  const params=new URLSearchParams(location.search);
  let active=!quiz&&params.get('filter')==='new'?newest:'',entries=[],en=false,ready=false;
  const tr=s=>QuizLanguage.translate(s);
  const topicTitle=s=>en?titleEN[s]||tr(s):s;
  function add(parent,tag,text){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    parent.append(el);
    return el;
  }
  function collect(){
    const {bank,themes:info}=JBDirectory,places=new Map();
    const source=quiz?bank.items:bank.targets;
    const names=new Set(source.map(t=>t.place));
    function entry(key,name){
      if(!places.has(key))places.set(key,{key,name,aliases:new Set(),facts:[]});
      return places.get(key);
    }
    function fact(place,topic,text,index,terms){
      place.facts.push({topic,text,index,description:clean(text),terms:clean(terms.join(' '))});
    }
    for(const t of source){
      const alias=t.type==='historical'&&oldNames.get(t.place);
      const label=alias&&names.has(alias)?alias:t.place;
      const custom=distinct[t.type+':'+label];
      const key=custom?.[0]||label;
      const name=custom?.[+en]||(label==='Angel falls'?'Angel Falls':
        en&&t.theme===322?'Canada–United States border':tr(label));
      const place=entry(key,name);
      const [,prompt]=JSON.parse(t.key),meta=info?.[t.key];
      if(label!==t.place)place.aliases.add(tr(t.place));
      let topic=t.type==='capitals'?'Hovedsteder':t.category,text=tr(t.explanation||'');
      if(t.type==='flags'){
        topic='Land og flagg';
        const capital=tr(t.country.capital);
        text=capital.includes('(')?capital:(en?'The capital is ':'Hovedstaden er ')+capital+'.';
      }else if(t.theme){
        topic=quiz?'Flere temasteder':themes[t.type]||'Flere temasteder';
        if(!quiz&&t.theme===322)text=en?'The world’s longest international land border, including the Alaska section.':'Verdens lengste landegrense er 8 891 km lang når grensa mot Alaska regnes med.';
        else if(!quiz&&!en&&descriptions[t.theme])text=descriptions[t.theme];
      }
      if(t.type==='borders')topic='Trippelgrenser';
      if(t.edited)text=tr(t.explanation);
      if(!topic||!text)continue;
      fact(place,topic,text,t.index,[t.place,prompt,t.explanation,meta?.answer,meta?.categoryLabel,t.country?.country]);
    }
    if(!quiz){
      // Keep the original glossary's subjects and extra reference terms.
      // Old names point to existing entries, never to a second table.
      const aliases=new Map([...oldNames,...Object.entries(alsoKnownAs).flatMap(([name,list])=>list.map(a=>[a,name]))]);
      for(const {place,category,explanation} of GEO_QUIZ_DATA.places){
        const keys=place==='Eufrat & Tigris'?['Eufrat','Tigris']:
          [place==='Jordan'?'Jordanelva':place==='Victoria'?'Victoriasjøen':aliases.get(place)||place];
        for(const key of keys){
          // Only these eight glossary terms don't have a JB record.
          if(!places.has(key)&&!['Korab','Margheritatoppen','Nimbafjellet','Puncak Jaya','Khumbu','Cabo Froward','Skogsfjordvatnet','Condom'].includes(key))continue;
          const row=entry(key,tr(key));
          const existing=row.facts.find(f=>f.topic===category);
          if(existing){
            existing.terms+=' '+clean([place,explanation,tr(explanation)].join(' '));
            continue;
          }
          fact(row,category,tr(explanation),null,[place,explanation]);
        }
      }
    }
    const collator=new Intl.Collator(en?'en':'nb');
    for(const p of places.values()){
      // Prefer the current name and its description over a previous name.
      if(p.aliases.size)p.facts.sort((a,b)=>Number(a.topic===historyTopic)-Number(b.topic===historyTopic));
      for(const a of alsoKnownAs[p.key]||[])p.aliases.add(tr(a));
      p.aliases.delete(p.name);
      p.match=clean([p.name,p.key,...p.aliases].join(' '));
    }
    entries=[...places.values()].sort((a,b)=>collator.compare(a.name,b.name));
  }
  function render(){
    const term=clean(search.value),buckets=new Map();
    let shown=0;
    for(const p of entries){
      const facts=p.facts.filter(f=>(!active||(active===newest?JBDirectory.bank.targets[f.index]?.slot>=PlaceStore.start:f.topic===active))&&
        (!level.value||JBDirectory.values[f.index]===level.value));
      if(!facts.length)continue;
      // Prefer a visible match to an alternate spelling or a hidden prompt.
      const match=term ? facts.find(f=>f.description.includes(term))||
        facts.find(f=>f.terms.includes(term))||(p.match.includes(term)?facts[0]:null) : facts[0];
      if(!match)continue;
      const topic=active||(!quiz&&term?'Søkeresultater':facts[0].topic);
      if(!buckets.has(topic))buckets.set(topic,[]);
      buckets.get(topic).push({p,match});
      shown++;
    }
    const body=document.createDocumentFragment();
    for(const topic of (active?[active]:!quiz&&term?['Søkeresultater']:topics())){
      const rows=buckets.get(topic);
      if(!rows)continue;
      if(term){
        const rank=p=>clean(p.name)===term?0:clean(p.name).startsWith(term)?1:p.match.includes(term)?2:3;
        rows.sort((a,b)=>rank(a.p)-rank(b.p));
      }
      const section=add(body,'section');
      section.id=slug(topic);section.className='catalog-topic';section.dataset.catalogTopic='';
      add(section,'h2',topicTitle(topic));
      const wrap=add(section,'div');wrap.className='catalog-table-wrap';
      const table=add(wrap,'table');table.className='places-table';
      const header=table.createTHead().insertRow();
      add(header,'th',en?'Place':'Sted');
      add(header,'th',quiz?(en?'Clues':'Ledetråder'):(en?'Description':'Forklaring'));
      const tbody=table.createTBody();
      for(const {p,match} of rows){
        const row=tbody.insertRow(),title=row.insertCell(),cell=row.insertCell();
        title.textContent=p.name;
        if(p.aliases.size)add(title,'small',[...p.aliases].join(' · '));
        if(quiz){for(const f of p.facts)add(cell,'div',f.text);}
        else cell.textContent=match.text;
      }
    }
    content.replaceChildren(body);
    topicSelect.value=active;
    for(const button of nav.querySelectorAll('button'))button.setAttribute('aria-pressed',String(active===button.value));
    const total=entries.length;
    count.textContent=(shown===total?total:shown+(en?' of ':' av ')+total)+(en?' places':' steder');
    $('catalog-empty').hidden=shown>0;
  }
  function topics(){
    const present=new Set(entries.flatMap(p=>p.facts.map(f=>f.topic)));
    return [...new Set([...GEO_QUIZ_DATA.places.map(t=>t.category),'Hovedsteder','Land og flagg','Delstater i USA',...present])].filter(k=>present.has(k));
  }
  function applyLanguage(){
    en=QuizLanguage.language==='en';
    const labels=en?{title:quiz?'Famous places':'Places',intro:quiz?'Places and clues from the quiz.':'A reference list with short descriptions.',search:'Find a place',empty:'No places match your search.'}:
      {title:quiz?'Kjente steder':'Steder',intro:quiz?'Steder og ledetråder fra quizen.':'Oppslagsliste med korte forklaringer.',search:'Finn et sted',empty:'Ingen steder passer søket.'};
    for(const el of document.querySelectorAll('[data-catalog-label]'))el.textContent=labels[el.dataset.catalogLabel];
    document.title=labels.title+(quiz?' – Onlyfag':' – MapWiz – Onlyfag');
    if(quiz)for(const a of document.querySelectorAll('.catalog-back')){
      a.href='stedsquiz.html';a.textContent=en?'← Places quiz':'← Stedsquiz';
    }
    search.placeholder=en?'Search names and descriptions':'Søk i navn og forklaringer';
    theme.setAttribute('aria-label',en?'Switch between light and dark mode':'Bytt mellom lys og mørk modus');
    if(!ready)return;
    const selected=level.value;
    level.replaceChildren();
    (en?['All levels','Normal','Difficult','Brutal']:['Alle nivåer','Normal','Vanskelig','Hjerterå']).forEach((name,i)=>level.add(new Option(name,i?String(i-1):'')));
    level.value=selected;level.hidden=quiz;level.setAttribute('aria-label',en?'Level':'Nivå');
    collect();
    topicSelect.hidden=false;topicSelect.replaceChildren();topicSelect.setAttribute('aria-label',en?'Topic':'Tema');
    nav.replaceChildren();nav.setAttribute('aria-label',en?'Topics':'Temaer');
    for(const topic of ['',...(quiz?[]:[newest]),...topics()]){
      topicSelect.add(new Option(topic?topicTitle(topic):(en?'All topics':'Alle temaer'),topic));
      const btn=add(nav,'button',topicTitle(topic||'Alle'));
      btn.type='button';btn.value=topic;btn.setAttribute('aria-controls','catalog-content');
      btn.onclick=()=>selectTopic(active===topic?'':topic);
    }
    render();
  }
  function selectTopic(topic){
    active=topic;
    const url=new URL(location.href);
    if(active===newest)url.searchParams.set('filter','new');else url.searchParams.delete('filter');
    url.hash='';history.replaceState(null,'',url);render();
  }
  topicSelect.onchange=()=>selectTopic(topicSelect.value);
  const theme=document.querySelector('.quiz-page-theme');
  document.body.classList.toggle('dark-mode',document.documentElement.dataset.theme==='dark');
  theme.onclick=()=>{
    const dark=document.documentElement.dataset.theme!=='dark';
    document.documentElement.dataset.theme=dark?'dark':'light';
    document.body.classList.toggle('dark-mode',dark);
    try{localStorage.setItem('geoDarkMode',dark?'1':'0');}catch{}
  };
  search.addEventListener('input',render);
  level.addEventListener('change',render);
  addEventListener('quiz-language-change',()=>queueMicrotask(applyLanguage));
  applyLanguage();
  (async()=>{
    await JBDirectory.ready;
    if(!JBDirectory.bank)throw Error('JB catalog missing');
    ready=true;applyLanguage();search.disabled=false;
    if(location.hash)$(location.hash.slice(1))?.scrollIntoView();
  })().catch(()=>{
    count.textContent=en?'Could not load places. Reload the page.':'Kunne ikke hente stedene. Last siden på nytt.';
  });
})();
