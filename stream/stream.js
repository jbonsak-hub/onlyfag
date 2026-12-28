'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const paths = {
  compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-3 6-6 3 3-6z"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.3"/>',
  checkCircle:'<circle cx="12" cy="12" r="9.5"/><path d="m7.5 12 3 3 6-6"/>',
  check:'<path d="m5 12 4.5 4.5L20 6"/>',
  save:'<path d="M5.5 20.5V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v15.5L12 16z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
  rows:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3"/>',
  sort:'<path d="M8 4v16m-4-4 4 4 4-4M16 20V4m-4 4 4-4 4 4"/>',
  down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',plus:'<path d="M4 12h16M12 4v16"/>',
  shuffle:'<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.2 5-3.6M14 9c1.5-2 2-3 5-3h2m-3-3 3 3-3 3"/>',
  sliders:'<path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
  star:'<path d="m12 2 3 6.5 7 .9-5.1 5 .9 7L12 18l-6 3.4 1-7-5-5 7-1z"/>',
  play:'<path d="m6 4 14 8-14 8z" fill="currentColor"/>',
  link:'<path d="M9 15l6-6M7 11l-2 2a4.3 4.3 0 0 0 6 6l2-2M11 7l2-2a4.3 4.3 0 0 1 6 6l-2 2"/>',
  arrow:'<path d="M6 18 18 6M7 6h11v11"/>',
  film:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 4v16M18 4v16M2 9h4m12 0h4M2 15h4m12 0h4"/>'
};
function icon(key){return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${paths[key]}</svg>`}
$$('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
function html(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function ext(url,label,css=''){
  return /^https:\/\//.test(url)?`<a class="${css}" href="${html(url)}" rel="noopener noreferrer" target="_blank">${label}</a>`:'';
}
const P={
  nfx:['Netflix',207360008],mxx:['HBO Max',332884837],dnp:['Disney+',313118777],
  prv:['Prime Video',322992749],atp:['Apple TV',357333613],vip:['Viaplay',914018],
  nrk:['NRK TV',202044312],st2:['TV 2 Play',249552075],sst:['SkyShowtime',330520548],
  str:['Strim',244594337],mbi:['MUBI',164970114],bbo:['BritBox',340824362],
  fmt:['Filmoteket',251078938],cnt:['Cineasterna',316668850],ptv:['Pluto TV',312204955],
  cru:['Crunchyroll',324213205],hay:['Hayu',301318462],cts:['Curiosity Stream',48600036],
  snx:['Sun NXT',138047862],hoc:['Hoichoi',141253805]
};
const providers=Object.keys(P);
const genres={act:'Action og eventyr',ani:'Animasjon',doc:'Dokumentar',drm:'Drama',eur:'Europeisk',fml:'Familie',fnt:'Fantasy',hst:'Historie',cmy:'Komedie',war:'Krig',crm:'Krim',msc:'Musikk',rly:'Reality',rma:'Romantikk',scf:'Sci-fi',hrr:'Skrekk',spt:'Sport',trl:'Thriller',wsn:'Western'};
const prizes={any:'Minst én pris',oscar:'Oscar-vinner',nom:'Oscar-nominert',best:'Beste film – Oscar',bestNom:'Nominert til beste film',1:'Primetime Emmy',2:'Golden Globe',4:'BAFTA',8:'Gullpalmen',16:'Filmfare'};
const modes={sub:'Abonnement',free:'Gratis',ads:'Gratis med reklame',lib:'Bibliotek'};
const topics={bollywood:'Bollywood',hi:'Hindi',ta:'Tamil',ml:'Malayalam',south:'Sørindisk film','ko-film':'Koreansk film','ko-tv':'Koreanske serier'};
const lists={en:'Bare i engelske lister',nb:'Bare i norske lister',both:'I begge språkversjoner'};
const sorts={pop:'Populært nå',score:'Høyest IMDb',low:'Lavest IMDb',votes:'Flest IMDb-stemmer',weighted:'Vektet IMDb',new:'Nyeste først',old:'Eldste først',added:'Nylig tilgjengelig',leaving:'Utgår snart',short:'Kortest først',long:'Lengst først',wins:'Flest Oscar-priser',noms:'Flest nominasjoner (Oscar)',tm:'Høyest TMDB',az:'Tittel A–Å',za:'Tittel Å–A'};
const menus={g:'Sjanger',y:'År',s:'IMDb',w:'Priser',l:'Språk',more:'Flere filtre',p:'Strømmetjenester'};
const groups={p:['p'],g:['g'],y:['from','to'],s:['min','max','votes'],w:['w'],l:['l','audio','sub','nf','topic'],more:['c','runtime','age','mode','hide','extra','expires']};
const nowYear=new Date().getFullYear(), nfHelp='https://help.netflix.com/nb/node/117967';
const fmt=new Intl.NumberFormat('nb-NO'), collator=new Intl.Collator('nb',{sensitivity:'base',numeric:true});
const regionNames=new Intl.DisplayNames(['nb'],{type:'region'}), languageNames=new Intl.DisplayNames(['nb'],{type:'language'});
function lang(k){try{return k==='no'?'Norsk':(languageNames.of(k)||k).replace(/^./u,c=>c.toUpperCase())}catch{return k}}
function country(k){try{return regionNames.of(k)||k}catch{return k}}
function day(date){return new Date(date).toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'})}
const soon=day(Date.now()+30*86400000);
function readable(s){return new Date(s).toLocaleDateString('nb-NO',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Oslo'})}
function minutes(n){return n>=60?Math.floor(n/60)+' t'+(n%60?' '+n%60+' min':''):n+' min'}
function rating(n){return n?`<span class="rating" title="IMDb ${n} av 10">${icon('star')}${n.toFixed(1).replace('.',',')}</span>`:''}
function load(key,def){try{return JSON.parse(localStorage.getItem('of-stream-'+key))??def}catch{return def}}
function store(key,value){try{localStorage.setItem('of-stream-'+key,JSON.stringify(value))}catch{message('Lagring er blokkert i denne nettleseren')}}
function blank(){return {q:'',tab:'all',type:'all',sort:'pop',p:[],g:[],from:'',to:'',min:'',max:'',votes:'',w:'',l:'',audio:'',sub:'',nf:'',topic:'',c:'',runtime:'',age:'',mode:'',hide:'',extra:'',expires:''}}
function readState(){
  const params=new URLSearchParams(location.search), state=blank();
  for(const key of Object.keys(state)){
    if(!params.has(key))continue;
    const v=params.get(key).slice(0,160);
    state[key]=Array.isArray(state[key])?v.split(',').filter(k=>Object.hasOwn(key==='p'?P:genres,k)):v;
  }
  if(!Object.hasOwn(sorts,state.sort))state.sort='pop';
  if(!['all','list','seen'].includes(state.tab))state.tab='all';
  if(!['all','film','serie'].includes(state.type))state.type='all';
  if(!params.has('p')&&!location.search&&!location.hash)state.p=load('services',[]).filter(k=>P[k]);
  return state;
}
let f=readState(),view=load('view','grid'),draft,menu,ready=false,edition,loadProblem='',rows=[],matches=[],byId=new Map(),visible=0;
const book={list:new Map(load('list',[])),seen:new Map(load('seen',[]))};
const drawer=$('#drawer'),detail=$('#detail');
function writeState(){
  const params=new URLSearchParams(),d=blank();
  for(const [k,v] of Object.entries(f))if(String(v)!==String(d[k]))params.set(k,String(v));
  history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);
}
function norm(s){return s.toLocaleLowerCase('nb').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/æ/g,'ae').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function titleType(item){return item.id[1]==='s'?'Serie':'Film'}
function extra(item){return item.id.startsWith('x')}
function prepare(item){
  item.g??=[];item.c??=[];item.alt??=[];item.w??=[0,0,0,0];item.dir??=[];item.actors??=[];
  item.keys=providers.filter(k=>item.o[k]&&(!item.o[k].until||item.o[k].until>Date.now()/1000));
  item.pop=item.rank?1000000-item.rank:Math.log10((item.v||0)+1)+Math.min(3,Math.max(0,(item.y-nowYear+10)/3))+(item.s||0)/20;
  item.weighted=((item.s||0)*(item.v||0)+6.5*10000)/((item.v||0)+10000);
  return item;
}
function terms(item){
  return item.search??=norm([item.t,...item.alt,...item.dir,...item.actors,item.i,...(item.nf?.[1]||[]).map(t=>topics[t])].join(' '));
}
function won([wins,noms,best,mask],key){
  if(!key)return true;
  if(key==='any')return wins||mask;
  if(key==='oscar')return wins;
  if(key==='nom')return noms;
  if(key==='best')return best===2;
  if(key==='bestNom')return best;
  return mask&Number(key);
}
function qualifying(item,s){
  return item.keys.filter(k=>{
    if((s.nf||s.topic)&&k!=='nfx')return false;
    const offer=item.o[k];
    return (!s.p.length||s.p.includes(k))&&(!s.mode||(offer.m||'sub')===s.mode)
      &&(!s.audio||offer.a?.includes(s.audio))&&(!s.sub||offer.s?.includes(s.sub))
      &&(!s.expires||offer.e&&offer.e<=soon);
  });
}
function ageValue(x){return ['A','Alle','AL','U','G','TV-Y'].includes(x)?0:parseInt(x,10)}
function select(s){
  const words=norm(s.q).split(' ').filter(Boolean);
  const include=s.extra||s.nf||s.topic||words.length||s.tab!=='all';
  const needOffers=s.p.length||s.mode||s.audio||s.sub||s.expires;
  return rows.filter(x=>{
    if(s.tab!=='all'&&!book[s.tab].has(x.id))return false;
    if(s.hide&&s.tab!=='seen'&&book.seen.has(x.id))return false;
    if(extra(x)&&!include||!x.keys.length&&s.tab==='all')return false;
    if(s.type!=='all'&&titleType(x).toLowerCase()!==s.type)return false;
    if(s.from&&!(x.y>=+s.from)||s.to&&!(x.y<=+s.to)||s.min&&!(x.s>=+s.min)||s.max&&!(x.s<=+s.max)||s.votes&&!(x.v>=+s.votes))return false;
    if(s.g.length&&!s.g.some(k=>x.g.includes(k))||!won(x.w,s.w))return false;
    if(s.c&&!x.c.includes(s.c)||s.l&&s.l!==x.l||s.age&&!(ageValue(x.age)<=+s.age)||s.runtime&&!(x.r>0&&x.r<=+s.runtime))return false;
    if(s.topic&&!x.nf?.[1].includes(s.topic)||s.nf&&x.nf?.[0]!==s.nf)return false;
    if((s.topic||s.nf)&&s.p.length&&!s.p.includes('nfx'))return false;
    if(needOffers&&!qualifying(x,s).length)return false;
    return !words.length||words.every(w=>terms(x).includes(w));
  });
}
function sortMatches(){
  const title=(a,b)=>collator.compare(a.t,b.t);
  const key=f.sort;
  if(key==='added'||key==='leaving'){
    for(const x of matches){
      const dates=qualifying(x,f).map(k=>x.o[k][key==='added'?'f':'e']).filter(Boolean).sort();
      x.when=key==='added'?dates.at(-1):dates[0];
    }
  }
  const cmp={
    pop:(a,b)=>b.pop-a.pop,score:(a,b)=>(b.s||0)-(a.s||0),low:(a,b)=>(a.s||11)-(b.s||11),
    weighted:(a,b)=>(b.s?b.weighted:0)-(a.s?a.weighted:0),votes:(a,b)=>(b.v||0)-(a.v||0),
    tm:(a,b)=>(b.tm||0)-(a.tm||0),wins:(a,b)=>b.w[0]-a.w[0],noms:(a,b)=>b.w[1]-a.w[1],
    new:(a,b)=>(b.y||0)-(a.y||0)||(b.date||'').localeCompare(a.date||''),
    old:(a,b)=>(a.y||9999)-(b.y||9999)||(a.date||'z').localeCompare(b.date||'z'),
    short:(a,b)=>(a.r||9999)-(b.r||9999),long:(a,b)=>(b.r||0)-(a.r||0),
    added:(a,b)=>(b.when||'').localeCompare(a.when||''),leaving:(a,b)=>(a.when||'z').localeCompare(b.when||'z'),
    az:title,za:(a,b)=>title(b,a)
  }[key];
  const q=norm(f.q);
  if(q)for(const x of matches)x.exact=[x.t,...x.alt].some(t=>norm(t)===q);
  matches.sort((a,b)=>(q&&key==='pop'&&Number(b.exact)-Number(a.exact))||Number(extra(a))-Number(extra(b))||cmp(a,b)||(b.v||0)-(a.v||0)||title(a,b));
}
function logo(k){
  const [name,id]=P[k];
  return `<span class="logo" title="${name}"><span>${name.slice(0,2)}</span><img src="https://images.justwatch.com/icon/${id}/s100" alt="" decoding="async"></span>`;
}
function poster(x,eager=false){
  const url=x.p?'https://images.justwatch.com/poster/'+x.p+'/s332':x.art||(x.i?'https://images.metahub.space/poster/small/'+x.i+'/img':'');
  return `<span class="noPoster">${icon('film')}${html(x.t)}</span>`+(url?`<img class="cover" alt="" src="${html(url)}" decoding="async" loading="${eager?'eager':'lazy'}" referrerpolicy="no-referrer">`:'');
}
document.addEventListener('error',e=>{
  const img=e.target;
  if(img.tagName!=='IMG')return;
  const item=byId.get(img.closest('[data-id]')?.dataset.id);
  if(img.classList.contains('cover')&&item?.i&&!img.src.includes('metahub.space')){
    img.src='https://images.metahub.space/poster/small/'+item.i+'/img';
  }else img.remove();
},true);
function saveButton(x){
  const has=book.list.has(x.id), label=(has?'Fjern fra':'Legg til i')+' Min liste';
  return `<button class="save" data-book="list" aria-pressed="${has}" aria-label="${label} – ${html(x.t)}" title="${label}">${icon('save')}</button>`;
}
function special(x){
  if(!x.keys.length)return 'Ikke lenger i utvalget';
  if(extra(x))return 'Netflix-tips · sjekk tilgang';
  if((f.sort==='added'||f.sort==='leaving')&&x.when)return (f.sort==='added'?'Fra ':'Til ')+readable(x.when);
  if(f.sort==='votes')return fmt.format(x.v||0)+' stemmer';
  if(f.sort==='tm'&&x.tm)return 'TMDB '+x.tm.toFixed(1).replace('.',',');
  if(f.sort==='weighted'&&x.s)return 'Vektet '+x.weighted.toFixed(2).replace('.',',');
  if((f.w||['wins','noms'].includes(f.sort))&&x.w[1])return x.w[0]+' Oscar-priser · '+x.w[1]+' nom.';
  if(x.nf?.[0]==='en')return 'Netflix · engelsk liste';
  return '';
}
function tile(x,idx){
  const keys=qualifying(x,f),show=keys.slice(0,3),note=special(x);
  const logos=`<span class="logos" aria-label="${keys.map(k=>P[k][0]).join(', ')}">${show.map(logo).join('')}${keys.length>3?'<span class="others">+'+(keys.length-3)+'</span>':''}</span>`;
  const summary=[x.y,titleType(x),x.r?minutes(x.r)+(titleType(x)==='Serie'?' / ep.':''):null].filter(Boolean).join(' · ');
  return `<article class="tile" data-id="${x.id}"><button class="open" title="${html(x.t)}" aria-label="${html(x.t)} ${x.y||''}, vis detaljer">
  <span class="art">${poster(x,idx<8)}${view==='grid'?logos:''}</span>
  <span class="desc"><span class="titlerow"><strong>${html(x.t)}</strong>${rating(x.s)}</span>
  <span class="sub">${summary}</span>${note?'<span class="smallnote">'+html(note)+'</span>':''}
  ${view==='rows'?'<span class="cast">'+html(x.g.map(k=>genres[k]).join(' · '))+' &nbsp; '+html(x.actors.slice(0,3).join(', '))+'</span>'+logos:''}</span></button>
  ${saveButton(x)}${book.seen.has(x.id)?'<span class="seen" title="Sett">'+icon('check')+'</span>':''}</article>`;
}
function append(count=48){
  const end=Math.min(matches.length,visible+count);
  $('#items').insertAdjacentHTML('beforeend',matches.slice(visible,end).map((x,i)=>tile(x,visible+i)).join(''));
  visible=end;
  $('#more').hidden=visible>=matches.length;
  $('#more').textContent='Vis flere ('+fmt.format(matches.length-visible)+')';
}
function controls(){
  $('#services').innerHTML=`<button data-p="all" class="all" aria-pressed="${!f.p.length}">${icon('grid')}Alle</button>`+
    providers.slice(0,9).map(k=>`<button data-p="${k}" aria-label="${P[k][0]}" aria-pressed="${f.p.includes(k)}">${logo(k)}<span class="name">${P[k][0]}</span></button>`).join('')+
    `<button class="rest" data-menu="p" aria-label="Alle strømmetjenester" aria-pressed="${f.p.some(k=>providers.indexOf(k)>8)}">+11 flere</button>`;
  $('#filters').innerHTML=Object.keys(menus).filter(k=>k!=='p').map(k=>`<button class="pill${active(k,f)?' active':''}" data-menu="${k}" aria-haspopup="dialog">${k==='more'?icon('sliders'):''}${menus[k]}${k!=='more'?icon('down'):''}</button>`).join('');
  for(const key of ['type','tab','view'])$$('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset[key]===(key==='view'?view:f[key])));
  $('#savedCount').textContent=book.list.size||'';
  $('#sortTitle').textContent=sorts[f.sort];$('#sort').value=f.sort;
  $('#items').className=view;
  if($('#search').value!==f.q)$('#search').value=f.q;
  const chips=[];
  function chip(k,label,v=''){chips.push(`<button data-clear="${k}" data-val="${v}" aria-label="Fjern ${html(label)}">${html(label)}${icon('close')}</button>`)}
  for(const k of f.p)chip('p',P[k][0],k);
  for(const k of f.g)chip('g',genres[k],k);
  if(active('y',f))chip('y',(f.from||'…')+'–'+(f.to||'…'));
  if(f.min||f.max)chip('score',('IMDb '+(f.min||0)+'–'+(f.max||10)).replaceAll('.',','));
  if(f.votes)chip('votes',fmt.format(+f.votes)+'+ stemmer');
  if(f.w)chip('w',prizes[f.w]);
  if(f.l)chip('l','Original · '+lang(f.l));
  if(f.c)chip('c',country(f.c));
  if(f.audio)chip('audio','Lyd · '+lang(f.audio));
  if(f.sub)chip('sub','Tekst · '+lang(f.sub));
  if(f.topic)chip('topic',topics[f.topic]);
  if(f.nf)chip('nf',lists[f.nf]);
  if(f.mode)chip('mode',modes[f.mode]);
  if(f.runtime)chip('runtime','Maks '+f.runtime+' min');
  if(f.age)chip('age','Aldersgrense ≤ '+f.age+' år');
  if(f.hide)chip('hide','Skjul sett');
  if(f.extra)chip('extra','Med Netflix-tips');
  if(f.expires)chip('expires','Utgår innen 30 dager');
  if(chips.length||f.type!=='all'||f.q)chips.push('<button data-reset class="reset">Nullstill</button>');
  $('#chips').innerHTML=chips.join('');
}
function active(key,s){return groups[key].some(k=>s[k]?.length)}
function render(keep=0){
  matches=select(f);sortMatches();controls();writeState();
  const extras=matches.reduce((n,x)=>n+Number(extra(x)),0);
  const count=matches.length-extras;
  $('#total').textContent=ready?fmt.format(count)+(count===1?' tittel':' titler')+(extras?' + '+extras+' tips':''):'Henter utvalget …';
  $('#random').disabled=!matches.length;
  const notes=[];
  if(loadProblem)notes.push(loadProblem);
  const oldest=edition?.checked?.slice().sort()[0]||edition?.stamp;
  if(oldest&&Date.now()-Date.parse(oldest)>48*3600000)notes.push('Deler av utvalget er fra '+readable(oldest)+'. Tilgjengeligheten kan ha endret seg.');
  if((f.nf||f.topic||extras)&&edition?.listsChecked&&Date.now()-Date.parse(edition.listsChecked)>48*3600000)notes.push('Netflix-listene ble sist sammenlignet '+readable(edition.listsChecked)+'.');
  if(f.nf||f.topic)notes.push('Netflix Norge viser ulike utvalg på norsk og engelsk. Listene er kuraterte. Et treff bare på engelsk betyr at tittelen kan være skjult på norsk profil. '+ext(nfHelp,'Slik bytter du språk'));
  if(extras)notes.push('Ekstra tips kommer fra Netflix-lister uten bekreftet strømmetilbud i hovedkatalogen. Sjekk tilgangen hos Netflix.');
  if(f.audio||f.sub)notes.push('Bare tjenester med opplysninger om valgte lydspor og undertekster vises. Mange tjenester, blant annet Netflix, mangler slike data.');
  $('#notice').hidden=!notes.length;$('#notice').innerHTML=notes.join(' ');
  $('#items').replaceChildren();visible=0;append(Math.max(keep,48));
  const empty=$('#empty');empty.hidden=matches.length>0||!ready;
  if(!empty.hidden){
    const first=f.tab!=='all'&&!book[f.tab].size;
    const label=first?(f.tab==='list'?'Lagre titler med bokmerket på plakaten.':'Merk filmer og serier som sett når du åpner dem.'):'Prøv færre filtre eller en annen skrivemåte.';
    empty.innerHTML='<h2>'+(first?(f.tab==='list'?'Listen din er tom':'Ingen titler merket som sett'):'Ingen treff')+'</h2><p class="fine">'+label+'</p><button class="primary" '+(first?'data-tab="all"':'data-reset')+'>'+(first?'Utforsk':'Nullstill filtre')+'</button>';
  }
}


// Filters edit a draft. Cancel and Escape leave the current results intact.
let languages=[],tracks={a:[],s:[]},countries=[];
function ordered(iterable,translate,top=[]){
  const keys=[...new Set(iterable)].filter(Boolean);
  return Object.fromEntries([...top.filter(k=>keys.includes(k)),...keys.filter(k=>!top.includes(k)).sort((a,b)=>collator.compare(translate(a),translate(b)))].map(k=>[k,translate(k)]));
}
function choose(key,values){
  const entries=Object.entries(values);
  if(key==='min')entries.sort(([a],[b])=>Number(a)-Number(b));
  return '<div class="options'+(key==='p'?' providers':'')+'">'+entries.map(([value,label])=>{
    const yes=Array.isArray(draft[key])?draft[key].includes(value):draft[key]===value;
    return `<button data-option="${key}" data-value="${html(value)}" aria-pressed="${yes}">${key==='p'?logo(value):''}${html(label)}</button>`;
  }).join('')+'</div>';
}
function field(key,title,opts,any='Alle'){
  const list=Object.entries(opts).map(([k,v])=>`<option value="${html(k)}" ${draft[key]===k?'selected':''}>${html(v)}</option>`).join('');
  return `<label><span>${title}</span><select data-field="${key}"><option value="">${any}</option>${list}</select></label>`;
}
function num(key,title,min,max,step=1){
  return `<label><span>${title}</span><input data-field="${key}" type="number" min="${min}" max="${max}" step="${step}" placeholder="${title==='Fra'?min:max}" value="${html(draft[key])}"></label>`;
}
function fields(...args){return '<div class="fields">'+args.join('')+'</div>'}
function filterBody(){
  switch(menu){
    case 'p':return choose('p',Object.fromEntries(providers.map(k=>[k,P[k][0]])))+'<p>Velg én eller flere. Utvalget huskes på denne enheten.</p>';
    case 'g':return choose('g',genres)+'<p>Treff må ha minst én av sjangrene du velger.</p>';
    case 'y':return fields(num('from','Fra',1870,nowYear),num('to','Til',1870,nowYear))+
      '<h3>Perioder</h3><div class="options">'+[[nowYear,nowYear],[nowYear-4,nowYear],[2020,nowYear],[2010,2019],[2000,2009],[1990,1999],[1980,1989],[1970,1979],[1870,1969]].map(([a,b])=>
      `<button data-period="${a},${b}">${a===b?a:a===1870?'Før 1970':a+'–'+b}</button>`).join('')+'</div>';
    case 's':return fields(num('min','Fra',0,10,.1),num('max','Til',0,10,.1))+
      choose('min',{'6':'6+','7':'7+','7.5':'7,5+','8':'8+','8.5':'8,5+','9':'9+'})+
      '<h3>Minst så mange stemmer</h3>'+choose('votes',{'100':'100','1000':'1 000','10000':'10 000','50000':'50 000','100000':'100 000','500000':'500 000'})+
      '<p>Et høyere stemmekrav fjerner titler der noen få vurderinger kan gi et misvisende snitt.</p>';
    case 'w':return '<h3>Oscar</h3>'+choose('w',Object.fromEntries(['oscar','nom','best','bestNom'].map(k=>[k,prizes[k]])))+
      '<h3>Flere priser</h3>'+choose('w',Object.fromEntries(['1','2','4','8','16','any'].map(k=>[k,prizes[k]])))+
      '<p>Nominasjoner inkluderer vinnerne. For andre priser enn Oscar vises vinnere. Prisene kan også gjelde individuelle bidrag.</p>';
    case 'l':return fields(field('l','Originalspråk',languages))+
      fields(field('audio','Lydspor',tracks.a),field('sub','Undertekster',tracks.s))+
      '<p>Lyd og tekst er oppgitt hos noen tjenester og kan variere mellom episoder og versjoner.</p>'+
      '<h3>Netflix i Norge</h3>'+fields(field('topic','Utvalgte samlinger',topics,'Alle samlinger'))+choose('nf',lists)+
      '<p>Vi sammenligner sju offentlige lister på norsk og engelsk. Prøv engelsk som profilspråk hvis du savner en tittel på Netflix. '+ext(nfHelp,'Les forklaringen hos Netflix')+'</p>';
    case 'more':return fields(field('c','Produksjonsland',countries))+
      fields(field('runtime','Maks spilletid',{30:'30 min',45:'45 min',60:'1 time',90:'1 t 30 min',105:'1 t 45 min',120:'2 timer',150:'2 t 30 min',180:'3 timer'}),
        field('age','Maks aldersgrense',{0:'Tillatt for alle',6:'6 år',9:'9 år',12:'12 år',15:'15 år',18:'18 år'}))+
      '<p>For serier gjelder spilletiden én episode. Titler uten oppgitt verdi faller ut når du filtrerer.</p>'+
      '<h3>Tilgang</h3>'+choose('mode',modes)+'<h3>Visning</h3>'+choose('hide',{1:'Skjul titler jeg har sett'})+choose('expires',{1:'Utgår innen 30 dager'})+choose('extra',{1:'Ta med ekstra tips fra Netflix'})+
      '<p>Sluttdatoer finnes bare for noen tilbud. Ekstra Netflix-tips kan mangle informasjon om pris, år og tilgjengelighet.</p>';
  }
}
function head(title){return `<div class="dialogHead"><h2 id="drawerTitle">${title}</h2><button class="icon" data-close aria-label="Lukk">${icon('close')}</button></div>`}
function updateDraft(){
  for(const b of $$('#drawer [data-option]')){
    const v=draft[b.dataset.option];
    b.setAttribute('aria-pressed',Array.isArray(v)?v.includes(b.dataset.value):v===b.dataset.value);
  }
  const invalid=$$('#drawer input').some(el=>!el.validity.valid)||
    ['from','min'].some(k=>{const j=k==='from'?'to':'max';return draft[k]&&draft[j]&&+draft[k]>+draft[j]});
  $('#apply').disabled=!!invalid;
  $('#apply').textContent=invalid?'Sjekk intervallet':ready?'Vis '+fmt.format(select(draft).length)+' treff':'Bruk filter';
}
function filterDialog(key){
  menu=key;draft=structuredClone(f);
  drawer.innerHTML=head(menus[key])+'<div class="body">'+filterBody()+'</div><div class="dialogFoot"><button id="clearDraft">Nullstill</button><button class="primary" id="apply">Vis treff</button></div>';
  updateDraft();drawer.showModal();drawer.scrollTop=0;
}
function about(){
  menu='';
  drawer.innerHTML=head('Om Stream')+`<div class="body">
    <h3>Norsk utvalg · ${edition?readable(edition.stamp):'henter data'}</h3>
    <p>Her finner du filmer og serier på 20 tjenester i Norge. Vi tar med abonnement, gratisvisning og bibliotektilgang. Kjøp, leie og separate tilleggskanaler er utelatt. Enkelte tilbud krever en bestemt abonnementspakke, og en serie kan mangle sesonger.</p>
    <p>Katalogen oppdateres i fire puljer gjennom døgnet. Titler kan mangle, og tilbud kan endres mellom oppdateringer. Sjekk hos tjenesten før du tegner abonnement.</p>
    <h3>Netflix og profilspråk</h3>
    <p>På en norsk Netflix-profil kan titler uten norsk lyd eller tekst være skjult. Velg engelsk som visningsspråk på profilen for å se mer av utvalget i Norge. En engelsk lenke alene endrer ikke profilen. ${ext(nfHelp,'Veiledning hos Netflix')}</p>
    <p>Under Språk kan du sammenligne norske og engelske Netflix-lister for Bollywood, hindi, tamil, malayalam, sørindisk film og koreanske filmer og serier. Listene er utvalg og viser ikke sikkert hva hver profil får opp. Tips som bare finnes hos Netflix er merket særskilt.</p>
    <h3>Rangering og datoer</h3>
    <p>Populært nå følger den norske topplisten hos JustWatch for de første 1 000. Deretter teller stemmetall, år og IMDb-score. Vektet IMDb regner inn 10 000 ekstra stemmer på 6,5 slik at små utvalg får mindre utslag.</p>
    <p>År viser første premiere. «Nylig tilgjengelig» og «Utgår snart» bruker kjente start- og sluttdatoer hos valgte tjenester. For serier kan datoen gjelde en enkelt episode. Titler som mangler dato havner sist.</p>
    <h3>Kilder og lagring</h3>
    <p>Tilbud, plakater og vurderinger fra ${ext('https://www.justwatch.com/no','JustWatch','jw')} og utvalgte lister hos Netflix. Originalspråk fra Asaniczka på Kaggle (TMDB), med tillegg og norske titler fra Wikidata. Engelsk omtale og eventuelle reserveplakater fra Cinemeta / MetaHub.</p>
    <p>${ext('https://www.themoviedb.org/','TMDB')} og IMDb har ingen tilknytning til OnlyFag. <a href="languages-sources.txt" target="_blank">Språk og titler</a> · <a href="awards-sources.txt" target="_blank">Priser og lisenser</a></p>
    <p>Min liste, sette titler og tjenestevalg lagres lokalt i denne nettleseren. Plakater og omtaler hentes fra eksterne kilder.</p>
    </div>`;
  drawer.showModal();drawer.scrollTop=0;
}
function toggle(s,k,v){
  if(Array.isArray(s[k]))s[k]=s[k].includes(v)?s[k].filter(x=>x!==v):[...s[k],v];
  else s[k]=s[k]===v?'':v;
}
drawer.addEventListener('input',e=>{
  const key=e.target.dataset.field;
  if(!key)return;
  draft[key]=e.target.value;
  updateDraft();
});
drawer.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const {option,value,period}=b.dataset;
  if(option){
    toggle(draft,option,value);
    if(option==='min')$('[data-field="min"]').value=draft.min;
  }else if(period){
    [draft.from,draft.to]=period.split(',');
    for(const k of ['from','to'])$('[data-field="'+k+'"]').value=draft[k];
  }else if(b.id==='clearDraft'){
    for(const k of groups[menu])draft[k]=blank()[k];
    $('#drawer .body').innerHTML=filterBody();
  }else if(b.id==='apply'){
    f=draft;
    if(menu==='p')store('services',f.p);
    drawer.close();render();return;
  }else return;
  updateDraft();
});
function awards(x){
  const [wins,noms,best,mask]=x.w, labels=[];
  if(best===2)labels.push('Oscar · beste film');
  if(noms)labels.push((wins?wins+' Oscar-pris'+(wins>1?'er':'')+' · ':'')+noms+' nominasjon'+(noms>1?'er':'')+(wins?'':' til Oscar'));
  for(const n of [1,2,4,8,16])if(mask&n)labels.push(prizes[n]);
  return labels.length?'<div class="flags">'+labels.map(t=>'<span>'+t+'</span>').join('')+'</div>':'';
}
function netflixInfo(x){
  if(!x.keys.includes('nfx'))return '';
  const id=x.o.nfx.u?.match(/\/title\/(\d+)/)?.[1];
  const text=x.nf?lists[x.nf[0]]+' · '+x.nf[1].map(k=>topics[k]).join(', ')+'. ':'';
  return `<div class="note">${extra(x)?'<strong>Netflix-tips.</strong> Sjekk om du får spilt av tittelen. ':''}${html(text)}Savner du tittelen? Bytt profilspråk til engelsk hos Netflix. Begge lenkene gjelder Norge. ${ext(nfHelp,'Slik gjør du det')}${id?'<br>'+ext('https://www.netflix.com/no/title/'+id,'Netflix på norsk')+' · '+ext('https://www.netflix.com/no-en/title/'+id,'Netflix på engelsk'):''}</div>`;
}
function watch(x,k){
  const offer=x.o[k];
  const notes=[extra(x)?'Fra Netflix-listene':modes[offer.m||'sub']];
  if(offer.e)notes.push('til '+readable(offer.e));
  if(offer.f&&f.sort==='added')notes.push('fra '+readable(offer.f));
  const tracks=[];
  for(const [field,title] of [['a','Lyd'],['s','Tekst']]){
    const ids=offer[field];
    if(!ids?.length)continue;
    tracks.push('<span>'+title+' · '+html(ids.map(lang).join(', '))+'</span>');
  }
  const lines=tracks.length?'<details><summary>Lyd og tekst</summary>'+tracks.join('<br>')+'</details>':'';
  return `<div class="watch">${logo(k)}<div><strong>${P[k][0]}</strong><small>${notes.join(' · ')}</small>${lines}</div>
    ${ext(offer.u,'Åpne '+icon('arrow'),'btn')}</div>`;
}
function detailButtons(x){
  return [['list','save','Min liste'],['seen','checkCircle','Sett']].map(([k,ic,title])=>`<button data-book="${k}" aria-pressed="${book[k].has(x.id)}">${icon(ic)}${title}</button>`).join('')+
    '<button id="share">'+icon('link')+'Del</button>';
}
let metaRequest;
function showTitle(x,write=true){
  if(!x)return;
  if(write&&location.hash!=='#'+x.id){
    if(detail.open)history.replaceState({open:true},'','#'+x.id);
    else history.pushState({open:true},'','#'+x.id);
  }
  const info=[x.y,titleType(x),x.r&&minutes(x.r)+(titleType(x)==='Serie'?' per episode':''),Number.isFinite(ageValue(x.age))&&(ageValue(x.age)?ageValue(x.age)+' år':'Alle')].filter(Boolean);
  const cast=[x.dir.length?'Regi · '+x.dir.join(', '):'',x.actors.length?'Med · '+x.actors.join(', '):''].filter(Boolean);
  const trailer='https://www.youtube.com/results?search_query='+encodeURIComponent([x.t,x.y,'official trailer'].filter(Boolean).join(' '));
  const jw=x.j?.startsWith('/no/')?ext('https://www.justwatch.com'+x.j,'JustWatch','jw'):'';
  const activeKeys=qualifying(x,f);
  const sortedKeys=[...activeKeys,...x.keys.filter(k=>!activeKeys.includes(k))];
  detail.dataset.id=x.id;
  detail.innerHTML=`<button class="icon close" data-close aria-label="Lukk">${icon('close')}</button><div class="detailgrid">
    <div class="art">${poster(x,true)}</div>
    <div><h2 id="detailTitle">${html(x.t)}</h2>${x.alt.length?'<p class="aka">'+html(x.alt.join(' · '))+'</p>':''}
    <div class="spec">${info.map(v=>'<span>'+html(v)+'</span>').join('')}</div>
    <p class="fine">${html(x.g.map(k=>genres[k]).filter(Boolean).join(' · '))}</p>
    <p class="fine">${html([x.c.map(country).join(', '),x.l?'Originalspråk · '+lang(x.l):''].filter(Boolean).join(' · '))}</p>
    <div class="links">${x.i?ext('https://www.imdb.com/title/'+x.i+'/',rating(x.s)+' IMDb'):' '}${x.v?'<span class="fine">('+fmt.format(x.v)+' stemmer)</span>':''}${x.tm?'<span>TMDB '+x.tm.toFixed(1).replace('.',',')+'</span>':''}</div>
    ${awards(x)}<div class="actions">${detailButtons(x)}</div>
    <div id="synopsis"></div></div>
    <div class="detailbody"><div class="also">${cast.map(t=>'<p class="fine">'+html(t)+'</p>').join('')}
      <div class="links">${ext(trailer,'Søk etter trailer '+icon('arrow'))}${jw}</div></div>
    ${netflixInfo(x)}
    <h3>${x.keys.length?(extra(x)?'Sjekk hos Netflix':'Se i Norge'):'Ikke i dagens utvalg'}</h3>
    ${sortedKeys.map(k=>watch(x,k)).join('')}
    </div></div>`;
  if(!detail.open)detail.showModal();
  detail.scrollTop=0;
  metaRequest?.abort();
  if(x.i){
    metaRequest=new AbortController();
    const controller=metaRequest;
    const timer=setTimeout(()=>controller.abort(),7000);
    fetch('https://v3-cinemeta.strem.io/meta/'+(titleType(x)==='Serie'?'series':'movie')+'/'+x.i+'.json',{signal:controller.signal,referrerPolicy:'no-referrer'})
      .then(r=>r.ok?r.json():null).then(data=>{
        const m=data?.meta;
        if(detail.dataset.id!==x.id||!m?.description||m.imdb_id!==x.i)return;
        $('#synopsis').innerHTML='<details open><summary>Omtale på engelsk</summary><p lang="en">'+html(m.description)+'</p></details>';
      }).catch(()=>{}).finally(()=>clearTimeout(timer));
  }
}
function closeDetail(){
  if(history.state?.open)history.back();
  else{history.replaceState(null,'',location.pathname+location.search);detail.close()}
}
function openFromHash(){
  const item=byId.get(location.hash.slice(1));
  if(item)showTitle(item,false);
  else if(detail.open)detail.close();
}
window.addEventListener('hashchange',openFromHash);
detail.addEventListener('cancel',e=>{e.preventDefault();closeDetail()});
detail.addEventListener('close',()=>metaRequest?.abort());
for(const dlg of [drawer,detail])dlg.addEventListener('click',e=>{
  const box=dlg.getBoundingClientRect();
  const outside=e.target===dlg&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom);
  if(outside||e.target.closest('[data-close]'))dlg===detail?closeDetail():dlg.close();
});
let toastTimer;
function message(text){
  $('#toast').hidden=false;$('#toast').textContent=text;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,2300);
}
function updateBook(key,x){
  const map=book[key],was=map.has(x.id);
  if(was)map.delete(x.id);
  else{
    const {id,t,y,p,i}=x;map.set(id,{id,t,y,p,i,o:{}});
  }
  store(key,[...map]);
  if(detail.open){
    const b=$('#detail [data-book="'+key+'"]');b.setAttribute('aria-pressed',!was);
  }else message(was?'Fjernet fra Min liste':'Lagt til i Min liste');
  $('#savedCount').textContent=book.list.size||'';
  if(f.tab===key||key==='seen'&&f.hide){render(visible);return}
  const el=$('#items [data-id="'+x.id+'"]');
  if(el){
    const focus=document.activeElement?.matches('.save');
    el.outerHTML=tile(x,0);
    if(focus)$('#items [data-id="'+x.id+'"] .save')?.focus({preventScroll:true});
  }
}


document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const {tab,p,type,view:mode,menu:filter,book:key,clear,val}=b.dataset;
  if(key){
    const x=byId.get(b.closest('[data-id]')?.dataset.id);
    if(x)updateBook(key,x);
    return;
  }
  if(b.classList.contains('open')){showTitle(byId.get(b.closest('.tile').dataset.id));return}
  if(filter){filterDialog(filter);return}
  if(b.id==='share'){
    const url=location.origin+location.pathname+location.hash;
    try{
      await navigator.clipboard.writeText(url);
      b.textContent='Kopiert';
      setTimeout(()=>{if(b.isConnected)b.innerHTML=icon('link')+'Del'},1800);
    }catch{window.prompt('Kopier lenken',url)}
    return;
  }
  if(b.id==='about'||b.id==='sources'){about();return}
  if(b.id==='random'){showTitle(matches[Math.floor(Math.random()*matches.length)]);return}
  if(b.id==='more'){append();return}
  if(b.id==='up'){scrollTo({top:0,behavior:'smooth'});return}
  if(b.id==='retry'){location.reload();return}
  if(p){
    if(p==='all')f.p=[];else toggle(f,'p',p);
    store('services',f.p);
  }else if(tab){
    f={...blank(),tab,p:tab==='all'?load('services',[]):[]};
  }else if(type)f.type=type;
  else if(mode){view=mode;store('view',view)}
  else if(clear){
    if(clear==='score')f.min=f.max='';
    else if(clear==='y')f.from=f.to='';
    else if(val)toggle(f,clear,val);
    else f[clear]='';
    if(clear==='p')store('services',f.p);
  }else if(b.hasAttribute('data-reset')){
    f={...blank(),tab:f.tab};
    store('services',[]);
  }else return;
  const focused=document.activeElement===b;
  render(mode?visible:0);
  if(focused&&p)$('[data-p="'+p+'"]')?.focus({preventScroll:true});
});
$('#sort').innerHTML=Object.entries(sorts).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
$('#sort').onchange=e=>{f.sort=e.target.value;render()};
let searchTimer;
$('#search').oninput=e=>{
  f.q=e.target.value;
  clearTimeout(searchTimer);searchTimer=setTimeout(()=>render(),130);
};
document.addEventListener('keydown',e=>{
  if(drawer.open||detail.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='/'&&document.activeElement!==$('#search')){
    e.preventDefault();$('#search').focus();$('#search').select();
  }
});
window.addEventListener('scroll',()=>{$('#up').hidden=scrollY<650},{passive:true});
function finish(items){
  rows=items.map(prepare);
  byId=new Map(rows.map(x=>[x.id,x]));
  for(const map of Object.values(book))for(const [id,item] of map){
    if(!byId.has(id)&&/^[tx][sm]\d+$/.test(id)&&item.id===id){
      const past=prepare({...item,o:{}});
      byId.set(id,past);rows.push(past);
    }
  }
  languages=ordered(rows.map(x=>x.l),lang,['no','en','hi','fa','ko','fr','es']);
  countries=ordered(rows.flatMap(x=>x.c),country,['NO','US','GB','IN','IR','DK','SE']);
  for(const k of ['a','s']){
    const codes=new Set();
    for(const x of rows)for(const o of Object.values(x.o))for(const l of o[k]||[])codes.add(l);
    tracks[k]=ordered(codes,lang,['no','en','hi','fa','ko']);
  }
  ready=true;render();
  if(!detail.open)openFromHash();
  if(drawer.open&&menu){
    const pos=drawer.scrollTop;
    $('#drawer .body').innerHTML=filterBody();
    updateDraft();drawer.scrollTop=pos;
  }
}
async function getJson(url,timeout=18000){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),timeout);
  try{
    const res=await fetch(url,{signal:abort.signal,referrerPolicy:'no-referrer'});
    if(!res.ok)throw Error('HTTP '+res.status);
    return await res.json();
  }finally{clearTimeout(timer)}
}
// Keep the live snapshot separate from the release so an interrupted update
// cannot replace the last complete catalogue. Never mix different editions.
const latest='https://raw.githubusercontent.com/jbonsak-hub/onlyfag/stream-data/';
function preview(start){
  if(start.version!==1||!start.count||start.parts<1||start.parts>64)throw Error('Ukjent format');
  edition=start;
  $('#stamp').textContent='Oppdatert '+readable(start.stamp);
  rows=start.items.map(prepare);
  byId=new Map(rows.map(x=>[x.id,x]));
  render();
}
async function loadEdition(base,start){
  if(edition?.stamp!==start.stamp)preview(start);
  const parts=await Promise.all(Array.from({length:start.parts},async(_,i)=>{
    const part=await getJson(base+'part-'+i+'.json?v='+encodeURIComponent(start.stamp),35000);
    if(part.stamp!==start.stamp)throw Error('Delt oppdatering');
    return part.items;
  }));
  const all=parts.flat();
  if(all.length!==start.count)throw Error('Ufullstendig indeks');
  finish(all);
}
async function boot(){
  controls();
  try{
    const local=await getJson('data/start.json');
    preview(local);
    if(Date.now()-Date.parse(local.stamp)>6*3600000){
      try{
        const fresh=await getJson(latest+'start.json',18000);
        if(Date.parse(fresh.stamp)>Date.parse(local.stamp)){
          await loadEdition(latest,fresh);
          return;
        }
      }catch{/* The version shipped with the site remains usable. */}
    }
    await loadEdition('data/',local);
  }catch(err){
    console.error(err);
    loadProblem='Kunne ikke laste hele utvalget. <button id="retry">Prøv igjen</button>';
    ready=true;render();
  }
}
boot();

