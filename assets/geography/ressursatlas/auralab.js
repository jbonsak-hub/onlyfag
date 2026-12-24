// Kilder og faglig utdyping er knyttet til det enkelte steget i opplegget.
// NVEs kraftverksregister, løpenummer 322 og 9. Brutto fallhøyder og kWh/m³.
const plants=[{name:'Osbu',height:56,kwh:.123},{name:'Aura',height:783,kwh:1.751}];
const fmt=(v,digits=3)=>v.toLocaleString('nb-NO',{maximumFractionDigits:digits});

const station=(x,y,id)=>`<g class="auStation auS${id}" data-pick="${id}" transform="translate(${x} ${y})">
  <circle r="29" fill="transparent"/><circle r="20" fill="white" stroke="currentColor" stroke-width="6"/>
  <path d="M2-14-11 2H-1L-4 14 11-3H1Z" fill="currentColor"/>
</g>`;
const branch=(d,id)=>`<g class="auPipe auS${id}">
  <path d="${d}" stroke="white" stroke-width="13"/>
  <path d="${d}" stroke="currentColor" stroke-width="8"/>
</g>`;
const profile=`<svg class="auView" viewBox="0 0 760 335" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Forenklet profil. Fra Aursjøen går vannet gjennom en tunnel til Osbumagasinet, ned gjennom Osbu til Holbuvatnet og gjennom en ny tunnel ned til Aura ved Sunndalsfjorden.">
 <defs>
  <clipPath id="auBounds"><rect width="760" height="335" rx="14"/></clipPath>
  <linearGradient id="auSky" x2="0" y2="1"><stop stop-color="#d3eaf1"/><stop offset="1" stop-color="#f9f9ed"/></linearGradient>
  <linearGradient id="auStone" x2="0" y2="1"><stop stop-color="#57796e"/><stop offset="1" stop-color="#253f48"/></linearGradient>
  <linearGradient id="auWater" x2="0" y2="1"><stop stop-color="#59bfe2"/><stop offset="1" stop-color="#2480ae"/></linearGradient>
 </defs>
 <g clip-path="url(#auBounds)">
 <path fill="url(#auSky)" d="M0 0h760v335H0z"/>
 <path fill="#bcd5da" d="M0 58 33 41 50 44 120 15 169 42 199 30 241 48 317 17 391 61 426 53 448 67 472 43 498 49 539 28 628 103 687 54 703 62 760 33V309H0Z"/>
 <path fill="#f6fcfc" d="M73 35 120 15 167 41 135 31 119 34 107 28ZM261 40 317 17 360 43 327 34 310 37 307 30ZM488 55 539 28 601 80 539 46 537 57 526 46Z"/>
 <path fill="#97b8ac" d="M0 57 65 85 166 48 220 69 305 51 390 93 434 100 491 82 544 56 580 95 609 110 641 105 677 124 716 76 760 65V320H0Z"/>
 <path fill="#799c8e" d="M0 92 166 68 203 111 297 77 337 108 436 144 470 117 530 77 577 103 634 163 664 162 706 184 731 134 760 128V319H0Z"/>
 <path fill="url(#auStone)" d="M0 82 30 94H114L154 61 173 75 198 112H286L303 93 319 98 343 126 367 151H480L515 114 538 102 559 121 582 131 591 152 609 159 631 193 649 208 656 230 677 246 692 274 723 296H760V335H0Z"/>
 <g stroke="#98ada2" opacity=".21" fill="none" stroke-linecap="round">
  <path stroke-width="12" d="M-15 217 142 191 198 202 301 186 408 225 498 221 556 253 605 303 640 354M0 277 125 251 324 285 409 273 536 329"/>
  <path stroke-width="3" d="M-15 230 142 204 198 215 301 199 408 238 498 234 556 266 605 316 640 367M0 304 106 283 310 309 359 292 418 304 480 357"/>
 </g>
 <path d="M0 82 30 94H114L154 61 173 75 198 112H286L303 93 319 98 343 126 367 151H480L515 114 538 102 559 121 582 131 591 152 609 159 631 193 649 208 656 230 677 246 692 274 723 296" stroke="#639365" stroke-width="7" fill="none"/>
 <path d="M0 94H116L109 130 83 145 47 139 0 122ZM191 112H288L282 138 253 149 224 145ZM356 151H486L471 174 407 187 378 180ZM700 296H760V335H713Z" fill="url(#auWater)"/>
 <path d="M0 94H116M191 112H288M356 151H486M700 296H760" fill="none" stroke="#2e8caf" stroke-width="4"/>
 <path d="M9 105H65M46 115H98M220 126H269M378 160H415M424 169H454M725 308H760" stroke="#b9f1fc" stroke-width="3"/>
 <g fill="none" stroke-linecap="round" stroke-linejoin="round">
  ${branch('M93 122 220 128',0)}
  ${branch('M273 130 333 176 384 163',0)}
  ${branch('M459 167 551 181 654 293 716 305',1)}
  <path d="m150 117 10 8-11 7m350 34 10 8-11 7m94 38 2 14-14-2" stroke="#fff" stroke-width="4"/>
 </g>
 <g font-weight="670" text-anchor="middle" font-size="25">
  <g fill="#183946" stroke="#f7fcfc" stroke-width="5" stroke-linejoin="round" paint-order="stroke">
   <text x="73" y="74">Aursjøen</text>
   <text x="245" y="87">Osbumagasinet</text>
   <text x="428" y="129">Holbuvatnet</text>
   <text x="683" y="235" font-size="23">Sunndals-</text>
   <text x="691" y="260" font-size="23">fjorden</text>
  </g>
  <g fill="#edf9fa">
   <text x="153" y="171" font-size="23">Tunnel · 5 km</text>
   <text x="481" y="218" font-size="23">Tunnel · 16 km</text>
   <text x="331" y="228" data-pick="0">Osbu</text>
   <text x="594" y="303" data-pick="1">Aura</text>
  </g>
 </g>
 ${station(332,176,0)}
 ${station(654,293,1)}
 <g fill="#d3e4e5" font-size="22" font-weight="500">
  <text x="24" y="278">Forenklet profil</text>
  <text x="24" y="306">Ikke i målestokk</text>
 </g>
 </g>
</svg>`;

function falls(el){
 const choices=plants.map(p=>[p.name,fmt(p.height)+' m fall']).concat([['Begge','i serie']]);
 el.innerHTML=`<div class="auLandscape">${profile}</div>
  <div class="auToggles" role="group" aria-label="Velg kraftverk">
   ${choices.map(([label,h],i)=>`<button type="button" data-pick="${i}">${label}<span>${h}</span></button>`).join('')}
  </div>
  <div class="auOutput" role="status">
   <div class="auPair">Strøm fra 1 m³ vann <strong></strong></div>
   <div class="auPower" aria-hidden="true"><i class="auS0"></i><i class="auS1"></i></div>
  </div>`;
 const total=plants[0].kwh+plants[1].kwh;
 function pick(i){
   el.dataset.plant=i;
   el.querySelectorAll('button').forEach((button,j)=>button.setAttribute('aria-pressed',i===j));
   el.querySelector('.auPair strong').textContent=fmt(plants[i]?.kwh??total)+' kWh';
   el.querySelectorAll('.auPower i').forEach((bar,j)=>bar.style.width=(i===2||i===j?100*plants[j].kwh/total:0)+'%')
 }
 el.querySelectorAll('[data-pick]').forEach(item=>item.onclick=()=>pick(+item.dataset.pick));
 pick(2);
}

// Et tenkt utvalg av vannet som passerer Aura. Ingen overløp, fordamping eller tap i overføringen.
const seasonMark=['<circle cx="16" cy="16" r="6"/><path d="M16 2V6M16 26V30M2 16H6M26 16H30M6 6L9 9M23 23L26 26M6 26L9 23M23 9L26 6"/>',
 '<path d="M16 2V30M4 9L28 23M4 23L28 9M12 5L16 9 20 5M12 27L16 23 20 27M4 14L10 12 8 6M28 14L22 12 24 6M4 18L10 20 8 26M28 18L22 20 24 26"/>'];
function storage(el){
 const capacity=[20,40];
 el.innerHTML=`<div class="auCapacity">
   <b>Ledig plass</b>
   <div class="auToggles" role="group" aria-label="Ledig plass i magasinet">${capacity.map(v=>`<button type="button">${v} mill. m³</button>`).join('')}</div>
  </div>
  <label class="auSlider">
    <span class="auPair">Spar til vinteren <strong></strong></span>
    <input type="range" min="0" max="20" step="1" value="0" aria-label="Spar vann til vinteren">
  </label>
  <div class="auSeasons" role="status">
   ${['Vår','Vinter'].map((name,i)=>`<div class="auSeason">
    <div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true">${seasonMark[i]}</svg>${name}</div>
    <span></span><strong></strong><div class="auBar" aria-hidden="true"><i></i></div>
   </div>`).join('')}
  </div>
  <div class="auFoot">Tenkt eksempel · <b>175,1 GWh</b> til sammen</div>`;
 const slider=el.querySelector('input');
 const buttons=[...el.querySelectorAll('button')];
 function setCap(c){
    slider.max=c;
    slider.value=Math.min(c,+slider.value);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',capacity[i]===c));
    update()
 }
 function update(){
   const saved=+slider.value;
   const label=saved+' mill. m³';
   el.querySelector('.auSlider strong').textContent=label;
   slider.setAttribute('aria-valuetext',label+' av '+slider.max+' mill. m³');
   slider.style.setProperty('--done',100*saved/slider.max+'%');
   el.querySelectorAll('.auSeason').forEach((card,i)=>{
     const volume=i?20+saved:80-saved;
     card.querySelector('span').textContent=(i?'20 + ':'80 − ')+saved+' = '+volume+' mill. m³';
     card.querySelector('strong').textContent=fmt(volume*plants[1].kwh)+' GWh';
     card.querySelector('i').style.width=volume/80*100+'%'
   })
 }
 slider.oninput=update;
 buttons.forEach((b,i)=>b.onclick=()=>setCap(capacity[i]));
 setCap(20)
}

export function auralab(root,sim){
 const box=document.createElement('div');
 box.className='auBox au-'+sim;
 root.replaceChildren(box);
 if(sim==='fall')falls(box);
 if(sim==='lager')storage(box)
}
