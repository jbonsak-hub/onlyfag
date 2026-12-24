// Simple scenarios for additional Norwegian generation. Energy in TWh, power in MW.
// Annual capacity factors do not describe the weather or outages of an individual hour.
function calculate({need,wind,breeze,off}) {
  const target=need*1e6/8760;
  const turbines=Math.ceil(need*wind*10000/(15*.50*8760));
  const reactors=Math.ceil(need*(100-wind)*10000/(1000*.90*8760));
  const sea=turbines*.0657, atom=reactors*7.884;
  const windNow=turbines*15*breeze/100, nuclearNow=1000*Math.max(0,reactors-Number(off));
  return {target,turbines,reactors,sea,atom,windNow,nuclearNow};
}
const round=(v,d=1)=>v.toLocaleString('nb-NO',{maximumFractionDigits:d});
const glyphs={
  sea:'<path d="M33 47 34 18 35 47M34 18l-1-3 3-13 1 12-3 4-4 1-12-6 13 1 3 4 4 1 7 11-10-8-1-4M12 47q5-4 11 0t11 0 11 0 11 0 11 0M17 53q5-4 11 0t11 0 11 0 11 0"/><path d="M57 43V26m-6-7 6 7 8-4m-8 4-4 8"/>',
  atom:'<path d="M12 47Q21 31 16 15H39Q33 31 43 47ZM16 21H38M15 41H39M46 46V34a9 9 0 0 1 18 0v12M46 35h18M7 47H69M23 10q-3-2 0-6m7 6q-3-2 0-6"/>',
  steady:'<path d="M12 45V13m0 32h52M18 28h44m-39 9h35" /><circle cx="39" cy="28" r="3" fill="currentColor"/>',
  peak:'<path d="M12 45V13m0 32h52M16 36h10l8-9 8 3 10-17 8 21h5M20 24l4-5m4 5-4-5v-8m-5 5h10"/>'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 76 58" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${glyphs[k]}</svg>`;
const rail=(key,text,min,max,step)=>`<label class="klRail"><span>${text}<b data-kl="${key}"></b></span><input type="range" name="${key}" min="${min}" max="${max}" step="${step}" aria-label="${text}"></label>`;
const needRail=rail('need','Ekstra årsbehov',5,50,5);
const mixRail=rail('wind','Andel havvind',0,100,1);
const panels='<div class="klDuo"></div>';
const card=(iconKey,head,value,unit,caption)=>`<div class="klBox kl-${iconKey}">${icon(iconKey)}<div><b>${head}</b><strong>${value} <small>${unit}</small></strong><span>${caption}</span></div></div>`;
const costRows=[['Bunnfast havvind',92,139],['Flytende havvind',123,185],['Stor kjernekraft',142,179]];
const scale=(a,b,total)=>`<div class="klBar" aria-hidden="true" style="--a:${100*a/Math.max(a+b,total)}%;--b:${100*b/Math.max(a+b,total)}%;--t:${100*total/Math.max(a+b,total)}%"><i></i><i></i></div>`;
const summary=(label,amount,unit,deficit)=>`<div class="klBalance${deficit?' klShort':''}">${label}<strong>${amount} ${unit}</strong></div>`;
const layouts={
  need:needRail+panels+'<div class="klResult"></div>',
  build:needRail+mixRail+panels+'<div class="klResult"></div>',
  stress:rail('breeze','Vindkraft nå',0,100,1)+'<button type="button" data-kl-stop></button>'+panels+'<div class="klResult"></div>',
  cost:'<div class="klSwitch"><button type="button" aria-pressed="true">Øre per kWh</button><button type="button" aria-pressed="false"></button></div><div class="klCosts"></div><div class="klFoot"></div>'
};

export function kraftlab(root,sim,state,onChange) {
  if(!Object.hasOwn(layouts,sim))return;
  root.innerHTML=`<div class="klPane kl-${sim}">${layouts[sim]}</div>`;
  const $=selector=>root.querySelector(selector);
  const stop=$('[data-kl-stop]'), result=$('.klResult'), pair=$('.klDuo');
  if(result)result.setAttribute('aria-live','polite');
  const inputs=[...root.querySelectorAll('input')];
  for(const input of inputs){
    input.value=state[input.name];
    input.addEventListener('input',()=>{
      state[input.name]=input.valueAsNumber;
      draw();
      onChange();
    });
  }
  if(stop)stop.onclick=()=>{state.off=!state.off;draw();onChange()};
  if(sim==='cost'){
    const switches=[...root.querySelectorAll('button')];
    switches[1].textContent='Mrd. kr for '+state.need+' TWh';
    const show=year=>{
      switches.forEach((b,i)=>b.setAttribute('aria-pressed',String(year===i)));
      const f=x=>round(x*(year?state.need/100:1),2);
      $('.klCosts').innerHTML=costRows.map(([name,lo,hi])=>
        `<div><b>${name}<strong>${f(lo)}–${f(hi)}</strong></b><div class="klBand" aria-hidden="true"><i style="left:${lo/2}%;width:${(hi-lo)/2}%"></i></div></div>`
      ).join('')+'<div class="klTicks">'+[0,50,100,150,200].map(x=>'<span>'+f(x)+'</span>').join('')+'</div>';
      $('.klFoot').textContent=year?'Samme årsenergi fra hver kilde alene · 6 % rente':'Kostnad over levetiden · 6 % rente · NVE';
    };
    switches.forEach((b,i)=>b.onclick=()=>show(i));
    show(0);return;
  }
  function draw(){
    const {need,wind,breeze,off}=state;
    const {target,turbines,reactors,sea,atom,windNow,nuclearNow}=calculate(state);
    const peak=target*1.5;
    for(const input of inputs) {
      const k=input.name;
      const label=k==='need'?need+' TWh':k==='wind'?wind+' % · '+(100-wind)+' % kjerne':breeze+' % av maks';
      $('[data-kl="'+k+'"]').textContent=label;
      input.setAttribute('aria-valuetext',label);
      input.style.setProperty('--done',((+input.value-input.min)/(input.max-input.min)*100)+'%');
    }
    if(sim==='need') {
      pair.innerHTML=card('steady','Årssnitt',round(target,0),'MW','8 760 timer i året')+
        card('peak','Kald time',round(peak,0),'MW','Antatt 50 % høyere');
      result.innerHTML=`<div class="klCompare"><span style="width:66.6667%">Snitt</span><span>Kald time</span></div><div class="klFoot">${need} TWh ÷ 8 760 timer ≈ ${round(target,0)} MW</div>`;
    }
    if(sim==='build') {
      pair.innerHTML=card('sea','Havvind',turbines,turbines===1?'turbin':'turbiner',round(sea,2)+' TWh/år')+
        card('atom','Kjernekraft',reactors,reactors===1?'reaktor':'reaktorer',round(atom,2)+' TWh/år');
      const extra=sea+atom-need;
      result.innerHTML=summary('Over årsmålet',extra<.005?'&lt; 0,005':round(extra,2),'TWh',false)+
        scale(sea,atom,need)+`<div class="klFoot">Produksjon ${round(sea+atom,2)} TWh · Mål ${need} TWh</div>`;
    }
    if(sim==='stress') {
      const left=reactors-Number(off&&reactors>0);
      stop.disabled=!reactors;
      stop.setAttribute('aria-pressed',String(off&&reactors>0));
      stop.textContent=!reactors?'Ingen reaktor i planen':off?'Start reaktoren igjen':'Stans én reaktor';
      const speed=$('input');
      speed.disabled=!turbines;
      if(!turbines)$('[data-kl="breeze"]').textContent='Ingen turbiner';
      pair.innerHTML=card('sea','Havvind',round(windNow,0),'MW',turbines+(turbines===1?' turbin':' turbiner'))+
        card('atom','Kjernekraft',round(nuclearNow,0),'MW',left+' av '+reactors+' i drift');
      const diff=windNow+nuclearNow-peak;
      result.innerHTML=summary(diff<0?'Mangler nå':'Til overs nå',Math.abs(diff)<.5?'&lt; 1':round(Math.abs(diff),0),'MW',diff<0)+
        scale(windNow,nuclearNow,peak)+`<div class="klFoot">Leverer ${round(nuclearNow+windNow,0)} MW · Behov ${round(peak,0)} MW</div>`;
    }
  }
  draw();
}
