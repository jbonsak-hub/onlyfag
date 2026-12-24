import {fuels,layers,layerById,groups} from './layers.js';
import {stories} from './stories.js';
import {createMap} from './map.js';
import {init,series,sourceMix,values,allYears,countries,byName,amount,scaleFor} from './engine.js';
import {icon,cargo,fuelNames,safe,fmt,keyText,src,spark,barList} from './ui.js';
const $=s=>document.querySelector(s);
const {routes,passages}=window;
const files=name=>new URL(name,import.meta.url);
const data=async name=>{let r=await fetch(files(name));if(!r.ok)throw Error(name);return r.json()};
const [geo,packed,resources]=await Promise.all([data('verden.json'),data('serier.json'),data('potensial.json')]).catch(err=>{$('#loading').textContent='Kunne ikke hente kartet. Prøv å laste siden på nytt.';throw err});
init(geo,packed,resources);
const ways=Object.fromEntries([...routes,...passages].map(r=>[r.id,r]));
const param=new URLSearchParams(location.hash.slice(1));
const initial=layerById[param.get('lag')]||layerById.mix;
let layer=initial,years=allYears(layer),year=+param.get('aar'),res=param.get('vis')==='reserver'&&!!layer.reserves;
const defaultYear=l=>l.values?l.year:l.id==='mix'||l.section.startsWith('Strøm')?2024:l.id==='energy_per_capita'||l.id==='primary_energy_consumption'?2023:allYears(l).at(-1);
if(!years.includes(year))year=defaultYear(layer);
function validLand(s){return byName.some(c=>c.id===s)?s:''}
let sel=validLand(param.get('land')),comp=sel?validLand(param.get('mot')):'',compare=false,route=ways[param.get('rute')]?.id||'',category=route||param.has('handel')?4:layer.group;
let filter='',story=null,step=0,view,trade=false,activeWays=[],activePass=[],marker,markerName,playing=null,names=param.get('navn')==='1';
const cache={},catalog={kraftverk:'Kraftverk',felt:'Olje- og gassfelt',gruver:'Gruver og forekomster',lng:'LNG-terminaler'};
let overlay='',filterPin='',pinRows=[],pinVersion=0;
const tabs=['Energy','Mineral','Nature','Work','Trade','Explore'];
const nav=$('nav'),details=$('#details'),choose=$('#choose'),sheet=$('#sheet'),timebar=$('#timebar'),search=$('#seek'),hits=$('#hits');
const btn=(action,id,label,cls='')=>`<button class="${cls}" data-do="${action}" data-id="${safe(id)}">${label}</button>`;
const subhead=(title,right='')=>`<div class="between subt"><h3>${safe(title)}</h3>${right}</div>`;
const option=(action,id,title,sub='',on=false)=>btn(action,id,`<span>${safe(title)}${sub?`<small>${safe(sub)}</small>`:''}</span>${icon('next',16)}`,'choice'+(on?' active':''));
const badge=(t,color)=>`<span class="legend-item"><i class="dot" style="background:${color}"></i>${safe(t)}</span>`;
function announce(t){const el=$('#feedback');el.textContent=t;el.classList.add('shown');clearTimeout(announce.t);announce.t=setTimeout(()=>el.classList.remove('shown'),2800)}
const extraMats={platinagruppen:'Platinametaller',niob_tantal:'Niob og tantal',jordarter:'Sjeldne jordarter',lng:'LNG'};
const mineralName=id=>layerById[id]?.name||extraMats[id]||id[0].toUpperCase()+id.slice(1);
const pinLabel=r=>overlay==='kraftverk'?fuelNames[r[4]]||r[4]:r[3].split(',').map(mineralName).join(' · ');
const pinInfo=r=>[r[2],[countries[r[5]||r[4]]||(r[4]==='GIB'?'Gibraltar':''),pinLabel(r)].filter(Boolean).join(' · '),overlay==='kraftverk'?fmt(r[3])+' MW':''];
const powerPalette={Hydro:'hydro',Wind:'wind',Solar:'solar',Oil:'oil',Gas:'gas',Coal:'coal',Biomass:'biofuel',Nuclear:'nuclear'};
const pinColor=r=>overlay==='kraftverk'?fuels[powerPalette[r[4]]]?.[1]||'#595659':overlay==='felt'?(r[3]==='gass'?cargo.Gass:r[3]==='olje'?cargo.Olje:'#403c5a'):overlay==='lng'?(r[3]==='eksport'?'#9243ae':r[3]==='import'?'#156d82':'#304363'):r[3]==='kull'?'#35495a':'#bd5115';
const map=createMap(geo,{
 info:id=>[countries[id],trade?'':view.text(id),!trade&&layer.id==='mix'&&series.electricity_generation[year]?.[id]>0?fmt(series.electricity_generation[year][id])+' TWh totalt':''],
 wayInfo:id=>[ways[id].name,ways[id].type||'Passasje'],pinColor,pinInfo,
 country:id=>selectLand(id),way:pickWay,pin:showPoint,clear:()=>{if(!story){if(trade)pickWay('');else{sel=comp='';compare=false;render()}}}
});
$('#loading').remove();$('#loupe').innerHTML=icon('search');
for(let id of ['source','share','full','reset'])$(`[data-do="${id}"]`).innerHTML=icon(id,19);
nav.innerHTML=groups.map((g,i)=>btn('tab',i,icon(tabs[i],19)+g)).join('');
const currentNames=()=>[sel,comp].filter(Boolean);
const indicator=()=>res?'Reserver':layer.name;
const chosenRoute=()=>ways[route];
function changeLayer(id,keep=true){
 stop();const last=layer,oldRes=res;
 layer=layerById[id];years=allYears(layer);
 if(!keep||!years.includes(year)||last.values||last.section!==layer.section&&layer.group!==last.group)year=defaultYear(layer);
 res=!!(keep&&oldRes&&layer.reserves);
 route=filter='';category=layer.group;compare=false;story=null;marker=null;
}
function selectLand(id,fly=false){
 if(!validLand(id))return;
 if(trade){changeLayer('mix',false);resetPins()}
 if(sel&&compare&&id!==sel){comp=id;compare=false;map.zoomBy(1)}
 else{sel=id;comp='';compare=false;if(fly)map.focus(id)}
 render()
}
function changeTab(i){
 stop();compare=false;
 if(i===5){storyList();return}
 if(i===category&&!story){if(i<4)layerList();else routeList();return}
 const prev=category;story=null;marker=null;filter=route='';resetPins();
 if(i===4){sel=comp='';category=i;map.zoomBy(1)}
 else{changeLayer(['mix','bauxitt','AG.LND.FRST.ZS','SL.AGR.EMPL.ZS'][i],false);if(prev===4)map.zoomBy(1)}
 render()
}
function selectWay(id,focus){
 route=id;category=4;comp=sel='';compare=false;
 const r=ways[id];
 if(focus){if(r?.xy)map.zoomTo(r.xy,4.1);else if(r)map.fitWay(r);else map.zoomBy(1)}
}
function pickWay(id){stop();story=null;marker=null;filter='';selectWay(id,true);render()}
function lesson(n,i){
 const s=stories[n];if(!s||!s.steps[i])return;
 stop();resetPins();filter='';res=false;sel=comp='';marker=null;
 let [id,title,,,coords]=s.steps[i];const code=s.steps[i][3];
 if(id.endsWith('@'))selectWay(id.slice(0,-1),true);
 else{changeLayer(id,false);sel=code||'';if(coords){marker=coords;markerName=title.split(' · ')[0];map.zoomTo(coords,18)}else if(code)map.focus(code);else map.zoomBy(1)}
 story=s;step=i;render()
}
function shareState(){
 const p=new URLSearchParams();
 if(story){p.set('opplegg',stories.indexOf(story)+1);p.set('steg',step+1)}
 if(trade){p.set('handel',filter);if(route)p.set('rute',route)}
 else{p.set('lag',layer.id);if(!layer.values)p.set('aar',year);if(res)p.set('vis','reserver');if(sel)p.set('land',sel);if(comp)p.set('mot',comp)}
 if(names)p.set('navn','1');
 if(overlay){p.set('punkt',overlay);if(filterPin)p.set('type',filterPin)}
 history.replaceState(null,'','#'+p.toString())
}
function draw(){
 activeWays=trade?routes.filter(r=>route?(route===r.id||r.via.includes(route)||route.startsWith('konteiner-')&&r.id.startsWith('konteiner-')):!filter||filter===r.cargo):[];
 activeWays.sort((a,b)=>(a.id===route)-(b.id===route));
 activePass=trade?passages.filter(p=>!route&&!filter||p.id===route||activeWays.some(r=>r.via.includes(p.id))).sort((a,b)=>(b.id===route)-(a.id===route)):[];
 const isRoute=!!chosenRoute()?.path;
 const color=id=>trade?'#b5ccbc':overlay?d3.interpolateRgb(view.color(id),'#f0f3ec')(.71):view.color(id);
 map.draw({trade,route,sel,comp,marker,markerName,color,names,ways:activeWays,passages:isRoute?activePass.filter(p=>chosenRoute().via.includes(p.id)):activePass});
}
function legend(){
 const el=$('#legend');let body;
 if(overlay&&pinRows.length){
   const kinds=[...new Set(pinRows.map(r=>overlay==='kraftverk'?r[4]:overlay==='gruver'?(r[3]==='kull'?'kull':'mineraler'):r[3]))];
   const points=kinds.map(k=>{const r=overlay==='kraftverk'?[0,0,0,0,k]:[0,0,0,k];return badge(k==='mineraler'?'Mineraler':pinLabel(r),pinColor(r))});
   el.classList.remove('quant');el.innerHTML=points.join('')+'<span class="tiny">'+(overlay==='kraftverk'?'GEM · sept. 2026':overlay==='felt'?'GEM · mars 2026':overlay==='lng'?'GEM · okt. 2026':'Flere kildeår · også historiske forekomster')+'</span>';return
 }
 if(trade)body=Object.entries(cargo).filter(([k])=>activeWays.some(r=>r.cargo===k)).map(([k,c])=>badge(k,c)).join('')+'<span class="tiny">Heltrukket sjøvei · stiplet landrute, rør eller kabel</span>';
 else if(layer.id==='mix'){
  const used=new Set(Object.values(view.top).filter(Boolean).map(d=>d.id));
  body=Object.entries({...fuels,tie:['Delt førsteplass','#869b9a']}).filter(([k])=>used.has(k)).map(([k,[t,c]])=>badge(t,c)).join('')
 }else{
  let {cuts,ramp}=view.pal;
  body=`<div class="scale"><b>${safe(layer.unit)}</b><div class="ramp">${ramp.map((c,i)=>`<span style="background:${c}">${i?`<b>${fmt(cuts[i-1])}</b>`:''}</span>`).join('')}</div></div>`;
 }
 el.innerHTML=body+(!trade?badge('Mangler tall','#d4dfdd'):'');
 el.classList.toggle('quant',!trade&&layer.id!=='mix');
}
function cover(){
 const total=trade?routes.length:layers.filter(l=>l.group===layer.group).length;
 return `<div class="between"><strong class="kicker">${trade?'Transport og handel':layer.section}</strong><span class="year">${trade?'Eksempler':year}</span></div>
 ${btn(trade?'routeList':'list','',`<span>${safe(trade?(chosenRoute()?.name||filter||'Alle handelsruter'):layer.name)}</span>${icon('down',19)}`,'switcher')}
 <div class="between beneath">${btn(trade?'routeList':'list','',icon('layers',15)+(trade?`${total} ruter · ${passages.length} passasjer`:`Velg blant ${total} kartlag`),'textbtn')}
 ${btn('source','',icon('source',14)+'Kilde','textbtn')}</div>`+
 (layer.reserves&&!trade?`<div class="toggle">${btn('production','', 'Utvinning',res?'':'on')}${btn('reserve','','Reserver',res?'on':'')}</div>`:'');
}
function lessonBox(){
 if(!story)return '';
 let [,title,txt,,,url,source]=story.steps[step];
 return `<article class="lesson"><div class="between"><button class="textbtn" data-do="stories">${icon('Explore',16)}${story.tag} · ${step+1}/${story.steps.length}</button>
 <button data-do="leave" class="exit" aria-label="Avslutt opplegg">${icon('close',17)}</button></div>
 <h2>${title}</h2><p>${txt}</p>${url?src({url,source}):''}
 <div class="between">${step?btn('prev','','← Forrige','textbtn'):'<span></span>'}${btn(step===story.steps.length-1?'stories':'next','',step===story.steps.length-1?'Flere opplegg':'Neste steg →','primary')}</div></article>`
}

function countriesBox(){
 if(!sel)return '';
 return `<div class="picked">${currentNames().map((c,i)=>`<div class="between">
 ${btn('focus',c,icon('pin',16)+safe(countries[c]),'countryName c'+i)}
 ${btn('remove',c,icon('close',15),'exit')}</div>`).join('')}</div>
 <div class="between cmp">${!comp?btn('compare','',icon('compare',16)+(compare?'Velg land …':'Sammenlign'),'textbtn'):''}${btn('profile','',(comp?'Sammenlign alle kartlag':'Landprofil')+icon('next',14),'textbtn')}</div>`;
}
function countryProfile(){
 const ids=currentNames();
 const all=layers.filter(l=>l.id!=='mix');
 const out=groups.slice(0,4).map((g,i)=>{
  const body=all.filter(l=>l.group===i).map(l=>{
   const ys=allYears(l).slice().reverse(),has=(y,c)=>Number.isFinite(amount(l,y,false,c));
   const y=ys.find(y=>ids.every(c=>has(y,c)))??ys.find(y=>ids.some(c=>has(y,c)));
   if(!y)return '';
   const values=ids.map(c=>`<span>${fmt(amount(l,y,false,c))}</span>`).join('');
   return btn('profileLayer',l.id,`<span>${safe(l.name)}<small>${y} · ${safe(l.unit)}</small></span>${values}`,'profileRow')
  }).join('');
  if(!body)return '';
  return `<section><h3>${g}</h3>${body}</section>`;
 }).join('');
 openSheet(comp?'Sammenlign land':'Landprofil',`<div class="profile ${comp?'pair':''}"><p>Nyeste år med tall for ${comp?'begge land der det finnes':'landet'}. Velg en rad for å åpne kartlaget. Tankestrek betyr at landet mangler egen verdi.</p>
 <div class="profileRow titles"><span>Kartlag</span>${ids.map(c=>`<span>${safe(countries[c])}</span>`).join('')}</div>${out||'<p>Området mangler egne tall.</p>'}</div>`,true)
}
function mixPanel(){
 const ids=sel?currentNames():['WLD'],[a,b]=ids,gen=series.electricity_generation[year],m=sourceMix(a,year),m2=sourceMix(b,year);
 let out=subhead(sel?'Kraftmiks':'Verdens kraftmiks',`<b class="tiny">${year}</b>`);
 if(!b){
  if(!m.length)return out+missing(a);
  out+=`<div class="sum">${fmt(gen[a])} <span>TWh</span></div><div class="stack">${m.map(s=>`<i title="${s.name} ${fmt(s.share)} %" style="width:${s.share}%;background:${s.color}"></i>`).join('')}</div>`;
 }
 out+=`<div class="between micro"><span>Kraftkilde</span><span>${b?safe(countries[a])+' / '+safe(countries[b]):'TWh · Andel'}</span></div>`;
 const fuelIds=[...new Set([...m,...m2].map(q=>q.id))];
 for(let id of fuelIds){
  const [n,color]=fuels[id];
  const item=c=>{const num=series[id+'_electricity'][year]?.[c];return num==null||!gen[c]?'–':fmt(100*num/gen[c])+' %'};
  out+=btn('layer',id+'_electricity',`${badge(n,color)}<span>${b?item(a):fmt(series[id+'_electricity'][year]?.[a])}</span><b>${item(b||a)}</b>`,'mixrow')
 }
 if(b&&(!m.length||!m2.length))out+=missing(!m.length?a:b);
 return out+`<p class="tiny">${b?'Prosent av strømmen produsert i hvert land.':'Velg en kraftkilde for å se den på kartet.'}</p>`;
}
function missing(id){
 const prev=years.filter(y=>y<year&&amount(layer,y,res,id)!=null).at(-1);
 return `<div class="missing">Mangler tall for ${safe(countries[id])} i ${year}. ${prev?btn('year',prev,`Vis ${prev} →`,'textbtn'):''}</div>`
}
function ranking(all=false){
 let rows=view.list;
 if(!all)rows=rows.slice(0,6);
 return barList(rows.map(d=>({...d,do:'country',name:countries[d.id],color:view.color(d.id)})))
}
function metricPanel(){
 const ids=sel?currentNames():['WLD'],unit=layer.unit,world=amount(layer,year,res,'WLD');
 let body=ids.map((id,i)=>{
  const v=amount(layer,year,res,id);
  if(v==null)return id==='WLD'?'':missing(id);
  const rank=view.list.findIndex(r=>r.id===id)+1;
  const share=world>0&&layer.group===1?` · ${fmt(100*v/world)} % av verden`:'';
  return `${subhead(countries[id])}<div class="sum c${i}">${fmt(v)} <span>${safe(unit)}</span></div>`+
   (rank?`<div class="tiny">Nr. ${rank} av ${view.list.length} med tall${share}</div>`:'')
 }).join('');
 if(!layer.values&&body)body+=spark(ids.map(id=>years.map(y=>amount(layer,y,false,id))),years,year,ids.map(id=>countries[id]));
 body+=subhead('Høyeste verdier',safe(unit))+ranking()+btn('rank','',`Alle ${view.list.length} land og områder ${icon('next',15)}`,'textbtn more');
 if(layer.use)body+=`<p class="note">${safe(layer.use)}</p>`;
 return body
}
function stats(){
 const coverage=year===2025&&!layer.values&&layer.section.startsWith('Strøm')?`<div class="missing">2025 har tall for ${view.list.length} områder. ${btn('year',2024,'Vis 2024 for bredere dekning','textbtn')}</div>`:'';
 const note=(res?layer.reserveNote:layer.note)||'';
 return countriesBox()+(!story?`<p class="intro">${safe(layer.description)}</p>`:'')+
 (res?`<p class="tiny">Reserver er påviste mengder som kan utvinnes økonomisk under dagens forhold.</p>`:'')+
 (note?`<p class="tiny metanote">${safe(note)}</p>`:'')+coverage+
 (layer.id==='mix'?mixPanel():metricPanel())+
 `<div class="credit">${src(layer)}<p class="tiny">Mangler tall betyr at det ikke finnes en egen verdi her. Det kan likevel være produksjon.</p></div>`;
}
function wayOption(r){
 return btn('way',r.id,`<i class="dot" style="background:${cargo[r.cargo]||'#184c57'}"></i><span>${safe(r.name)}<small>${r.path?safe(r.from.split(',')[0]+' → '+r.to.split(',')[0]):r.oil?fmt(r.oil.at(-1))+' mill. fat/døgn · 3. kv. 2026':'Passasje'}</small></span>${icon('next',15)}`,'choice routeChoice')
}
function passageSeries(r){
 const dates=['2/25','3/25','4/25','1/26','2/26','3/26'];
 return subhead('Olje gjennom passasjen')+`<p class="tiny">Millioner fat per døgn · kvartal/år</p><div class="oil">${r.oil.map((v,i)=>`<div><strong>${fmt(v)}</strong><i style="height:${72*v/d3.max(r.oil)}px"></i>${dates[i]}</div>`).join('')}</div><p class="tiny">Råolje og flytende petroleumsprodukter.${r.id==='suez'?' Inkluderer SUMED-rørledningen.':''} Én last kan passere flere sund.</p>`
}
function tradeDetails(){
 let r=chosenRoute();
 if(!r)return `<p class="intro">Følg en vare fra avsender til mottaker. Velg en linje eller en mørk prikk i kartet.</p>
 <div class="chips">${['',...Object.keys(cargo)].map(k=>btn('cargo',k,k||'Alle',k===filter?'on':'')).join('')}</div>
 ${subhead('Passasjer',String(activePass.length))}<div class="chips">${activePass.map(p=>btn('way',p.id,p.name.replace('stredet',''))).join('')}</div>
 ${subhead('Eksempelruter',String(activeWays.length))}${activeWays.map(wayOption).join('')}`;
 const related={'bauxitt':['alumina','bauxitt-irland'],'alumina':['bauxitt'],'konteiner-suez':['konteiner-kapp'],'konteiner-kapp':['konteiner-suez'],'saudi-kina':['fujairah','ost-vest']};
 const more=r.xy?activeWays:(related[r.id]||[]).map(id=>ways[id]);
 return `<div>${btn('way','',icon('prev',15)+'Alle ruter','textbtn')}</div>`+
 (r.path?`<p class="micro">${badge(r.cargo,cargo[r.cargo])} · ${safe(r.type)}</p><h2>${safe(r.from)} → ${safe(r.to)}</h2>`:'')+
 `<p class="intro">${safe(r.description)}</p>`+(r.oil?passageSeries(r):'')+`<p class="note">${safe(r.fact)}</p>${src(r)}`+
 (r.via?.length?subhead('På veien')+`<div class="chips">${r.via.map(id=>btn('way',id,ways[id].name)).join('')}</div>`:'')+
 (more.length?subhead(r.xy?'Gjennom passasjen':'Se også')+more.map(wayOption).join(''):'')
}
function time(){
 timebar.hidden=trade||years.length<=1;
 if(timebar.hidden)return;
 let slider=$('#year');
 if(!slider||slider.min!=years[0]||slider.max!=years.at(-1)){
  timebar.innerHTML=`<div class="timectrl"><button data-do="play" aria-label="Spill av eller stopp" title="Spill av eller stopp"></button><output for="year"></output><button data-do="backyear" title="Forrige år" aria-label="Forrige år">${icon('prev',15)}</button><input id="year" type="range" aria-label="År" min="${years[0]}" max="${years.at(-1)}"><button data-do="nextyear" title="Neste år" aria-label="Neste år">${icon('next',15)}</button></div>`;
  slider=$('#year');slider.oninput=()=>{stop();changeYear(+slider.value)}
 }
 slider.value=year;timebar.querySelector('output').textContent=year;
 timebar.querySelector('[data-do=play]').innerHTML=icon(playing?'pause':'play',17)
}
function stop(){clearInterval(playing);playing=null;if($('#year'))timebar.querySelector('[data-do=play]').innerHTML=icon('play',17)}
function changeYear(y){if(years.includes(y)){year=y;render(true)}}
function play(){
 if(playing){stop();return}
 if(year===years.at(-1))changeYear(years[0]);
 playing=setInterval(()=>{const i=years.indexOf(year);if(i===years.length-1)return stop();changeYear(years[i+1])},900);time()
}
function render(stay=false){
 trade=category===4;
 $('#point').hidden=true;hits.hidden=true;
 nav.querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===(story?5:category))));
 if(!trade)view=scaleFor(layer,year,res);
 draw();legend();overlays();
 choose.innerHTML=cover();
 const scroll=details.scrollTop;
 details.innerHTML=lessonBox()+(trade?tradeDetails():stats());
 details.scrollTop=stay?scroll:0;
 time();shareState();
}

const scopeNotes={kraftverk:'GEM · september 2026 · MW er installert effekt, ikke årsproduksjon. Utvalgte solprosjekter er utelatt.',felt:'GEM · mars 2026 · felt og delprosjekter i drift. Noen steder er omtrentlig plassert.',gruver:'Aktive kullgruver fra 2026, historiske metallgruver og utvalgte mineralforekomster. Drift i dag er ikke bekreftet for alle.',lng:'GEM · oktober 2026 · terminaler i drift for flytende naturgass.'};
function showPoint(r){
 const box=$('#point');box.hidden=false;
 box.innerHTML=`<div class="between"><b>${safe(r[2])}</b>${btn('dismiss','',icon('close',15),'exit')}</div><p>${safe(pinInfo(r).slice(1).filter(Boolean).join(' · '))}</p><div class="tiny">${scopeNotes[overlay]}</div>`;
}
function resetPins(){
 overlay=filterPin='';pinVersion++;pinRows=[];map.setPoints([]);$('#point').hidden=true
}
function overlays(){
 $('#overlays').innerHTML=btn('overlay','',icon('layers',17)+`<span>${overlay?catalog[overlay]:'Kartvalg'}</span>`,'floatbtn'+(overlay?' selected':''))+
 (overlay?btn('noPins','',icon('close',16),'floatbtn clearpins'):'');
}
async function pins(kind,selected=''){
 const ver=++pinVersion;overlay=kind;filterPin=selected;
 map.setPoints([]);pinRows=[];$('#point').hidden=true;overlays();shareState();
 if(!cache[kind]){
  announce('Henter '+catalog[kind].toLowerCase()+' …');
  try{
   cache[kind]=kind==='kraftverk'?(await Promise.all([0,1,2,3].map(i=>data('kraft-'+i+'.json')))).flat():await data(kind+'.json');
  }catch{if(ver===pinVersion){resetPins();render();announce('Kartlaget kunne ikke lastes. Prøv igjen.')}return}
 }
 if(ver!==pinVersion)return;
 pinRows=cache[kind].filter(r=>!selected||(kind==='kraftverk'?r[4]===selected:r[3].split(',').includes(selected)));
 map.setPoints(pinRows);draw();legend();
 announce(`${fmt(pinRows.length)} kartpunkter · zoom inn og velg et punkt`);
 overlays()
}
function overlaySheet(){
 let inner=btn('names','',`Vis landsnavn <b>${names?'På':'Av'}</b>`,'choice')+
 `<p class="tiny">Zoom inn for å skille tettliggende anlegg. Punktene viser egne kildeår og følger ikke tidslinjen for land.</p>`+
 `<div class="chips">${Object.entries(catalog).map(([id,n])=>btn('pins',id,n,overlay===id?'on':'')).join('')}${btn('noPins','','Uten punkter',!overlay?'on':'')}</div>`;
 if(overlay&&cache[overlay]){
   const ids=Array.from(new Set(cache[overlay].flatMap(r=>overlay==='kraftverk'?[r[4]]:r[3].split(','))));
   const title=id=>overlay==='kraftverk'?fuelNames[id]||id:mineralName(id);
   inner+=`<p class="note">${scopeNotes[overlay]}</p>`+subhead('Filtrer punktene',fmt(pinRows.length))+
    `<div class="chips">${btn('pfilter','','Alle',filterPin?'':'on')}${ids.sort((a,b)=>title(a).localeCompare(title(b),'nb')).map(id=>btn('pfilter',id,title(id),id===filterPin?'on':'')).join('')}</div>
    <div class="filterbox"><input id="psearch" type="search" placeholder="Finn et anlegg eller område" aria-label="Søk i punkter"></div><div id="presults"></div>`;
 }
 openSheet('Kartvalg',inner);
 if($('#psearch')){
  const show=()=>{let v=keyText($('#psearch').value),items=[];for(let i=0;i<pinRows.length&&items.length<12;i++){const r=pinRows[i];if(!v||keyText(r[2]+' '+(countries[r[5]||r[4]]||'')).includes(v))items.push(option('locate',i,r[2],pinInfo(r).slice(1).join(' ')))}$('#presults').innerHTML=items.join('')||'<p>Ingen treff</p>'};
  $('#psearch').oninput=show;show()
 }
}
function openSheet(t,html,wide=false){
 stop();hits.hidden=true;sheet.classList.toggle('wide',wide);$('#sheetTitle').textContent=t;$('#sheetBody').innerHTML=html;
 if(!sheet.open)sheet.showModal();$('#sheetBody').scrollTop=0
}
function layerList(){
 let list=layers.filter(l=>l.group===layer.group);
 const groups=d3.group(list,r=>r.section);
 let html=`<div class="filterbox"><input type="search" placeholder="Søk i alle ${layers.length} kartlag" id="findLayer" aria-label="Søk i kartlag"></div><div id="options"></div>`;
 openSheet('Velg kartlag',html,true);
 const show=()=>{
   let q=keyText($('#findLayer').value);
   let choices=q?d3.group(layers.filter(l=>keyText(l.name+' '+l.section+' '+l.id+' '+(l.id==='bauxitt'?'bauksitt':'')).includes(q)),l=>l.section):groups;
   $('#options').innerHTML=Array.from(choices,([name,rows])=>`<section>${subhead(name)}${rows.map(l=>option('layer',l.id,l.name,'',l===layer)).join('')}</section>`).join('')||'<p>Ingen treff</p>'
 };
 $('#findLayer').oninput=show;show()
}
function routeList(){openSheet('Handel og transport',`<div class="chips">${btn('cargo','','Alle ruter')}${Object.keys(cargo).map(c=>btn('cargo',c,badge(c,cargo[c]))).join('')}</div>
 ${subhead('Passasjer og knutepunkter')}<div class="options">${passages.map(wayOption).join('')}</div>${subhead('Eksempler på varestrømmer')}<div class="options">${routes.map(wayOption).join('')}</div>`,true)}
function storyList(){
 openSheet('Utforsk sammenhenger',`<p>Velg et opplegg. Kartet følger hvert steg, og du kan fortsatt zoome, sammenligne og velge land.</p><div class="topics">${stories.map((s,i)=>btn('lesson',i,`<span>${s.tag} · ${s.steps.length} steg</span><strong>${s.title}</strong>${icon('arrow',18)}`,'lessonbtn')).join('')}</div>`,true)
}
function sources(){
 const c=chosenRoute()||layer;
 openSheet('Om kartet og kildene',`<div class="explain">${!trade||chosenRoute()?`<h3>${safe(c.name)}</h3><p>${safe(c.description)} ${safe(res?c.reserveNote:c.note)}</p>${src(c)}`:''}
 <h3>Slik leser du kartet</h3>
 <p>Velg et land i kartet eller i søkefeltet. Bruk «Sammenlign» for å vise to land. Tidslinjen bytter år for landstallene. Deler du lenken, følger valgt tema, år og land med.</p>
 <p>Lysegrå områder mangler egne tall. Verdensverdier er kildenes summer eller gjennomsnitt, også når noen land mangler i tabellen. Enkelte kildeverdier er anslag. Rangeringene omfatter bare områder med egne verdier.</p>
 <p>Fargene viser tall for hele land og områder. Produksjon er årlig uttak eller framstilling, mens reserver er det som lønner seg å utvinne under gitte forhold. Kartet gir ingen fullstendig oversikt over alle geologiske forekomster. Mineraler og potensial bruker intervaller basert på fordelingen i laget. Tidsserier har faste intervaller.</p>
 <p>Største kraftkilde er den største rapporterte enkeltkilden hvert år, også når den gir mindre enn halvparten. Kildene kan avvike litt fra totalen på grunn av avrunding og datadekning. 2024 er valgt ved start fordi 2025 dekker færre land. «Annen fornybar» samler mindre teknologier.</p>
 <p>Et kraftverk kan ha stor effekt i MW og likevel produsere få TWh i året. Én TWh er én milliard kWh. Punktlagene har egne referanseår og viser et utvalg. Nærliggende punkter kan dekke hverandre. Zoom inn eller søk under Kartvalg.</p>
 <h3>Transport og passasjer</h3><p>Rutene er skjematiske eksempler. Strekene viser verken nøyaktige skipsspor, mengde eller sanntidsposisjoner. Åpne hver rute for kilden. Oljetallene er fra <a href="https://www.eia.gov/outlooks/steo/report/energysecurity/article.php" target="_blank" rel="noopener">EIA, november 2026, tabell 2</a>. Last kan telles i flere sund og tallene skal derfor ikke summeres.</p>
 <h3>Data og bearbeiding · desember 2026</h3>
 <p>Landstallene er hentet fra <a href="https://github.com/owid/energy-data">Our World in Data</a> med Ember, Energy Institute, EIA og The Shift Project, <a href="https://databank.worldbank.org/source/world-development-indicators">Verdensbanken</a> med FAO og ILO, FAOSTAT og Global Carbon Budget via Our World in Data, Global Solar Atlas og Verdensbanken/ESMAP. Råvarer følger <a href="https://pubs.usgs.gov/periodicals/mcs2026/mcs2026.pdf">USGS 2026</a> og World Nuclear Association. Hvert lag har egen lenke. Verdier er avrundet, skalert og koblet til kart med landkoder.</p>
 <p>© <a href="https://globalenergymonitor.org/projects/global-integrated-power-tracker">Global Energy Monitor</a> (GEM). Global Integrated Power Tracker, september 2026, og Global Solar Power Tracker, februar 2026. Anlegg i drift gruppert etter prosjekt og teknologi. Solprosjekter med TransitionZero-data er utelatt. Største enhet gir plassering, første brensel angir olje eller gass.</p>
 <p>GEM · <a href="https://globalenergymonitor.org/projects/global-oil-gas-extraction-tracker">Global Oil and Gas Extraction Tracker</a>, mars 2026. Områder, felt og delprosjekter i drift, delvis omtrentlige posisjoner. <a href="https://globalenergymonitor.org/projects/global-gas-infrastructure-tracker">Global Gas Infrastructure Tracker</a>, oktober 2026, terminalfaser gruppert. <a href="https://globalenergymonitor.org/projects/global-coal-mine-tracker">Global Coal Mine Tracker</a>, august 2026, aktive kullgruver. GEM-data er bearbeidet under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
 <p>Andre gruver og forekomster er et bearbeidet utvalg med koordinater og grupperte råvarer fra Jasansky, Lieber, Giljum og Maus (2022), <a href="https://doi.org/10.5281/zenodo.7369478">Open database on global coal and metal mine production</a>, v1.0.3, 2000–2021, CC BY 4.0, og <a href="https://doi.org/10.5066/F7GH9GQR">USGS 2018</a>. Ingen garanti for drift i dag.</p>
 <p>Kartgrunnlag og <a href="https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/">terrengskygge</a> fra <a href="https://www.naturalearthdata.com/">Natural Earth</a>, 1:50 millioner, offentlig eiendom. Generaliserte grenser og tildelingen av data til omstridte områder innebærer ingen politisk stillingtaken. <a href="${files('LICENSES.txt')}">D3 og TopoJSON</a>.</p></div>`,true);
 sheet.querySelectorAll('a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'})
}

function lookup(){
 const key=keyText(search.value);
 let found=byName.filter(c=>!key||c.key.includes(key)||keyText(({GBR:'England UK',USA:'Amerika United States',ARE:'Emiratene',CHN:'China',COD:'Kongo Kinshasa',CIV:'Elfenbenskysten',DEU:'Germany'})[c.id]||'').includes(key));
 if(key)found.sort((a,b)=>Number(b.key.startsWith(key))-Number(a.key.startsWith(key)));
 hits.innerHTML=found.map(c=>btn('country',c.id,`${safe(c.name)}<small>${trade?'':safe(view.text(c.id))}</small>`,'choice')).join('')||'<div class="missing">Ingen treff</div>';hits.hidden=false
}
search.oninput=lookup;search.onfocus=lookup;search.onclick=lookup;
search.onkeydown=e=>{
 if(e.key==='Escape'){hits.hidden=true;search.blur()}
 if(e.key==='Enter')hits.querySelector('button')?.click();
 if(e.key==='ArrowDown'){e.preventDefault();hits.querySelector('button')?.focus()}
};
hits.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const near=e.key==='ArrowUp'?e.target.previousElementSibling:e.target.nextElementSibling;(near||search).focus()}};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#finder'))hits.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.open){hits.hidden=true;compare=false;render()}});
sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left||e.target===sheet&&e.clientX>sheet.getBoundingClientRect().right)sheet.close()});
sheet.addEventListener('cancel',()=>{if(!story)marker=null});
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-do]');if(!el)return;
 const {do:act,id}=el.dataset;
 if(el.closest('#sheetBody')&&!['pfilter','pins','names'].includes(act))sheet.close();
 if(!['play','full','in','out','reset','dismiss'].includes(act))stop();
 const si=stories.indexOf(story);
 switch(act){
 case 'in':return map.zoomBy(1.65);
 case 'out':return map.zoomBy(1/1.65);
 case 'reset':return map.zoomBy(1);
 case 'focus':return map.focus(id);
 case 'tab':return changeTab(+id);
 case 'list':return layerList();
 case 'routeList':return routeList();
 case 'stories':return storyList();
 case 'lesson':return lesson(+id,0);
 case 'next':return lesson(si,step+1);
 case 'prev':return lesson(si,step-1);
 case 'leave':story=marker=null;break;
 case 'layer':changeLayer(id);break;
 case 'production':res=false;break;
 case 'reserve':res=true;break;
 case 'profile':return countryProfile();
 case 'profileLayer':{
  changeLayer(id,false);const ids=currentNames(),ys=years.slice().reverse(),has=(y,c)=>Number.isFinite(amount(layer,y,false,c));
  year=ys.find(y=>ids.every(c=>has(y,c)))??ys.find(y=>ids.some(c=>has(y,c)))??year;break
 }
 case 'rank':return openSheet(indicator()+' · '+year,`<p class="tiny">${safe(layer.unit)} · Land og områder med tall</p>`+ranking(true));
 case 'country':search.value='';search.blur();hits.hidden=true;return selectLand(id,true);
 case 'compare':compare=!compare;if(compare){search.focus();lookup()}else render();return;
 case 'remove':if(sel===id)sel=comp;comp='';compare=false;if(!sel)map.zoomBy(1);break;
 case 'play':return play();
 case 'year':return changeYear(+id);
 case 'backyear':return changeYear(year-1);
 case 'nextyear':return changeYear(year+1);
 case 'way':return pickWay(id);
 case 'cargo':filter=id;story=marker=null;selectWay('',true);break;
 case 'overlay':return overlaySheet();
 case 'noPins':resetPins();break;
 case 'pins':case 'pfilter':
   await pins(act==='pins'?id:overlay,act==='pins'?'':id);
   if(sheet.open)overlaySheet();return;
 case 'locate':{
   let r=pinRows[+id];if(r){map.zoomTo(r,25);showPoint(r)}return
 }
 case 'dismiss':$('#point').hidden=true;return;
 case 'names':names=!names;draw();shareState();return overlaySheet();
 case 'source':return sources();
 case 'close':return sheet.close();
 case 'full':
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{announce('Fullskjerm er ikke tilgjengelig i denne nettleseren.')}return;
 case 'share':
   shareState();
   try{await navigator.clipboard.writeText(location.href);announce('Lenken er kopiert')}catch{openSheet('Kopier lenke',`<input aria-label="Lenke" id="url" readonly value="${safe(location.href)}">`);$('#url').select()}return;
 default:return
 }
 render()
});
if(+param.get('opplegg')>0&&stories[+param.get('opplegg')-1]?.steps[+param.get('steg')-1]){
 lesson(+param.get('opplegg')-1,+param.get('steg')-1);
 if(years.includes(+param.get('aar')))year=+param.get('aar');
 if(layer.reserves&&param.get('vis')==='reserver')res=true;
 sel=validLand(param.get('land'));comp=validLand(param.get('mot'))
}else if(category===4){
 filter=Object.hasOwn(cargo,param.get('handel'))?param.get('handel'):'';selectWay(route,true);
}else if(sel&&!comp)map.focus(sel);
render();
if(Object.hasOwn(catalog,param.get('punkt')))pins(param.get('punkt'),param.get('type')||'')
