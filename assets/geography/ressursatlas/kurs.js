import {stories} from './stories.js?v=3';
import {reflections} from './svar.js';
import {lessonMap,mapKey} from './kurskart.js?v=3';
import {auraMap,placeNames} from './aura-kart.js';
import {auralab} from './auralab.js';
import {kraftlab} from './kraftlab.js';
import {layerById} from './layers.js';
import {countries,amount,allYears,scaleFor} from './engine.js';
import {icon,safe,fmt,src} from './ui.js';

const order=[12,0,8,9,10,11,1,2,3,4,5,6,7];
const symbols=['Mineral','Trade','Trade','Energy','Nature','pin','Nature','Mineral','Energy','Energy','Nature','Explore','Mineral'];
const hues=['#b05726','#784371','#1d6382','#0a716b','#146e91','#855139','#37774e','#8b5526','#0a716b','#5c4c94','#457343','#12668a','#155e83'];
const chartColors=['#0b827a','#cf6b33','#695390'];
const q=s=>document.querySelector(s);
const b=(act,text,cls='',title='')=>`<button type="button" data-k="${act}" class="${cls}" ${title?'aria-label="'+safe(title)+'" title="'+safe(title)+'"':''}>${text}</button>`;
const dataSet=(s,ways)=>{
 const r=ways[s.route],layer=layerById[s.layer],ids=[s.land,s.compare].filter(Boolean);
 let bars=s.bars,year,view,caption=s.note||'';
 if(layer){
   const ys=allYears(layer);
   year=s.year||ys.slice().reverse().find(y=>ids.every(c=>Number.isFinite(amount(layer,y,!!s.reserve,c))))||ys.at(-1);
   view=scaleFor(layer,year,!!s.reserve);
   if(!bars&&layer.id==='mix')bars=ids.map(c=>[countries[c]+' · '+(view.top[c]?.name||''),view.top[c]?.share,'%']);
   if(!bars)bars=(ids.length?ids:view.list.slice(0,3).map(v=>v.id)).map(c=>[countries[c],amount(layer,year,!!s.reserve,c),layer.unit]);
   caption ||= layer.id==='mix'?'Største kraftkilde · andel av strømproduksjonen':layer.name+(s.reserve?' · reserver':'')+' · '+year;
 }
 if(r?.oil&&!bars){
    bars=[['4. kv. 2025',r.oil[2],'mill. fat/døgn'],['2. kv. 2026',r.oil[4],'mill. fat/døgn'],['3. kv. 2026',r.oil[5],'mill. fat/døgn']];
    caption ||= 'Olje gjennom '+r.name+' · EIA';
 }
 return {s,layer,r,year,view,bars,caption}
};
function chart({s,r,bars,caption}){
 const title=caption||r?.name||'';
 let rows='';
 if(bars?.length){
   const max=Math.max(...bars.map(a=>Math.abs(a[1])||0),.000001);
   const neg=bars.some(a=>a[1]<0);
   rows=bars.map(([name,n,unit],i)=>{
     const v=(Math.abs(n)||0)/max*(neg?50:100);
     const l=neg?(n<0?50-v:50):0;
     return `<div class="kName">${safe(name)}</div><div class="kTrack ${neg?'kSigned':''}"><div style="margin-left:${l}%;width:${v}%;background:${chartColors[i%3]}"></div></div><b>${safe(fmt(n))} ${safe(unit)}</b>`
   }).join('');
   rows=`<div class="kBars">${rows}</div>`
 }else if(r?.path){
   rows=`<div class="kPorts">${safe(r.from)} ${icon('arrow',24)} ${safe(r.to)}</div>`
 }
 return title||rows?`<div class="kFigure">${title?`<div class="kCaption">${safe(title)}</div>`:''}${rows}</div>`:''
}
// Hold the reported values fixed. Only the hypothetical comparison changes.
function experiment(el,data,story){
 const kind=data.s.experiment;
 const config={
  grain:['Stans fra Tyskland og Polen',1,12,6,1,'md.'],
  speed:['Snittfart i nord',6,18,10,.5,'knop'],
  cobalt:['Bortfall i DR Kongo',0,100,50,5,'%']
 }[kind];
 if(!config)return;
 const [label,min,max,initial,step,unit]=config;
 el.innerHTML=`<div class="kFigure"><label class="kExperiment">${label}<input type="range" min="${min}" max="${max}" step="${step}" value="${initial}" aria-label="${label}"><output></output></label><div class="kExample"></div></div>`;
 const control=el.querySelector('input'),output=el.querySelector('output');
 control.oninput=()=>{
   const v=+control.value;
   output.textContent=fmt(v)+' '+unit;control.setAttribute('aria-valuetext',output.textContent);
   let bars,caption;
   if(kind==='grain'){
     const missing=11700*v,delta=82500-missing;
     bars=[['Lagermål',82500,'tonn'],['Bortfall',missing,'tonn']];
     caption='Med fullt lager · '+(delta>=0?'igjen ':'mangler ')+fmt(Math.abs(delta))+' tonn'
   }else if(kind==='speed'){
     const [north,suez]=story.steps.find(a=>a.bars?.[0]?.[2]==='n. mil').bars.map(row=>row[1]);
     const days=miles=>Math.round(miles*10/24)/10;
     bars=[['Suez · 16 knop',days(suez/16),'døgn'],['Nordøst',days(north/v),'døgn']];
     caption='Rotterdam–Yokohama · tenkt fart med ventetid'
   }else{
     bars=[['2025',310,'tusen tonn'],['Etter stans',310-230*v/100,'tusen tonn']];
     caption='Kobolt i verden · ned '+fmt(230*v/310)+' % hvis alt annet er likt'
   }
   const wrap=el.querySelector('.kExample');
   wrap.innerHTML=chart({bars,caption});wrap.replaceChildren(...wrap.firstElementChild.childNodes)
 };
 control.oninput()
}
function extra(data){
 const {s,layer,r,year}=data,links=(s.source?.length?(Array.isArray(s.source[0])?[...s.source]:[s.source]):[]);
 if(s.area)links.push(...auraMap.sources);
 if(layer||r){const a=layer||r;links.push([a.source,a.url])}
 if(r?.oil)links.push(['EIA · Olje gjennom stredene','https://www.eia.gov/outlooks/steo/report/energysecurity/article.php']);
 const list=[...new Map(links.map(([name,url])=>[url,name])).entries()].map(([url,source])=>src({url,source})).join('');
 return `<div class="kDeep"><p>${safe(s.deep)}</p>
 ${layer?`<h3>Om kartet · ${year}</h3><p>${safe(layer.description)} ${safe(s.reserve?layer.reserveNote:layer.note)}</p>`:''}
 ${r?`<h3>${safe(r.name)}</h3><p>${safe(r.description)} ${safe(r.fact)}</p>`:''}
 ${s.area==='region'?'<p class="tiny">Mørkeblå flater viser utvalgte magasiner ved høyeste regulerte vannstand. Vannstanden varierer gjennom året. Stiplede linjer viser utvalgte vannveier i fjellet.</p>':''}
 ${s.lines?.length||r?'<p class="tiny">Linjene er forenklede. De viser ikke sanntidstrafikk, mengde eller nøyaktig trasé.</p>':''}
 ${list?`<h3>Kilder</h3>${list}`:''}</div>`
}

export function classroom({geo,ways,openSheet,stop,restore,notify}){
 const host=document.createElement('section'),sheet=q('#sheet');
 host.id='kurs';host.hidden=true;host.setAttribute('aria-label','Undervisningsopplegg');document.body.append(host);
 const local=s=>host.querySelector(s);
 host.innerHTML=`<div class="kTop">
   ${b('list',icon('Explore',21)+'<span>Alle opplegg</span>','kMenu','Alle opplegg')}
   <div class="kTitle"></div><div class="kActions">
   ${b('share',icon('share',20),'','Kopier lenke til steget')}
   ${b('fullscreen',icon('full',19),'kFull','Fullskjerm')}
   ${b('exit',icon('close',21)+'<span>Til kartet</span>','kExit','Tilbake til ressursatlaset')}</div>
 </div>
 <div class="kContent">
  <div class="kMedia">
   <div class="kGeo">
    <div class="kScene">
      <div class="kMap"><svg role="img" aria-label="Kart" tabindex="0"></svg><div class="kTip" hidden></div></div>
      <div class="kBadge"></div><div class="kSwitch" hidden></div>
      <div class="kZoom">${b('in','+','','Zoom inn')}${b('out','−','','Zoom ut')}${b('reset',icon('reset',16),'','Tilbake til utsnittet')}${b('expand',icon('full',15),'kExpand','Vis større eller mindre kart')}</div>
      <div class="kKey"></div>
    </div>
    <div class="kChart"></div>
   </div>
   <div class="kLab" hidden></div>
  </div>
  <div class="kLesson"><div class="kProgress"></div>
   <div class="kCopy" aria-live="polite"></div>
   <div class="kFooter"></div>
  </div>
 </div>`;
 const map=lessonMap(local('.kMap'),geo,ways);
 let story=null,index=0,step=0,data,prevFocus;
 const notes=reflections(host,sheet,popup,stories,show);
 const params=new URLSearchParams(location.hash.slice(1));
 const range=(id,lo,hi,def,inc=1)=>{
    const n=+params.get(id);
    return params.has(id)&&n>=lo&&n<=hi&&n%inc===0?n:def
 };
 const state={need:range('behov',5,50,20,5),wind:range('vind',0,100,50),breeze:range('effekt',0,100,5),off:params.get('stans')==='1'};
 function sync(){
    if(!story)return;
    let p=new URLSearchParams({opplegg:index+1,steg:step+1});
    if(index===9)for(const [key,v] of Object.entries({behov:state.need,vind:state.wind,effekt:state.breeze,stans:+state.off}))p.set(key,v);
    history.replaceState(null,'','#'+p)
 }
 function popup(title,body,cls=''){
   sheet.classList.remove('kCatalogue','kSteps','kMore','rSheet','rReviewSheet');
   if(cls)sheet.classList.add(cls);
   openSheet(title,body,!['kMore','rSheet'].includes(cls))
 }
 sheet.addEventListener('close',()=>{if(!sheet.open)sheet.classList.remove('kCatalogue','kSteps','kMore','rSheet','rReviewSheet')});
 function list(){
   popup('Undervisningsopplegg',`<div class="kTopics">${order.map(i=>{
    const t=stories[i];
    return b('start-'+i,`<div style="--hue:${hues[i]}"><div class="kMeta">${icon(symbols[i],17)} ${safe(t.tag)} <span>${t.steps.length} steg</span></div><strong>${safe(t.title)}</strong><small>${safe(t.intro)}</small></div>`,'kCard')
   }).join('')}</div>`,'kCatalogue')
 }
 function exit(){
    if(!story)return;
    host.classList.remove('kWide');story=null;host.hidden=true;document.body.classList.remove('teaching');
    q('main').inert=q('header').inert=false;local('.kLab').replaceChildren();restore();
    (prevFocus?.isConnected&&!prevFocus.closest('dialog')?prevFocus:q('nav button:last-child'))?.focus()
 }
 function show(n,i){
   const t=stories[n],s=t?.steps[i];if(!s)return;
   const first=!story;
   if(first){prevFocus=document.activeElement;stop();host.hidden=false;document.body.classList.add('teaching');q('main').inert=q('header').inert=true}
   host.classList.remove('kWide');index=n;step=i;story=t;data=dataSet(s,ways);
   const {layer,r,year}=data,last=i===t.steps.length-1;
   host.style.setProperty('--hue',hues[n]);
   local('.kTitle').textContent=t.title;
   local('.kProgress').innerHTML=`<div class="kMeter" aria-hidden="true">${t.steps.map((z,j)=>`<i class="${j===i?'now':j<i?'past':''}"></i>`).join('')}</div>`+
    b('steps',`Steg ${i+1} av ${t.steps.length} ${icon('down',15)}`,'kCounter','Velg steg');
   const guess=i?notes.read(n,t.steps[i-1]).choice:null;
   local('.kCopy').innerHTML=`<div class="kInner">
    ${guess?`<div class="kGuess">Du valgte «${safe(guess)}»</div>`:''}<h2 tabindex="-1">${safe(s.title)}</h2><p>${safe(s.text)}</p>
    <div class="kQuestion">
     <div class="kThink"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 17c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8zM10 21h4"/></svg>${last?'Diskuter':'Tenk etter'}</div>
     <div>${safe(s.q)}</div>
     ${s.choices?`<div class="kVote">${s.choices.map((v,j)=>`<button data-k="vote-${j}" aria-pressed="false">${safe(v)}</button>`).join('')}</div>`:''}
    </div>
    ${b('deep',icon('source',17)+'Fordypning og kilder','kMoreBtn')}
   </div>`;
   notes.mount(n,i);
   local('.kCopy').scrollTop=0;
   local('.kFooter').innerHTML=b(i?'prev':'list',icon('prev',17)+(i?'Forrige':'Opplegg'),'kBack')+
     b('deep',icon('source',15)+'Mer','kTinyMore','Fordypning og kilder')+
     b(last?(n===8?'start-9':n===0?'start-12':'list'):'next',(last?(n===8?'Prøv kraftmiksen':n===0?'Til Sunndalsøra':'Flere opplegg'):'Neste steg')+icon('arrow',19),'kNext');
   local('.kGeo').hidden=!!s.sim;
   const lab=local('.kLab');lab.replaceChildren();lab.hidden=!s.sim;
   if(s.sim==='fall'||s.sim==='lager')auralab(lab,s.sim);
   else if(s.sim)kraftlab(lab,s.sim,state,sync);
   else{
     const label=layer?layer.name+(s.reserve?' · reserver':'')+' · '+year:r?.name||s.mapTitle||(s.polar?'Arktis · sett fra nord':t.tag);
     const toggle=local('.kSwitch');
     toggle.hidden=s.experiment!=='ice';
     local('.kBadge').hidden=!toggle.hidden;
     if(!toggle.hidden)toggle.innerHTML=b('march','Mars 2026')+b('sept','September 2026');
     if(!toggle.hidden)toggle.lastElementChild.setAttribute('aria-pressed','true');
     local('.kBadge').textContent=label;
     local('.kKey').innerHTML=mapKey(data);local('.kChart').innerHTML=chart(data);experiment(local('.kChart'),data,story);
     local('.kMap svg').setAttribute('aria-label',label+' · '+(s.area?s.pins.map(k=>placeNames[k]):(s.labels||[]).map(a=>a[2])).join(', '));
     map.draw(data)
   }
   sync();
   local('.kCopy h2').focus({preventScroll:true});fitText()
 }
 function fitText(){
   if(!story)return;
   const box=local('.kCopy');
   const small=window.matchMedia('(max-width:840px),(max-height:510px)').matches;
   for(const mini of small?[true]:[false,true]){
     host.classList.toggle('kMiniWrite',mini);
     for(const level of (mini?['normal','trim','compact','tight']:['normal','trim'])){
       host.dataset.fit=level;
       if(box.scrollHeight<=box.clientHeight+1)return
     }
   }
 }
 new ResizeObserver(()=>{if(!host.classList.contains('kWide'))fitText()}).observe(local('.kCopy'));
 async function act(a){
   const [key,val]=a.split('-');
   switch(key){
    case 'start':return show(+val,0);
    case 'list':return list();
    case 'exit':return exit();
    case 'steps':return popup(story.title,`<div class="kJump">${story.steps.map((s,i)=>b('jump-'+i,`<span>${i+1}</span>${safe(s.title)}${notes.answered(index,s)?'<b class="rCheck" aria-label="Besvart">✓</b>':''}`,i===step?'kCurrent':'')).join('')}</div>`,'kSteps');
    case 'jump':return show(index,+val);
    case 'prev':return show(index,step-1);
    case 'next':return show(index,step+1);
    case 'vote':return notes.vote(+val);
    case 'march':case 'sept':{
      const month=key==='march'?story.steps[step-1]:data.s;
      local('.kSwitch').querySelectorAll('button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.k===key));
      local('.kCaption').textContent=key==='march'?'Blått viser sjøis i mars 2026 · sammenlign med september':data.caption;
      map.draw(dataSet(month,ways));return
    }
    case 'expand':host.classList.toggle('kWide');return;
    case 'in':return map.zoomBy(1.6);
    case 'out':return map.zoomBy(1/1.6);
    case 'reset':return map.reset();
    case 'deep':return popup(data.s.title,extra(data),'kMore');
    case 'share':
     try{await navigator.clipboard.writeText(location.href);notify('Lenke til steget er kopiert')}
     catch{popup('Kopier lenke til steget',`<input aria-label="Lenke" readonly id="kUrl" value="${safe(location.href)}">`,'kMore');q('#kUrl').select()}
     return;
    case 'fullscreen':
     try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
     catch{notify('Fullskjerm er ikke tilgjengelig i denne nettleseren.')}
   }
 }
 document.addEventListener('click',e=>{
   const el=e.target.closest('[data-k]');if(!el)return;
   if(sheet.open)sheet.close();
   act(el.dataset.k)
 });
 document.addEventListener('keydown',e=>{
  if(!story||sheet.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea'))return;
  if(e.key==='Escape'){e.stopImmediatePropagation();if(host.classList.contains('kWide'))host.classList.remove('kWide');else exit();return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();show(index,step+(e.key==='ArrowRight'?1:-1))
  }
 },true);
 function openLink(p){
    const id=p.get('opplegg');
    if(id==='alle')list();
    else if(stories[+id-1])show(+id-1,Math.min(stories[+id-1].steps.length-1,Math.max(0,Math.floor(+p.get('steg')||1)-1)))
 }
 window.addEventListener('hashchange',()=>{const p=new URLSearchParams(location.hash.slice(1));if(!p.has('opplegg')){if(story)exit()}else openLink(p)});
 return {list,openLink}
}
