import {topics,views} from './topics.js?v=20261230-ga1';
import {store} from './store.js?v=20261230-ga1';
import {terms} from './terms.js?v=20261230-ga1';
import {glossary,flashcards} from './words.js?v=20261230-ga1';
import {mountBank,mountMixed} from './kit/bank.js?v=20261230-ga1';

const $=selector=>document.querySelector(selector),main=$('#innhold');
const svg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const byId=new Map(topics.map(t=>[t.id,t]));
const across=[['oppgaver','Blandet øving'],['begreper','Alle begreper'],['kort','Begreper flashcards']];
const sources=[
  ['Læreplan i naturfag, Vg1','https://www.udir.no/lk20/nat01-05/kompetansemaal-og-vurdering/kv1079'],
  ['NDLA: Arv og evolusjon','https://ndla.no/e/naturfag-sf/arv-og-evolusjon/c036e227d5'],
  ['Viten: Proteiner','https://www.viten.no/proteiner/proteiner'],
  ['Viten: Gentesting','https://www.viten.no/gentesting/genetisk-kode'],
  ['Store norske leksikon: Proteinsyntese','https://snl.no/proteinsyntese'],
  ['Bioteknologirådet','https://www.bioteknologiradet.no/temaer/'],
  ['Protein Data Bank (molekylene)','https://www.rcsb.org/'],
  ['National Human Genome Research Institute','https://www.genome.gov/genetics-glossary']
];

let route={},leave=null,ticket=0,opened='';
const parse=()=>{
  let [id,view,section]=decodeURIComponent(location.hash.slice(1)).split('/');
  if (id==='alle') return {id,view:across.some(([name])=>name===view)?view:'oppgaver',section};
  if (!byId.has(id)) id=topics[0].id;
  if (!views.some(([name])=>name===view)) view='kom-i-gang';
  return {id,view,section};
};
function drawMenu() {
  $('#subjects').innerHTML=topics.map(t=>{
    const p=store.percent(t.id);
    return `<div class="topic"${opened===t.id?' data-open':''}><button type="button" data-topic="${t.id}" aria-expanded="${opened===t.id}">${svg(t.icon)}<span>${t.title}</span>${p?`<b title="Riktig på første forsøk i de siste ${p.count} oppgavene">${p.value} %</b>`:''}</button><ul>${views.map(([view,name])=>`<li><a href="#${t.id}/${view}"${route.id===t.id&&route.view===view?' aria-current="page"':''}>${name}</a></li>`).join('')}</ul></div>`;
  }).join('');
  $('#extras').innerHTML=across.map(([view,name])=>`<a href="#alle/${view}"${route.id==='alle'&&route.view===view?' aria-current="page"':''}>${name}</a>`).join('');
}
$('#subjects').addEventListener('click',event=>{
  const button=event.target.closest('[data-topic]');if (!button) return;
  const id=button.dataset.topic;
  if (opened===id) {opened='';drawMenu();}
  else {opened=id;drawMenu();if (route.id!==id) location.hash=id+'/kom-i-gang';}
  $(`[data-topic="${id}"]`).focus();
});

// What the lesson engine asks of the page around it.
const api={
  setSection(anchor) {route.section=anchor;history.replaceState(history.state,'',`#${route.id}/${route.view}/${anchor}`);},
  scored:drawMenu
};
async function render() {
  const mine=++ticket;
  leave?.();leave=null;menu(false);route=parse();
  const topic=byId.get(route.id),{view,section}=route;
  if (topic) opened=topic.id;
  drawMenu();
  $('#page-title').textContent=topic?.title??across.find(([name])=>name===view)[1];
  document.title=`${topic?.title??'Gener og arv'} · OnlyFag`;
  $('#views').innerHTML=topic?views.map(([name,label])=>`<a href="#${topic.id}/${name}"${name===view?' aria-current="page"':''}>${label}</a>`).join(''):'';
  $('#views [aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  main.dataset.view=view;main.innerHTML='<p class="loading">Henter …</p>';window.scrollTo(0,0);
  const host=document.createElement('div');host.className='view';
  let start;
  try {
    if (view==='kom-i-gang') {
      const lesson=await topic.start();
      start=()=>{host.innerHTML=lesson.page;return lesson.mount(host,api,{section});};
    } else if (view==='fagstoff') {
      const overview=await topic.overview();
      start=()=>overview(host,api,section);
    } else if (view==='oppgaver') {
      if (topic) {const questions=await topic.bank();start=()=>mountBank(host,topic,questions,{api,section});}
      else {const all=await Promise.all(topics.map(async t=>(await t.bank()).map(q=>({...q,topic:t}))));start=()=>mountMixed(host,all.flat(),{api});}
    } else start=()=>(view==='kort'?flashcards:glossary)(host,topic?terms.filter(t=>t.topic===topic.id):terms,topic);
  } catch (error) {
    console.error(error);
    if (mine===ticket) main.innerHTML='<p class="loading">Siden kunne ikke hentes. Sjekk nettet, og prøv igjen.</p>';
    return;
  }
  if (mine!==ticket) return;
  main.replaceChildren(host);leave=start()??null;
}

function menu(open) {
  $('#sidebar').classList.toggle('open',open);$('#shade').hidden=!open;$('.workspace').inert=open;
  $('#menu-button').setAttribute('aria-expanded',String(open));
  if (open) $('#close-nav').focus();
}
$('#menu-button').onclick=()=>menu(true);
$('#shade').onclick=$('#close-nav').onclick=()=>{menu(false);$('#menu-button').focus();};
addEventListener('keydown',event=>{if (event.key==='Escape'&&$('#sidebar').classList.contains('open')) $('#close-nav').click();});
matchMedia('(min-width:861px)').onchange=()=>menu(false);

$('#theme').innerHTML=svg('M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z');
$('#theme').onclick=()=>{
  const dark=document.documentElement.classList.toggle('dark');document.body.classList.toggle('dark',dark);
  try {localStorage.setItem('chemTheme',dark?'dark':'light');} catch {}
};
const full=$('#full');full.innerHTML=svg('M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5');full.hidden=!document.fullscreenEnabled;
full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
$('#sources').innerHTML=sources.map(([name,url])=>`<li><a href="${url}" target="_blank" rel="noopener">${name}</a></li>`).join('');
$('#info').onclick=()=>{$('#confirm').hidden=true;$('#about').showModal();};
$('#clear').onclick=()=>{$('#confirm').hidden=false;};
$('#no').onclick=()=>{$('#confirm').hidden=true;};
$('#yes').onclick=()=>{store.clear();$('#about').close();render();};
addEventListener('hashchange',render);
render();
