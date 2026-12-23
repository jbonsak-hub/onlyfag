import {render as classic} from './classics.js';
import {render as maps,warmMaps} from './maps.js?v=5';
import {render as puzzle,warmPuzzle} from './puzzles.js?v=6';

import {render as streetView} from './streetview.js?v=1';
import {render as grid} from './grid.js?v=6';

import {scoreUpdates} from './score-updates.js?v=1';

const art='/assets/geography/quiz-card-art/';
const modes=[
 ['flagg','Flagg','flags-17fa3afe370e',5,classic],
 ['hovedsteder','Hovedsteder','capitals-0125c13f43c2',5,classic],
 ['kart','Kart','./kart.svg',5,maps],
 ['mapwiz','MapWiz','mapwiz-c5d90f680025',5,maps],
 ['steder','Kjente steder','places-830fc9d17d9d',5,classic],
 ['streetview','Street View','./streetview.svg',5,streetView],
 ['worldle','Worldle','worldle-29d4d35f3042',1,maps],
 ['tradle','Tradle','tradle-f2b3a7b1b437',1,puzzle],
 ['travle','Travle','./travle.webp',1,puzzle],
 ['geogrid','GeoGrid','geogrid-8782b7ec9381',1,grid]
].map(([id,name,pic,n,render])=>({id,name,pic:pic.startsWith('.')?pic:art+pic+'.svg',n,render}));
const tips={
 flagg:'Kjenn igjen landet på flagget.',
 hovedsteder:'Koble landet og hovedstaden som hører sammen.',
 kart:'Finn stedet på kartet. Du har fem forsøk og mister 20 poeng for hver bom.',
 mapwiz:'Sett en nål på verdenskartet. Jo nærmere du treffer, desto flere poeng får du.',
 steder:'Velg riktig svar på spørsmål om kjente steder og severdigheter.',
 streetview:'Se deg rundt fra et fast sted og sett en nål på kartet. Alle får samme utsikt. Innen 10 km får du full pott.',
 worldle:'Kjenn igjen et land på formen og terrenget. Avstand og retning hjelper deg videre.',
 tradle:'Bruk eksportvarer og eksportverdi til å finne landet.',
 travle:'Koble to land med en sammenhengende rute over land. Konturhint halverer poengene du kan få.',
 geogrid:'Finn land som passer begge kravene i tre valgfrie ruter. Mindre kjente land gir flere poeng.'
};
const info=Object.fromEntries(modes.map(m=>[m.id,m]));
// Only older, already shared quizzes can still have this round.
info.globle={id:'globle',name:'Globle',pic:'./globle.webp',render:puzzle};
const app=document.querySelector('#app'),dialog=document.querySelector('#dialog');
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>n.toLocaleString('nb-NO');
const total=q=>q.layout.reduce((n,b)=>n+b.count,0);
const countLabel=n=>n===1?'1 oppgave':n+' oppgaver';
const time=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const host=location.hostname==='www.onlyfag.no'?'onlyfag.no':location.host;
const url=c=>location.protocol+'//'+host+'/'+c;
const format=c=>host+'/'+c;
const key=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
const valid=c=>/^M[23456789A-HJ-NP-Z]{5}$/.test(c);
const api=/^(127\.0\.0\.1|localhost)$/.test(location.hostname)?'/monster':'https://onlyfag-geography-scores.jack-bonsak.workers.dev/monster';
const storage={
 get(k){try{return JSON.parse(localStorage.getItem('monster:'+k))}catch{return null}},
 set(k,v){try{if(v==null)localStorage.removeItem('monster:'+k);else localStorage.setItem('monster:'+k,JSON.stringify(v))}catch{}}
};
const icons={
 back:'m14 6-6 6 6 6', next:'M4 12h16m-6-6 6 6-6 6', plus:'M5 12h14M12 5v14', minus:'M5 12h14',
 pause:'M8 5v14m8-14v14', resume:'m7 4 12 8-12 8z', refresh:'M20 12a8 8 0 1 1-2.3-5.7L20 9m0-6v6h-6',
 check:'m5 12 5 5 9-10', open:'M14 4h6v6m0-6L10 14m0-9H4v15h15v-6', close:'m6 6 12 12m0-12L6 18',
 copy:'M8 8h12v13H8zM4 16V3h11', chart:'M4 20h16M6 16v-6m6 6V4m6 12v-3',
 qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4m-7 4h3m4 0v-1m0-7v1',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2a16 16 0 0 1 0 20 16 16 0 0 1 0-20Z',
 trophy:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-4 1h8',
};
const icon=name=>`<svg aria-hidden="true" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
const msg={not_found:'Fant ikke quizen. Sjekk koden.',invalid_name:'Bruk et kort navn uten lenker, @ eller vinkelparenteser.',invalid_config:'Velg minst én modus og mellom 1 og 30 oppgaver i hver.',invalid_answer:'Svaret kunne ikke registreres. Prøv igjen.',expired:'Spilløkten er utløpt. Du kan starte på nytt.',retry:'Økten er oppdatert. Last siden på nytt for å fortsette.',rate_limited:'Mange spiller samtidig. Prøv igjen om litt.'};
async function request(path,body,token,signal){
 const timeout=AbortSignal.timeout(20000);
 const response=await fetch(api+path,{cache:'no-store',method:body?'POST':'GET',signal:signal && AbortSignal.any?AbortSignal.any([signal,timeout]):timeout,
   headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});
 const data=await response.json();
 if(!response.ok)throw Object.assign(Error(data.error),{code:data.error});
 return data;
}
const explain=e=>msg[e.code]||'Fikk ikke kontakt med quizserveren. Prøv igjen.';
let timer;
function notify(text){clearTimeout(timer);$('#notice').textContent=text;timer=setTimeout(()=>$('#notice').textContent='',3200)}
function modal(html){
 dialog.innerHTML=`<button type="button" class="btn x" aria-label="Lukk">${icon('close')}</button>`+html;
 dialog.querySelector('.x').onclick=()=>dialog.close();
 dialog.showModal();
}
function top(extras=''){
 return `<nav><a href="/geografi#verden-quiz">${icon('back')} Geo-quiz</a><div>${extras}</div></nav>`;
}
function join(){
 modal(`<form id="join"><h2>Bli med i en quiz</h2><label for="joincode">Spillkode</label>
 <input class="field codeinput" autocomplete="off" id="joincode" autocapitalize="characters" required placeholder="M…" autofocus>
 <small id="joinmsg" role="alert"></small><button class="btn primary wide">Åpne quiz ${icon('next')}</button></form>`);
 $('#join').onsubmit=e=>{
  e.preventDefault();
  let v=$('#joincode').value.trim().replace(/\/$/,'').split('/').pop().replace(/\s/g,'').toUpperCase();
  if(!valid(v)){$('#joinmsg').textContent='Koden starter med M og har seks tegn.';return}
  location.assign('?spill='+v);
 };
}
const osloTime=new Intl.DateTimeFormat('nb-NO',{timeZone:'Europe/Oslo',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
function showCreated(ms){
 if(!Number.isFinite(ms))return '';
 return '('+osloTime.format(ms).replace(', ', ' kl. ')+')';
}
function builder(){
 const recent=storage.get('recent')||[],saved=storage.get('config');
 const standard=modes.reduce((n,m)=>n+m.n,0);
 const presets=[['Enkel',modes.length,()=>1],['Klassisk',standard,m=>m.n],['Maraton',standard*2,m=>m.n*2]];
 // Migrate old presets while leaving custom lists and deselected modes alone.
 const previous=saved?.version===2 && saved.counts;
 const oldPreset=previous && presets.slice(1).find(([, ,amount])=>modes.every(m=>m.id==='streetview'||previous[m.id]===amount(m)));
 const counts=Object.fromEntries(modes.map(m=>{
  const defaultCount=previous && m.id==='streetview' ? (oldPreset?oldPreset[2](m):0) : m.n;
  return [m.id,previous?.[m.id]??defaultCount];
 }));
 const remember={...counts};
 app.innerHTML=top(`<button class="link" id="joinbtn">${icon('qr')} Har du en kode?</button>`)+`
 <header class="heading"><h1>Geokampen</h1>
 <div class="presets" role="group" aria-label="Hurtigvalg for antall oppgaver">${presets.map(([name,n],i)=>`<button data-preset="${i}">${name} <span>${n}</span></button>`).join('')}</div></header>
 <div class="builder"><section><div class="row choices"><h2>Velg moduser</h2><button id="toggle" class="link"></button></div>
 <div id="modes">${modes.map(m=>`<div class="mode" data-id="${m.id}">
 <span class="mode-tip" role="tooltip" id="tip-${m.id}">${tips[m.id]}</span>
 <button class="choose" aria-describedby="tip-${m.id}"><span class="tick">${icon('check')}</span><img src="${m.pic}" alt=""><span>${m.name}${m.id==='geogrid'?'<small>3 valgfrie ruter</small>':''}</span></button>
 <div class="number"><button type="button" aria-label="Færre oppgaver i ${m.name}">${icon('minus')}</button>
 <input inputmode="numeric" type="text" maxlength="2" title="0–30 oppgaver" aria-label="Antall oppgaver i ${m.name}" value="${counts[m.id]}">
 <button type="button" aria-label="Flere oppgaver i ${m.name}">${icon('plus')}</button></div></div>`).join('')}</div></section>
 <aside class="panel summary"><img class="atlas" src="./atlas.svg" alt="">
 <div class="space"><label for="title">Navn på quizen</label><input class="field" id="title" maxlength="52" placeholder="Geokampen" value="${esc(saved?.title)}">
 <div id="numbers" class="numbers" aria-live="polite"></div>
 <p class="note">Alle får de samme oppgavene i samme rekkefølge. Ved poenglikhet vinner den raskeste.</p>
 <div class="createbar"><div id="shortsummary"></div><button class="btn primary wide" id="create">Lag quiz ${icon('next')}</button></div>
 <div role="alert" class="err"></div></div></aside></div>
 ${recent.length?`<section class="recent"><h2>Dine siste quizer</h2><div>${recent.map(q=>`<a class="btn" href="?del=${esc(q.code)}"><span>${esc(q.title)}</span> <b>${esc(q.code)}</b><time>${showCreated(q.created)}</time></a>`).join('')}</div></section>`:''}`;
 // Old local entries contain just title and code. Read each missing date once.
 document.querySelectorAll('.recent time').forEach(async(el,i)=>{
  const q=recent[i];
  if(q.created || !valid(q.code))return;
  try{
   const {quiz}=await request('/'+q.code);
   if(!quiz.created)return;
   el.textContent=showCreated(quiz.created);
   const latest=storage.get('recent')||[];
   const row=latest.find(item=>item.code===q.code);
   if(row){row.created=quiz.created;storage.set('recent',latest)}
  }catch{} // A temporarily unavailable quiz must not block the builder.
 });
 $('#joinbtn').onclick=join;
 const save=()=>storage.set('config',{version:2,counts,title:$('#title').value.trim()});
 const cards=[...document.querySelectorAll('.mode')];
 function update(){
  const all=modes.reduce((v,m)=>v+counts[m.id],0),how=modes.filter(m=>counts[m.id]).length;
  cards.forEach(card=>{
   const n=counts[card.dataset.id];
   card.querySelector('.choose').setAttribute('aria-pressed',!!n);
   card.classList.toggle('on',!!n);
   const input=card.querySelector('input');
   if(document.activeElement!==input)input.value=n;
   input.previousElementSibling.disabled=n<=0;
   input.nextElementSibling.disabled=n>=30;
  });
  document.querySelectorAll('[data-preset]').forEach((el,i)=>el.setAttribute('aria-pressed',modes.every(m=>counts[m.id]===presets[i][2](m))));
  $('#toggle').textContent=how===modes.length?'Fjern alle':'Velg alle';
  $('#numbers').innerHTML=[[how,how===1?'modus':'moduser'],[all,all===1?'oppgave':'oppgaver'],[num(all*100),'maks poeng']].map(([v,l])=>`<div><strong>${v}</strong>${l}</div>`).join('');
  $('#shortsummary').innerHTML=`<b>${countLabel(all)}</b><br>${how} ${how===1?'modus':'moduser'}`;
  $('#create').disabled=!all;
  save();
 }
 cards.forEach(card=>{
  const k=card.dataset.id,input=card.querySelector('input');
  const set=n=>{counts[k]=Math.min(30,Math.max(0,n));if(counts[k])remember[k]=counts[k];update()};
  card.querySelector('.choose').onclick=()=>set(counts[k]?0:remember[k]||info[k].n);
  input.onfocus=()=>input.select();
  input.oninput=()=>{input.value=input.value.replace(/\D/g,'');if(+input.value>30)input.value=30;set(+input.value)};
  input.onblur=()=>input.value=counts[k];
  input.onkeydown=e=>{if(e.key==='Enter')input.blur();if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();set(counts[k]+(e.key==='ArrowUp'?1:-1));input.value=counts[k]}};
  input.previousElementSibling.onclick=()=>set(counts[k]-1);
  input.nextElementSibling.onclick=()=>set(counts[k]+1);
 });
 document.querySelectorAll('[data-preset]').forEach((el,i)=>el.onclick=()=>{for(const m of modes)remember[m.id]=counts[m.id]=presets[i][2](m);update()});
 $('#toggle').onclick=()=>{
  const reset=modes.every(m=>counts[m.id]);
  for(const m of modes)counts[m.id]=reset?0:counts[m.id]||remember[m.id]||m.n;
  update();
 };
 $('#title').oninput=save;
 $('#create').onclick=async()=>{
  const input={counts,title:$('#title').value.trim()||'Geokampen'},spec=JSON.stringify(input),pending=storage.get('pending');
  const token=pending?.spec===spec?pending.token:key();
  storage.set('pending',{token,spec});
  $('.builder').inert=true;$('.presets').inert=true;$('#create').textContent='Trekker oppgaver …';$('.err').textContent='';
  try{
   const {quiz}=await request('/create',input,token);
   storage.set('pending',null);
   storage.set('recent',[{title:quiz.title,code:quiz.code,created:quiz.created || Date.now()},...recent.filter(q=>q.code!==quiz.code)].slice(0,6));
   location.assign('?del='+quiz.code);
  }catch(e){$('.err').textContent=explain(e)}
  finally{$('.builder').inert=false;$('.presets').inert=false;$('#create').innerHTML='Lag quiz '+icon('next')}
 };
 update();
}
async function drawQR(el,code){
 const {default:QR}=await import('./qr.js');
 const qr=new QR(0,0);qr.addData(url(code));qr.make();
 const size=qr.getModuleCount();let d='';
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(qr.isDark(y,x))d+=`M${x},${y}h1v1h-1z`;
 el.innerHTML=`<svg viewBox="-4 -4 ${size+8} ${size+8}" shape-rendering="crispEdges" role="img" aria-label="QR-kode til ${esc(format(code))}"><rect x="-4" y="-4" width="100%" height="100%" fill="white"/><path fill="#162f30" d="${d}"/></svg>`;
}
function bigQR(q){
 modal(`<div class="projection"><h2>${esc(q.title)}</h2><div class="qr"></div><div class="code">${format(q.code)}</div></div>`);
 drawQR(dialog.querySelector('.qr'),q.code);
}
function overview(q){
 return `<section class="panel overview"><h2>${countLabel(total(q))} <span>· ${num(total(q)*100)} poeng</span></h2>
 <div>${q.layout.map(({mode,count})=>`<div class="item"><img src="${info[mode].pic}" alt="">${info[mode].name}<b>${count}</b></div>`).join('')}</div></section>`;
}
function share(q){
 app.innerHTML=top('<a href="./">Ny quiz '+icon('plus')+'</a>')+`<div class="lobby">
 <section class="panel share"><h1>${esc(q.title)}</h1>
 <button class="qr" title="Vis stor QR-kode" aria-label="Vis stor QR-kode"></button>
 <div class="shareline"><a href="/${q.code}" target="_blank" rel="noopener" class="code">${format(q.code)}</a>
 <button class="btn" id="copy" aria-label="Kopier lenken">${icon('copy')}</button></div>
 <a class="btn primary wide" target="_blank" rel="noopener" href="/${q.code}">Åpne quiz ${icon('open')}</a>
 <a class="btn wide" href="?resultater=${q.code}">${icon('chart')} Vis resultater</a>
 </section>${overview(q)}</div>`;
 drawQR($('.qr'),q.code);
 $('.qr').onclick=()=>bigQR(q);
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(url(q.code));notify('Lenken er kopiert')}catch{modal(`<label for="url">Kopier lenken</label><input class="field" id="url" readonly value="${url(q.code)}">`);$('#url').select()}};
}
function prefetch(q){
 if(!q.layout.some(b=>info[b.mode].render===puzzle) || $('link[rel=prefetch]'))return;
 const link=document.createElement('link');link.rel='prefetch';link.href='/assets/geography/maplab.html?quiz=monsterquiz&v=trade3';document.head.append(link);
}
const scoreURL=(c,player)=>'?resultater='+c+(player?'&spiller='+encodeURIComponent(player):'');
async function start(q){
 prefetch(q);warmMaps(q.layout.map(b=>b.mode));
 const c=q.code,k='run:'+c;
 let token=storage.get(k);
 if(token){
  try {
   const state=await request('/'+c+'/status',{},token);
   if(state.finished) return location.replace(scoreURL(c,state.player));
   return play(q,state,token);
  }catch(e){if(e.code!=='expired')throw e;storage.set(k,null)}
 }
 app.innerHTML=top(`<a href="?resultater=${c}">${icon('chart')} Vis resultater</a>`)+`<div class="lobby">
 <section class="panel"><img class="atlas" alt="" src="./atlas.svg"><form class="space" id="start">
 <p class="kicker">Spillkode ${c}</p><h1>${esc(q.title)}</h1>
 <label for="nick">Kallenavn på resultatlista</label>
 <input class="field" id="nick" autocapitalize="words" maxlength="24" autocomplete="off" placeholder="Velg et kallenavn" required>
 <p class="note">Opptil 100 poeng per oppgave. Tiden starter når du trykker på knappen og avgjør ved poenglikhet.</p>
 <button class="btn primary wide">Start quiz ${icon('next')}</button><div class="err" role="alert"></div></form>
 </section>${overview(q)}</div>`;
 token=key();
 $('#start').onsubmit=async e=>{
  e.preventDefault();const btn=$('#start button');btn.disabled=true;
  try{
   const state=await request('/'+c+'/start',{nickname:$('#nick').value.trim()},token);
   storage.set(k,token); play(q,state,token);
  }catch(e){$('.err').textContent=explain(e);btn.disabled=false}
 };
}

function play(q,state,token){
 const c=q.code,n=total(q),countries=state.countries,draftKey='draft:'+state.player;
 app.className='playing';
 app.innerHTML=`<header class="gamehead"><div class="round"><img alt="" id="modeimage"><div><div class="kicker" id="where"></div><h1 id="modename"></h1></div></div>
 <div class="player"><span>${esc(state.nickname)}</span><b id="points"></b></div></header>
 <div class="track">${q.layout.map(b=>`<div style="flex:${b.count}" title="${info[b.mode].name}"><i></i></div>`).join('')}</div>
 <section class="panel game"><div class="row status"><b id="progress"></b><button class="link" id="skip">Hopp over ${icon('next')}</button></div>
 <div id="task"></div><footer id="feedback" hidden></footer></section>`;
 const update=()=>{
   $('#points').textContent=num(state.score)+' poeng';
   let offset=0;
   document.querySelectorAll('.track i').forEach((bar,i)=>{
    let b=q.layout[i];bar.style.width=Math.min(100,Math.max(0,100*(state.index-offset)/b.count))+'%';
    offset+=b.count;
   });
 };
 const sequence=q.layout.flatMap(b=>Array(b.count).fill(b.mode));
 let current,upcoming;
 async function ask(){
  current?.abort();
  current=new AbortController();
  const {signal}=current;
  const {mode,question}=state.next,m=info[mode],index=state.index,foot=$('#feedback');
  let root=$('#task');
  if(upcoming && upcoming.index===index){
   root.remove();root=upcoming.node;upcoming=null;
   root.removeAttribute('style');root.id='task';
  }else root.replaceChildren();
  const pos=q.layout.findIndex(b=>b.mode===mode);
  $('#modeimage').src=m.pic;
  $('#modename').textContent=m.name;
  $('#where').textContent='Runde '+(pos+1)+' av '+q.layout.length;
  $('#progress').textContent='Oppgave '+(index+1)+' av '+n;
  const skip=$('#skip');
  skip.hidden=false;skip.disabled=true;
  root.inert=false;root.dataset.mode=mode;
  root.classList.remove('appear');void root.offsetWidth;root.classList.add('appear');
  foot.hidden=true;foot.innerHTML='';foot.className='';
  window.scrollTo(0,0);
  update();
  const draft=storage.get(draftKey);
  const save=value=>{if(!signal.aborted&&state.index===index)storage.set(draftKey,{index,value})};
  let locked=false,reveal;
  const hint=async moves=>{
   if(locked || signal.aborted || state.index!==index)throw Error('retry');
   locked=true;skip.disabled=true;
   try{
    const input=mode==='geogrid'?{index,moves}:{index};
    const send=()=>request('/'+c+'/hint',input,token);
    const progress=await send().catch(e=>{if(e.code)throw e;return send()});
    state.hintUsed=progress.hintUsed;
    if(mode==='geogrid'){
     const accepted=progress.next?.question?.hintMoves;
     if(!Array.isArray(accepted))throw Error('retry');
     state.next=progress.next;
     return accepted;
    }
    return progress;
   }finally{locked=false;if(!signal.aborted)skip.disabled=false}
  };
  const finish=async(answer,skipped=false)=>{
   if(signal.aborted || locked || state.index!==index)return;
   locked=true;skip.disabled=true;root.inert=true;
   foot.hidden=false;foot.innerHTML='<span role="status">Lagrer svar …</span>';
   try{
    state=await request('/'+c+'/answer',{index,answer,skip:skipped},token);
   }catch(e){
    locked=false;
    foot.innerHTML=`<span role="alert">${explain(e)}</span><button class="btn" id="retry">Prøv igjen</button>`;
    $('#retry').onclick=()=>e.code==='retry'||e.code==='expired'?location.reload():finish(answer,skipped);
    foot.scrollIntoView({block:'nearest'});
    return;
   }
   if(state.index===index && state.next?.question.guesses){
    locked=false;skip.disabled=false;root.inert=false;foot.hidden=true;foot.innerHTML='';
    reveal({retry:true,guesses:state.next.question.guesses});
    return;
   }
   storage.set(draftKey,null);
   skip.hidden=true;
   const result=state.last;
   update();
   try{if(typeof reveal==='function')reveal(result)}catch(e){console.warn(e)}
   if(['kart','mapwiz','streetview','tradle','geogrid'].includes(mode))root.inert=false;
   const next=state.next?.mode;
   const label=state.finished?'Vis resultater':mode===next?'Neste oppgave':'Neste · '+info[next].name;
   foot.className=result.points>0?'good':'miss';
   foot.innerHTML=`<div role="status"><b>${result.skipped?'Hoppet over':'+'+result.points+' poeng'}</b><span>${esc(result.feedback)}</span></div>
    <button class="btn primary" id="next">${label} ${icon('next')}</button>`;
   $('#next').onclick=()=>state.finished?location.replace(scoreURL(c,state.player)):ask();
   $('#next').focus({preventScroll:true});
   foot.scrollIntoView({block:'nearest'});
  };
  skip.onclick=()=>{
   modal(`<h2>Hoppe over oppgaven?</h2><p>Du får 0 poeng for denne oppgaven.</p><div class="row"><button class="btn" id="stay">Fortsett</button><button class="btn primary" id="pass">Hopp over</button></div>`);
   $('#stay').onclick=()=>dialog.close();
   $('#pass').onclick=()=>{dialog.close();finish(null,true)};
  };
  try {
   reveal=await m.render({mode,question,root,hint,hintUsed:!!state.hintUsed,submit:a=>finish(a),signal,countries,escape:esc,save,draft:draft?.index===index?draft.value:null});
   if(!signal.aborted && !locked)skip.disabled=false;
   if(!signal.aborted && !upcoming && info[sequence[index+1]]?.render===puzzle){
    const node=document.createElement('div');
    node.inert=true;
    node.style.cssText='position:absolute;visibility:hidden;pointer-events:none;overflow:hidden;inset:0 0 auto;height:1px';
    foot.before(node);upcoming={node,index:index+1};warmPuzzle(node);
   }
  }catch(e){
   if(signal.aborted)return;
   console.warn(e);skip.disabled=false;
   root.innerHTML='<p role="alert">Klarte ikke å laste oppgaven.</p><button class="btn" id="reload">Last inn igjen</button>';
   $('#reload').onclick=ask;
  }
 }
 ask();
}
async function dashboard(q,player){
 const c=q.code,n=total(q),max=n*100;
 app.innerHTML=top(`<button class="link" id="project">${icon('qr')} ${format(c)}</button>`)+`
 <div class="heading"><div><p class="kicker">Resultater</p><h1>${esc(q.title)}</h1></div>
 <div class="updates"><span class="live" id="live" role="status">Henter resultater …</span>
 <button class="btn" type="button" id="toggle-updates"></button></div></div>
 <section class="panel personal" hidden></section>
 <div class="scoregrid"><section class="panel ranking">
 <div class="row ranking-top"><div class="score-tabs" role="group" aria-label="Visning">
 <button type="button" id="finals" aria-pressed="true">${icon('trophy')} Resultatliste</button>
 <button type="button" id="follow" aria-pressed="false"><i></i> Live <span id="live-count"></span></button>
 </div><select id="filter" class="field" aria-label="Ranger etter"><option value="">Totalt</option>${q.layout.map(b=>`<option value="${b.mode}">${info[b.mode].name}</option>`).join('')}</select></div>
 <div id="scroll-hint" hidden>Rull sidelengs for å se alle rundene →</div>
 <div id="board" tabindex="0" role="region" aria-label="Resultater"></div></section>
 <aside class="panel standing"><h2>Oversikt</h2><div id="stats"></div>
 <button class="qr" aria-label="Forstørr QR-koden"></button><b class="code">${format(c)}</b>
 <a class="btn wide" href="?del=${c}">Del quiz ${icon('open')}</a></aside></div>`;
 $('.qr').onclick=$('#project').onclick=()=>bigQR(q);
 drawQR($('.qr'),c);
 let data,last='',live=false,synced=0;
 function liveTable(rows,playing){
  const teams=[...rows,...playing].sort((a,b)=>b.score-a.score || a.elapsed-b.elapsed);
  if(!teams.length)return '<div class="empty"><h3>Venter på spillere</h3><p>Lagene vises her når de starter quizen.</p></div>';
  const head=q.layout.map(({mode,count})=>{
   const {name,pic}=info[mode];
   return `<th scope="col" title="${name} · ${countLabel(count)} · ${num(100*count)} poeng">
     <img alt="" src="${pic}">${name==='Hovedsteder'?'Hoved&shy;steder':name}</th>`;
  }).join('');
  return `<table class="live-table" aria-label="Poeng per runde, inkludert lag som spiller nå">
    <thead><tr><th scope="col">Spiller / lag</th>${head}<th scope="col">Poeng<br>og tid</th></tr></thead><tbody>`+
    teams.map((r,i)=>{
     const playingNow=Number.isInteger(r.idx);
     let offset=0;
     const cells=q.layout.map(({mode,count})=>{
      const step=playingNow ? r.idx-offset+1 : count+1;
      offset+=count;
      if(step<1)return '<td class="later">–</td>';
      const score=num(r.splits[mode]??0);
      if(step>count)return `<td>${score}</td>`;
      return `<td class="current" aria-current="step" title="${info[mode].name} · Oppgave ${step} av ${count}">
       <div>${score}<small><i></i>${step}/${count}</small></div></td>`;
     }).join('');
     return `<tr class="${r.player===player?'me':''}"><th scope="row"><span>${i+1}</span> ${esc(r.nickname)}</th>${cells}
       <td><b>${num(r.score)}</b><small${playingNow?' data-ms="'+r.elapsed+'"':''}>${time(r.elapsed)}</small></td></tr>`;
    }).join('')+'</tbody></table>';
 }
 function scrollHint(){
  const board=$('#board');
  $('#scroll-hint').hidden=!live || board.scrollWidth<=board.clientWidth+1;
 }
 window.addEventListener('resize',scrollHint);
 function tick(){
  if(!live||document.hidden||updates.paused)return;
  const passed=performance.now()-synced;
  for(const el of document.querySelectorAll('#board [data-ms]'))el.textContent=time(+el.dataset.ms+passed);
 }
 const details=r=>`<div class="splits">${q.layout.map(b=>`<div><span>${info[b.mode].name}</span><i><em style="width:${r.splits[b.mode]/b.count}%"></em></i><b>${r.splits[b.mode]} / ${b.count*100}</b></div>`).join('')}</div>`;
 function render(){
  if(!data)return;
  const {rows,active}=data;
  $('#live-count').textContent=active;
  const personal=$('.personal'),rank=rows.findIndex(r=>r.player===player);
  const mine=rows[rank];
  personal.hidden=!mine;
  if(mine){
   personal.innerHTML=`<div><p class="kicker">${esc(mine.nickname)} · Din plassering</p><h2>${rank+1}. plass av ${rows.length}</h2>
    <p>${num(mine.score)} av ${num(max)} poeng · ${time(mine.elapsed)}</p></div>
    <button class="btn" id="breakdown">Se poeng per modus ${icon('chart')}</button>`;
   $('#breakdown').onclick=()=>show(mine);
  }
  const filter=$('#filter').value;
  const points=r=>filter?r.splits[filter]:r.score;
  const possible=filter?q.layout.find(b=>b.mode===filter).count*100:max;
  const sorted=filter?[...rows].sort((a,b)=>points(b)-points(a)||a.elapsed-b.elapsed):rows;
  $('#stats').innerHTML=[['Fullført',rows.length],['Pågår',active],['Snittpoeng',rows.length?num(Math.round(rows.reduce((t,r)=>t+r.score,0)/rows.length)):'–'],['Maks poeng',num(max)]].map(([l,v])=>`<div class="row">${l}<b>${v}</b></div>`).join('');
  const board=$('#board'),left=board.scrollLeft,top=board.scrollTop;
  if(live){
   board.onclick=null;
   board.innerHTML=liveTable(rows,data.playing||[]);
   board.scrollLeft=left;board.scrollTop=top;
   scrollHint();
   tick();
   return;
  }
  board.innerHTML=rows.length?`<div class="entry labels"><span>#</span><span>Spiller</span><span>Poeng</span><span>Total tid</span></div>`+sorted.map((r,i)=>`
  <button class="entry ${r.player===player?'me':''}" data-place="${i}">
   <b class="rank">${i+1}</b><span>${esc(r.nickname)}${r.player===player?' <small>Du</small>':''}</span>
   <span class="result"><i><em style="width:${points(r)/possible*100}%"></em></i>${num(points(r))}</span>
   <span>${time(r.elapsed)}</span></button>`).join(''):`<div class="empty">${icon('trophy')}<h3>Ingen har fullført ennå</h3><p>Resultatene vises her så snart spillerne er i mål.</p></div>`;
  function show(r){modal(`<h2>${esc(r.nickname)}</h2><p>${num(r.score)} av ${num(max)} poeng · ${time(r.elapsed)}</p>${details(r)}`)}
  $('#board').onclick=e=>{const btn=e.target.closest('[data-place]');if(btn)show(sorted[+btn.dataset.place])};
 }
 const badge=$('#live'),toggle=$('#toggle-updates');
 const updates=scoreUpdates({
  tick,
  load:(follow,signal)=>request('/'+c+'/scores'+(follow?'?live=1':''),null,null,signal),
  show(response){
   data=response;
   synced=performance.now();
   const signature=JSON.stringify(data);
   if(last!==signature){render();last=signature}
   else tick();
  },
  status(state,paused){
   const done=state==='finished';
   if(paused && !done && $('#board .loading'))$('#board .loading').textContent='Trykk på «Fortsett» for å hente rundepoeng.';
   badge.classList.toggle('connected',state==='connected');
   badge.classList.toggle('stopped',paused);
   const label=done?'Oppdatert kl. '+new Date().toLocaleTimeString('nb-NO',{hour:'2-digit',minute:'2-digit'}):
    paused?'Oppdatering på pause':state==='retry'?'Prøver igjen om litt …':
    state==='loading'?'Henter resultater …':'Oppdateres automatisk';
   if(badge.textContent!==label)badge.textContent=label;
   const action=done?'Oppdater':paused?'Fortsett':'Pause';
   if(toggle.textContent.trim()!==action){
    toggle.innerHTML=icon(done?'refresh':paused?'resume':'pause')+' '+action;
    toggle.title=done?'Hent nye resultater':paused?'Fortsett automatisk oppdatering':'Sett automatisk oppdatering på pause';
   }
  }
 });
 toggle.onclick=()=>updates.paused?updates.resume():updates.pause();
 function view(enabled){
  if(live===enabled)return;
  live=enabled;
  app.classList.toggle('following',live);
  $('#follow').setAttribute('aria-pressed',live);
  $('#finals').setAttribute('aria-pressed',!live);
  $('#filter').hidden=live;
  $('#scroll-hint').hidden=true;
  last='';
  if(live && !data?.playing && data?.active!==0){
   $('#board').innerHTML='<p class="loading">'+(updates.paused?'Trykk på «Fortsett» for å hente rundepoeng.':'Henter rundepoeng …')+'</p>';
  }else render();
  updates.view(live);
 }
 $('#follow').onclick=()=>view(true);
 $('#finals').onclick=()=>view(false);
 $('#filter').onchange=render;
 const onVisibility=()=>updates.visibility(!document.hidden);
 document.addEventListener('visibilitychange',onVisibility);
 window.addEventListener('pagehide',()=>updates.visibility(false),{once:true});
 onVisibility();
 updates.resume();
}
async function main(){
 const params=new URLSearchParams(location.search);
 const action=['resultater','spill','del'].find(k=>params.has(k));
 if(!action)return builder();
 const c=params.get(action).toUpperCase();
 try{
  if(!valid(c))throw {code:'not_found'};
  const {quiz}=await request('/'+c);
  document.title=quiz.title==='Geokampen'?'Geokampen · OnlyFag':quiz.title+' · Geokampen';
  if(action==='resultater')return await dashboard(quiz,params.get('spiller'));
  if(action==='del')return share(quiz);
  return await start(quiz);
 }catch(e){
  app.innerHTML=top()+`<section class="panel recovery"><h2>${explain(e)}</h2><button id="again" class="btn primary">${e.code==='not_found'?'Skriv inn kode':'Prøv igjen'}</button></section>`;
  $('#again').onclick=e.code==='not_found'?join:()=>location.reload();
 }
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
main();




