// Arv. All examples are teaching models with invented individuals and observations.
const alleles = ['GG', 'Gg', 'gg'];
const moms = [['Xᴺ', 'Xᴺ'], ['Xᴺ', 'Xⁿ'], ['Xⁿ', 'Xⁿ']];
const dads = [['Xᴺ', 'Y'], ['Xⁿ', 'Y']];
const svg = (w,h,title,content) => `<svg xmlns="http://www.w3.org/2000/svg" class="arv-art" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">${content}</svg>`;
function choose(group, label, items, index) {
  return `<div role="group" aria-label="${label}" class="arv-group"><strong>${label}</strong><div class="arv-choices">${items.map((name,i)=>`<button type="button" data-arv="${group}.${i}" aria-pressed="${index===i}">${name}</button>`).join('')}</div></div>`;
}
// Restore keyboard focus across a redraw. Event listeners belong to the local container.
function view(root, html, change) {
  root.innerHTML = '<div class="arv"></div>';
  const area = root.firstElementChild;
  function draw(key) {
    area.innerHTML = html();
    if(key) area.querySelector(`[data-arv="${key}"]`)?.focus({preventScroll:true});
  }
  area.addEventListener('click', e=>{
    const key = e.target.closest('[data-arv]')?.dataset.arv;
    if(!key) return;
    const [group, value] = key.split('.');
    change(group, Number(value));
    draw(key);
  });
  draw();
}
function pea(green, key) {
  const colors = green ? ['#def2ae','#99c44a','#5f9d30','#3b702a'] : ['#fff2a8','#ffd958','#e9a72a','#bd7014'];
  return `<svg viewBox="0 0 62 58" class="arv-pea" aria-hidden="true">
    <defs><radialGradient id="arv-p${key}" cx="31%" cy="23%" r="80%">${colors.map((c,i)=>`<stop offset="${[0,43,79,100][i]}%" stop-color="${c}"/>`).join('')}</radialGradient></defs>
    <ellipse cx="31" cy="51" rx="22" ry="4.5" fill="#324927" opacity=".14"/>
    <path d="M30 3C42 4 55 9 56 24Q56 33 52 37C50 47 39 52 29 52C13 52 5 40 5 27S15 2 30 3Z" fill="url(#arv-p${key})" stroke="${colors[3]}" stroke-width=".8"/>
    <path d="M13 19Q16 11 26 10" stroke="#fff" stroke-linecap="round" opacity=".43" stroke-width="4" fill="none"/>
    <path d="M50 19Q43 21 42 29T44 38Q54 33 50 19Z" fill="${colors[3]}" opacity=".58"/>
    <path d="M49 20Q42 28 44 36" fill="none" stroke="${colors[0]}" stroke-width="2.3" stroke-linecap="round"/>
    <path d="M14 37Q22 46 32 45" fill="none" stroke="${colors[0]}" stroke-width="1.4" stroke-linecap="round" opacity=".4"/>
  </svg>`;
}
function chromosomes(a,b) {
  const shape = (letter,x,color)=>`<g transform="translate(${x} 0)" stroke="${color}" stroke-width="7" stroke-linecap="round" fill="none">
      <path d="${letter==='Y'?'M-8 12L0 23L8 12M0 23V35':'M-8 6Q0 19 8 39M8 6Q0 19 -8 39'}"/>
      ${letter==='Xⁿ'?'<circle cx="-7" cy="8" r="4" stroke-width="1.4" fill="#25334d" stroke="white"/>':''}
    </g>`;
  return `<svg viewBox="0 0 64 46" class="arv-chr" aria-hidden="true">${shape(a,17,'#158575')}${shape(b,47,'#cd665b')}</svg>`;
}
function grid(cols,rows,cell,label) {
  return `<table class="arv-grid" aria-label="${label}"><thead><tr><td>×</td>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r,i)=>`<tr><th scope="row">${r}</th>${cols.map((c,j)=>`<td>${cell(c,r,i*2+j)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
const normalize = (a,b)=>[a,b].sort().join('');
function peaLesson(root) {
  let i=1, j=1, n=0, count=0;
  const outcomes = ()=>[...alleles[j]].flatMap(b=>[...alleles[i]].map(a=>normalize(a,b)));
  view(root, ()=>{
    const list=outcomes(), yellow = list.filter(x=>x!=='gg').length;
    const bar = (title, num, total, suffix)=>`<div class="arv-bar"><span>${title}</span><div aria-hidden="true">${total?`<i style="width:${100*num/total}%"></i>`:''}</div><b>${total?`${num}${suffix} / ${total-num}${suffix}`:'–'}</b></div>`;
    return `<div class="arv-parents arv-plants">${choose('i','Plante 1 ↓',alleles,i)}${choose('j','Plante 2 →',alleles,j)}</div>
    ${grid([...alleles[i]],[...alleles[j]],(a,b,k)=>`<div class="arv-result">${pea(list[k]==='gg',k)}<b>${list[k]}</b><span>${list[k]==='gg'?'Grønn':'Gul'}</span></div>`,'Krysningsskjema for ertefarge. Plante 1 øverst og plante 2 til venstre.')}
    <div class="arv-summary" role="status"><div class="arv-key"><span>Gule</span> / <span>grønne</span></div>${bar('Forventet',yellow*25,100,' %')}${bar('Opptalt',count,n,'')}</div>
    <div class="arv-draw"><b>Trekk erter</b>${[4,40,400].map(num=>`<button type="button" data-arv="draw.${num}" aria-label="Trekk ${num} nye erter">${num}</button>`).join('')}</div>`;
  }, (group,v)=>{
    if(group==='draw') {
      n=v; count=0;
      const list=outcomes();
      for(let t=0;t<n;t++) if(list[Math.floor(Math.random()*4)]!=='gg') count++;
    } else {
      if(group==='i') i=v; else j=v;
      n=count=0;
    }
  });
}
function visionLesson(root) {
  let i=1, j=1;
  view(root,()=>{
    let sons=0, daughters=0;
    const cross=grid(moms[i],dads[j],(a,b)=>{
      const affected=a==='Xⁿ' && (b==='Y'||b==='Xⁿ');
      if(affected) b==='Y' ? sons++ : daughters++;
      const carrier = b!=='Y' && a!==b;
      return `<div class="arv-result arv-vision${affected?' arv-mark':''}">${chromosomes(a,b)}<b>${a+b}</b><span>${affected?'Rødgrønnblind':carrier?'Bærer':'Vanlig fargesyn'}</span></div>`;
    },'Krysningsskjema. Mor øverst og far til venstre.');
    return `<div class="arv-parents">${choose('i','Mor ↓',moms.map(pair=>pair.join('')),i)}${choose('j','Far →',dads.map(pair=>pair.join('')),j)}</div>
      ${cross}<div class="arv-note">Xᴺ gir vanlig fargesyn. Prikken på Xⁿ viser varianten for rødgrønnblindhet.</div>
      <div role="status" class="arv-odds"><strong>Rødgrønnblindhet</strong>
      <div>${[['Av døtrene',daughters*50],['Av sønnene',sons*50],['Av alle barna',(sons+daughters)*25]].map(([label,num])=>`<span><b>${num} %</b>${label}</span>`).join('')}</div></div>`;
  },(group,v)=>{if(group==='i') i=v; else j=v;});
}
// The same family layout illustrates two different hypothetical pedigrees.
function family(dominant, reveal, exercise=false) {
  const names=['Liv','Bo','Ada','Leo','Siv'];
  const genotypes=dominant?['Hh','hh','hh','Hh','Hh']:['Ff','Ff','FF','ff','Ff'];
  const affected=dominant?[true,false,false,true,true]:[false,false,false,true,false];
  const people = names.map((name,k)=>{
    const x=[150,290,80,220,360][k], y=k<2?51:199;
    const mark=k===1||k===3?'<rect x="-23" y="-23" width="46" height="46" rx="2"/>':'<circle r="24"/>';
    return `<g transform="translate(${x} ${y})"><g fill="${affected[k]?'var(--green)':'var(--surface)'}" stroke="var(--green)" stroke-width="3">${mark}</g>
      <text y="6" font-size="18" font-weight="750" fill="${affected[k]?'var(--surface)':'var(--ink)'}">${reveal?genotypes[k]:''}</text>
      <text y="48" font-size="18">${name}</text></g>`;
  }).join('');
  const alt=names.map((name,k)=>name+' '+(affected[k]?'med':'uten')+' egenskapen'+(reveal?' '+genotypes[k]:'')).join(', ');
  return svg(440,268,'Foreldre ' + alt.replace(', Ada', '. Barn Ada'),`
    <path d="M150 51H290M220 51V143M80 199V143H360V199M220 143V199" stroke="var(--muted)" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
    ${people}`)+`<div class="arv-note">Fylte symboler viser hvem som ${exercise?'har egenskapen':'utvikler sykdommen'}.<br>Sirkel = kvinne · Firkant = mann</div>`;
}
function pedigreeLesson(root) {
  let mode=0, reveal=0;
  view(root,()=>`${choose('mode','Arvegang',['Recessiv','Dominant'],mode)}
    ${family(mode,reveal)}
    <div class="arv-draw"><button data-arv="show.0" type="button">${reveal?'Skjul':'Vis'} genotyper</button></div>
    <div class="arv-note" role="status">${mode?'Liv har én H. Hvert barn har 50 % sannsynlighet for å arve den.':'Både Liv og Bo bærer f. Hvert barn har 25 % sannsynlighet for å arve ff.'} Her ser du ett mulig søskenkull.</div>`,
  (group,v)=>{if(group==='mode') mode=v; else reveal=1-reveal;});
}
// Coordinates run clockwise from twelve o’clock. Ring n splits each previous sector in two.
const traits=['Fregner','Smilehull','Blå øyne','Fri øreflipp','Ruller tunga'];
const point=(r,t)=>[180+r*Math.sin(Math.PI*2*t),180-r*Math.cos(Math.PI*2*t)].map(a=>a.toFixed(3));
function ring(r,s,t,u) {
  return `M${point(r,t)}L${point(s,t)}A${s} ${s} 0 0 1 ${point(s,u)}L${point(r,u)}A${r} ${r} 0 0 0 ${point(r,t)}Z`;
}
function wheel(bits, reverse) {
  const number=parseInt(bits.join(''),2)+1;
  let content='';
  for(let i=0;i<5;i++) {
    const n=2**(i+1), r=28+24*i;
    const selected=Math.floor((number-1)*n/32);
    for(let j=0;j<n;j++) {
      const picked=j===selected, col=j%2?'#177c70':'#516caa';
      content+=`<path ${picked?`class="arv-step" style="animation-delay:${i*85}ms"`:''} d="${ring(r,r+24,j/n,(j+1)/n)}" stroke="var(--surface)" stroke-width="1.6" fill="${col}" fill-opacity="${picked?1:.13}"/>`;
      if(picked) {
        const [x,y]=point(r+12,(j+.5)/n);
        content+=`<text x="${x}" y="${Number(y)+5}" font-size="15" fill="white" font-weight="700">${reverse?5-i:i+1}</text>`;
      }
      if(i===4) {
        const [x,y]=point(163,(j+.5)/32);
        if(picked) content+=`<circle cx="${x}" cy="${y}" r="15" fill="var(--green)"/>`;
        content+=`<text x="${x}" y="${Number(y)+5}" font-size="14.5" fill="${picked?'var(--surface)':'var(--muted)'}" font-weight="${picked?800:500}">${j+1}</text>`;
      }
    }
  }
  return svg(360,360,'Fem valg fra midten gir profil '+number,content+`<text y="188" x="180" font-size="23" font-weight="800">${number}</text>`);
}
function wheelLesson(root) {
  const people=[[1,0,0,1,0],[0,1,0,1,1]];
  let person=0,reverse=false;
  const profile=bits=>reverse?[...bits].reverse():bits;
  view(root,()=>{
    const bits=people[person];
    return `<div class="arv-wheel-top">${choose('who','Profil',['Ida','Max'],person)}<button type="button" data-arv="flip.0">Snu rekkefølgen</button></div>
    <div class="arv-wheel">${wheel(profile(bits),reverse)}
      <div class="arv-switches">${traits.map((label,k)=>`<button type="button" aria-label="${label}" aria-pressed="${!!bits[k]}" data-arv="trait.${k}"><span>${k+1}. ${label}</span><b>${bits[k]?'Ja':'Nei'}</b></button>`).join('')}</div>
    </div><div class="arv-note" role="status">${people.map((p,i)=>`<strong>${i?'Max':'Ida'} · ${parseInt(profile(p).join(''),2)+1}</strong>`).join(' &nbsp; &nbsp; ')}<br>Les fra midten. Grønn betyr ja, blå betyr nei.</div>`;
  },(key,v)=>{
    if(key==='who') person=v;
    if(key==='flip') reverse=!reverse;
    if(key==='trait') people[person][v]=1-people[person][v];
  });
}

// Heights are constructed examples, never estimates for an actual crop.
function plants(condition=2) {
  const samples=[['A',14],['B',18],['A',26],['B',21]];
  const details = samples.map(([variant,height],k)=>{
    const x=[98,180,304,386][k], top=231-6.6*height, focus=condition===2||Math.floor(k/2)===condition;
    const color=variant==='A'?'#107e72':'#5662ab';
    const leaf=(px,py,dir,size)=>`<g transform="translate(${px},${py}) scale(${size*dir},${size})"><path d="M0 0Q4 -34 36 -26Q31 5 0 0" fill="url(#arv-leaf)"/><path d="M0 0Q14 -13 30 -22M13 -11L22 -12M17 -14L18 -21" stroke="#ddedac" stroke-width="1.3" fill="none"/></g>`;
    return `<g transform="translate(${x} 0)" opacity="${focus?1:.36}">
      <ellipse cx="0" cy="289" rx="32" ry="5" fill="var(--ink)" opacity=".1"/>
      <path d="M0 238Q-6 ${(top+234)/2} 0 ${top+21}" stroke="#44803c" stroke-width="4" fill="none"/>
      ${Array.from({length:Math.floor(height/4)},(_,j)=>leaf(-2,top+25+j*27,j%2?-1:1,j===0 ? .82 : 1)).join('')}
      ${leaf(-1,top+27,-1,.72)}
      <path d="M-30 233H30L21 288H-21Z" fill="url(#arv-pot)"/>
      <rect x="-33" y="229" width="66" height="13" rx="3" fill="#cd8060"/>
      <path d="M-29 231H29" fill="none" stroke="#f7b888" stroke-width="2"/>
      <circle cy="263" r="15" fill="${color}" stroke="#fff" stroke-width="1.8"/>
      <text y="269" fill="white" font-size="17" font-weight="750">${variant}</text>
      <text y="${top-9}" font-size="19" font-weight="750">${height}</text>
    </g>`;
  }).join('');
  return svg(464,345,'Gjennomsnittshøyde. Lite vann gir A 14 og B 18 cm. Nok vann gir A 26 og B 21 cm.',`
    <defs>
      <linearGradient id="arv-leaf" x2="1" y2="1"><stop stop-color="#c4d853"/><stop offset=".58" stop-color="#619337"/><stop offset="1" stop-color="#26775e"/></linearGradient>
      <linearGradient id="arv-pot"><stop stop-color="#bd634d"/><stop offset=".4" stop-color="#e7946c"/><stop offset="1" stop-color="#a95242"/></linearGradient>
    </defs>
    <path d="M242 21V297" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 6"/>
    <text x="32" y="21" font-size="17">cm</text>
    ${[0,10,20,30].map(v=>`<path d="M46 ${231-6.6*v}H446" stroke="var(--line)" stroke-width="1.5"/><text x="27" y="${237-6.6*v}" font-size="16">${v}</text>`).join('')}
    ${details}<g font-weight="650" font-size="19"><text x="139" y="324">Lite vann</text><text x="345" y="324">Nok vann</text></g>`);
}
function waterLesson(root) {
  let mode=2;
  view(root,()=>`${choose('water','Vanning',['Lite','Nok','Begge'],mode)}
    ${plants(mode)}
    <div class="arv-note" role="status">${['Ved lite vann er B i snitt 4 cm høyere enn A.','Ved nok vann er A i snitt 5 cm høyere enn B.','Hvilke planter som blir høyest, avhenger av vannmengden.'][mode]}
    <br>Modellforsøk med to genotyper. Gjennomsnitt etter fire uker.</div>`,(_,v)=>mode=v);
}

const terms = [
  ['Allel','En variant av et gen.'],
  ['Genotype','Kombinasjonen av alleler hos et individ, for eksempel Gg for ett gen.'],
  ['Fenotype','En egenskap vi kan observere eller måle, for eksempel frøfarge eller høyde. Genotype og miljø kan påvirke den.'],
  ['Homozygot','Med to like alleler av et gen, for eksempel GG eller gg.'],
  ['Heterozygot','Med to forskjellige alleler av et gen, for eksempel Gg.'],
  ['Dominant allel','Et allel som gir utslag i fenotypen også hos en heterozygot.'],
  ['Recessivt allel','Et allel som i en enkel dominant–recessiv modell ikke gir synlig utslag sammen med det dominante allelet.'],
  ['Krysningsskjema','En tabell som kombinerer mulige kjønnsceller fra to foreldre og viser mulige utfall for avkommet.'],
  ['Bærer','En person som kan gi en recessiv sykdomsvariant videre uten selv å ha sykdommen.'],
  ['Stamtavle','En figur som viser slektskap og kan vise hvordan en egenskap går igjen i familien.'],
  ['Kjønnsbundet arv','Arv av egenskaper knyttet til gener på kjønnskromosomene.'],
  ['Epigenetikk','Hvordan blant annet kjemiske merker påvirker genaktivitet uten å endre baserekkefølgen. Noen slike mønstre kan bevares når celler deler seg.']
];
const lessons = [
  {title:'Mendels erter', lead:'Hvordan kan to planter fra gule erter gi grønne erter? For dette genet får hvert frø ett allel fra hver forelder.',
    facts:[
      ['Genotype','GG og gg er homozygote med to like alleler. Gg er heterozygot med to ulike.'],
      ['Fenotype','Hos Mendels erter dominerer gult (G) over grønt (g). GG og Gg gir gule erter. Bare gg gir grønne erter.'],
      ['Krysningsskjema','Bokstavene langs kantene viser hvilke alleler kjønnscellene kan ha. Hver rute kombinerer ett allel fra hver plante og har 25 % sannsynlighet.'],
      ['Tilfeldighet','Trekk fire erter flere ganger. Prøv så 400. Hvor godt stemmer fordelingen med det du forventet?']
    ],model:peaLesson},
  {title:'Arv i familien',lead:'Et allel kan gå i arv gjennom flere generasjoner uten at alle som har det, viser egenskapen.',
    facts:[
      ['Recessiv arv','Ved cystisk fibrose må begge genkopiene ha en sykdomsgivende variant. I modellen kan to friske bærere (Ff) få et barn med sykdommen (ff).'],
      ['Dominant arv','Ved Huntingtons sykdom kan én sykdomsgivende variant (H) være nok. Symptomene kommer ofte først i voksen alder.'],
      ['Stamtavlen','Begge eksemplene gjelder gener utenfor kjønnskromosomene. Bytt arvegang og følg samme allel fra forelder til barn.']
    ],model:pedigreeLesson},
  {title:'Fargesyn og X-kromosomet',lead:'Hvorfor er rødgrønnblindhet vanligere blant gutter? Den vanligste arvelige formen følger et X-bundet, recessivt mønster.',
    facts:[
      ['XX og XY','I denne modellen har jenter XX og gutter XY. Mor gir alltid et X. Far gir enten et X eller et Y, med like stor sannsynlighet.'],
      ['Ett X','En sønn arver X fra mor og Y fra far. Med XⁿY blir han rødgrønnblind. Det finnes ingen tilsvarende genkopi på Y.'],
      ['To X','En datter med XᴺXⁿ er bærer. Med XⁿXⁿ er hun rødgrønnblind. Velg ulike foreldre og sammenlign sønner og døtre.']
    ],model:visionLesson},
  {title:'Arv og miljø',lead:'Genene setter rammer for hva som er mulig. Miljøet påvirker hvordan egenskapene utvikler seg.',
    facts:[
      ['Samme genotype','Stiklinger fra samme plante har vanligvis likt DNA. Veksten kan likevel bli forskjellig hvis de får ulikt med vann.'],
      ['Samspill','To genotyper kan reagere ulikt på den samme miljøendringen. Sammenlign A og B ved begge vannmengdene.'],
      ['Epigenetikk','Kjemiske merker på DNA eller proteinene rundt kan påvirke hvilke gener cellen bruker. Baserekkefølgen er den samme. Noen merker følger med når celler deler seg.']
    ],model:waterLesson},
  {title:'Det genetiske hjulet',lead:'Fem ja- eller nei-valg gir 32 mulige kombinasjoner av synlige trekk. Undersøk de to fiktive profilene.',
    facts:[
      ['Fra midten og ut','Hvert valg deler sektoren i to. Endre ett trekk og se hvilken vei du følger gjennom hjulet.'],
      ['Nummeret','Snu rekkefølgen. Personene er de samme, selv om nummeret kan endre seg. To like numre i samme hjul betyr bare at de fem svarene er like.'],
      ['Hva kan vi slutte?','Trekk som øyefarge og øreflippens feste påvirkes av flere gener. Hjulet viser fenotyper. Du kan ikke lese av genotypene eller avgjøre slektskap.']
    ],model:wheelLesson}
];

const show = html => root=>{root.innerHTML=`<div class="arv">${html()}</div>`;};
const board = (headings,rows,caption)=>`<table class="arv-data"><caption>${caption}</caption><thead><tr>${headings.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${r[0]}</th>${r.slice(1).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const blankGrid=(cols,rows,items)=>show(()=>grid(cols,rows,(a,b,k)=>`<div class="arv-result"><b>${items[k]}</b></div>`,'Krysningsskjema'));
// Scratch space for the pupil. The separate probability answer is what is assessed.
function fillGrid(root) {
  const values = ['?',...alleles];
  const cells = [0,0,0,0];
  view(root,()=>`
    ${grid(['G','g'],['g','g'],(a,b,k)=>`
      <button type="button" class="arv-pencil" data-arv="cell.${k}"
         aria-label="Rad ${1+Math.floor(k/2)}, kolonne ${1+k%2}. ${cells[k]?values[cells[k]]:'Tom rute'}. Bytt genotype.">
        ${values[cells[k]]}
      </button>`,'Krysningsskjema til kladd')}
    <div class="arv-note">Trykk i rutene for å veksle mellom GG, Gg og gg. Bruk skjemaet som kladd.</div>`,
    (_,k)=>{cells[k]=(cells[k]+1)%values.length});
}
const peaSample=show(()=>`<div class="arv-sample">${Array.from({length:12},(_,i)=>`<span>${pea([1,4,9].includes(i),i)}${[1,4,9].includes(i)?'Grønn':'Gul'}</span>`).join('')}</div><div class="arv-note">Tolv modne erter fra samme krysning</div>`);
const exampleFamily=show(()=>family(false,false,true));
const waterFig=show(()=>plants()+'<div class="arv-note">Gjennomsnittshøyde etter fire uker. Konstruerte data.</div>');
const visionFig=show(()=>`<div class="arv-couple">${[['Mor','Xᴺ','Xⁿ'],['Far','Xⁿ','Y']].map(([label,x,y])=>`<div>${chromosomes(x,y)}<b>${label} · ${x+y}</b></div>`).join('')}</div><div class="arv-note">Xⁿ har varianten for rødgrønnblindhet.</div>`);

const questions = [
  {id:'arv-bokstaver',level:1,title:'To bokstaver og en farge',type:'match',
    q:'G er dominant over g hos Mendels erter. Koble hvert uttrykk til riktig beskrivelse.',
    pairs:[['GG','Homozygot dominant'],['Gg','Heterozygot'],['gg','Homozygot recessiv'],['Gul ert','Fenotype']],
    hint:'Skill mellom bokstavene som angir genvarianten, og det du kan se.',
    why:'GG og gg har to like alleler og er homozygote. Gg har to ulike og er heterozygot. Gul farge er en fenotype som både GG og Gg kan gi.'},
  {id:'arv-gul',level:1,title:'En gul ert',type:'multi',n:2,
    q:'En moden ert er gul. Gult (G) dominerer over grønt (g). Hva vet du sikkert?',
    options:['Erta har minst ett G.','Fenotypen kan passe med to genotyper.','Begge foreldrene har gitt et G.','Erta kan ha genotypen gg.'],
    hint:'Lag en liste over alle genotyper som gir gul farge.',
    why:'Både GG og Gg gir gule erter. Det må finnes minst ett G, men ut fra fargen alene vet vi ikke hva det andre allelet er.',
    fig:show(()=>`<div class="arv-single">${pea(false,'single')}</div>`)},
  {id:'arv-celle',level:1,title:'Fra plante til kjønnscelle',type:'mc',
    q:'En erteplante har genotypen Gg. Hva forventer du i kjønnscellene som dannes ved mange meioser?',
    options:['Omtrent halvparten får G og resten g.','Alle får både G og g.','Omtrent tre av fire får G og én av fire får g.'],
    hint:'Hvor mange alleler av dette genet skal hver kjønnscelle ha?',
    why:'De to kromosomene i paret skilles i meiosen. Hver kjønnscelle får ett allel. Dominans påvirker frøfargen, ikke sannsynligheten for å arve G.'},
  {id:'arv-rute',level:1,title:'Den manglende ruten',type:'input',
    q:'Hvilken genotype hører hjemme i ruten med spørsmålstegn? Skriv de to bokstavene.',
    answers:['gg'],caseSensitive:true,fig:blankGrid(['G','g'],['G','g'],['GG','Gg','Gg','?']),
    hint:'Les bokstaven i toppen av kolonnen og bokstaven til venstre på raden.',
    why:'Begge kjønnscellene som møtes i denne ruten, har g. Avkommet får genotypen gg.'},
  {id:'arv-barn',level:1,title:'Hvilket kromosom?',type:'mc',
    q:'Et barn har kjønnskromosomene XY. Hvilket utsagn stemmer i den vanlige XX/XY-modellen?',
    options:['X kom fra eggcellen og Y fra sædcellen.','Y kom fra eggcellen og X fra sædcellen.','Begge kom fra samme kjønnscelle.'],
    hint:'Hvilke kjønnskromosomer har personen som danner eggceller i modellen?',
    why:'Eggcellen tilfører X. Sædcellen tilfører enten X eller Y, her Y. Ved befruktning får barnet dermed ett kjønnskromosom fra hver forelder.'},
  {id:'arv-hjul',level:1,title:'Samme nummer',type:'mc',
    q:'Ida og Max får begge nummer 19 i samme genetiske hjul. Hva forteller dette?',
    options:['De har samme kombinasjon av de fem registrerte trekkene.','De har samme genotype for alle fem trekk.','De er nærmere i slekt enn to personer med ulike numre.'],
    hint:'Hva er det som faktisk er registrert i hjulet?',
    why:'Nummeret bygger på fem ja- eller nei-svar om observerte trekk. Ulike genotyper kan gi samme fenotype. Hjulet er ingen slektskapstest.',
    fig:show(()=>`<div class="arv-round">${wheel([1,0,0,1,0],false)}</div><div class="arv-note">Fem observerte trekk · 32 mulige profiler</div>`)},
  {id:'arv-krysning',level:2,title:'To typer avkom',type:'input',
    q:'Gult (G) dominerer over grønt (g). Hvor mange prosent av frøene forventer du blir grønne ved denne krysningen?',
    answers:['50'],unit:'%',fig:fillGrid,
    hint:'Fyll rutene med én bokstav fra hver kant. Hvilke ruter mangler G?',
    why:'Den ene planten gir alltid g. Den andre gir g i halvparten av tilfellene. To av fire like sannsynlige ruter gir gg, altså 50 % grønne erter.'},
  {id:'arv-foreldre',level:2,title:'Baklengs fra frøene',type:'mc',
    q:'Begge foreldrene vokste fra gule erter. Gult (G) dominerer over grønt (g). Hvilken krysning kan ha gitt dette utvalget?',
    options:['Gg × Gg','GG × Gg','GG × GG'],fig:peaSample,
    hint:'Ta utgangspunkt i én grønn ert. Hvilket allel har hver forelder gitt den?',
    why:'En grønn ert må ha fått g fra begge foreldre. Siden begge foreldrene kom fra gule erter, har de også G. Begge må derfor være Gg. Én eneste grønn ert ville vært nok til denne slutningen.'},
  {id:'arv-betrakt',level:2,title:'Når fire erter er gule',type:'mc',
    q:'Ved krysningen Gg × Gg ble de første fire ertene gule. Hva er sannsynligheten for at den neste er grønn (gg), hvis befruktningene er uavhengige?',
    options:['25 %, som for hver av de fire første','50 %, fordi andelen grønne må øke','100 %, fordi alle rutene må brukes opp'],
    hint:'Blir en bestemt type kjønnscelle brukt opp i et krysningsskjema?',
    why:'Hver ny befruktning har samme sannsynlighet. Begge må gi g. Det skjer med sannsynlighet ½ × ½ = ¼, altså 25 %. Skjemaet er ingen kø av utfall.'},
  {id:'arv-familie',level:2,title:'To foreldre uten egenskapen',type:'multi',n:2,
    q:'Fylte symboler viser en recessiv egenskap (aa). Genet ligger utenfor kjønnskromosomene. Hvem må ha genotypen Aa? Se bort fra nye mutasjoner.',
    options:['Liv','Bo','Ada','Leo','Siv'],fig:exampleFamily,
    hint:'Følg de to allelene til personen med egenskapen bakover.',
    why:'Leo er aa og har fått ett a fra Liv og ett fra Bo. Begge foreldrene mangler egenskapen og må dermed ha A i tillegg. Ada og Siv kan være AA eller Aa.'},
  {id:'arv-cf',level:2,title:'Når begge er bærere',type:'input',
    q:'Begge foreldrene er friske bærere av en variant som gir cystisk fibrose ved ff. Hvor stor er sannsynligheten i prosent for at neste barn blir frisk bærer?',
    answers:['50'],unit:'%',fig:blankGrid(['F','f'],['F','f'],['FF','Ff','Ff','ff']),
    hint:'Skill mellom å være frisk bærer og å være frisk uten å ha varianten.',
    why:'Ff gir en frisk bærer. To av fire ruter viser Ff. Sannsynligheten er 50 %. Barn med FF er også friske i modellen, men de bærer ikke f.'},
  {id:'arv-dominant',level:2,title:'En dominant sykdomsvariant',type:'mc',
    q:'En forelder har Hh og den andre hh. H er en dominant variant knyttet til Huntingtons sykdom. Hvilket utsagn stemmer?',
    options:['Hvert barn har 50 % sannsynlighet for å arve H.','Alle barna arver H fordi varianten er dominant.','Bare sønner kan arve H når far har Hh.'],
    hint:'Skill mellom sannsynligheten for å arve et allel og virkningen av å ha arvet det.',
    why:'Forelderen med Hh gir enten H eller h videre med lik sannsynlighet. Dominant betyr her at én kopi av H kan gi sykdom. Genet ligger utenfor kjønnskromosomene.'},
  {id:'arv-xfar',level:2,title:'Far og sønn',type:'mc',
    q:'Både far og sønn er rødgrønnblinde. Hvilken forklaring passer med X-bundet recessiv arv i XX/XY-modellen?',
    options:['Sønnen fikk varianten fra mor, som kan ha vanlig fargesyn.','Far ga Xⁿ til sønnen, mens mor ga Y.','Far ga varianten videre til sønnen på Y.'],
    hint:'Skriv ned hvilke kjønnskromosomer en sønn vanligvis arver fra hver forelder.',
    why:'Sønnen får Y fra far og X fra mor. Mor kan ha vanlig fargesyn og være bærer (XᴺXⁿ). Far og sønn kan derfor ha samme egenskap selv om far ikke ga sønnen sitt X.'},
  {id:'arv-vann',level:2,title:'Vekst med ulik tilgang på vann',type:'multi',n:2,
    q:'A og B er to genotyper. Innenfor hver gruppe har plantene likt DNA. Velg de to påstandene som støttes av forsøket.',
    options:['A har størst høydeforskjell mellom de to vannmengdene.','Hvilken genotype som gir størst høyde, avhenger av vannmengden.','B er høyest ved begge vannmengdene.','Resultatet viser at vanning endret baserekkefølgen.'],
    hint:'Trekk høyden ved lite vann fra høyden ved nok vann for hver genotype.',
    why:'For A er forskjellen 26 − 14 = 12 cm. For B er den 21 − 18 = 3 cm. B er høyest ved lite vann, men A er høyest ved nok vann. Høydene gir ingen opplysninger om endringer i DNA-sekvensen.',fig:waterFig},
  {id:'arv-merking',level:2,title:'Samme DNA, ulik aktivitet',type:'mc',
    q:'To celler har samme baserekkefølge i et gen. I den ene cellen finner vi andre kjemiske merker rundt genet og mindre mRNA fra det. Hvilken tolkning er mest presis?',
    options:['Epigenetisk regulering kan ha påvirket hvor mye genet blir lest av.','Genet må ha mistet et kodon i den andre cellen.','Forskjellen må gå i arv til alle framtidige barn.'],
    hint:'Hva kan endres uten at rekkefølgen av A, T, G og C endres?',
    why:'Kjemiske merker på DNA eller proteiner rundt DNA kan påvirke genaktiviteten uten å endre selve sekvensen. Funnet alene fastslår verken årsaken eller at mønsteret går videre til barn.'},
  {id:'arv-nevner',level:3,title:'Hvem teller du med?',type:'input',
    q:'Bruk den X-bundne recessive modellen. Hvor mange prosent av alle barn til disse foreldrene forventes å være rødgrønnblinde døtre? Anta like stor sannsynlighet for XX og XY.',
    answers:['25'],unit:'%',fig:visionFig,
    hint:'Skal du bruke bare døtrene eller alle barna som nevner? En datter må her få Xⁿ fra begge.',
    why:'Halvparten av barna ventes å være døtre. Alle døtre får Xⁿ fra far, og halvparten får Xⁿ fra mor. Blant alle barn blir andelen ½ × ½ = ¼ = 25 %. Blant døtrene alene er andelen 50 %.'},
  {id:'arv-prosent',level:3,title:'Tallene i en befolkning',type:'open',
    q:'Bruk en X-bundet recessiv modell til å forklare forskjellen i tabellen. Kan du ut fra tallene avgjøre om en bestemt gutt har en far med rødgrønnblindhet?',
    hint:'Sammenlign hvor mange X-kromosomer som må ha varianten. Følg så guttens X bakover.',
    fig:show(()=>board(['Gruppe','Antall undersøkt','Rødgrønnblinde'],[['Gutter','1 000','80'],['Jenter','1 000','5']],'Fiktiv undersøkelse av fargesyn')),
    why:'I utvalget er 8 % av guttene og 0,5 % av jentene rødgrønnblinde. I modellen er ett Xⁿ nok hos en gutt, mens en jente trenger Xⁿ fra begge foreldre. Det siste er sjeldnere. En sønn får Y fra far. Gruppetallene kan ikke fastslå farens fargesyn.'},
  {id:'arv-test',level:3,title:'Den ukjente gule erten',type:'open',
    q:'Du vil finne ut om en plante fra en gul ert er GG eller Gg. Hvilken av de tre plantene ville du krysset den med? Forklar hva et grønt frø kan avsløre, og hva ti gule frø ikke kan bevise.',
    hint:'Finn en partner som gir samme recessive allel til hvert frø. Gult (G) dominerer over grønt (g).',
    fig:show(()=>`<div class="arv-sample arv-three">${alleles.map((x,k)=>`<span>${pea(k===2,k)}${x}</span>`).join('')}</div>`),
    why:'Velg gg. GG × gg gir bare gule Gg. Gg × gg gir i snitt halvparten grønne gg. Ett grønt frø viser derfor at den ukjente planten er Gg. Ti gule støtter GG, men kan også oppstå tilfeldig ved Gg × gg.'},
  {id:'arv-sosken',level:3,title:'En søster uten egenskapen',type:'input',
    q:'Liv og Bo er begge Aa. Leo har den recessive egenskapen aa. Vi vet at Ada ikke har den. Hvor stor er sannsynligheten for at Ada er bærer (Aa)? Svar i prosent avrundet til nærmeste heltall.',
    hint:'Stryk ruten som ikke passer med det du vet om Ada. Hvor mange like sannsynlige ruter står igjen?',
    answers:['67'],unit:'%',fig:exampleFamily,
    why:'Aa × Aa gir rutene AA, Aa, Aa og aa. Vi kan utelukke aa for Ada. To av de tre gjenværende rutene er Aa, altså ⅔ ≈ 67 %. At Leo er aa, endrer ikke sannsynligheten for Ada.'},
  {id:'arv-sammenlikn',level:3,title:'Et forsøk som skiller årsakene',type:'open',
    q:'En elev vil bruke de to målingene til å vise at genotype A gir høyere planter enn B. Hva er problemet? Foreslå en bedre undersøkelse, og forklar hva du ville sammenlignet.',
    fig:show(()=>board(['Genotype','Vann','Høyde'],[['A','Nok','26 cm'],['B','Lite','18 cm']],'To planter etter fire uker')),
    hint:'Hvor mange forhold varierer samtidig? Tenk gjennom hvilke grupper som mangler.',
    why:'Både vannmengde og genotype varierer. Dyrk flere planter av hver genotype ved begge vannmengder. Hold lys, jord og tid like og fordel plassene tilfeldig. Sammenlign A og B ved samme vannmengde og hver genotype ved ulik vanning. Da kan vi også oppdage om genotypene reagerer ulikt.'},
  {id:'arv-hjul-kritikk',level:3,title:'Kan hjulet brukes som gentest?',type:'open',
    q:'«Person 19 og person 20 er nesten genetisk like, for det er bare én plass mellom dem.» Vurder påstanden. Forklar også om to personer med nøyaktig samme profil må ha likt DNA.',
    hint:'Sammenlign numrene før og etter at vi snur rekkefølgen på de fem trekkene.',
    fig:show(()=>board(['Profil','Før','Etter'],[['Ida','19','10'],['Kim','20','26']],'Samme fem svar i motsatt rekkefølge')),
    why:'Plasseringen avhenger av hvilken rekkefølge trekkene registreres i. Nummeravstanden kan endre seg uten at DNA endres. De fem trekkene utgjør bare en liten del av fenotypen. Flere gener og miljø kan påvirke et trekk, og lik profil innebærer derfor ikke likt DNA.'},
  {id:'arv-rosa',level:4,title:'Når to farger gir en tredje',type:'open',
    q:'Hos en blomst gir RR rød farge, HH hvit og RH rosa. Dette kalles ufullstendig dominans. Hvilken krysning kan ha gitt fordelingen i figuren? Forutsi resultatet hvis du krysser en rosa plante med en hvit.',
    hint:'Hvilke alleler må finnes hos begge foreldrene når både røde og hvite blomster forekommer?',
    fig:show(()=>`<div class="arv-flowers">${[['#c44550','Røde',99],['#f4a6b3','Rosa',205],['#fff','Hvite',96]].map(([fill,label,n])=>`<div>${svg(90,90,label,Array.from({length:7},(_,k)=>`<ellipse transform="rotate(${k*360/7} 45 45)" cx="45" cy="25" rx="13" ry="21" stroke="#76515a" stroke-width="1.2" fill="${fill}"/>`).join('')+'<circle cx="45" cy="45" r="12" fill="#ffc84e" stroke="#97632a"/>')}<b>${label}</b><span>${n}</span></div>`).join('')}</div><div class="arv-note">400 avkom fra samme foreldrepar</div>`),
    why:'For å få både RR og HH må begge foreldre kunne gi både R og H. RH × RH gir RR, RH, RH og HH. Blant 400 avkom venter vi omtrent 100 røde, 200 rosa og 100 hvite. RH × HH gir i snitt halvparten rosa og halvparten hvite.'}
];

export const topics = [{ id:'arv', title:'Arv og miljø', terms, lessons, questions }];
