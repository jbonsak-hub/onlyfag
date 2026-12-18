// Standardkoden i cellekjernen. Rekkefølge U, C, A, G for hver av de tre posisjonene.
const bases = 'UCAG';
const table = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const amino = {
  F:'Fenylalanin', L:'Leucin', S:'Serin', Y:'Tyrosin', '*':'Stopp', C:'Cystein', W:'Tryptofan',
  P:'Prolin', H:'Histidin', Q:'Glutamin', R:'Arginin', I:'Isoleucin', M:'Metionin', T:'Treonin',
  N:'Asparagin', K:'Lysin', V:'Valin', A:'Alanin', D:'Asparaginsyre', E:'Glutaminsyre', G:'Glysin'
};
const codons = Array.from(table, (_,i) => bases[i>>4]+bases[(i>>2)%4]+bases[i%4]);
const code = Object.fromEntries(codons.map((c,i)=>[c,amino[table[i]]]));
const DNA = 'ATGGAATGGTAA';
const rna = dna => dna.replaceAll('T','U');
const triplets = str => str.match(/.{1,3}/g) || [];
const complement = str => [...str].map(c=>({A:'T',C:'G',G:'C',T:'A',U:'A'})[c]).join('');
const colors = { A:'#087a70', T:'#c94d3d', G:'#416bc0', C:'#efb73b', U:'#cb550f', '?':'#667980' };
const contrast = base => base==='C' ? '#302612' : '#fff';
const text = (x,y,s,attr='') => `<text x="${x}" y="${y}" ${attr}>${s}</text>`;
const note = (x,y,s) => text(x,y,s,'class="gp-cap"');
const svg = (w,h,alt,content) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}">${content}</svg>`;
const wrap = html => `<div class="gp-panel">${html}</div>`;
const fixed = html => root=>{root.innerHTML = wrap(`<div class="gp-card">${html}</div>`)};
const label = s=>`<div class="gp-note">${s}</div>`;
const fillText = (x,y,s,fill,size=18)=>text(x,y,s,`style="font-size:${size}px;fill:${fill};font-weight:740"`);
const bead = (x,y,b,size=30)=>`<g transform="translate(${x} ${y})"><rect x="${-size/2}" y="${-size/2}" rx="${size*.23}" width="${size}" height="${size}" fill="${colors[b]}"/><path d="M${-size*.3} ${-size*.43}h${size*.6}" stroke="#fff" opacity=".27" stroke-width="2" stroke-linecap="round"/>${fillText(0,size*.21,b,contrast(b),size*.65)}</g>`;
const line = (str,x,y,step=34,size=29,gap=0) => [...str].map((b,i)=>bead(x+i*step+Math.floor(i/3)*gap,y,b,size)).join('');
const aminoColors = ['#4f63a5','#a13d72','#127c70'];
const ball = (x,y,i,short) => `<g transform="translate(${x} ${y})">
 <circle r="22" fill="${aminoColors[i]}"/><path d="M-17-9Q-7-25 12-13" fill="none" stroke="#fff" stroke-width="4" opacity=".23" stroke-linecap="round"/>
 ${fillText(0,5,short,'white',14)}</g>`;

// Trinn, tidsstyring og avlesning er felles for de to delene av proteinsyntesen.
function movie(draw, steps) {
  return root=>{
    const end=steps.length-1;
    root.innerHTML=wrap(`<div class="gp-stage"></div>
      <div class="gp-controls">
        <button class="gp-play primary" type="button">Spill av</button>
        <button type="button" aria-label="Forrige trinn">←</button>
        <input type="range" min="0" max="${end}" value="0" step="1" aria-label="Trinn i animasjonen">
        <output></output><button type="button" aria-label="Neste trinn">→</button>
      </div><div class="gp-state" aria-live="polite"></div>`);
    const [play,prev,next]=root.querySelectorAll('button'), range=root.querySelector('input');
    let index=0, timer;
    function stop(){clearTimeout(timer);timer=null}
    function show(n,run=false){
      stop();index=Math.max(0,Math.min(end,n));
      root.querySelector('.gp-stage').innerHTML=draw(index);
      range.value=index;
      root.querySelector('output').textContent=`${index+1} / ${end+1}`;
      prev.disabled=!index;next.disabled=index===end;
      root.querySelector('.gp-state').innerHTML=steps[index];
      if(run && index<end)timer=setTimeout(()=>show(index+1,true),2300);
      play.textContent=timer?'Pause':index===end?'Om igjen':index?'Fortsett':'Spill av';
    }
    play.onclick=()=>show(index===end?0:index,!timer);
    prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
    range.oninput=()=>show(+range.value);
    show(0);
    return stop;
  };
}

function transcriptionFrame(n) {
  const m = rna(DNA).slice(0,Math.min(12,Math.max(0,n-1)*3));
  const opened = n>0 && n<6, inCytoplasm = n===7;
  const yTop = opened?44:63, yBot=opened?120:104;
  const yRNA = n<6?160:inCytoplasm?257:165;
  const x = 68;
  const enzymeX=58+Math.max(0,n-1)*100;
  return svg(510,295,`Cellekjerne. Kodende DNA ${DNA}. Maltråd ${complement(DNA)}. ${m?'RNA så langt '+m:''}`,`
    <rect width="510" height="203" rx="24" fill="#6f96d0" opacity=".13"/>
    <path d="M9 211H212Q221 211 221 202V194M501 211H298Q289 211 289 202V194" stroke="#86a2cb" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M9 220H214Q230 220 230 204M501 220H296Q280 220 280 204" stroke="#86a2cb" stroke-width="3" stroke-linecap="round" fill="none"/>
    ${note(255,21,'Kodende DNA-tråd')}
    ${opened?`<path d="M28 82Q42 44 68 44H442Q470 44 482 82M28 82Q42 120 68 120H442Q470 120 482 82" fill="none" stroke="#7494ae" stroke-width="6"/>`:
       [...DNA].map((b,i)=>`<path d="M${x+34*i} 74v20" stroke="#7f9bb6" stroke-width="3" />`).join('')}
    ${opened?`<rect x="${enzymeX-37}" y="91" width="78" height="97" rx="27" fill="#63c8af" opacity=".45" stroke="#168375" stroke-width="3"/>`:''}
    ${line(DNA,x,yTop)}${line(complement(DNA),x,yBot)}
    ${note(255,opened?88:140,'Maltråd i DNA')}
    ${m?`<g class="gp-grow">${line(m,x,yRNA)}${fillText(25,yRNA+5,'RNA','var(--green)',14)}</g>`:''}
    ${inCytoplasm?'':text(255,264,'Cytoplasma')}
    ${note(93,195,'Cellekjerne')}${note(418,195,'Kjernemembran')}
    ${n===6?`<path d="M255 185v46m-9-9 9 9 9-9" fill="none" stroke="var(--green)" stroke-width="3" stroke-linecap="round"/>`:''}
  `);
}
const transcription=movie(transcriptionFrame,[
  '<b>DNA i cellekjernen.</b> Her ser du et kort utsnitt av et proteinkodende gen. Vi følger den nederste tråden fra venstre mot høyre.',
  '<b>DNA åpner seg.</b> Et enzym bruker den nederste tråden som mal. Det grønne feltet viser hvor enzymet arbeider.',
  '<b>TAC gir AUG.</b> RNA får en base som passer til hver base i malen. A i DNA binder til U i RNA.',
  '<b>CTT gir GAA.</b> Se på den nye tråden. Hvilken av de to DNA-trådene ligner den mest på?',
  '<b>ACC gir UGG.</b> Enzymet setter på én base av gangen. Her viser vi tre nye baser i hvert trinn.',
  '<b>ATT gir UAA.</b> Nå har enzymet kopiert informasjonen i hele utsnittet.',
  '<b>RNA løsner.</b> DNA-trådene bindes sammen igjen. Etter bearbeiding kan mRNA gå ut gjennom en pore i kjernemembranen.',
  '<b>mRNA i cytoplasma.</b> DNA er fortsatt i kjernen. Et ribosom kan nå lese meldingen og lage en aminosyrekjede.'
]);

function ribosome(x) {
  return `<g transform="translate(${x} 0)" stroke="#8e74bd" stroke-width="2.4">
   <path d="M-76 198C-82 170-72 145-59 137Q-57 94-16 91C17 67 56 102 56 129Q93 155 74 198Q29 186-76 198Z" fill="#d5c4ee"/>
   <path d="M-77 239Q-70 219-44 225H62Q90 228 71 253Q53 279 9 269Q-54 283-77 239Z" fill="#c0a7e5"/>
   <path d="M-59 158Q-46 103-20 111M34 113Q48 118 49 137" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>
   ${fillText(0,253,'Ribosom','#493463',16).replace('style="','style="stroke:none;')}
  </g>`;
}
function transporter(x,letters) {
  return `<g transform="translate(${x} 0)"><g class="gp-dock">
    <path d="M-11 154V136H-26C-61 136-59 100-30 105H-10V75H10V105H32C58 99 59 136 30 136H11V154Z" fill="#79cdb9" stroke="#187e70" stroke-width="2.6" stroke-linejoin="round"/>
    ${fillText(0,126,'tRNA','#103f38',15)}
    ${line(letters,-30,166,30,26)}
    ${[-30,0,30].map(dx=>`<path d="M${dx} 180v13" stroke="var(--muted)" stroke-dasharray="3 2" stroke-width="2.5"/>`).join('')}
  </g></g>`;
}
function translationFrame(n) {
  const m=rna(DNA), k=Math.min(n,3), x=85+k*116, length=Math.min(n+1,3);
  const end=n===4;
  const aX=end?250:n===3?288:x, aY=end?47:54;
  return svg(518,307,`Ribosomet leser ${m.slice(k*3,k*3+3)}. ${length} ${length===1?'aminosyre':'aminosyrer'}.`,`
   <rect width="518" height="285" fill="var(--sidebar)" rx="22"/>
   ${!end?ribosome(x):''}
   ${n<3?transporter(x,rna(complement(m.slice(k*3,k*3+3)))):''}
   <line x1="20" x2="498" y1="209" y2="209" stroke="#759992" stroke-width="5" stroke-linecap="round"/>
   ${line(m,55,209,30,28,26)}
   ${!end?`<rect x="${x-48}" width="96" y="190" height="38" rx="8" stroke="var(--green)" stroke-width="3" fill="none"/>`:''}
   ${!end?note(x<200?410:93,255,'mRNA →'):note(259,259,'mRNA')}
   ${n===3?fillText(x,156,'Stopp','#533a76',18):''}
   <g class="gp-grow"><path d="M${aX} ${aY}h${-(length-1)*50}" stroke="var(--muted)" stroke-width="5"/>
   ${['Met','Glu','Trp'].slice(0,length).map((short,i)=>ball(aX-50*(length-1-i),aY,i,short)).join('')}</g>
   ${n===0?text(287,55,'Metionin'):n===1?text(380,55,'Glutaminsyre'):n===2?text(423,55,'Tryptofan'):n===3?text(89,56,'Kjeden løsner'):text(375,54,'Ferdig kjede')}
   ${note(259,302,'Kort modellsekvens · cytoplasma')}
  `);
}
const translation=movie(translationFrame,[
  '<b>AUG gir metionin.</b> Ribosomet har funnet starten. Et tRNA med tre baser som passer til AUG, har levert den første aminosyren.',
  '<b>GAA gir glutaminsyre.</b> Neste tRNA passer til GAA. Ribosomet knytter den nye aminosyren til den første.',
  '<b>UGG gir tryptofan.</b> Ribosomet flytter seg ett kodon om gangen. tRNA som har levert fra seg aminosyren, går ut igjen.',
  '<b>UAA betyr stopp.</b> Ingen aminosyre skal inn her. Ribosomet frigjør kjeden.',
  '<b>Tre aminosyrer fra fire kodoner.</b> Ekte proteiner har vanligvis mye lengre kjeder som foldes til en bestemt form.'
]);


function circle(r,k){
  return [r*Math.sin(2*Math.PI*k),-r*Math.cos(2*Math.PI*k)];
}
function wheelGraphic(seq) {
  const rings=[4,16,64].map((count,i)=>{
    const inside=[12,61,113][i], outside=[60,112,172][i];
    return Array.from({length:count},(_,j)=>{
      const prefix=codons[j*(64/count)].slice(0,i+1);
      const selected=seq.startsWith(prefix), base=prefix.at(-1);
      const start=j/count,end=(j+1)/count;
      const [x,y]=circle([39,86,149][i],(start+end)/2);
      const d=`M${circle(inside,start)} L${circle(outside,start)} A${outside} ${outside} 0 0 1 ${circle(outside,end)} L${circle(inside,end)} A${inside} ${inside} 0 0 0 ${circle(inside,start)}Z`;
      return `<path d="${d}" fill="${colors[base]}" fill-opacity="${selected?1:.15}" stroke="var(--surface)" stroke-width="1"/>
        ${fillText(x,y+[8,6,4][i],base,selected?contrast(base):'var(--ink)',[23,17,12][i])}`;
    }).join('');
  }).join('');
  const same=codons.filter(c=>code[c]===code[seq]);
  return svg(370,370,`Fra sentrum og ut, ${seq} gir ${code[seq]}.`,`<g transform="translate(185 185)">
    ${rings}
    ${same.map(s=>{
      const [x,y]=circle(179,(codons.indexOf(s)+.5)/64);
      return `<circle cx="${x}" cy="${y}" r="${s===seq?5.5:3}" fill="var(--green)"/>`
    }).join('')}
    <circle r="9" fill="var(--green)"/>
  </g>`);
}
function wheel(root){
  const selected=['A','U','G'];
  root.innerHTML=wrap(`<div class="gp-wheel">
    <div class="gp-face"></div>
    <div class="gp-controls">${selected.map((b,i)=>`<div role="group" aria-label="Base nummer ${i+1}"><small>${i+1}.</small>
       ${[...bases].map(c=>`<button type="button" data-pos="${i}" data-base="${c}" aria-label="${c} på plass ${i+1}">${c}</button>`).join('')}</div>`).join('')}</div>
    </div><div class="gp-result" aria-live="polite"></div>`);
  const buttons=root.querySelectorAll('button');
  function draw(){
    const seq=selected.join(''), aa=code[seq];
    root.querySelector('.gp-face').innerHTML=wheelGraphic(seq);
    const same=codons.filter(c=>code[c]===aa);
    root.querySelector('.gp-result').innerHTML=`<strong>${seq} → ${aa}${seq==='AUG'?' · vanlig startkodon':''}</strong>
      <span>${aa==='Stopp'?'Stoppkodoner':same.length===1?'Bare dette kodonet':'Kodoner for samme aminosyre'} · ${same.join(' · ')}</span>`;
    buttons.forEach(b=>b.setAttribute('aria-pressed',selected[b.dataset.pos]===b.dataset.base));
  }
  buttons.forEach(b=>b.onclick=()=>{selected[b.dataset.pos]=b.dataset.base;draw()});
  draw();
}

// Alle kodoner står i leseretningen. Tegn aldri en aminosyre etter første stopp.
function translated(str){
  let done=false;
  return triplets(rna(str)).map(c=>{
    if(done || c.length<3)return '–';
    if(code[c]==='Stopp')done=true;
    return code[c];
  });
}
function comparison(str,mode='replace',p=5,show=true) {
  const aa=translated(str), before=translated(DNA);
  const draw=(s,arr,after)=>triplets(s).slice(0,4).map((c,i)=>{
    const changed=after && arr[i]!==before[i] && show;
    const marked=[...c].map((b,j)=>after && 3*i+j===p && mode!=='remove'?`<i>${b}</i>`:b).join('');
    return `<div class="${changed?'gp-changed':''}"><small>${marked}</small>
      <small>${rna(c)}</small><span>${after && !show?'?':arr[i]}</span></div>`;
  }).join('');
  return `<div class="gp-compare"><strong>Før</strong><div>${draw(DNA,before,false)}</div><strong>Etter</strong><div>${draw(str,aa,true)}</div></div>`;
}
function variant(root) {
  let pos=5,b='G',mode='replace',revealed=true;
  root.innerHTML=wrap(`<div class="gp-edit-title">Velg en base etter startkodonet i kodende DNA</div>
   <div class="gp-edit">${[...DNA].map((c,i)=>{
     const style=`style="--gp-bg:${colors[c]};--gp-fg:${contrast(c)}"`;
     return i<3?`<span ${style}>${c}</span>`:`<button type="button" data-pos="${i}" aria-label="Base ${i+1}, ${c}" ${style}>${c}</button>`;
   }).join('')}</div>
   <div class="gp-toolbar">
     <button type="button" data-mode="replace">Bytt ut</button>
     <button type="button" data-mode="add">Sett inn foran</button>
     <button type="button" data-mode="remove">Fjern</button>
   </div><div class="gp-bases"><output></output>${[...'ATGC'].map(c=>`<button type="button" data-choice="${c}">${c}</button>`).join('')}</div>
   <div class="gp-note">Kodende DNA ↓ mRNA ↓ aminosyre</div>
   <div class="gp-data"></div><div class="gp-state gp-feedback" aria-live="polite"></div>`);
  function draw(){
    const after=DNA.slice(0,pos)+(mode==='remove'?'':b)+DNA.slice(mode==='add'?pos:pos+1);
    const aa=translated(after);
    root.querySelectorAll('[data-pos]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.pos===pos));
    root.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===mode));
    root.querySelectorAll('[data-choice]').forEach(el=>{
      el.hidden=mode==='remove';
      el.disabled=mode==='replace' && DNA[pos]===el.dataset.choice;
      el.setAttribute('aria-pressed',el.dataset.choice===b);
    });
    root.querySelector('output').textContent=mode==='remove'?`Fjerner ${DNA[pos]} på plass ${pos+1}`:mode==='replace'?`${DNA[pos]} →`:`Før ${DNA[pos]}`;
    root.querySelector('.gp-data').innerHTML=comparison(after,mode,pos,revealed);
    const message=root.querySelector('.gp-feedback');
    if(!revealed){
      message.innerHTML='<div class="gp-row"><span>Hva skjer med kjeden?</span><button type="button" class="primary">Vis resultat</button></div>';
      message.querySelector('button').onclick=()=>{revealed=true;draw();message.focus({preventScroll:true})};
      message.tabIndex=-1;
      return;
    }
    let detail;
    if(aa.indexOf('Stopp')>=0 && aa.indexOf('Stopp')<3)detail='Et nytt stoppkodon gjør kjeden kortere.';
    else if(!aa.includes('Stopp'))detail='Vi ser ikke lenger et stoppkodon i utsnittet. Vi trenger mer av sekvensen for å vite hvor kjeden slutter.';
    else if(after.startsWith(DNA))detail='Kjeden er uendret. De fire første kodonene er fortsatt de samme, og UAA gir stopp før den siste basen.';
    else if(aa.slice(0,4).join()===translated(DNA).join())detail=pos>=9?'Kjeden er uendret. Det nye kodonet er også et stoppkodon.':'Kjeden er uendret. To ulike kodoner kan ha samme betydning.';
    else detail='Én aminosyre er endret. Om det påvirker funksjonen, avhenger blant annet av hvor i proteinet endringen skjer.';
    const shifted=mode!=='replace' && !after.startsWith(DNA);
    message.innerHTML=(shifted?'<b>Leserammen forskyves.</b> ':'')+detail+(mode==='add' && shifted?' Den siste A-en faller utenfor de fire viste triplettene.':'');
  }
  root.querySelectorAll('[data-pos],[data-mode],[data-choice]').forEach(el=>el.onclick=()=>{
    const d=el.dataset;
    if(d.pos)pos=+d.pos;
    if(d.mode)mode=d.mode;
    if(d.choice)b=d.choice;
    if(mode==='replace' && b===DNA[pos])b=DNA[pos]==='A'?'G':'A';
    revealed=false;draw();
  });
  draw();
}
function switcher(cases){
  return root=>{
    root.innerHTML=wrap(`<div class="gp-toolbar">${cases.map(([title])=>`<button type="button">${title}</button>`).join('')}</div>
      <div class="gp-card"></div><div class="gp-state" aria-live="polite"></div>`);
    const buttons=root.querySelectorAll('button');
    function select(i){
      buttons.forEach((button,j)=>button.setAttribute('aria-pressed',i===j));
      root.querySelector('.gp-card').innerHTML=cases[i][1];
      root.querySelector('.gp-state').innerHTML=cases[i][2];
    }
    buttons.forEach((el,i)=>el.onclick=()=>select(i));
    select(0);
  };
}
function cell(x,y,on,r=23){
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${on?'#ffd0b8':'#bde8df'}" stroke="${on?'#ce6138':'#408d85'}" stroke-width="2"/>
    <circle cx="-3" cy="2" r="${r*.54}" fill="${on?'#b7432b':'#22786f'}"/>
    <ellipse cx="5" cy="-13" rx="9" ry="4" fill="white" opacity=".45" transform="rotate(25)"/>
    ${on?'<path d="M-3 -6V10M-11 2H5" stroke="white" stroke-width="3.5" stroke-linecap="round"/>':''}</g>`;
}
function family(when,legend=true,quiz=false) {
  const hits=(r,c)=>when===0 || (when===1 && c<2**(r-1) && r>0) || (when===2 && r===2 && c===2);
  const x=(r,c)=>220+(c-(2**r-1)/2)*(380/2**r);
  const y=r=>31+r*84;
  let links='',nodes='';
  for(let row=0;row<3;row++)for(let col=0;col<2**row;col++){
    if(row){
      const px=x(row-1,Math.floor(col/2)),py=y(row-1);
      links+=`<path d="M${px} ${py}Q${px} ${py+36} ${(px+x(row,col))/2} ${py+42}T${x(row,col)} ${y(row)}" fill="none" stroke="var(--muted)" stroke-width="2.5" opacity=".58"/>`;
    }
    nodes+=quiz && row<2 ? `<circle cx="${x(row,col)}" cy="${y(row)}" r="23" fill="var(--sidebar)" stroke="var(--muted)" stroke-width="2"/>${text(x(row,col),y(row)+6,'?')}` : cell(x(row,col),y(row),hits(row,col));
  }
  return svg(440,legend?269:228,'Tre rader med celler. Pluss markerer celler med en bestemt DNA-variant.',links+`<g class="gp-grow">${nodes}</g>`+
    (legend?`${cell(121,250,true,16)}${note(243,255,'Celle med den nye varianten')}`:''));
}
const lineage=switcher([
  ['I kjønnscellen',family(0),'<b>Fra én celle til hele kroppen.</b> Hvis en kjønnscelle med mutasjonen deltar i befruktningen, får det befruktede egget varianten. Her går den videre til alle dattercellene.'],
  ['Etter første deling',family(1),'<b>Bare én gren.</b> En ny mutasjon i den venstre dattercellen følger med når den deler seg. I samme kropp kan celler derfor ha litt ulikt DNA.'],
  ['I en hudcelle',family(2),'<b>Lokalt i huden.</b> Tenk deg at figuren viser deling av hudceller. Mutasjonen kan gå videre i huden, men ikke til personens barn.']
]);
function chromosome(blocks,y) {
  const colors=['#6e61b1','#3979b9','#178476','#cc603d','#ac4276'];
  return [...blocks].map((c,i)=>{
    const x=227+(i-(blocks.length-1)/2)*65;
    return `<rect x="${x-32}" y="${y-23}" width="64" height="46" rx="${i===0||i===blocks.length-1?16:7}" fill="${colors[c.charCodeAt()-65]}"/>
     <path d="M${x-20} ${y-16}h40" stroke="white" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/>${fillText(x,y+6,c,'#fff')}`
  }).join('');
}
function blocks(a,b){
  return svg(454,223,`Deler av et kromosom. Før ${a}, etter ${b}.`,`
   ${note(227,23,'Før')}${chromosome(a,61)}
   <path d="M227 95V127m-10-10 10 10 10-10" fill="none" stroke="var(--muted)" stroke-width="3" stroke-linecap="round"/>
   ${note(227,151,'Etter')}<g class="gp-grow">${chromosome(b,190)}</g>`);
}
const largeChanges=switcher([
  ['Tap',blocks('ABCDE','ABDE'),'<b>Område C mangler.</b> Hvis C inneholdt flere gener, har cellen mistet en kopi av hvert av dem.'],
  ['Ekstra kopi',blocks('ABCDE','ABCCDE'),'<b>To kopier av C på samme kromosom.</b> Det kan føre til at cellen lager mer av enkelte proteiner.'],
  ['Omvendt retning',blocks('ABCDE','ADCBE'),'<b>BCD har snudd.</b> Mengden DNA er den samme. Et brudd midt i et gen kan likevel påvirke hvordan det virker.']
]);


function starch(x,y,n){
  return `<g transform="translate(${x} ${y})">${Array.from({length:n},(_,i)=>`
     <path d="M${i*26-13} 0l7-12h13l7 12-7 12h-13z" stroke="#ba7829" stroke-width="2" fill="#ffd275"/>`).join('')}</g>`;
}
function proteinIcon(x,y,scale=1){
  return `<g transform="translate(${x} ${y}) scale(${scale})">
   <path d="M-45 4Q-65-47-20-36Q-10-56 12-41Q31-49 42-23Q61 4 38 19Q31 48 0 41Q-22 57-35 36Q-57 24-45 4Z" fill="#8dcac4" fill-opacity=".3"/>
   <path d="M-37 25C-67-28-12-51 9-16S-31 50-35 4S48-34 39 6S-28 26-14-10S21-29 13-9S-19 37 13 36S40-3 3 3" fill="none" stroke="#19766d" stroke-width="9" stroke-linecap="round"/>
   <path d="M-37 25C-67-28-12-51 9-16S-31 50-35 4S48-34 39 6S-28 26-14-10" fill="none" stroke="#70c9bb" stroke-width="3"/>
   <path d="M-22 5Q-21 36-3 38Q32 42 30 8Q27-34 0-41" fill="none" stroke="#9861ac" stroke-width="8" stroke-linecap="round"/></g>`;
}
const functionsModel=switcher([
  ['Amylase',svg(452,224,'Et enzym spalter en lang stivelseskjede i kortere deler.',`
   ${text(226,22,'Stivelse')}${starch(135,52,8)}
   <path d="M84 64Q20 105 84 162M68 161l16 1-3-15M368 64Q432 105 368 162M384 161l-16 1 3-15" stroke="var(--muted)" opacity=".58" fill="none" stroke-width="3" stroke-linecap="round"/>
   <path d="M156 129C129 107 157 77 189 88L200 72L214 89L226 73L239 89L251 72L265 88C309 74 315 131 272 137Q226 163 156 129" fill="#117e75"/>
   ${fillText(226,119,'Amylase','#fff')}
   <g class="gp-grow">${starch(99,173,3)}${starch(213,173,2)}${starch(301,173,3)}</g>
   ${note(226,214,'Kortere kjeder av sukkerenheter')}`),'<b>Enzym.</b> Amylase i spyttet får stivelse til å brytes ned raskere. Enzymet kan brukes om igjen.'],
  ['Insulin',svg(452,230,'Insulin binder seg til en reseptor i en muskelcelles membran.',`
   <rect y="125" width="452" height="105" fill="#7cb9c1" fill-opacity=".16" rx="12"/>
   ${Array.from({length:23},(_,i)=>`<circle cx="${i*19.5+11}" cy="127" r="8" fill="#579fac"/><circle cx="${i*19.5+11}" cy="147" r="8" fill="#78b8c2"/>`).join('')}
   <path d="M158 77L178 109L202 77M180 109V170" fill="none" stroke="#8666b2" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>
   <g class="gp-dock">${proteinIcon(180,51,.79)}</g>
   ${text(296,49,'Insulin')}${note(307,92,'Reseptor')}
   <path d="M220 50H256M217 80L262 89" stroke="var(--muted)" fill="none"/>
   ${note(226,208,'Innsiden av en muskelcelle')}`),'<b>Signalstoff.</b> Hormonet insulin binder seg til bestemte proteiner på celleoverflaten. Signalet kan få muskelceller til å ta opp mer glukose.'],
  ['Kollagen',svg(452,225,'Tre tråder tvunnet om hverandre og flere fibre i en bunt.',`
    ${text(226,24,'Tre kjeder tvinner seg sammen')}
    ${[0,1,2].map((k)=>`<polyline points="${Array.from({length:171},(_,i)=>[56+2*i,67+19*Math.sin(i/8+k*2.094)].join(',')).join(' ')}" fill="none" stroke="${aminoColors[k]}" stroke-width="9" stroke-linecap="round"/>`).join('')}
    ${Array.from({length:6},(_,i)=>`<path d="M60 ${116+i*10}q80 -16 160 0t170 0" stroke="${aminoColors[i%3]}" stroke-width="7" stroke-dasharray="28 3" fill="none" stroke-linecap="round"/>`).join('')}
    ${note(226,211,'Mange molekyler danner sterke fibrer')}`),'<b>Byggestoff.</b> Kollagen bidrar til at blant annet sener og hud tåler strekk. Formen til proteinet henger sammen med oppgaven det utfører.']
]);
function strips(rows) {
  return rows.map(([title,s])=>`<div class="gp-strip"><strong>${title}</strong><div role="img" aria-label="${s}">${triplets(s).map(group=>`<span>${[...group].map(c=>`<b style="background:${colors[c]};color:${contrast(c)}">${c}</b>`).join('')}</span>`).join('')}</div></div>`).join('');
}
function key(codes) {
  return label('Utdrag av kodetabellen for mRNA')+`<div class="gp-code">${codes.map(c=>`<div><b>${c}</b><span>${code[c]}</span></div>`).join('')}</div>`;
}
function sequence(rows,codes=[]) {return fixed(strips(rows)+(codes.length?key(codes):''))}
const proteinLessons=[
 {title:'Fra DNA til mRNA',lead:'Hvordan får et ribosom utenfor kjernen tilgang til en oppskrift i DNA? Cellen lager en arbeidskopi av informasjonen i et gen.',
  facts:[
    ['Transkripsjon','Et enzym åpner DNA lokalt og bruker én tråd som mal for å lage RNA.'],
    ['Basepar','I RNA erstatter uracil (U) tymin (T). A i malen gir U i RNA. T gir A, C gir G og G gir C.'],
    ['mRNA','Den ferdige meldingen går ut av cellekjernen. I det viste utsnittet har den samme baserekkefølge som den kodende DNA-tråden, med U i stedet for T.']
  ], model:transcription},
 {title:'Fra mRNA til kjede',lead:'Ribosomet oversetter rekkefølgen av baser til en rekkefølge av aminosyrer. Dette kalles translasjon.',
  facts:[
    ['Kodon','Ribosomet leser tre baser om gangen. AUG er det vanlige startsignalet og koder for metionin.'],
    ['tRNA','Hvert tRNA bærer en bestemt aminosyre. Tre baser på tRNA passer til et kodon på mRNA.'],
    ['Polypeptidkjede','Ribosomet knytter aminosyrene sammen med peptidbindinger. Ved et stoppkodon frigjøres kjeden.']
  ], model:translation},
 {title:'Den genetiske koden',lead:'Velg tre baser i mRNA og les hjulet fra sentrum og ut. Prikkene langs kanten viser alle kodoner med samme betydning.',
  facts:[
    ['64 kodoner','Fire mulige baser på hver av tre plasser gir 4 × 4 × 4 kombinasjoner.'],
    ['20 aminosyrer','Flere kodoner kan angi samme aminosyre. Velg CUU og bytt bare den siste basen.'],
    ['Tre stoppsignaler','UAA, UAG og UGA avslutter translasjonen i standardkoden. Ingen av dem legger til en aminosyre.']
  ],model:wheel},
 {title:'Form og funksjon',lead:'Ett eller flere foldede polypeptider kan danne et protein. Rekkefølgen av aminosyrene påvirker hvordan kjeden folder seg.',
  facts:[
    ['Enzymer','De fleste enzymer er proteiner. Formen avgjør hvilke stoffer de kan binde og hvilke reaksjoner de får til å gå raskere.'],
    ['Signaler','Noen hormoner er proteiner. Et signal virker bare på celler som kan ta imot det.'],
    ['Struktur','Proteiner kan danne sterke fibrer som gir vev styrke og form.']
  ],model:functionsModel}
];
const mutationLessons=[
 {title:'Når én base endres',lead:'En mutasjon er en varig endring i arvestoffet. Følg samme korte DNA-sekvens som i proteinsyntesen, og forutsi hva som skjer med kjeden.',
  facts:[
    ['Basebytte','Ett nytt basepar kan gi samme aminosyre, en annen aminosyre eller et nytt stoppkodon. Et stoppkodon kan også forsvinne.'],
    ['Innsetting eller tap','Når én base kommer til eller faller bort, forskyves leserammen. Resten av kodonene kan da bli helt annerledes.'],
    ['Konsekvens','En endring kan være nøytral, skadelig eller gunstig. Det avhenger av hva endringen gjør og hvilket miljø organismen lever i.']
  ],model:variant},
 {title:'Hvem får mutasjonen?',lead:'Når en celle deler seg, følger en mutasjon vanligvis med til dattercellene. Tidspunktet og celletypen avgjør hvor langt den når.',
  facts:[
    ['Årsaker','Det kan oppstå feil når DNA kopieres. UV-stråling, ioniserende stråling og enkelte kjemiske stoffer kan skade DNA.'],
    ['Reparasjon','Enzymer retter opp mange skader og kopieringsfeil før de blir varige mutasjoner.'],
    ['Arv','Hos mennesker kan en mutasjon i en eggcelle eller sædcelle gå videre til et barn. En endring i en hudcelle kan bare følge cellene i huden.']
  ],model:lineage},
 {title:'Når kromosomet endres',lead:'Større deler av et kromosom kan forsvinne, kopieres eller snus. Hver bokstav i modellen står for et DNA-område som kan inneholde mange gener.',
  facts:[
    ['Kromosommutasjon','Hvis DNA får brudd og delene settes sammen på en ny måte, kan hele oppbygningen av kromosomet endres.'],
    ['Genmengde','Tap eller ekstra kopier av gener kan endre hvor mye protein cellene lager.'],
    ['Plassering','Selv om alt DNA er med, kan flytting av en del påvirke når et gen er aktivt.']
  ],model:largeChanges}
];


const proteinQuestions=[
  {id:'pr-budskap',level:1,title:'Én oppskrift på reise',type:'mc',
   q:'En celle i bukspyttkjertelen skal lage insulin. Hva er det som frakter informasjonen fra cellekjernen til ribosomet?',
   options:['Et mRNA-molekyl','Et tRNA-molekyl','Et kromosom'],
   hint:'Genet blir liggende i cellekjernen mens en arbeidskopi går ut.',
   why:'mRNA bærer beskjeden om rekkefølgen på aminosyrene. tRNA frakter aminosyrer, og kromosomet med genet blir i kjernen.'},
  {id:'pr-roller',level:1,title:'Hvem gjør hva?',type:'match',
   q:'Koble hver del av proteinsyntesen til riktig oppgave.',
   pairs:[['Bærer en bestemt aminosyre','tRNA'],['Leser kodonene og bygger kjeden','Ribosom'],['Bærer beskjeden ut av kjernen','mRNA'],['Gir malen når RNA lages','DNA']],
   hint:'To av molekylene er RNA, men bare det ene har aminosyrer som last.',
   why:'En DNA-tråd gir malen for RNA. Ribosomet leser mRNA, mens tRNA frakter aminosyrer til ribosomet.'},
  {id:'pr-tripletter',level:1,title:'Tell kodonene',type:'input',unit:'kodoner',
   q:'Hvor mange hele kodoner er det i det viste mRNA-utsnittet?',
   fig:sequence([['mRNA','AUGGAACCUUGGUAG']]),answers:['5','fem'],
   hint:'Også et stoppsignal teller som et kodon.',
   why:'15 baser delt på 3 gir 5 kodoner. Det siste er UAG, så ribosomet legger bare inn fire aminosyrer.'},
  {id:'pr-funksjoner',level:1,title:'Tre proteinjobber',type:'match',
   q:'Koble proteinet til riktig funksjon.',
   pairs:[['Kan få muskelceller til å ta opp mer glukose','Insulin'],['Hjelper til med å bryte ned stivelse','Amylase'],['Gjør at sener tåler strekk','Kollagen']],
   fig:fixed(svg(450,218,'Tre forenklede modeller i vilkårlig rekkefølge.',`
    ${proteinIcon(80,82,1.2)}
    ${[0,1,2].map(k=>`<polyline points="${Array.from({length:100},(_,i)=>[170+i,82+17*Math.sin(i/8+k*2.094)].join(',')).join(' ')}" fill="none" stroke="${aminoColors[k]}" stroke-width="7" stroke-linecap="round"/>`).join('')}
    ${starch(337,51,4)}<path d="M319 86Q324 65 340 72L350 89L366 74L380 89L395 74Q428 81 418 112Q381 151 340 119Z" fill="#168575"/>
    ${note(79,166,'Signalstoff')}${note(220,166,'Byggestoff')}${note(370,166,'Enzym')}`)),
   hint:'Tenk på hva som skjer med næringsstoffene i munnen og etter at de er tatt opp i blodet.',
   why:'Insulin er et signalstoff. Amylase er et enzym som bryter ned stivelse. Kollagen danner sterke fibrer.'},
  {id:'pr-sorter',level:1,title:'Fra gen til ferdig kjede',type:'order',
   q:'Følg én bestemt mRNA-kopi i en menneskecelle. Hva skjer først, og hva skjer sist?',
   items:['Et enzym leser av DNA i kjernen.','mRNA går ut gjennom en pore i kjernemembranen.','Et ribosom finner startkodonet på mRNA.','Den andre aminosyren kobles til den første.','Ribosomet møter et stoppkodon.'],
   hint:'Følg først meldingen fra kjernen, deretter ribosomet langs meldingen.',
   why:'Transkripsjonen gir RNA i kjernen. Etter transporten begynner translasjonen ved et startkodon. Aminosyrer kobles sammen fram til stopp.'},
  {id:'pr-mal',level:2,title:'Les fra malen',type:'input',
   q:'Skriv de seks basene som dannes i mRNA. Enzymet følger DNA-malen fra venstre mot høyre.',
   fig:sequence([['DNA · maltråd →','TACGAT'],['mRNA','??????']]),answers:['AUGCUA'],
   hint:'T i malen passer med A. A i malen passer med U.',
   why:'TAC gir AUG og GAT gir CUA. RNA bruker uracil i stedet for tymin.'},
  {id:'pr-to-traader',level:2,title:'To tråder, én melding',type:'mc',
   q:'Den nederste DNA-tråden brukes som mal fra venstre mot høyre. Hvilken baserekkefølge får mRNA?',
   fig:sequence([['Kodende DNA','ATGTCGGAA'],['Maltråd →','TACAGCCTT']]),
   options:['AUG UCG GAA','UAC AGC CUU','ATG TCG GAA','AUG AGC CUU'],
   hint:'RNA skal passe til maltråden i hvert basepar. Sammenlign også med den øverste tråden.',
   why:'AUG UCG GAA er komplementær til TAC AGC CTT. Den ligner den kodende tråden, men har U der DNA har T.'},
  {id:'pr-levering',level:2,title:'Riktig leveranse',type:'mc',
   q:'Ribosomet går fra AUG til GAA. Hvilken aminosyre frakter tRNA til GAA, og hvilke tre baser på tRNA passer med GAA? Oppgi basene fra venstre mot høyre slik de ligger mot mRNA.',
   fig:sequence([['mRNA →','AUGGAAUGGUAA']],['UGG','GAA','CUU','AUG']),
   options:['Glutaminsyre med CUU','Leucin med GAA','Glutaminsyre med GAA','Tryptofan med ACC'],
   hint:'Slå opp mRNA i tabellen først. Bruk deretter baseparing til å finne de tre basene på tRNA.',
   why:'GAA på mRNA angir glutaminsyre. C passer med G og U med A. Basene på tRNA er derfor CUU i den retningen figuren viser.'},
  {id:'pr-slutt',level:2,title:'Les til stopp',type:'mc',
   q:'Hvilken kjede lager ribosomet når det begynner ved det første AUG i figuren?',
   fig:sequence([['mRNA →','AUGCCUGAAGAGUAGCCU']],['AUG','CCU','GAA','GAG','UAG']),
   options:['Metionin – prolin – glutaminsyre – glutaminsyre','Metionin – prolin – glutaminsyre – glutaminsyre – prolin','Prolin – glutaminsyre – glutaminsyre','Metionin – prolin – glutaminsyre'],
   hint:'Se etter om et av kodonene avslutter avlesningen før raden tar slutt.',
   why:'AUG gir metionin. CCU gir prolin. Både GAA og GAG gir glutaminsyre. UAG stopper avlesningen, så det siste CCU blir ikke brukt.'},
  {id:'pr-telling',level:2,title:'Plass til en kjede',type:'input',unit:'baser',
   q:'En kort kjede består av 28 aminosyrer, inkludert den første. Hvor mange baser har mRNA fra og med startkodonet til og med stoppkodonet?',
   answers:['87'],hint:'Startkodonet angir den første aminosyren. Stoppkodonet angir ingen.',
   why:'28 kodoner angir aminosyrene. Ett ekstra kodon signaliserer stopp. Det blir 29 × 3 = 87 baser.'},
  {id:'pr-uten-kopi',level:2,title:'Når kopieringen stanser',type:'multi',
   q:'En celle kan plutselig ikke lage nytt mRNA fra ett bestemt gen. Eksisterende mRNA er fortsatt intakt. Hvilke påstander kan stemme?',
   options:['Cellen kan lage mer av proteinet en stund.','Produksjonen kan avta når gamle mRNA-molekyler brytes ned.','Genet må ha flyttet ut av kjernen.','tRNA kan alene erstatte det manglende mRNA-et.'],n:2,
   hint:'Tenk på forskjellen mellom å lage en ny beskjed og å lese en som allerede finnes.',
   why:'Ribosomer kan fortsette å lese mRNA som finnes i cytoplasmaet. Når kopiene brytes ned uten at nye lages, avtar produksjonen. tRNA kan ikke gi rekkefølgen alene.'},
  {id:'pr-reparer',level:3,title:'Finn to feil i forklaringen',type:'open',
   q:'«Under transkripsjonen går genet ut av kjernen. Der leser ribosomet tre aminosyrer om gangen.» Rett begge feilene. Forklar også hvilken rolle tRNA spiller.',
   hint:'Skill mellom informasjonen som leses, og byggesteinene som settes sammen.',
   why:'Genet blir i DNA i kjernen. Under transkripsjonen lages en RNA-kopi, og mRNA går ut. Ribosomet leser tre baser i mRNA om gangen. Et passende tRNA leverer én aminosyre til hvert kodon som angir en aminosyre.'},
  {id:'pr-hvilket-gen',level:3,title:'Samme DNA, ulik oppgave',type:'open',
   q:'En muskelcelle og en celle som lager insulin, har begge insulingenet. Bruk figuren til å forklare hvordan de likevel kan danne ulike mengder insulin. Hvorfor er ikke målingene alene nok til å vite nøyaktig hvor mye insulin cellene lager?',
   fig:fixed(svg(420,213,'mRNA fra insulingenet i vilkårlige enheter. Muskelcelle 0, insulinproduserende celle 80.',`
     ${text(210,21,'mRNA fra insulingenet')}
     ${note(210,46,'Tenkte målinger · relative enheter')}
     ${note(91,90,'Muskelcelle')}${note(92,148,'Insulincelle')}
     <path d="M167 66V176H395" stroke="var(--muted)" stroke-width="2" fill="none"/><rect x="168" y="124" width="181" height="31" rx="6" fill="#158173"/>
     ${text(183,91,'0')}${text(370,146,'80')}`)),
   hint:'Hvilket trinn viser målingen direkte, og hva gjenstår etterpå?',
   why:'De to celletypene kan aktivere ulike gener. Her ser vi mRNA fra insulingenet bare i den insulinproduserende cellen. mRNA må også leses av ribosomer, og produktet må bearbeides. Antallet meldinger gir derfor ikke en nøyaktig måling av ferdig insulin.'},
  {id:'pr-kodebevis',level:3,title:'Hvorfor akkurat tre?',type:'open',
   q:'En tenkt organisme bruker fire ulike baser og 20 aminosyrer. Ville to baser per kodon vært nok hvis hvert kodon skulle ha bare én betydning? Begrunn med antall kombinasjoner, og forklar hvorfor flere kodoner kan angi samme aminosyre i vår kode.',
   hint:'Hver plass har fire valgmuligheter. Gå fra én plass til to og så tre.',
   why:'To baser gir 4 × 4 = 16 kodoner. Det er for få selv før vi setter av plass til stopp. Tre baser gir 64 kodoner. I standardkoden er tre stoppkodoner, og 61 kodoner fordeles på 20 aminosyrer.'},
  {id:'pr-spleis',level:4,title:'Flere meldinger fra ett gen',type:'open',
   q:'Et RNA-molekyl kan bearbeides på flere måter. Her kan en celle beholde eller fjerne hele felt B før mRNA sendes ut. Hvilke to kjeder blir mulige? Hvorfor forskyves ikke inndelingen i kodoner i felt C?',
   fig:fixed(svg(472,116,'Område A, AUG CCU. Område B, GAA UGG. Område C, GGU UAA.', ['AUGCCU','GAAUGG','GGUUAA'].map((s,i)=>`
    <rect x="${i*157+5}" y="8" width="149" height="100" rx="14" fill="${i===1?'#ffbd51':'#5a94c0'}" fill-opacity=".2"/>
    ${text(i*157+79,38,'ABC'[i])}${line(s,i*157+22,74,22,20,5)}`).join(''))+key(['AUG','CCU','GAA','UGG','GGU','UAA'])),
   hint:'Skriv A–B–C og A–C som to egne sekvenser og sammenlign.',
   why:'Med B blir det metionin – prolin – glutaminsyre – tryptofan – glysin. Uten B blir det metionin – prolin – glysin. B er seks baser langt, altså to hele kodoner. Denne måten å lage flere mRNA-varianter på kalles alternativ spleising.'}
];


const mutationQuestions=[
  {id:'mu-varig',level:1,title:'Et spor i DNA',type:'mc',
   q:'Hvilken hendelse er en mutasjon?',
   options:['Et basepar i DNA er varig erstattet av et annet.','Et mRNA blir lest feil én gang.','Et enzym åpner DNA mens cellen lager RNA.'],
   hint:'Se etter en endring som sitter igjen i selve arvestoffet.',
   why:'En varig endring i DNA er en mutasjon. En feil ved avlesning av mRNA kan påvirke én kjede uten at DNA endres.'},
  {id:'mu-spot',level:1,title:'Finn forskjellen',type:'input',
   q:'Hvilken baseplass skiller de to DNA-variantene? Tell fra venstre og la første base være nummer 1.',
   fig:sequence([['Før','ATGGAACTTGGG'],['Etter','ATGGAACTCGGG']]),answers:['9','ni'],
   hint:'Finn først gruppen på tre der det er en forskjell.',
   why:'I den tredje gruppen har CTT blitt CTC. Det er den niende basen som har endret seg fra T til C.'},
  {id:'mu-skade',level:1,title:'Fra skade til endring',type:'multi',n:2,
   q:'Hvilke hendelser kan føre til en ny mutasjon i en menneskecelle?',
   options:['En kopieringsfeil i DNA blir ikke rettet opp.','DNA skades av UV-stråling og repareres feil.','Ribosomet leser et vanlig stoppkodon.','Cellen reparerer skadet DNA helt tilbake til opprinnelig tilstand.'],
   hint:'Spør om en ny baserekkefølge kan bli stående igjen.',
   why:'Både kopieringsfeil og feilreparerte skader kan gi varige DNA-endringer. Et vanlig stoppkodon avslutter translasjonen uten å endre DNA.'},
  {id:'mu-typer',level:1,title:'Tre endringer',type:'match',
   q:'Alle variantene startet med DNA-sekvensen ATGCCG. Hvilken endring har skjedd i hver av dem?',
   pairs:[['ATGACG','Basebytte'],['ATGCCCG','Innsetting'],['ATGCG','Tap av én base']],
   hint:'Begynn med å sammenligne antall baser.',
   why:'ATGACG har seks baser og en A i stedet for C. ATGCCCG har fått en ekstra C. ATGCG har mistet en C.'},
  {id:'mu-storre',level:1,title:'Se på kromosomet',type:'mc',
   q:'Bokstavene viser store områder av et kromosom. Hva er den enkleste forklaringen på forskjellen?',
   fig:fixed(blocks('ABCDE','ABCDDE')),
   options:['Område D har fått en ekstra kopi.','Område E er borte.','Ett basepar i område D er byttet ut.'],
   hint:'Sammenlign antall ganger hver bokstav er med.',
   why:'D forekommer to ganger etter endringen. Et helt område, kanskje med flere gener, har fått en ekstra kopi.'},
  {id:'mu-samme',level:2,title:'Samme produkt?',type:'mc',
   q:'En mutasjon i DNA gir forskjellen mellom de to mRNA-molekylene. Hva kan du slå fast om aminosyrene?',
   fig:sequence([['mRNA 1','AUGGAAGGCUAG'],['mRNA 2','AUGGAGGGCUAG']],['GAA','GAG','GGC','UAG']),
   options:['Aminosyrene kommer i samme rekkefølge.','Kjede 2 mangler en aminosyre.','Den andre aminosyren byttes ut.'],
   hint:'Slå opp både det opprinnelige og det nye kodonet i tabellen.',
   why:'GAA og GAG angir begge glutaminsyre. Basene er ulike, men aminosyrekjeden er lik. Vi vet ikke ut fra dette alene hvor mye protein som dannes.'},
  {id:'mu-kort',level:2,title:'Kjeden etter endringen',type:'input',unit:'aminosyrer',
   q:'En endring i DNA har erstattet UGG med UGA i mRNA. Hvor mange aminosyrer får den nye kjeden hvis ribosomet starter på første AUG?',
   fig:sequence([['Før','AUGCCUUGGAAAUAA'],['Etter','AUGCCUUGAAAAUAA']],['AUG','CCU','UGG','UGA']),
   answers:['2','to'],hint:'Et stoppkodon gir ingen ny aminosyre.',
   why:'AUG gir metionin og CCU gir prolin. UGA stopper avlesningen, så kjeden får bare to aminosyrer.'},
  {id:'mu-gren',level:2,title:'Spor endringen bakover',type:'mc',
   q:'Bare cellene på nederste rad er undersøkt. To av dem har en ny variant, markert med pluss. Mutasjonen oppsto én gang, og alle datterceller beholdt den. Hvilken celle fikk mutasjonen først?',
   fig:fixed(family(1,true,true)),
   options:['Den venstre cellen på rad to','Den øverste cellen','Den venstre cellen på nederste rad'],
   hint:'Finn den første cellen som er opphav til begge de markerte cellene nederst.',
   why:'Den venstre cellen på rad to har varianten, og begge dens datterceller arver den. Hvis den øverste hadde hatt den, måtte begge grener ha vært markert.'},
  {id:'mu-to-utfall',level:2,title:'Hvilken endring kan gå i arv?',type:'multi',n:2,
   q:'I hvilke tilfeller kan et barn få en ny DNA-variant direkte fra en forelder?',
   options:['Varianten finnes i eggcellen som blir befruktet.','Varianten finnes i sædcellen som deltar i befruktningen.','Varianten finnes bare i én hudflekk hos faren.','Varianten finnes bare i morens muskelceller.'],
   hint:'Hvilke to celler bidrar med DNA til det befruktede egget?',
   why:'Eggcellen og sædcellen gir DNA til det befruktede egget. En variant som bare oppstår i hud eller muskel, blir i den delen av kroppen.'},
  {id:'mu-ramme',level:2,title:'Én ekstra bokstav',type:'mc',
   q:'En C settes inn rett etter ATG på den kodende DNA-tråden. Hva skjer når ribosomet senere leser mRNA fra samme startpunkt?',
   fig:sequence([['Kodende DNA før','ATGGAATGGTAA'],['Kodende DNA etter','ATGCGAATGGTAA']]),
   options:['Leserammen forskyves, og det opprinnelige stoppet er ikke lenger et eget kodon.','Bare aminosyre nummer to kan endres.','C blir automatisk hoppet over fordi det er én base til overs.'],
   hint:'Les tre og tre baser i den nederste raden og let etter den gamle siste tripletten.',
   why:'ATG CGA ATG GTA A gir AUG CGA AUG GUA A i mRNA. Den siste A-en er starten på en ny gruppe. Vi må se mer av sekvensen for å finne et nytt stopp.'},
  {id:'mu-poeng',level:3,title:'To spor etter samme feil',type:'open',
   q:'I én celle er en aminosyre feil i bare én av mange kopier av et protein. I en annen celle har alle de nye kopiene samme endring. Foreslå én forklaring på hvert mønster. Hvilken sammenligning kan avklare om det finnes en mutasjon?',
   hint:'Tenk gjennom hva som brukes én gang, og hva som kan brukes som mal mange ganger.',
   why:'Én feil kan skyldes at et ribosom satte inn feil aminosyre én gang. En varig endring i genet kan derimot gi mange mRNA-kopier med samme endrede kodon. Sammenlign baserekkefølgen i DNA med en uendret referanse. Proteinmønsteret alene beviser ingen mutasjon.'},
  {id:'mu-tre-baser',level:3,title:'Ett eller tre tap',type:'open',
   q:'To DNA-varianter har mistet henholdsvis én og tre baser fra starten av den andre tripletten. Hvilken beholder den opprinnelige leserammen videre? Vis det med kodoner i mRNA.',
   fig:sequence([['Kodende DNA før','ATGGAATGGTAA'],['Variant 1','ATGAATGGTAA'],['Variant 2','ATGTGGTAA']]),
   hint:'Se hvor UGG og UAA havner når du deler hver RNA-sekvens i tre og tre.',
   why:'Variant 1 gir AUG AAU GGU AA…, med forskjøvet leseramme. Variant 2 gir AUG UGG UAA. Hele GAA er borte, men de neste kodonene er intakte. Selv tap av én aminosyre kan påvirke funksjonen.'},
  {id:'mu-farger',level:3,title:'En fordel på ett sted',type:'open',
   q:'En arvelig mutasjon gir enkelte biller mørkere skall. Fugler oppdager best de billene som skiller seg ut. Forklar hvordan samme mutasjon kan være gunstig, skadelig eller nesten uten betydning.',
   fig:fixed(svg(440,184,'Lyse og mørke biller på lys sand og mørk stein.',[0,1].map(i=>`
    <rect x="${i*220+5}" y="7" width="210" height="135" rx="16" fill="${i?'#465253':'#ead7b6'}"/>
    ${Array.from({length:24},(_,j)=>`<circle cx="${i*220+20+(j*109)%179}" cy="${18+(j*47)%111}" r="${j%4+1}" fill="${i?'#fff':'#604b2c'}" opacity=".14"/>`).join('')}
    ${[0,1].map(j=>`<g transform="translate(${i*220+64+93*j} ${62+27*j}) rotate(${25-50*j})" stroke="${j?'#283333':'#a28c6a'}" fill="${j?'#3a4545':'#dac59f'}" stroke-width="2">
      <path d="M-22-17L0-3L22-17M-24 4H24M-24 19L0 10L24 19M-11-32L0-18L11-32" fill="none"/>
      <circle cy="-17" r="10"/><ellipse rx="17" ry="22"/><path d="M0-21V21"/></g>`).join('')}
    ${note(i*220+110,168,i?'Mørk stein':'Lys sand')}`).join(''))),
   hint:'Sammenlign bakgrunnen på de to stedene. Hva om det er få fugler?',
   why:'På mørk stein kan mørke biller bli spist sjeldnere og få flere avkom. På lys sand kan de bli mer synlige og få færre. Uten synsjegere kan fargen bety lite hvis den heller ikke påvirker andre egenskaper.'},
  {id:'mu-behov',level:3,title:'Dukket egenskapen opp ved behov?',type:'open',
   q:'Noen få bakterier i en populasjon var motstandsdyktige allerede før de møtte et antibiotikum. Senere utgjør de aller fleste. En elev sier at bakteriene endret DNA fordi de trengte å overleve. Hvordan vil du svare?',
   hint:'Skill mellom det som skapte variasjonen, og det som endret hvor vanlig varianten ble.',
   why:'Variasjonen fantes allerede. En tilfeldig mutasjon kan ha gitt motstandsdyktighet. Når følsomme bakterier klarer seg dårligere, kan resistente bakterier få en større andel av avkommet. Naturlig utvalg krever ingen målrettet mutasjon.'},
  {id:'mu-dobbelt',level:4,title:'To feil som opphever hverandre?',type:'open',
   q:'Først kommer en ekstra C rett etter ATG. Så forsvinner den siste A-en i den opprinnelige GAA-gruppen. En elev mener at hele proteinet må bli som før, siden antall baser er det samme. Test påstanden.',
   fig:sequence([['Kodende DNA før','ATGGAATGGTAA'],['Etter begge endringer','ATGCGATGGTAA']],['GAA','CGA','UGG','UAA']),
   hint:'Undersøk både hvilke kodoner som har fått tilbake plassene sine, og hvilke baser som ligger mellom endringene.',
   why:'Etter endringene er mRNA-kodonene AUG CGA UGG UAA. Leserammen er gjenopprettet ved UGG, men CGA gir arginin i stedet for glutaminsyre. Samme lengde betyr derfor ikke samme aminosyresekvens.'}
];
export const topics=[
  {id:'protein',title:'Proteinsyntesen',lessons:proteinLessons,questions:proteinQuestions,terms:[
    ['Proteinsyntese','Prosessen der cellen bruker informasjon fra et gen til å lage et protein.'],
    ['RNA','Nukleinsyre som vanligvis er enkelttrådet. Har basene A, U, G og C.'],
    ['Uracil','Basen U i RNA. Binder til adenin (A).'],
    ['Transkripsjon','Et enzym lager RNA med én DNA-tråd som mal. Kalles også transkribering.'],
    ['Maltråd','DNA-tråden som et enzym leser for å lage komplementært RNA.'],
    ['Kodende DNA-tråd','Tråden som i den kodende delen har samme baserekkefølge som RNA, med T i stedet for U.'],
    ['mRNA','Budbringer-RNA som frakter informasjon fra et gen til et ribosom.'],
    ['Translasjon','Ribosomet leser mRNA og setter sammen aminosyrer i riktig rekkefølge. Kalles også translatering.'],
    ['Kodon','Tre baser på mRNA som angir en aminosyre eller stopp.'],
    ['Triplett','En gruppe på tre baser. Et kodon på mRNA er en triplett.'],
    ['Startkodon','Kodonet der ribosomet begynner å oversette meldingen. Vanligvis AUG.'],
    ['Stoppkodon','Et kodon som avslutter translasjonen. I standardkoden er det UAA, UAG eller UGA.'],
    ['Genetisk kode','Reglene som kobler kodonene i mRNA til aminosyrer eller stopp.'],
    ['tRNA','Transport-RNA som passer til et kodon og leverer en bestemt aminosyre.'],
    ['Aminosyre','Byggestein i proteiner. Standardkoden angir 20 ulike aminosyrer.'],
    ['Polypeptidkjede','En rekke aminosyrer koblet sammen med peptidbindinger.'],
    ['Protein','Én eller flere aminosyrekjeder som sammen utfører en oppgave.'],
    ['Enzym','Stoff som får en kjemisk reaksjon til å gå raskere uten selv å bli brukt opp. De fleste er proteiner.']
  ]},
  {id:'mutasjon',title:'Mutasjoner',lessons:mutationLessons,questions:mutationQuestions,terms:[
    ['Mutasjon','Varig endring i arvestoffet. Kan være nøytral, skadelig eller gunstig.'],
    ['Genmutasjon','Endring i baserekkefølgen i et gen.'],
    ['Basebytte','Ett basepar i DNA erstattes av et annet.'],
    ['Innsetting','Én eller flere baser legges til i DNA-sekvensen.'],
    ['Delesjon','Tap av én eller flere baser eller en større del av et kromosom.'],
    ['Leseramme','Måten basene i en sekvens grupperes i kodoner fra et bestemt startpunkt.'],
    ['Kromosommutasjon','Endring i oppbygningen av et kromosom, for eksempel at et stort DNA-område går tapt.'],
    ['DNA-reparasjon','Prosesser der enzymer retter opp skader eller feil i DNA.']
  ]}
];
