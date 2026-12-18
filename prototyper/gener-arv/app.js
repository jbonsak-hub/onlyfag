import {topics as cells} from './celler.js';
import {topics as proteins} from './protein.js';
import {topics as heredity} from './arv.js';
import {topics as evolution} from './evolusjon.js';
import {topics as biotech} from './biotek.js';

const topics=[...cells,...proteins,...heredity,...evolution,...biotech];
const mixed={id:'alle',title:'Blandet øving',questions:[],terms:topics.flatMap(t=>t.terms)};
const marks={id:'merket',title:'Bokmerker'};
const all=topics.flatMap(t=>t.questions.map((q,i)=>({...q,topic:t,index:i+1})));
const $=s=>document.querySelector(s);
const main=$('#innhold');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=i=>String(i).padStart(2,'0');
const icons={
 celler:'M3 10C3 2 16 0 20 7S20 21 11 21 3 15 3 10ZM14 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0M17 7h.5M15 16h.5',
 deling:'M6 4a7 9 0 0 0 0 16M18 4a7 9 0 0 1 0 16M7 9l3 6m0-6-3 6m7-6 3 6m0-6-3 6',
 protein:'M3 19h18M4 16q-4-9 6-7t9 7H4ZM11 9V5l4-2 3 2 3-2',
 mutasjon:'M4 2c0 11 16 9 16 20M20 2q0 4-4 7M4 22q0-5 4-7M6 6h11M6 18h11M18 11l3 3m0-3-3 3',
 arv:'M9 3h6v5H9zM12 8v4M5 16v-4h14v4M2 16h6v5H2zM22 18.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 evolusjon:'M12 22V6m0 11-7-6V7m0 4 4-4m3 7 7-6V3m0 5 3-2M9 3l3 3 3-3',
 biotek:'M9 3h6m-5 0v7l-7 9q-1 2 2 2h14q3 0 2-2l-7-9V3M7 15h10m-6-3h.5m2 6h.5',
 alle:'M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-4-4 4 4-4 4',
 merket:'M6 3h12v18l-6-4.5L6 21z',
 ord:'M12 5Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 1v15',
 liste:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
 kort:'M2 7h17v14H2zM6 3h16v14',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.6',
 theme:'M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 right:'M4 12h16m-6-6 6 6-6 6',left:'M20 12H4m6-6-6 6 6 6'
};
const icon=(id,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
const sources=[
 ['NDLA · Arv og evolusjon','https://ndla.no/e/naturfag-sf/arv-og-evolusjon/c036e227d5'],
 ['Viten · Celler','https://www.viten.no/celler/ulike-typer-celler'],
 ['Viten · Proteiner','https://www.viten.no/proteiner/proteiner'],
 ['Viten · Genetisk kode og gentesting','https://www.viten.no/gentesting/genetisk-kode'],
 ['MedlinePlus Genetics · Hvordan egenskaper arves','https://medlineplus.gov/genetics/understanding/inheritance/'],
 ['National Human Genome Research Institute · Genetisk ordbok','https://www.genome.gov/genetics-glossary'],
 ['University of Delaware · Myter om arvelige trekk','https://udel.edu/~mcdonald/mythintro.html'],
 ['Natural History Museum · Kamuflasje og naturlig utvalg','https://www.nhm.ac.uk/schools/teaching-resources/key-stage-2/evolution-and-inheritance/species-variation-game-peppered-moth-lucky-landing.html'],
 ['NCBI · Den genetiske koden','https://www.ncbi.nlm.nih.gov/Taxonomy/Utils/wprintgc.cgi#SG1'],
 ['Bioteknologirådet · Temasider','https://bioteknologiradet.no/temaer/'],
 ['Helsenorge · Fosterdiagnostikk','https://www.helsenorge.no/undersokelse-og-behandling/fosterdiagnostikk']
];
$('#sources').innerHTML=sources.map(([name,url])=>`<li><a href="${url}" target="_blank" rel="noopener">${name} ↗</a></li>`).join('');
for(const id of ['theme','full']) $('#'+id).innerHTML=icon(id);
$('#theme').title='Lys eller mørk visning';
$('#info').onclick=()=>{$('#confirm').hidden=true;$('#about').showModal()};
$('#theme').onclick=()=>{const dark=document.body.classList.toggle('dark');try{localStorage.setItem('chemTheme',dark?'dark':'light')}catch{}};
if(!document.fullscreenEnabled)$('#full').hidden=true;
$('#full').onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{$('#notice').textContent='Fullskjerm er ikke tilgjengelig her.'}};
document.onfullscreenchange=()=>{const el=$('#full');el.title=document.fullscreenElement?'Avslutt fullskjerm':'Fullskjerm';el.setAttribute('aria-label',el.title)};
$('#print').onclick=()=>window.print();
const menu=on=>{
 $('#sidebar').classList.toggle('open',on);
 $('.workspace').inert=on;
 $('#shade').hidden=!on;
 $('#menu-button').setAttribute('aria-expanded',String(on));
 if(on)$('#close-nav').focus();
};
$('#menu-button').onclick=()=>menu(true);
$('#shade').onclick=$('#close-nav').onclick=()=>{menu(false);$('#menu-button').focus()};
matchMedia('(min-width:861px)').onchange=()=>menu(false);
const key='onlyfag-gener-v1';
const empty=()=>({results:{},seen:[],marked:[],lesson:{},current:{}});
let data=empty();
try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{$('#notice').textContent='Historikken kan ikke lagres i denne nettleseren.'}}
$('#clear').onclick=()=>$('#confirm').hidden=false;
$('#no').onclick=()=>$('#confirm').hidden=true;
$('#yes').onclick=()=>{data=empty();drafts.clear();save();$('#about').close();go('celler/fagstoff')};
const pool=t=>t===marks?all.filter(q=>data.marked.includes(q.id)):t===mixed?all:all.filter(q=>q.topic===t);
function nav(t,view){
 const stats=s=>{const a=data.results[s.id]||[];return a.length?`<span title="Riktig på første forsøk, siste ${a.length} svar">${Math.round(100*a.filter(Boolean).length/a.length)} %</span>`:''};
 const link=(id,url,title,active,number='')=>`<a href="#${url}" ${active?'class="active" aria-current="page"':''}>${icon(id)}${esc(title)}${number}</a>`;
 $('#subjects').innerHTML=topics.map(s=>link(s.id,s.id+'/'+(view==='oppgaver'?'oppgaver':view==='begreper'?'begreper':'fagstoff'),s.title,t===s,stats(s))).join('');
 $('#extras').innerHTML=link('liste','alle/liste','Alle oppgaver',t===mixed&&view==='liste',`<span>${all.length}</span>`)+link('merket','merket/liste','Bokmerker',t===marks,`<span>${pool(marks).length}</span>`)+link('ord','alle/begreper','Alle begreper',t===mixed&&view==='begreper')+link('kort','alle/kort','Begrepskort',t===mixed&&view==='kort')+link('alle','alle/oppgaver','Blandet øving',t===mixed&&view==='oppgaver');
}
const shuffled=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const level=q=>`<span class="level l${q.level}">${['','Grunnlag','Bruk kunnskapen','Se sammenhenger','Utforsk'][q.level]}</span>`;
const norm=s=>String(s).trim().toLocaleLowerCase('nb').replace(/\s+/g,'').replaceAll(',','.');
let release,keys;
const drafts=new Map();
const go=dest=>{if(location.hash==='#'+dest)render();else location.hash=dest};
function mount(fn){const r=fn($('.ga-model'));release=typeof r==='function'?r:null}
function render(){
 release?.();release=null;keys=null;menu(false);$('#picker').close();
 const [id,mode,param]=location.hash.slice(1).split('/');
 const t=[...topics,mixed,marks].find(t=>t.id===id)||topics[0];
 const views=t===marks?['liste','oppgaver']:t===mixed?['liste','oppgaver','begreper','kort']:['fagstoff','oppgaver','begreper','kort'];
 const view=views.includes(mode)?mode:views[0];
 nav(t,view);
 document.title=t.title+' · Gener og arv · OnlyFag';
 const tab=(v,label)=>`<a href="#${t.id}/${v}" ${view===v||(view==='kort'&&v==='begreper')?'class="active" aria-current="page"':''}>${label}</a>`;
 const title=t===mixed?{liste:'Alle oppgaver',oppgaver:t.title,begreper:'Alle begreper',kort:'Begrepskort'}[view]:t.title;
 main.innerHTML=`<div class="ga-head"><h1>${esc(title)}</h1>${t===marks?'':`<nav class="tabrow" aria-label="Arbeidsmåte">${t===mixed?tab('liste','Oversikt'):tab('fagstoff','Fagstoff')}${tab('oppgaver',t===mixed?'Blandet øving':'Oppgavebank')}${tab('begreper','Begreper')}</nav>`}</div><section class="paper"></section>`;
 const paper=$('.paper');
 if(view==='fagstoff')lesson(t,param,paper);
 if(view==='oppgaver')exercise(t,param,paper);
 if(view==='liste')listing(t,paper);
 if(view==='begreper')glossary(t,paper);
 if(view==='kort')cards(t,paper);
 window.scrollTo(0,0);
 main.focus({preventScroll:true});
}
function canonical(path){history.replaceState(null,'','#'+path)}
function lesson(t,param,paper){
 const n=(Number(param||data.lesson[t.id])||1)-1;
 const i=t.lessons[n]?n:0;
 const l=t.lessons[i];
 data.lesson[t.id]=i+1;save();canonical(t.id+'/fagstoff/'+(i+1));
 const adjacent=topics[topics.indexOf(t)+1];
 const next=i+1<t.lessons.length?[t.id+'/fagstoff/'+(i+2),'Neste']:adjacent?[adjacent.id+'/fagstoff/1',adjacent.title]:null;
 paper.innerHTML=`<nav class="lesson-list" aria-label="Fagstoff">${t.lessons.map((e,j)=>`<a href="#${t.id}/fagstoff/${j+1}" ${i===j?'class="active" aria-current="step"':''}><b>${pad(j+1)}</b>${esc(e.title)}</a>`).join('')}</nav>
 <div class="spread lesson"><article class="reading"><h2>${esc(l.title)}</h2><p class="intro">${esc(l.lead)}</p><dl class="facts">${l.facts.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></article><div class="ga-model"></div></div>
 <div class="lesson-nav"><a class="ga-btn" href="#${t.id}/oppgaver">${icon('liste',17)} Øv på temaet</a><div class="row">${i?`<a class="ga-btn" href="#${t.id}/fagstoff/${i}">Forrige</a>`:''}${next?`<a class="ga-btn primary" href="#${next[0]}">${esc(next[1])} ${icon('right',16)}</a>`:''}</div></div>`;
 mount(l.model);
}
function listing(t,el,active){
 const list=pool(t).sort((a,b)=>(a.level===4)-(b.level===4));
 if(!list.length){el.innerHTML='<p>Ingen bokmerker ennå. Trykk på bokmerket ved en oppgave for å lagre den her.</p><br><a href="#alle/liste">Se alle oppgavene</a>';return}
 el.innerHTML='<div class="searchbar"><input type="search" aria-label="Søk i oppgaver" placeholder="Søk i oppgaver"><span class="small" role="status"></span></div><div class="listing"></div>';
 const input=el.querySelector('input');
 function filter(){
  const matches=list.filter(q=>norm([q.q,q.title,q.topic.title].join(' ')).includes(norm(input.value)));
  el.querySelector('.small').textContent=matches.length+' av '+list.length;
  let group='';
  el.querySelector('.listing').innerHTML=matches.map(q=>{
    const name=q.level===4?'Utforsk videre':q.topic.title;
    const heading=group===name?'':`<h3>${esc(name)}</h3>`;group=name;
    const dest=t===mixed&&!active?q.topic:t;
    return heading+`<a href="#${dest.id}/oppgaver/${q.id}" class="${active===q?'current':''}"><span class="num">${pad(q.index)}</span>${esc(q.title)}${level(q)}</a>`;
  }).join('')||'<p>Ingen treff. Prøv et annet søkeord.</p>';
 }
 filter();input.oninput=filter;
}
function glossary(t,el){
 const terms=[...t.terms].sort((a,b)=>a[0].localeCompare(b[0],'nb'));
 el.innerHTML=`<div class="searchbar"><input type="search" aria-label="Søk i begreper" placeholder="Søk i ${terms.length} begreper"><a href="#${t.id}/kort" class="ga-btn primary">${icon('kort')} Begrepskort</a></div><dl class="gloss"></dl>`;
 const update=()=>$('.gloss').innerHTML=terms.filter(([k,v])=>norm(k+' '+v).includes(norm($('.searchbar input').value))).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')||'<div>Ingen treff.</div>';
 $('.searchbar input').oninput=update;update();
}
function cards(t,el){
 let stack=[...t.terms],i=0,flipped=false,x,y;
 el.innerHTML=`<div class="turn"><a href="#${t.id}/begreper">← Ordliste</a><button id="mix">Bland kortene</button></div><div class="flash-wrap"><button class="flash" aria-live="polite"></button><div class="turn"><button id="prev">← Forrige</button><span id="count"></span><button id="forward">Neste →</button></div><p class="small">Trykk for å snu. Sveip eller bruk piltastene for å bytte kort.</p></div>`;
 const card=$('.flash');
 function show(){card.innerHTML=`<strong>${esc(stack[i][0])}</strong>${flipped?`<span>${esc(stack[i][1])}</span>`:''}<small>${flipped?'Skjul forklaring':'Vis forklaring'}</small>`;$('#count').textContent=(i+1)+' / '+stack.length}
 const move=d=>{i=(i+d+stack.length)%stack.length;flipped=false;show()};
 $('#mix').onclick=()=>{stack=shuffled(stack);i=0;move(0)};
 $('#prev').onclick=()=>move(-1);$('#forward').onclick=()=>move(1);
 card.onclick=()=>{flipped=!flipped;show()};
 keys=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}else if(e.code==='Space'&&![...document.querySelectorAll('button:not(.flash)')].includes(e.target)){e.preventDefault();card.click()}};
 card.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
 card.ontouchend=e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)*1.4){e.preventDefault();move(dx<0?1:-1)}};
 show();
}

// Work through each topic in order before rotating recently seen questions out.
function pick(t,avoid){
 const options=pool(t);
 if(!options.length)return null;
 const regular=options.filter(q=>q.level!==4);
 const rotating=t===mixed?regular:options;
 let fresh=rotating.filter(q=>!data.seen.includes(q.id));
 if(fresh.length){
   if(t!==mixed){
     const start=rotating.findIndex(q=>q.id===avoid);
     return fresh.find(q=>rotating.indexOf(q)>start)||fresh[0];
   }
   const low=Math.min(...fresh.map(q=>q.level));
   return shuffled(fresh.filter(q=>q.level<=low))[0];
 }
 const recent=data.seen.filter(id=>rotating.some(q=>q.id===id)).slice(-Math.min(10,rotating.length-1)||rotating.length);
 const eligible=rotating.filter(q=>!recent.includes(q.id)&&q.id!==avoid);
 return shuffled(eligible)[0]||rotating.find(q=>q.id!==avoid)||rotating[0];
}
function exercise(t,param,el){
 const list=pool(t);
 const q=list.find(e=>e.id===(param||data.current[t.id]))||pick(t);
 if(!q){listing(t,el);return}
 canonical(t.id+'/oppgaver/'+q.id);
 data.current[t.id]=q.id;data.seen=data.seen.filter(id=>id!==q.id).concat(q.id);save();
 const number=pad(q.index)+' / '+q.topic.questions.length;
 const types={mc:'Velg ett svar',multi:'Velg alle riktige svar',match:'Koble sammen',order:'Sett i rekkefølge',input:'Kort svar',open:'Forklar selv'};
 const manual=q.type==='open';
 el.innerHTML=`<div class="ga-bankbar"><div class="row"><button id="choose" class="row" aria-haspopup="dialog">${icon('liste',17)} ${t===mixed||t===marks?'Velg oppgave':'Oppgave '+number}</button><button class="bare" id="bookmark">${icon('merket',19)}</button></div>
 <button class="row primary" id="next">Neste oppgave ${icon('right',16)}</button></div>
 <div class="spread task ${q.fig?'':'plain'}"><section class="ga-left">
 <div class="ga-meta">${level(q)} ${t===q.topic?'':esc(q.topic.title)+' · '}${types[q.type]}</div>
 <h2 class="ga-prompt">${esc(q.q)}</h2>
 <div class="ga-form"><div id="answers"></div>
 <div class="actions">${manual?'':'<button id="check" class="primary">Sjekk svar</button>'}<button id="hint">Hint</button><button id="solution" class="${manual?'primary':'linklike'}">${manual?'Vis løsningsforslag':'Vis fasit'}</button></div>
 <div id="feedback" class="feedback" role="status"></div></div></section>${q.fig?'<div class="ga-model"></div>':''}</div>`;
 if(q.fig)mount(q.fig);
 $('#choose').onclick=()=>{listing(t,$('#list'),q);$('#picker').showModal()};
 function mark(){
  const saved=data.marked.includes(q.id),b=$('#bookmark');
  b.classList.toggle('saved',saved);b.title=saved?'Fjern bokmerke':'Legg til bokmerke';b.setAttribute('aria-label',b.title);
 }
 mark();
 $('#bookmark').onclick=()=>{
  data.marked=data.marked.includes(q.id)?data.marked.filter(id=>id!==q.id):[...data.marked,q.id];save();mark();nav(t,'oppgaver');
  if(t===marks&&!data.marked.includes(q.id))go('merket/liste');
 };
 $('#next').onclick=()=>{
  const series=['ev-spor-kode','ev-spor-arv','ev-spor-samtale'];
  const pos=series.indexOf(q.id);
  const next=t===q.topic&&pos>=0&&pos<2?list.find(e=>e.id===series[pos+1]):pick(t,q.id);
  if(next)go(t.id+'/oppgaver/'+next.id);
 };
 const area=$('#answers'),fb=$('#feedback'),check=$('#check');
 let attempted=false,assisted=false,complete=false,read,correct,solution='',after;
 function feedback(title,text='',kind=''){
  fb.className='feedback '+kind;
  fb.innerHTML=`<b>${esc(title)}</b>${esc(text)}`;
 }
 const changed=()=>{
   if(complete){complete=false;check.textContent='Sjekk svar'}
   fb.textContent='';
 };
 if(q.type==='mc'||q.type==='multi'){
  const selected=new Set(),multi=q.type==='multi';
  area.className='ga-choices';
  area.innerHTML=shuffled(q.options.map((v,i)=>({v,i}))).map(({v,i},j)=>`<button data-index="${i}" class="ga-choice" aria-pressed="false"><span class="circle ${multi?'square':''}" aria-hidden="true">${String.fromCharCode(65+j)}</span><span>${esc(v)}</span></button>`).join('');
  const buttons=[...area.children];
  buttons.forEach(b=>b.onclick=()=>{
    const i=Number(b.dataset.index);
    if(!multi)selected.clear();
    if(selected.has(i))selected.delete(i);else selected.add(i);
    for(const btn of buttons)btn.setAttribute('aria-pressed',String(selected.has(Number(btn.dataset.index))));
    changed();
  });
  const count=multi?q.n:1;
  read=()=>selected.size>0;
  correct=()=>selected.size===count&&[...selected].every(i=>i<count);
  solution=q.options.slice(0,count).join(' • ');
 }else if(q.type==='input'){
   area.innerHTML=`<label class="row"><input id="entry" autocomplete="off" spellcheck="false" aria-label="Ditt svar" placeholder="Skriv svaret her">${esc(q.unit)}</label>`;
   const input=$('#entry');
   input.oninput=changed;input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check.click()}};
   const clean=v=>{if(q.caseSensitive)return String(v).replace(/\s+/g,'');let s=norm(v);if(q.unit&&s.endsWith(norm(q.unit)))s=s.slice(0,-norm(q.unit).length);return s};
   read=()=>!!input.value.trim();
   correct=()=>q.answers.some(a=>{const x=clean(a),y=clean(input.value);return x===y||([x,y].every(n=>/^-?\d+(\.\d+)?$/.test(n))&&Number(x)===Number(y))});
   solution=q.answers[0]+(q.unit&&!norm(q.answers[0]).endsWith(norm(q.unit))?' '+q.unit:'');
 }else if(manual){
   area.innerHTML='<textarea rows="5" aria-label="Din forklaring" placeholder="Svar muntlig eller skriv her …"></textarea>';
   const draft=area.querySelector('textarea');
   draft.value=drafts.get(q.id)||'';
   draft.oninput=()=>drafts.set(q.id,draft.value);
 }else{
   const ordered=q.type==='order';
   const pairs=ordered?q.items.map((v,i)=>[String(i+1),v]):q.pairs;
   const values=pairs.map((p,i)=>i),slots=values.map(()=>null);
   const arrangement=shuffled(values);
   if(arrangement.every((n,i)=>n===i))arrangement.push(arrangement.shift());
   let hand=null;
   area.innerHTML=`<p class="small">${ordered?'Trykk i riktig rekkefølge, eller dra til plassene.':'Velg en brikke og deretter en plass, eller dra brikken.'}</p><div class="chips">${arrangement.map(i=>`<button class="chip" draggable="true" data-chip="${i}">${esc(pairs[i][1])}</button>`).join('')}</div>
   <div class="zones">${pairs.map(([k],i)=>`<button class="zone" data-zone="${i}">${esc(k)}<span></span></button>`).join('')}</div><button id="undo" class="linklike">Tøm plassene</button>`;
   const chips=[...area.querySelectorAll('.chip')],zones=[...area.querySelectorAll('.zone')];
   const sync=()=>{
    for(const btn of chips){const i=Number(btn.dataset.chip);btn.classList.toggle('selected',i===hand);btn.classList.toggle('used',slots.includes(i));btn.setAttribute('aria-pressed',String(i===hand))}
    zones.forEach((btn,j)=>{const item=slots[j],span=btn.querySelector('span');span.textContent=item===null?'…':pairs[item][1];span.classList.toggle('filled',item!==null);btn.classList.toggle('ready',hand!==null);btn.classList.remove('bad')});
    changed();
   };
   function put(pos,i){
    const old=slots.indexOf(i);
    if(i!==null&&old>=0)slots[old]=slots[pos];
    slots[pos]=i;hand=null;sync();
   }
   for(const btn of chips){
    const i=Number(btn.dataset.chip);
    btn.onclick=()=>{
     if(ordered&&slots.includes(i))return put(slots.indexOf(i),null);
     if(ordered&&slots.includes(null))return put(slots.indexOf(null),i);
     hand=hand===i?null:i;sync();
    };
    btn.ondragstart=e=>{e.dataTransfer.setData('text/plain',String(i));hand=i;sync()};
    btn.ondragend=()=>{hand=null;sync()};
   }
   zones.forEach((btn,j)=>{
    btn.onclick=()=>put(j,hand);
    btn.ondragover=e=>{if(hand!==null)e.preventDefault()};
    btn.ondrop=e=>{e.preventDefault();if(hand!==null)put(j,hand)};
   });
   $('#undo').onclick=()=>{slots.fill(null);hand=null;sync()};
   sync();
   read=()=>!slots.includes(null);
   correct=()=>slots.every((v,j)=>pairs[v][1]===pairs[j][1]);
   after=()=>zones.forEach((b,j)=>b.classList.toggle('bad',pairs[slots[j]][1]!==pairs[j][1]));
   solution=pairs.map(([k,v])=>k+' → '+v).join('\n');
 }
 $('#hint').onclick=()=>{assisted=true;feedback('Hint',q.hint)};
 $('#solution').onclick=()=>{
  assisted=true;
  feedback(manual?'Et mulig svar':'Fasit',(solution?solution+'\n\n':'')+q.why);
  if(manual){
    const button=document.createElement('button');button.textContent='Skjul løsningsforslaget';button.className='linklike';button.onclick=()=>fb.textContent='';fb.append(document.createElement('br'),button);
  }
 };
 if(check)check.onclick=()=>{
  if(complete){$('#next').click();return}
  if(!read()){feedback('Fullfør svaret først.');return}
  const ok=correct();
  if(!attempted&&!assisted){
   const id=q.topic.id;
   data.results[id]=[...(data.results[id]||[]),ok].slice(-20);
   save();nav(t,'oppgaver');
  }
  const again=attempted;
  attempted=true;
  after?.();
  if(ok){complete=true;check.textContent='Neste oppgave →';feedback('Riktig!',q.why,'good')}
  else feedback('Prøv igjen',again?q.hint:after?'Se på plassene med rød kant.':q.type==='multi'?'Du mangler et riktig valg eller har tatt med et som ikke stemmer.':'Du kan endre svaret eller få et hint.','wrong');
 };
}
for(const d of document.querySelectorAll('dialog'))d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()};
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 if(a.classList.contains('jump')){e.preventDefault();main.focus();return}
 if(a.hash===location.hash){e.preventDefault();menu(false);$('#picker').close();main.focus()}
});
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return;
 if(!$('#shade').hidden){if(e.key==='Escape')$('#close-nav').click();return}
 if(!e.ctrlKey&&!e.altKey&&!e.metaKey)keys?.(e);
});
window.addEventListener('hashchange',render);
render();
