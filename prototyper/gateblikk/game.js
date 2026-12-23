import {createViewer} from './viewer.js?v=3';
import {createAtlas} from './atlas.js?v=3';
import * as streets from './places.js?v=3';

const $=id=>document.getElementById(id), game=$('game'), panel=$('panel');
const fixed=game.hasAttribute('data-fixed');
const {km,points}=streets;
const {generate,getPlace,parseGame,encodeGame,remember}=fixed
  ?await import('../gateblikk-360/round.js?v=4'):streets;
const icons={
  left:'M15 5 8 12l7 7',right:'m9 5 7 7-7 7',up:'m5 15 7-7 7 7',down:'m5 9 7 7 7-7',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'m6 6 12 12M18 6 6 18',
  full:'M9 3H3v6M15 3h6v6M3 15v6h6m6 0h6v-6',expand:'M14 4h6v6m0-6-7 7m-9 3v6h6m-6 0 7-7',
  share:'M6 10a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5M18 2a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5M18 17a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5M8 11l8-5M8 14l8 4',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0m-13-3a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3v.2',
  home:'M4 10v11m0-17c6-5 10 5 16 0v10c-6 5-10-5-16 0V4Z',
  copy:'M8 8h13v13H8zM15 4V3H3v12h1',
  pin:'M12 22S4 14.5 4 9a8 8 0 1 1 16 0c0 5.5-8 13-8 13Zm3-13a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17'
};
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="none"><path d="'+icons[id]+'"/></svg>';
for(const el of document.querySelectorAll('[data-icon]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
const badge=(el,label)=>{el.title=label;el.setAttribute('aria-label',label)};
let controller,deck,results,index,original,photo,guess,allKeys,heading,walking,review,shareURL;
let loadToken=0,tipTimer;
const state=()=>game.dataset.state;
const change=name=>{game.dataset.state=name;$('load').hidden=!['loading','error'].includes(name)};
const isLarge=()=>game.classList.contains('large');
const viewer=createViewer($('scene'),deg=>{
  heading=deg;
  $('north').querySelector('svg').style.transform='rotate('+(-deg)+'deg)';
});
const atlas=createAtlas($('atlas'),p=>{
  if(state()!=='play')return;
  guess=p;
  $('submit').innerHTML=icon('pin')+'Svar';
  $('submit').classList.add('chosen');
  $('mobile').innerHTML=icon('map')+'Se svaret ditt';
});
function enlarge(yes){
  game.classList.toggle('large',yes);
  $('backdrop').hidden=!yes&&state()!=='end';
  $('size').innerHTML=icon(yes?'close':'expand');
  badge($('size'),yes?'Lukk stort kart':'Større kart');
  $('reveal').hidden=yes||state()!=='answer';
  $('scene').inert=yes||state()==='end';
  $('backdrop').inert=state()==='end';
  atlas.resize();
}
function tip(t='',delay=3000){
  clearTimeout(tipTimer);
  $('tip').textContent=t;
  if(t&&delay)tipTimer=setTimeout(()=>tip(),delay);
}
function credit(p){
  const link=(href,title)=>{
    const a=document.createElement('a');
    a.href=href;a.textContent=title;a.target='_blank';a.rel='noopener noreferrer';
    return a;
  };
  const author=p.source+' · '+p.author;
  // Some source URLs contain the answer. Keep credit visible during play.
  if(fixed&&state()==='play'){
    // Source names, photographers and URLs can all give away the location.
    const details=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Bildekilde og lisens';
    details.append(summary,link(p.link,author),' · ',link(p.licenseURL,p.license));
    $('credit').replaceChildren(details);
  }else $('credit').replaceChildren(link(p.link,author),' · ',link(p.licenseURL,p.license));
}
const images=new Map();
function image(url,panorama){
  if(images.has(url))return images.get(url);
  const task=new Promise((resolve,reject)=>{
    const img=new Image();
    img.crossOrigin='anonymous';img.decoding='async';
    const timeout=setTimeout(()=>{img.removeAttribute('src');reject(Error('Bildet tok for lang tid'))},14000);
    img.onerror=()=>{clearTimeout(timeout);reject(Error('Bilde mangler'))};
    img.onload=()=>{
      clearTimeout(timeout);
      if(Math.abs(img.naturalWidth/img.naturalHeight-(panorama?.ratio||2))>.06)reject(Error('Ikke et helt panorama'));
      else resolve(img);
    };
    img.src=url;
  });
  images.set(url,task);
  if(images.size>(fixed?2:5))images.delete(images.keys().next().value);
  task.catch(()=>images.delete(url));
  return task;
}
async function picture(p,token){
  for(const url of p.urls){
    if(token!==loadToken)return;
    try{return await image(url,p.panorama)}catch{}
  }
  throw Error('Bildet er utilgjengelig');
}
function updateWalk(){
  const atStart=photo.key===original.key;
  $('walk').hidden=!photo.next&&!photo.prev;
  $('stepsAway').textContent=atStart?'':distance(km(photo,original))+' fra start';
  for(const dir of ['prev','next'])$(dir).disabled=!!walking||!photo[dir];
  $('north').hidden=!photo.north;
  credit(photo);
}
function renderPhoto(p,img,token,first=false){
  photo=p;
  viewer.set(img,p.offset,first?p.offset+(p.yaw||0):heading,p.coverage,p.panorama);
  if(fixed){
    const label=p.panorama&&!p.panorama.loop?(p.panorama.ratio<2?'Utsnitt':'Panorama'):'360°';
    game.querySelector('.brand span').textContent=label==='360°'?'Fast ståsted':label;
    $('scene').setAttribute('aria-label',label+'. Dra med mus eller bruk piltastene. Zoom med pluss og minus.');
  }
  updateWalk();
  if(p.hd&&img.src!==p.hd){
    // Upgrade in place; turning the camera must never interrupt the new texture.
    setTimeout(()=>{
      if(token!==loadToken||state()!=='play')return;
      image(p.hd,p.panorama).then(large=>{
        images.delete(p.hd);
        if(token===loadToken&&img.width<large.width)viewer.refine(large);
      }).catch(()=>{});
    },480);
  }
}
async function walk(dir){
  if(fixed||walking||!photo?.[dir]||isLarge()||!['play','answer'].includes(state()))return;
  const token=++loadToken;
  walking=true;updateWalk();tip('Henter gatebilde …',0);
  try{
    const p=await getPlace(photo[dir],controller.signal);
    if(km(photo,p)>.4||km(original,p)>2)throw Error('Utenfor området');
    const img=await picture(p,token);
    if(token!==loadToken)return;
    renderPhoto(p,img,token);
    tip();
  }catch{
    if(token===loadToken)tip('Ingen flere gatebilder i denne retningen.');
  }finally{if(token===loadToken){walking=false;updateWalk()}}
}
async function home(){
  if(photo.key===original.key&&!walking){viewer.reset();return}
  const token=++loadToken;
  walking=true;updateWalk();tip('Tilbake til start …',0);
  try{
    const img=await picture(original,token);
    if(token===loadToken){renderPhoto(original,img,token,true);tip()}
  }catch{if(token===loadToken)tip('Kunne ikke hente startbildet.')}
  finally{if(token===loadToken){walking=false;updateWalk()}}
}
function distance(k){
  return k<1?Math.round(1000*k)+' m':k.toLocaleString('nb-NO',{maximumFractionDigits:k<10?1:0})+' km';
}
const sum=()=>results.reduce((n,v)=>n+v.points,0);
function score(){
  $('counter').textContent='Sted '+(index+1)+' av 5';
  $('total').textContent=sum()+' p';
  [...$('steps').children].forEach((el,i)=>el.className=i===index&&!results[i]?'now':results[i]?'done':'');
}
function error(message){
  change('error');$('wait').textContent=message;
  $('retry').hidden=false;$('replace').hidden=false;
}
function start(hash=''){
  if(fixed)for(const dialog of game.querySelectorAll('dialog[open]'))dialog.close();
  controller?.abort();
  controller=new AbortController();
  results=[];index=0;review=false;shareURL='';
  $('end').hidden=true;
  const pinned=parseGame(hash);
  if(hash&&!pinned){
    enlarge(false);error('Lenken til denne runden er ugyldig.');$('retry').hidden=true;return;
  }
  const {signal}=controller;
  deck=pinned?pinned.map(key=>Promise.resolve(key)):generate(signal);
  allKeys=Promise.all(deck).then(keys=>{
    if(signal.aborted)return;
    const url=new URL(location.href);
    url.hash=pinned?hash:encodeGame(keys);
    shareURL=url.href;
    history.replaceState(null,'',url);
    return keys;
  }).catch(()=>null);
  step(0);
}
function fresh(){
  history.replaceState(null,'',location.pathname);
  start();
}
async function step(i,isReview=false){
  const token=++loadToken;
  index=i;review=isReview;
  change('loading');tip();
  $('end').hidden=$('result').hidden=$('retry').hidden=$('replace').hidden=true;
  $('submit').hidden=false;
  $('submit').innerHTML=icon('pin')+'Velg sted på kartet';
  $('submit').classList.remove('chosen');
  $('mobile').innerHTML=icon('map')+'Vis kart';
  $('wait').textContent='Henter gatebilde …';
  guess=null;walking=false;enlarge(false);score();atlas.reset();
  try{
    const key=await deck[index];
    if(token!==loadToken)return;
    const p=await getPlace(key,controller.signal);
    const img=await picture(p,token);
    if(token!==loadToken)return;
    original=p;
    remember(key);
    change('play');renderPhoto(p,img,token,true);
    if(review){showResult();return}
    if(p.panorama&&!p.panorama.loop)tip(p.panorama.ratio<2?'Utsnitt · Zoom inn for å se detaljer':'Panorama · Dra sidelengs for å se mer',3200);
    else if(!i)tip(fixed?'Dra for å se deg rundt · Zoom inn':p.next||p.prev?'Dra for å se deg rundt · Gå med pilene':'Dra for å se deg rundt · Zoom for å finne spor',4200);
    else if(!fixed&&!p.next&&!p.prev)tip('360° · Ett ståsted',2400);
    // Only one following preview, never the whole set of full-resolution photos.
    if(i<4&&!navigator.connection?.saveData){
      setTimeout(async()=>{
        try{
          const key=await deck[i+1];
          if(token!==loadToken)return;
          const p=await getPlace(key,controller.signal);
          if(token===loadToken)await image(p.urls[0],p.panorama);
        }catch{}
      },1500);
    }
  }catch{
    if(token===loadToken)error('Fikk ikke lastet dette stedet. Prøv igjen for å beholde samme runde.');
  }
}
function submit(){
  if(state()!=='play')return;
  if(!guess){enlarge(true);$('atlas').querySelector('canvas')?.focus();return}
  const d=km(original,guess);
  results[index]={guess,place:original,d,points:points(d)};
  showResult();
}
function showResult(){
  const r=results[index];
  tip();change('answer');
  if(fixed)credit(original);
  $('submit').hidden=true;
  $('result').hidden=false;
  $('location').textContent=r.place.city;
  $('nation').textContent=r.place.country+(r.place.estimated?' · Omtrentlig posisjon':'');
  $('dist').textContent=distance(r.d);
  $('award').textContent='+'+r.points+' p';
  $('advance').querySelector('span').textContent=review?'Til resultatet':index===4?'Vis resultat':'Neste sted';
  score();enlarge(true);
  atlas.reveal(r.guess,r.place);
  $('advance').focus({preventScroll:true});
}
function end(){
  ++loadToken;
  change('end');enlarge(false);tip();
  $('end').hidden=false;
  $('score').textContent=sum()+' av 500 poeng';
  $('list').replaceChildren();
  results.forEach((r,i)=>{
    const row=document.createElement('button');
    row.innerHTML='<span></span><em></em><b></b>'+icon('right');
    const city=row.querySelector('span'),nation=document.createElement('small');
    city.textContent=r.place.city;
    nation.textContent=r.place.country+(r.place.estimated?' · Omtrentlig posisjon':'');
    city.append(nation);
    row.querySelector('em').textContent=distance(r.d);
    row.querySelector('b').textContent=r.points+' p';
    row.title='Se gatebildet og kartet igjen';
    row.onclick=()=>step(i,true);
    $('list').append(row);
  });
  $('challenge').focus({preventScroll:true});
}
async function share(){
  $('sharing').showModal();
  $('qr').replaceChildren();$('copy').hidden=$('link').hidden=true;
  $('copy').innerHTML=icon('copy')+'Kopier lenke';
  $('shareStatus').textContent='Henter de fem startstedene …';
  const keys=await allKeys;
  if(!keys||!shareURL){$('shareStatus').textContent='Kunne ikke lage lenke.';return}
  $('shareStatus').textContent='';
  $('copy').hidden=$('link').hidden=false;
  $('link').value=shareURL;
  try{
    const {default:QR}=await import('../../geokampen/qr.js');
    const qr=new QR(0,0);
    qr.addData(shareURL);qr.make();
    const n=qr.getModuleCount();
    let path='';
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))path+='M'+x+' '+y+'h1v1h-1z';
    $('qr').innerHTML='<svg aria-label="QR-kode til runden" role="img" viewBox="-4 -4 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><path fill="#142d27" d="'+path+'"/></svg>';
  }catch{}
}
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(shareURL);$('copy').textContent='Lenken er kopiert'}
  catch{$('link').select();$('shareStatus').textContent='Kopier den markerte lenken.'}
};
$('link').onclick=()=> $('link').select();
$('challenge').onclick=$('share').onclick=share;
$('help').onclick=()=>$('info').showModal();
for(const el of document.querySelectorAll('dialog button.close'))el.onclick=()=>el.closest('dialog').close();
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
  try{await (document.fullscreenElement?document.exitFullscreen():game.requestFullscreen())}catch{tip('Fullskjerm er ikke tilgjengelig.')}
};
$('in').onclick=()=>viewer.zoom(1.32);
$('out').onclick=()=>viewer.zoom(1/1.32);
$('home').onclick=home;
$('north').onclick=()=>viewer.turn(-heading);
$('prev').onclick=()=>walk('prev');
$('next').onclick=()=>walk('next');
$('mobile').onclick=$('reveal').onclick=()=>enlarge(true);
$('size').onclick=()=>enlarge(!isLarge());
$('backdrop').onclick=()=>enlarge(false);
$('submit').onclick=submit;
$('advance').onclick=()=>index===4||review?end():step(index+1);
$('new').onclick=$('replace').onclick=fresh;
$('retry').onclick=()=>step(index,review);
window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'&&isLarge())enlarge(false);
  if(!isLarge()&&state()==='play'){
    if(e.key.toLowerCase()==='w')walk('next');
    if(e.key.toLowerCase()==='s')walk('prev');
    if(e.key.toLowerCase()==='m')enlarge(true);
  }
});
window.addEventListener('hashchange',()=>start(location.hash));
start(location.hash);
