import { drawLocal } from './local.js';
import { drawForces } from './forces.js';
import { drawWeather } from './weather.js';

const el = id => document.getElementById(id);
const icons = {
  play:'<path d="M6 4 20 12 6 20Z" fill="currentColor"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  wind:'<path d="M2 8h10a3 3 0 1 0-3-3M3 12h16a3 3 0 1 0-2.7-4.3M2 16h10a3 3 0 1 1-3 3"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  replay:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
  tag:'<path d="M3 3h9l9 9-9 9-9-9Z"/><circle cx="8" cy="8" r="1.2"/>',
  book:'<path d="M12 6C8 3 6 3 2 4v15c3-1 6-1 10 1 4-2 7-2 10-1V4c-4-1-6-1-10 2Zm0 0v14"/>',
  expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
  shrink:'<path d="M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6"/>'
};
const icon = id => '<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[id]+'</svg>';
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
const stages = [
  ['Oppvarming','Hvorfor stiger varm luft?', 'Sola varmer bakken. Bakken varmer lufta like over. Når lufta blir varmere enn omgivelsene, utvider den seg og får lavere tetthet. Da får den oppdrift og stiger.'],
  ['Sirkulasjon','Hvordan oppstår vind?', 'Lufta stiger over land og strømmer ut mot sjøen i høyden. Da blir det mindre luft over land, og trykket ved bakken synker. Luft strømmer fra høyere trykk (H) mot lavere trykk (L).'],
  ['Solgangsbris','Hvilken vei blåser det?', ''],
  ['Corioliseffekten','Hvorfor dreier vinden?', ''],
  ['Værkartet','Rundt høytrykk og lavtrykk', '']
];
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d',{alpha:false});
const state = { step:0, time:0, heat:.8, night:0, damp:false, south:false, surface:false, rotation:true, labels:true, small:false };
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const duration = [12,18,12,14,12];
const still = [7,11,2,10,2];
let running=!reduced.matches, rate=1, previous=0, targetNight=0, frame, lastAnswer=null;
const seek=el('seek');
function progress(input){
  input.style.setProperty('--pct',100*(input.value-input.min)/(input.max-input.min)+'%');
}
function draw(){
  ctx.save();
  ctx.setTransform(canvas.width/1000,0,0,canvas.height/620,0,0);
  if(state.step<3) drawLocal(ctx,state);
  if(state.step===3) drawForces(ctx,state);
  if(state.step===4) drawWeather(ctx,state);
  ctx.restore();
  seek.value=state.time;
  seek.setAttribute('aria-valuetext', Math.round(state.time)+' av '+seek.max+' sekunder');
  progress(seek);
}
function tick(now){
  const elapsed=previous?Math.min(.09,(now-previous)/1000):0;
  previous=now;
  state.time+=elapsed*rate;
  if(state.time>=duration[state.step]) state.time+= (state.step===1?6:0)-duration[state.step];
  if(state.night!==targetNight) state.night+=Math.sign(targetNight-state.night)*Math.min(Math.abs(targetNight-state.night),elapsed*.85);
  draw();
  frame=requestAnimationFrame(tick);
}
function playback(play){
  running=play;
  cancelAnimationFrame(frame);
  previous=0;
  if(play&&!document.hidden) frame=requestAnimationFrame(tick);
  else {state.night=targetNight;draw()}
  el('play').innerHTML=icon(running?'pause':'play');
  const label=running?'Pause':'Spill av';
  el('play').setAttribute('aria-label',label);
  el('play').title=label;
}
function choices(key, title, list){
  return '<div role="group" aria-label="'+title+'"><div class="option-title">'+title+'</div><div class="choices">'+list.map((v,i)=>'<button data-key="'+key+'" data-value="'+i+'">'+v+'</button>').join('')+'</div></div>';
}
function toggle(key, title){
  return '<label class="switch"><input type="checkbox" role="switch" data-toggle="'+key+'" '+(state[key]?'checked':'')+'>'+title+'</label>';
}
function key(items){
  return '<div class="key">'+items.map(([color,name])=>'<span style="--arrow:'+color+'">'+icon('right')+name+'</span>').join('')+'</div>';
}
const hemisphere = choices('south','Halvkule',['Nordlige','Sørlige']);
const air = key([['#c74521','Varmere luft'],['#1566b0','Kjøligere luft']]);
function options(i){
  if(i===0) return '<div><div class="row"><label for="sun">Soloppvarming</label><output id="level" for="sun"></output></div><input id="sun" type="range" min="0" max="100" step="5" value="'+Math.round(state.heat*100)+'"></div><p class="note" id="observe"></p>';
  if(i===1) return air+'<div>'+toggle('damp','Fuktig luft')+'<p class="note" id="observe"></p></div>';
  if(i===2) return choices('night','Tid på døgnet',['Dag','Natt'])+air+'<p class="note" id="observe"></p>';
  if(i===3) return key([['#075e54','Vind'],['#c54c13','Trykkraft'],['#7143ad','Corioliskraft']])+toggle('rotation','Jorda roterer')+hemisphere;
  return choices('surface','Vind',['I høyden','Ved bakken'])+hemisphere+
    '<div class="quiz"><p id="challenge">Hvilken vei blåser det rundt L?</p><div class="choices" role="group" aria-labelledby="challenge"><button data-answer="1">Med klokka</button><button data-answer="0">Mot klokka</button></div><p class="feedback" role="status"></p></div>';
}
function describe(){
  const {step, south, heat, damp, surface, rotation}=state;
  let description=stages[step][2], alt;
  const note=el('observe');
  if(step===0){
    el('level').textContent=heat===0?'Ingen':heat<=.35?'Svak':heat<=.7?'Middels':'Sterk';
    progress(el('sun'));
    note.textContent=heat===0?'Uten ekstra oppvarming har lufta samme tetthet på begge sider. Øk oppvarmingen og se hva som skjer over land.':'Begge sirklene har like mange luftmolekyler. Se hvor stor plass de tar når du endrer oppvarmingen.';
    alt=heat?'En luftpakke over solvarmt land utvider seg og stiger. En like stor mengde luft over sjøen holder seg nær vannet.':'Like tette luftpakker ligger i ro over hav og land.';
  }else if(step===1){
    note.textContent=damp?'Når lufta stiger, utvider den seg og avkjøles. Vanndamp kan kondensere til skydråper. Blir dråpene store nok, kan det regne.':'Over sjøen synker lufta. Ved bakken strømmer den inn mot land igjen. Nå går lufta i et kretsløp.';
    alt='Luft stiger over land, strømmer ut i høyden, synker over sjøen og blåser tilbake mot land ved bakken.'+(damp?' En sky med regn dannes over land.':'');
  }else if(step===2){
    description=targetNight?'Om natta kan land bli kaldere enn sjøen. Da stiger lufta over det varmere vannet, og ved bakken blåser det fra land og ut på sjøen. Det kalles <strong>fralandsvind</strong>.':'På en solrik dag blir bakken raskere varm enn sjøen. Lufta stiger over land, og kjøligere luft strømmer inn fra sjøen. Denne pålandsvinden kalles <strong>solgangsbris</strong>.';
    note.textContent=targetNight?'Se på vindpølsa ved stranda. Både vinden ved bakken og luftstrømmen i høyden har snudd.':'Legg merke til vindpølsa ved stranda. Hva tror du skjer når bakken kjøles ned om natta?';
    alt=targetNight?'Om natta blåser det fra land mot sjøen ved bakken og tilbake i høyden.':'Om dagen blåser det fra sjø mot land ved bakken og tilbake i høyden.';
  }else if(step===3){
    const turn=south?'venstre':'høyre';
    description=rotation?'Vi ser et stort område ovenfra. Trykkraften driver lufta mot lavere trykk. Jordrotasjonen bøyer vinden mot <strong>'+turn+'</strong>. Corioliskraften øker med farten. Når kreftene er i balanse, blåser vinden langs <strong>isobarene</strong>, linjene med likt lufttrykk.':'Uten jordrotasjon er det ingen corioliseffekt. Trykkraften får lufta til å bevege seg rett fra høyere mot lavere trykk, på tvers av isobarene.';
    alt=rotation?'Vinden går først oppover på kartet, dreier til '+turn+' og går langs en isobar. Da peker trykkraften og corioliskraften i motsatt retning.':'Vinden følger trykkraften fra H rett mot L.';
    document.querySelectorAll('[data-key="south"]').forEach(b=>b.disabled=!rotation);
  }else{
    description=surface?'Friksjon ved bakken bremser vinden. Da blir corioliskraften svakere, og vinden krysser isobarene på skrå <strong>inn mot L</strong> og <strong>ut fra H</strong>.':'I høyden er friksjonen liten. Følg pilene langs isobarene rundt lavtrykket (L) og høytrykket (H). Bytt halvkule og se hva som endrer seg.';
    alt=(south?'Sørlige halvkule. ':'Nord-Atlanteren og Skandinavia. ')+'Vind rundt lavtrykket til venstre går '+(south?'med':'mot')+' klokka. Rundt høytrykket går den motsatt vei.';
  }
  canvas.setAttribute('aria-label',alt);
  el('copy').innerHTML=description;
  if(step===3) document.querySelector('.key span:last-child').style.display=rotation?'':'none';
  el('options').querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.value)===Number(b.dataset.key==='night'?targetNight:state[b.dataset.key])));
}
function select(i){
  state.step=i;
  state.time=running?0:still[i];
  state.night=targetNight=0;
  lastAnswer=null;
  seek.max=duration[i];
  el('steps').querySelectorAll('button').forEach((b,index)=>{if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  el('prompt').textContent=stages[i][1];
  el('prev').disabled=i===0;
  el('next').innerHTML=i===4?icon('replay')+'Fra start':'Neste'+icon('right');
  el('options').innerHTML=options(i);
  describe();
  draw();
}
function stepTo(i){
  select(i);
  el('prompt').focus({preventScroll:true});
  if(el('steps').getBoundingClientRect().top<0) el('steps').scrollIntoView({block:'start'});
}
el('steps').innerHTML=stages.map(([name],i)=>'<button aria-label="Trinn '+(i+1)+', '+name+'"><b>'+(i+1)+'</b><span>'+name+'</span></button>').join('');
el('steps').querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>select(i));
el('prev').onclick=()=>stepTo(state.step-1);
el('next').onclick=()=>{
  if(state.step===4)Object.assign(state,{heat:.8,damp:false,south:false,surface:false,rotation:true});
  stepTo((state.step+1)%stages.length);
};
el('play').onclick=()=>playback(!running);
el('replay').onclick=()=>{state.time=0;playback(true)};
seek.oninput=()=>{state.time=+seek.value;playback(false)};
el('rate').onclick=()=>{
  rate=rate===1?.5:rate===.5?1.5:1;
  el('rate').textContent=String(rate).replace('.',',')+'×';
  el('rate').setAttribute('aria-label','Avspillingsfart '+el('rate').textContent);
};
el('labels').onclick=()=>{
  state.labels=!state.labels;
  el('labels').setAttribute('aria-pressed',state.labels);
  draw();
};
function feedback(){
  const correct=lastAnswer===state.south;
  document.querySelectorAll('[data-answer]').forEach(b=>{
    const chosen=Boolean(Number(b.dataset.answer))===lastAnswer;
    b.classList.toggle('correct',chosen&&correct);
    b.classList.toggle('miss',chosen&&!correct);
  });
  document.querySelector('.feedback').textContent=lastAnswer===null?'':correct?
    'Riktig! Rundt H blåser det '+(state.south?'mot':'med')+' klokka.':
    'Prøv igjen. Følg en pil øverst på ringen rundt L.';
}
el('options').onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if('answer' in b.dataset){lastAnswer=!!Number(b.dataset.answer);feedback();return}
  const k=b.dataset.key, v=+b.dataset.value;
  if(k==='night'){targetNight=v;if(!running||reduced.matches)state.night=v}
  else state[k]=Boolean(v);
  if(state.step===3&&running)state.time=0;
  if(state.step===4){lastAnswer=null;feedback()}
  describe(); draw();
};
el('options').oninput=e=>{
  const input=e.target;
  if(input.id==='sun') state.heat=input.value/100;
  else if(input.dataset.toggle){
    state[input.dataset.toggle]=input.checked;
    if(state.step===3)state.time=running?0:still[3];
  }
  describe(); draw();
};
const dialog=document.querySelector('dialog');
el('sources').onclick=()=>dialog.showModal();
el('full').hidden=!document.fullscreenEnabled;
if(!document.fullscreenEnabled) el('full').style.display='none';
el('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.onfullscreenchange=()=>{
  const full=!!document.fullscreenElement;
  el('full').innerHTML=icon(full?'shrink':'expand');
  el('full').title=full?'Avslutt fullskjerm':'Fullskjerm';
  el('full').setAttribute('aria-label',el('full').title);
};
document.addEventListener('visibilitychange',()=>playback(running));
reduced.addEventListener('change',()=>{if(reduced.matches)playback(false)});
new ResizeObserver(()=>{
  const w=canvas.clientWidth;
  state.small=w<570;
  canvas.width=Math.round(w*Math.min(2,window.devicePixelRatio||1));
  canvas.height=Math.round(canvas.width*.62);
  draw();
}).observe(canvas);
select(0);
playback(running);
