

(function(){
  const JVALUES=[100,200,300,400,500];

  function stableNoise(text){
    let h=2166136261;
    const s=String(text||"");
    for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
    return ((h>>>0)%1000)/1000;
  }

  function academicDifficulty(item){
    const q=String(item?.q||"").toLocaleLowerCase("nb-NO");
    const a=String(item?.a||"").toLocaleLowerCase("nb-NO");
    let s=1.2;
    if(/^(hva er|hva betyr|hva kalles|hvilken|hvilket|hvilke|hvor ligger|hvem|nev(n|n )|oppgi)\b/.test(q)) s-=0.35;
    if(/\b(forklar|hvorfor|hvordan)\b/.test(q)) s+=0.9;
    if(/\b(sammenlikn|sammenlign|drøft|vurder|analyser|vis sammenhengen|følg |knytt |begrunn)\b/.test(q)) s+=1.35;
    if(/\b(forskjell|konsekvens|årsaker|virkninger|påvirker|sammenheng|mekanisme|prosess)\b/.test(q)) s+=0.45;
    if(/\b(nevn tre|nevn fire|nevn fem|to viktigste|tre viktigste|flere årsaker)\b/.test(q)) s+=0.55;
    const qwords=q.split(/\s+/).filter(Boolean).length;
    const words=a.split(/\s+/).filter(Boolean).length;
    if(qwords>13)s+=0.22;if(qwords>22)s+=0.28;
    if(/,\s+og\s+|\bog hvilke\b|\bog hva\b|\bog hvorfor\b|\bog hvordan\b/.test(q))s+=0.42;
    if(words>14)s+=0.25;if(words>28)s+=0.35;if(words>45)s+=0.35;
    const advanced=[
      "radiometr","astenosf","slab pull","ridge push","momentmagnitude","subduksjon",
      "milanković","albedo","tilbakekobling","termohalin","dypvannsdannelse","coriolis",
      "ressursforbannelse","allmenningens tragedie","industriell treghet","konsekvensutredning",
      "ekspropriasjon","befolkningsmoment","forsørgerbyrde","gini","avhengighetsteori",
      "konvensjonsflyktning","remittering","marin grense","kvikkleire"
    ];
    advanced.forEach(k=>{if((q+" "+a).includes(k))s+=0.18;});
    return s+stableNoise(q)*0.18;
  }

  function tieredPick(pool,scoreFn=academicDifficulty){
    const clean=(pool||[]).filter(x=>x&&x.q&&x.a);
    if(!clean.length)return [];
    const sorted=clean.map(item=>({item,score:Number(scoreFn(item))||0}))
      .sort((x,y)=>x.score-y.score);
    const buckets=[[],[],[],[],[]];
    sorted.forEach((x,i)=>{
      const b=Math.min(4,Math.floor(i*5/sorted.length));
      buckets[b].push(x.item);
    });
    for(let i=0;i<5;i++){
      if(!buckets[i].length){
        let d=1;
        while(!buckets[i].length && d<5){
          if(i-d>=0&&buckets[i-d].length)buckets[i]=buckets[i-d].slice();
          else if(i+d<5&&buckets[i+d].length)buckets[i]=buckets[i+d].slice();
          d++;
        }
      }
    }
    const used=new Set();
    return buckets.map((bucket,i)=>{
      let options=shuffleArray(bucket).filter(x=>!used.has(x.q));
      if(!options.length)options=shuffleArray(bucket);
      const item=options[0];
      if(item)used.add(item.q);
      return {...item,value:JVALUES[i],difficulty:i+1};
    });
  }

  function innerColumn(item){
    if(item.__column)return item.__column;
    if(item.cat==="Jordas oppbygning")return "Jordas indre";
    if(item.cat==="Kontinentaldrift")return "Platedrift";
    if(item.cat==="Jordskjelv"||item.cat==="Tsunami")return "Jordskjelv og tsunami";
    if(item.cat==="Vulkanisme")return "Vulkaner";
    if(item.cat==="Bergarter og Norge")return "Bergarter og Norge";
    if(item.cat==="Platedrift"){
      const t=(item.q+" "+item.a).toLowerCase();
      if(/plategrense|subduks|diverger|konverger|transform|san andreas|himalaya|andes|marian|japan|dyphavsgrop|riftsone|havbunnsplate møter|to kontinenter kolliderer|to havbunnsplater/.test(t))return "Plategrenser";
      return "Platedrift";
    }
    return "Platedrift";
  }
  function outerColumn(item){
    if(item.__column)return item.__column;
    const m={
      "Grunnprosesser":"Grunnprosesser","Elver":"Elver","Istider":"Istider og isbreer","Isbreer":"Istider og isbreer",
      "Breerosjon":"Brelandformer","Breformer":"Brelandformer","Løsmasser":"Løsmasser og landheving","Landheving":"Løsmasser og landheving",
      "Skred":"Skred og landskapshistorie","Norgeshistorie":"Skred og landskapshistorie","Sammenheng":"Skred og landskapshistorie"
    };return m[item.cat]||"Grunnprosesser";
  }
  function resourceColumn(item){
    if(item.__column)return item.__column;
    const m={
      "Ressurser":"Ressurser og bærekraft","Næringer":"Næringer og endring","Lokalisering":"Lokalisering",
      "Energi":"Norske ressursnæringer","Jord og skog":"Norske ressursnæringer","Fiskeri":"Norske ressursnæringer",
      "Petroleum og mineraler":"Norske ressursnæringer","Arealbruk":"Arealbruk og lover","Konflikter":"Konflikter og makt"
    };return m[item.cat]||"Ressurser og bærekraft";
  }
  function demographyColumn(item){
    if(item.__column)return item.__column;
    const m={
      "Grunnlag":"Tall og modeller","Overgang":"Tall og modeller","Framskriving":"Tall og modeller",
      "Fruktbarhet":"Fruktbarhet og dødelighet","Dødelighet":"Fruktbarhet og dødelighet",
      "Struktur":"Struktur og Norge","Fordeling":"Struktur og Norge","Norge":"Struktur og Norge",
      "Levekår":"Levekår og utvikling","Utvikling":"Levekår og utvikling","Teorier":"Levekår og utvikling","Bærekraft":"Levekår og utvikling","Globalt":"Levekår og utvikling",
      "Migrasjon":"Migrasjon","Byer":"Byer og flukt","Flukt":"Byer og flukt"
    };
    if(m[item.cat])return m[item.cat];
    if(item.cat==="Sammenheng"){
      const t=(item.q+" "+item.a).toLowerCase();
      if(/migr|flytt|remitter|flukt/.test(t))return "Migrasjon";
      if(/by|urban/.test(t))return "Byer og flukt";
      return "Levekår og utvikling";
    }
    return "Tall og modeller";
  }

  function buildAcademicColumns(bank,names,router){
    return names.map(name=>{
      const pool=(bank||[]).filter(q=>router(q)===name);
      return {name,questions:tieredPick(pool,academicDifficulty),poolSize:pool.length};
    });
  }

  function dedupeQuestions(items){
    const seen=new Set();
    return (items||[]).filter(x=>{
      const key=String(x?.q||"").trim().toLocaleLowerCase("nb-NO");
      if(!key||seen.has(key))return false;
      seen.add(key);return true;
    });
  }
  function legacyFlat(categories){
    return (categories||[]).flatMap(c=>(c.questions||[]).map(q=>({...q,__column:c.name})));
  }
  function allSubjectQuestions(id){
    try{
      const generalLegacy=(jeopardyCategories.find(c=>c.id===id)?.questions||[]);
      const extra=(jeopardyExtraQuestions[id]||[]);
      if(id==="indre")return dedupeQuestions([...INNER_CONTROL_QUESTIONS,...legacyFlat(INNER_JEOPARDY_CATEGORIES),...generalLegacy,...extra]);
      if(id==="ytre")return dedupeQuestions([...OUTER_CORE_CONTROL_QUESTIONS,...legacyFlat(OUTER_JEOPARDY_CATEGORIES),...generalLegacy,...extra]);
      if(id==="klima")return dedupeQuestions([...WEATHER_JEOPARDY_CATEGORIES.flatMap(c=>c.questions.map(q=>({...q,cat:c.name}))),...generalLegacy,...extra]);
      if(id==="ressurser")return dedupeQuestions([...RESOURCE_CORE_CONTROL_QUESTIONS,...legacyFlat(RESOURCE_JEOPARDY_CATEGORIES),...generalLegacy,...extra]);
      if(id==="demografi")return dedupeQuestions([...DEMOGRAPHY_CORE_CONTROL_QUESTIONS,...legacyFlat(DEMOGRAPHY_JEOPARDY_CATEGORIES),...generalLegacy,...extra]);
    }catch(e){}
    return [];
  }

  // JB place columns use the published level of each target (jb-jeopardy.js).
  // Only authored and academic questions are rated by their wording.
  makeJeopardyQuestions=function(cat){
    if(["indre","ytre","klima","ressurser","demografi"].includes(cat.id)){
      return tieredPick(allSubjectQuestions(cat.id),academicDifficulty);
    }
    if(cat.id==="hovedsteder")return makeCapitalQuestions();
    if(cat.id==="flagg")return makeFlagQuestions();
    if(placeCategoryHeadings[cat.id])return makePlaceQuestions(cat.id,placeCategoryHeadings[cat.id]);
    const pool=[...(cat.questions||[]),...(jeopardyExtraQuestions[cat.id]||[])];
    return tieredPick(pool,academicDifficulty);
  };

  function buildBoardFromColumns(board,columns,openFn,usedClass){
    board.style.gridTemplateColumns=`repeat(${columns.length}, minmax(105px,1fr))`;
    board.innerHTML="";
    columns.forEach(cat=>{
      const h=document.createElement("div");h.className="jeopardy-category";h.textContent=cat.name;board.appendChild(h);
    });
    for(let row=0;row<5;row++){
      columns.forEach(cat=>{
        const q=cat.questions[row];
        const value=JVALUES[row];
        const b=document.createElement("button");
        b.className="jeopardy-cell jeopardy-value";
        b.textContent=String(value);
        if(q)b.addEventListener("click",()=>openFn(b,cat,q,value));
        else {b.disabled=true;b.textContent="—";}
        board.appendChild(b);
      });
    }
  }

  buildInnerJeopardyBoard=function(){
    const board=document.getElementById("inner-jeopardy-board");if(!board)return;
    const names=["Jordas indre","Platedrift","Plategrenser","Jordskjelv og tsunami","Vulkaner","Bergarter og Norge"];
    const bank=dedupeQuestions([...INNER_CONTROL_QUESTIONS,...legacyFlat(INNER_JEOPARDY_CATEGORIES)]);
    const active=buildAcademicColumns(bank,names,innerColumn);
    buildBoardFromColumns(board,active,openInnerJeopardyQuestion);
  };
  buildOuterJeopardyBoard=function(){
    const board=document.getElementById("outer-jeopardy-board");if(!board)return;
    const names=["Grunnprosesser","Elver","Istider og isbreer","Brelandformer","Løsmasser og landheving","Skred og landskapshistorie"];
    const bank=dedupeQuestions([...OUTER_CORE_CONTROL_QUESTIONS,...legacyFlat(OUTER_JEOPARDY_CATEGORIES)]);
    const active=buildAcademicColumns(bank,names,outerColumn);
    buildBoardFromColumns(board,active,openOuterJeopardyQuestion);
  };
  buildResourceJeopardyBoard=function(){
    const board=document.getElementById("resource-jeopardy-board");if(!board)return;
    const names=["Ressurser og bærekraft","Næringer og endring","Lokalisering","Norske ressursnæringer","Arealbruk og lover","Konflikter og makt"];
    const bank=dedupeQuestions([...RESOURCE_CORE_CONTROL_QUESTIONS,...legacyFlat(RESOURCE_JEOPARDY_CATEGORIES)]);
    const active=buildAcademicColumns(bank,names,resourceColumn);
    buildBoardFromColumns(board,active,openResourceJeopardyQuestion);
  };
  buildDemographyJeopardyBoard=function(){
    const board=document.getElementById("demography-jeopardy-board");if(!board)return;
    const names=["Tall og modeller","Fruktbarhet og dødelighet","Struktur og Norge","Levekår og utvikling","Migrasjon","Byer og flukt"];
    const bank=dedupeQuestions([...DEMOGRAPHY_CORE_CONTROL_QUESTIONS,...legacyFlat(DEMOGRAPHY_JEOPARDY_CATEGORIES)]);
    const active=buildAcademicColumns(bank,names,demographyColumn);
    buildBoardFromColumns(board,active,openDemographyJeopardyQuestion);
  };
  buildWeatherJeopardyBoard=function(){
    const board=document.getElementById("weather-jeopardy-board");if(!board)return;
    const active=WEATHER_JEOPARDY_CATEGORIES.map(cat=>({...cat,questions:tieredPick(cat.questions,academicDifficulty)}));
    board.style.gridTemplateColumns=`repeat(${active.length}, minmax(120px,1fr))`;
    board.innerHTML="";
    active.forEach(cat=>board.insertAdjacentHTML("beforeend",`<div class="jeopardy-category">${cat.name}</div>`));
    for(let r=0;r<5;r++){
      active.forEach((cat,c)=>{
        const q=cat.questions[r];if(!q)return;
        const payload=encodeURIComponent(JSON.stringify({...q,cat:cat.name,row:r,col:c}));
        board.insertAdjacentHTML("beforeend",`<button class="jeopardy-cell jeopardy-value" data-payload="${payload}" onclick="openWeatherJeopardyQuestion(this)">${q.value}</button>`);
      });
    }
  };

  function addDifficultyNote(id){
    const setup=document.getElementById(id);if(!setup||setup.querySelector(".jeopardy-random-note"))return;
    const p=document.createElement("p");p.className="fullscreen-note jeopardy-random-note";
    p.textContent="Nytt brett hver runde: spørsmål trekkes tilfeldig fra hele spørsmålsbanken, med enklere spørsmål på 100 og mer krevende spørsmål mot 500.";
    const header=setup.querySelector(".jeopardy-setup-header");
    if(header)header.appendChild(p);
  }
  ["inner-jeopardy-setup","outer-jeopardy-setup","resource-jeopardy-setup","demography-jeopardy-setup","weather-jeopardy-setup","jeopardy-setup"].forEach(addDifficultyNote);

  window.geoJeopardyDifficulty={
    academicDifficulty,
    tieredPick,
    counts:{
      inner:INNER_CONTROL_QUESTIONS.length,
      outer:OUTER_CORE_CONTROL_QUESTIONS.length,
      weather:WEATHER_JEOPARDY_CATEGORIES.reduce((n,c)=>n+c.questions.length,0),
      resources:RESOURCE_CORE_CONTROL_QUESTIONS.length,
      demography:DEMOGRAPHY_CORE_CONTROL_QUESTIONS.length
    }
  };
})();
