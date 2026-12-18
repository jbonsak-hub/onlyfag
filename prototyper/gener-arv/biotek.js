// Original teaching figures. All profiles, measurements and cases are fictitious.
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(x,y,content,s=1,a=0)=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(${a})">${content}</g>`;
const dot=(x,y,r,col,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" ${extra}/>`;
const line=(d,col='#45736b',w=3)=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const txt=(x,y,t,size=21,c='#1a413e')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="650" fill="${c}">${t}</text>`;
const arrow=(x,y)=>group(x,y,line('M-27 0H26M15 -11L26 0L15 11','#609184',4));
const shadow='<ellipse cx="0" cy="65" rx="74" ry="9" fill="#166e6117"/>';
const spot=(x,y,r=80)=>dot(x,y,r,'#ffffffa8');
const gradients=[['teal','#96e8d6','#208b84'],['gold','#ffe596','#dc8328'],['red','#ffad97','#c1374e'],['blue','#9fd0f4','#5969af'],['milk','#fff','#c1dfe9'],['pea','#c4eb93','#489469']];
const paint=c=>'url(#bt-'+c+')';
function canvas(alt,art,h=250) {
  return `<svg class="bt-art" role="img" aria-label="${alt}" viewBox="0 0 480 ${h}" xmlns="http://www.w3.org/2000/svg">
    <defs>${gradients.map(([id,a,b])=>`<radialGradient id="bt-${id}" cx=".35" cy=".2" r=".84"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('')}</defs>
    <rect width="480" height="${h}" rx="17" fill="#eaf5ef"/>${art}</svg>`;
}
function panels(labels,draw,initial=0){
  return root=>{
    root.innerHTML=`<div class="bt-view"><div class="bt-select">${labels.map(l=>`<button type="button">${l}</button>`).join('')}</div><div class="bt-photo" aria-live="polite"></div></div>`;
    const buttons=[...root.querySelectorAll('.bt-select button')],box=root.querySelector('.bt-photo');
    function select(i){
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
      const [art,caption,setup]=draw(i);
      box.innerHTML=`<div class="bt-stage">${art}</div><p class="bt-caption">${caption}</p>`;
      setup?.(box);
    }
    buttons.forEach((b,i)=>b.onclick=()=>select(i));
    select(initial);
  };
}
const still=(draw,note='')=>root=>{root.innerHTML=`<div class="bt-view">${draw()}${note?`<p class="bt-caption">${note}</p>`:''}</div>`};
const pairArt=(l,r,lt,rt,alt)=>canvas(alt,spot(112,112,91)+spot(368,112,91)+group(112,109,l)+arrow(240,109)+group(368,109,r)+txt(112,230,lt)+txt(368,230,rt));

// Food and products
function rods(){
  return [[-44,-22,20],[18,-44,-37],[41,4,35],[-6,5,-70],[-36,38,24],[26,46,-8]].map(([x,y,a])=>group(x,y,
  `<rect x="-28" y="-11" width="56" height="22" rx="11" fill="${paint('teal')}" stroke="#247973" stroke-width="2"/>`+line('M-18 -4H4','#ebfff7',3)+dot(12,3,3,'#247973'),1,a)).join('');
}
const yogurt=shadow+`<path d="M-59 -28H59L46 54Q3 77 -46 54Z" fill="${paint('blue')}"/><ellipse cy="-28" rx="60" ry="20" fill="#d1e7fb" stroke="#6887b4" stroke-width="3"/><ellipse cy="-26" rx="54" ry="16" fill="white"/><path d="M-34 -29Q-31 -54 -4 -55Q10 -57 18 -72Q16 -59 25 -51Q43 -32 33 -22" fill="white" stroke="#badbde" stroke-width="2"/>`+line('M-12 -34Q9 -33 19 -45','#badbde',2)+dot(0,23,19,'#f3fcf9')+'<path d="M-8 18Q0 5 10 20Q8 28 0 36Q-8 27 -8 18" fill="#e54a58"/>'+line('M-6 12L0 16L5 11','#328965',3);
const yeast=[[-28,-32,16],[29,-33,-25],[5,21,-34],[-48,32,10],[48,38,27]].map(([x,y,a])=>group(x,y,
  `<ellipse rx="21" ry="27" fill="${paint('gold')}" stroke="#bb7a28" stroke-width="2"/>`+dot(-5,4,9,'#fff3b9')+dot(10,-22,11,paint('gold'))+dot(8,4,4,'#aa5929'),.95,a)).join('');
const loaf=group(0,-8,shadow+`<path d="M-62 39Q-92 -9 -35 -38Q14 -65 59 -24Q89 2 64 40Q0 67 -62 39Z" fill="${paint('gold')}" stroke="#ac6733" stroke-width="3"/>`+line('M-51 -24Q-29 -19 -23 4M-21 -39Q1 -35 8 -7M14 -43Q36 -33 39 -16','#fff2b7',8)+[-45,-18,10,34,51].map((x,i)=>dot(x,i%2?18:27,2.5,'#bf712b')).join(''),1.05,-9);
const juice=shadow+`<path d="M-46 -54L-37 53Q-2 74 37 53L46 -54Z" fill="#e0eff6" stroke="#729eaa" stroke-width="3"/><path d="M-39 -19L-32 50Q-2 63 32 50L39 -19Z" fill="${paint('gold')}"/><ellipse cy="-19" rx="39" ry="7" fill="#ffd974"/><ellipse cy="-54" rx="46" ry="9" fill="#fff" stroke="#729eaa" stroke-width="3"/>`+line('M-31 -34L-25 35','#fff9',6)+dot(40,31,31,paint('red'))+line('M38 9L42 -9','#825a40',4)+'<path d="M40 5Q43 -18 71 -13Q68 5 40 5" fill="#498659"/>';
const enzyme=`<path d="M-11 -49Q-50 -69 -61 -30Q-80 -14 -54 13Q-66 43 -26 54Q-2 73 17 47Q51 54 57 17L24 11L6 -9L28 -27L58 -19Q45 -66 -11 -49" fill="${paint('teal')}" stroke="#208577" stroke-width="2"/>`+
  group(39,-6,list(4,i=>dot(i*13-14,i%2*6,8,paint('gold'))));
const foods=panels(['Yoghurt','Brød','Eplejuice'],i=>[
  [pairArt(rods(),yogurt,'Melkesyrebakterier','Yoghurt','Melkesyrebakterier gjør melk om til yoghurt.'),'Bakteriene omdanner melkesukker til <strong>melkesyre</strong>. Når pH synker, endrer melkeproteinene struktur og yoghurten blir tykkere.'],
  [pairArt(yeast,loaf,'Gjærceller','Brød','Gjær får brøddeigen til å heve.'),'Gjærsoppen bryter ned sukker. <strong>CO₂</strong> blir fanget som små gassbobler i deigen, som dermed hever seg.'],
  [pairArt(enzyme,juice,'Pektinase','Eplejuice','Et enzym kan hjelpe oss å få mer juice ut av eplene.'),'<strong>Pektinase</strong> bryter ned pektin i plantevevet. Da blir det lettere å presse saften ut av frukten.']
][i]);

const rice=c=>group(0,0,[[-33,-25,42],[11,-42,75],[43,-14,-25],[-48,18,28],[0,4,-8],[40,30,39],[-12,49,66]].map(([x,y,a])=>group(x,y,`<ellipse rx="12" ry="27" fill="${paint(c)}" stroke="${c==='gold'?'#c88732':'#9cbfc4'}" stroke-width="1.5"/>`+line('M-4 -18Q-10 0 -5 6','#ffffffbb',2),1,a)).join(''));
const microbe=group(0,0,`<rect x="-79" y="-43" width="158" height="86" rx="43" fill="${paint('teal')}" stroke="#267969" stroke-width="3"/>`+line('M-50 4C-33 -52 -5 42 5 -5S-58 -20 -34 16S-6 -42 -48 -19S5 35 -12 3','#147368',4)+dot(40,4,19,'none','stroke="#edfef6" stroke-width="5"')+line('M40 -15A19 19 0 0 1 59 4','#883e9e',6)+list(10,i=>dot(-57+13*i,i%2?29:-29,2.5,'#e2fbe4')),1,-28);
const hormone=group(0,-2,line('M-45 -16L-30 24M26 18L34 -18','#a66f32',5)+
  list(13,i=>dot(-63+i*10,-24+10*Math.sin(i*.74),7,paint('blue')))+list(17,i=>dot(-56+i*7,25+14*Math.sin(i*.68),7,paint('red'))));
function sprout(scale=1){
  return group(0,52,line('M0 8Q-12 -62 14 -98','#357052',5)+
  [[-2,-11,-1],[0,-40,1],[6,-64,-1]].map(([x,y,d])=>`<g transform="translate(${x} ${y}) scale(${d} 1)"><path d="M0 0Q-3 -41 58 -42Q49 9 0 0" fill="${paint('pea')}" stroke="#45855a" stroke-width="2"/>${line('M0 0Q14 -17 41 -30','#438658',2)}</g>`).join('')+line('M-45 12Q0 4 45 12','#ac7750',7),scale);
}
function variation(change){
  return [0,1].map(k=>group(0,k?25:-25,list(7,i=>`<rect x="${i*21-72}" y="-13" rx="5" width="18" height="26" fill="${i===3&&k&&change?'#bd5153':'#438981'}"/>`))).join('')+
  line('M-13 -45V45H13V-45Z',change?'#b64f4f':'#4973aa',2);
}
const biotech=panels(['Insulin','Gyllen ris','Genredigering'],i=>[
  [pairArt(microbe,hormone,'GMO','Protein','En genmodifisert bakterie kan produsere et forstadium til insulin.'),'En bakterie kan lese genetisk informasjon for humant insulin fordi den genetiske koden er nesten universell. <strong>Bakterien er en GMO.</strong> Det rensede hormonet er et protein.'],
  [pairArt(rice('milk'),rice('gold'),'Vanlig hvit ris','Gyllen ris','Hvit ris og gyllen ris med betakaroten.'),'I den genmodifiserte risen dannes <strong>betakaroten</strong> i den spiselige delen av kornet. Kroppen kan omdanne stoffet til vitamin A.'],
  [pairArt(variation(true),sprout(),'Endret DNA','Mulig nytt trekk','En målrettet endring i DNA kan påvirke en egenskap hos planten.'),'Med <strong>CRISPR</strong> kan forskere endre et bestemt sted i DNA. Selv om de kjenner endringen, må de undersøke hvordan den påvirker planten og miljøet.']
][i]);

// Match relative positions. No experimental procedure or real sample data.
const lanes=[[1,3,5,8],[1,3,6,8],[1,3,5,8],[2,3,5,7]];
const laneNames=['Spor','A','B','C'];
function gel(profiles,limit=4,chosen=-1){
  const h=j=>49+j*24;
  let label=profiles.map((row,i)=>laneNames[i]+' har bånd i rad '+row.slice(0,limit).join(', ')).join('. ');
  return `<svg class="bt-art bt-gel" role="img" aria-label="Bånd fra toppen. ${label}." viewBox="0 0 480 289">
    <rect width="480" height="289" rx="16" fill="#132842"/>
    ${list(8,j=>line(`M56 ${h(j+1)}H450`,'#ffffff23',1)+txt(33,h(j+1)+6,j+1,17,'#b1c4df'))}
    ${chosen>=0?profiles[0].slice(0,limit).map(j=>line('M72 '+h(j)+'H442','#efb448',2)).join(''):''}
    ${profiles.map((p,i)=>group(106+i*98,0,
    (chosen===i?'<rect x="-43" y="6" width="86" height="256" rx="12" fill="#fcd7740c" stroke="#fed879" stroke-width="2"/>':'')+
    txt(0,31,laneNames[i],21,i===0?'#ffdc84':'#eff7fa')+line('M-27 47H27','#071425',9)+
    p.slice(0,limit).map(j=>`<g class="bt-pulse">${line(`M-26 ${h(j)}H26`,'#85fbee36',13)+line(`M-26 ${h(j)}H26`,i?'#a0fff3':'#ffdc84',6)}</g>`).join(''))).join('')}
    ${txt(240,279,'Fiktive DNA-profiler',17,'#b1c4df')}</svg>`;
}
function compare(root){
  root.innerHTML=`<div class="bt-view"><div class="bt-settings"><div class="bt-select">${['A','B','C'].map(l=>`<button type="button" aria-label="Sammenlign sporet med ${l}">${l}</button>`).join('')}</div><label><input type="checkbox">Vis alle fire bånd</label></div><div class="bt-photo" aria-live="polite"></div></div>`;
  const toggle=root.querySelector('input'),buttons=[...root.querySelectorAll('button')];
  let sample=1;
  function show(){
    let n=toggle.checked?4:2;
    const matched=lanes[sample].slice(0,n).filter(j=>lanes[0].includes(j)).length;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(sample===i+1)));
    root.querySelector('.bt-photo').innerHTML=gel(lanes,n,sample)+
      `<p class="bt-caption"><strong>${laneNames[sample]} har ${matched} av ${n} bånd på samme høyde som sporet.</strong> ${matched<n?'Det er minst én forskjell.':n===2?'Holder det å se bare to bånd?':'Selv fire like bånd beviser ikke hvem som la igjen sporet.'}</p>`;
  }
  buttons.forEach((b,i)=>b.onclick=()=>{sample=i+1;show()});
  toggle.onchange=show;
  show();
}

// The same timeline can be read with or without captions.
const cell=(r=36,nuc='blue')=>dot(0,0,r,paint('teal'),'stroke="#258e86" stroke-width="2"')+dot(2,2,.55*r,paint(nuc))+dot(-.16*r,-.16*r,.12*r,'#ffffff75');
const egg=dot(0,0,40,paint('gold'),'stroke="#cb864d" stroke-width="2"')+dot(0,0,17,paint('red'));
const early=dot(0,0,46,'#fff5d7','stroke="#e2ae68" stroke-width="3"')+
  [[-16,-16],[16,-16],[-16,16],[16,16]].map(([x,y])=>group(x,y,cell(17))).join('');
const uterus=`<path d="M-58 -10Q-60 -47 -27 -36Q0 -42 27 -36Q60 -47 58 -10L48 -14Q52 -36 29 -24Q35 0 13 20L8 42H-8L-13 20Q-35 0 -29 -24Q-52 -36 -48 -14Z" fill="#e89990" stroke="#b05459" stroke-width="2"/><path d="M-18 -21Q0 -25 18 -21Q17 2 0 20Q-17 2 -18 -21" fill="#fff0de"/>`+dot(10,-7,7,paint('teal'));
const womb=dot(0,0,46,paint('red'))+dot(0,0,37,'#ffe1cd')+
  line('M-8 -7C-33 -4 -26 25 -7 23L7 19L14 27M-6 -4L7 3L17 -3','#bc635b',9)+dot(1,-13,15,'#bc635b')+dot(7,-14,2,'#ffe4c7');
const phases=['Befruktning','Embryo','Innsetting','Svangerskap'];
function timeline(step=-1){
  return canvas('Fra befruktning utenfor kroppen til et mulig svangerskap. '+(step===-1?'Fire stadier fra venstre mot høyre.':'Valgt stadium er '+phases[step]+'.'),
    line('M65 154H413','#99bbbb',4)+[egg,early,uterus,womb].map((art,i)=>group(65+i*116,81,
    (step===i?dot(0,0,55,'white','stroke="#1e8075" stroke-width="3"'):'')+
    group(0,0,art,i===2?.84:1)+dot(0,73,15,i===step?'#1b7468':'#507977')+txt(0,79,i+1,17,'white')+txt(0,114,phases[i],17))).join(''),216);
}
const ivf=panels(['IVF','PGT','Innsetting','Fosterdiagnostikk'],i=>[timeline(i),[
  'Ved <strong>IVF</strong> skjer befruktningen utenfor kroppen. Eggcellen og sædcellen bidrar med hvert sitt sett kromosomer.',
  '<strong>PGT</strong> er en mulig tilleggsundersøkelse ved IVF. Man kan undersøke tidlige embryoer for en bestemt arvelig sykdom før man velger hvilket som skal settes inn.',
  'Et embryo settes inn i livmoren. Svangerskap forutsetter at embryoet fester seg. <strong>Innsetting gir ingen garanti</strong> for at det skjer.',
  '<strong>Fosterdiagnostikk</strong> foregår under svangerskapet. Ultralyd kan for eksempel vise hvordan organer utvikler seg.'
][i]],1);

const redCell=group(0,0,`<ellipse rx="43" ry="29" fill="${paint('red')}" stroke="#b95054" stroke-width="2"/><ellipse rx="24" ry="14" fill="#ce4554"/>`+line('M-22 4Q0 20 20 4','#ffa18b',4),1,-21);
const whiteCell=dot(0,0,40,paint('milk'),'stroke="#8bb1d0" stroke-width="2"')+line('M-17 -11Q9 -32 20 -5T-11 16','#8684b2',7)+[[-17,-11],[19,-7],[-10,14]].map(([x,y])=>dot(x,y,13,paint('blue'))).join('');
const stem=panels(['Selvfornyelse','Spesialisering','Genterapi'],i=>[
  [pairArt(cell(48),group(-23,-23,cell(34))+group(24,24,cell(34)),'Blodstamcelle','Stamceller','En stamcelle kan gi opphav til nye stamceller.'),'<strong>Selvfornyelse</strong> sørger for at det fortsatt finnes stamceller som kan dele seg når kroppen trenger flere blodceller.'],
  [canvas('En blodstamcelle kan gi opphav til røde eller hvite blodceller.',spot(98,121,73)+group(98,121,cell(46))+line('M168 120Q221 120 221 89T275 58M168 120Q221 120 221 152T275 184','#acc8bb',3)+group(278,58,arrow(0,0),.6)+group(278,184,arrow(0,0),.6)+group(371,46,redCell,.91)+group(371,168,whiteCell,.94)+txt(98,223,'Blodstamcelle')+txt(371,111,'Rød blodcelle',19)+txt(371,233,'Hvit blodcelle',19)),'En blodstamcelle kan gi opphav til ulike blodceller gjennom flere delinger. <strong>Ulike gener er aktive</strong> når cellene spesialiseres.'],
  [pairArt(cell(47),cell(47)+dot(11,-4,8,'#ffce51','stroke="#fcf4bb" stroke-width="2"'),'Blodstamcelle','Behandlet celle','En markering i kjernen symboliserer endret genetisk informasjon.'),'Ved noen blodsykdommer kan <strong>genterapi</strong> endre hvordan gener virker i blodstamceller. Endringen kan følge nye blodceller, men går ikke i arv til pasientens barn.']
][i],1);

const sheep=(face='#363e50')=>{
  const hoof=x=>line(`M${x} 14v35`,face,9);
  return shadow+hoof(-36)+hoof(-17)+hoof(18)+hoof(36)+list(12,i=>dot(45*Math.cos(i*Math.PI/6)-6,24*Math.sin(i*Math.PI/6),19,'#d0e2e0'))+
  list(12,i=>dot(45*Math.cos(i*Math.PI/6)-6,-5+24*Math.sin(i*Math.PI/6),18,'#fff'))+
  '<ellipse cx="-6" cy="-4" rx="47" ry="29" fill="#fff"/>'+line('M22 -17Q48 -33 73 -17',face,11)+
  `<ellipse cx="48" cy="-7" rx="20" ry="27" fill="${face}"/>`+dot(42,-12,3,'#fff')+dot(55,-12,3,'#fff')+
  line('M44 3L49 6L53 3','#ebb4ae',3)+list(3,i=>dot(37+i*11,-31,9,'white'));
};
const cloneArt=()=>canvas('Sau A bidrar med cellekjernen, sau B med eggcellen uten kjerne og sau C bærer fosteret.',
  [sheep(),sheep('#be824b'),sheep('#8e676a')].map((art,i)=>group(84+i*156,78,group(0,0,art,.88)+txt(0,-53,['A','B','C'][i])+group(0,95,[dot(0,0,22,paint('blue')),dot(0,0,24,paint('gold')),group(0,0,uterus,.5)][i])+txt(0,149,['Cellekjerne','Egg uten kjerne','Svangerskap'][i],18))).join(''));
function growth(box){
  const [light,water]=box.querySelectorAll('input');
  const plots=box.querySelector('.bt-stage'),note=box.querySelector('.bt-caption');
  function redraw(){
    const lightB=light.checked,waterB=water.checked;
    function plant(x,sun,wet){
      const size=sun?(wet?1.22:.76):(wet?.91:.57);
      const icon=sun?dot(-72,40,18,paint('gold')):list(3,j=>dot(-90+j*18,40,14,'#a9c6d5'));
      const drops=list(wet?3:1,k=>group(61+k*17,39,'<path d="M0 -10Q-15 9 0 10Q15 9 0 -10" fill="#3073b7"/>',.81));
      return group(x,0,icon+drops+group(0,116,sprout(size))+txt(0,214,x<200?'Stikling A':'Stikling B'));
    }
    plots.innerHTML=canvas('To stiklinger fra samme plante. A har godt lys og nok vann. B har '+
      (lightB?'godt lys':'lite lys')+' og '+(waterB?'nok vann.':'lite vann.'),
      plant(120,true,true)+plant(360,lightB,waterB)+line('M240 20V208','#bfd9cf',2),232);
    note.textContent=(lightB&&waterB?'Med like forhold vokser klonene likt i modellen.':'Forskjellen i vekst skyldes '+(!lightB&&!waterB?'både lys og vann.':lightB?'vannmengden.':'lysmengden.'))+' Her holder vi alle andre forhold like.';
  }
  light.onchange=water.onchange=redraw;
  redraw();
}
const clone=panels(['Plante','Sau','Oppvekstmiljø'],i=>[
  [pairArt(sprout(),sprout(.74),'Morplante','Stikling','En stikling utvikler seg til en ny plante.'),'En stikling kan utvikle seg til en ny plante ved <strong>mitose</strong>. Den får normalt samme arvestoff som planten den kommer fra.'],
  [cloneArt(),'<strong>A</strong> gir klonen nesten alt DNA-et. Eggcellen fra <strong>B</strong> inneholder også litt DNA i mitokondriene. <strong>C</strong> bærer fram lammet.'],
  ['','',box=>{
    box.querySelector('.bt-stage').insertAdjacentHTML('afterend','<div class="bt-settings"><strong>Stikling B</strong><label><input type="checkbox">Godt lys</label><label><input type="checkbox">Nok vann</label></div>');
    growth(box);
  }]
][i],1);

const lessons=[
  {title:'Bioteknologi i maten',lead:'I bioteknologi bruker vi organismer, celler eller deler av dem til å lage noe nyttig.',facts:[
    ['Mikroorganismer','Melkesyrebakterier og gjærsopp omdanner sukker til ulike stoffer.'],
    ['Enzymer','Enzymer får bestemte reaksjoner til å gå raskere. Vi kan bruke enzymet alene, uten hele cellen.'],
    ['Matproduksjon','Ved produksjon av juice kan pektinase bryte ned pektin, mens amylase bryter ned stivelse.']
  ],model:foods},
  {title:'Genteknologi og GMO',lead:'Genteknologi gjør det mulig å undersøke eller endre DNA direkte. Ved avl velger mennesker hvilke individer som får avkom.',facts:[
    ['Genmodifisering','En organisme som har fått endret arvestoff med genteknologi, kalles en GMO.'],
    ['Genspleising','DNA fra ulike kilder kan kombineres. Et plasmid er et lite DNA-molekyl som kan bære et nytt gen i en bakterie.'],
    ['Genredigering','CRISPR er et verktøy for målrettede endringer. En endring kan skje uten at et nytt gen legges til.'],
    ['Etikk','Hvem får nytte av egenskapen? Hvem tar risikoen hvis den sprer seg?']
  ],model:biotech},
  {title:'Hva avslører en DNA-test?',lead:'En gentest kan lete etter en genvariant. En DNA-profil sammenligner utvalgte områder av arvestoffet.',facts:[
    ['Elektroforese','I et elektrisk felt beveger korte DNA-biter seg raskere gjennom en gel enn lange biter.'],
    ['Bånd','Hver kolonne viser én prøve. Biter av samme lengde danner bånd i samme høyde. De korteste har kommet lengst fra starten øverst.'],
    ['Tolkning','Lik lengde betyr ikke nødvendigvis lik baserekkefølge. Et treff på få områder kan være tilfeldig.'],
    ['Personvern','Et svar kan også røpe noe om slektninger som ikke har bedt om å bli testet.']
  ],model:compare},
  {title:'Befruktning og gentesting',lead:'Ved prøverørsbefruktning (IVF) kan et embryo undersøkes før det settes inn i livmoren.',facts:[
    ['PGT','Genetisk testing av embryoer kan redusere risikoen for å få barn med en bestemt alvorlig arvelig sykdom. Testen endrer ikke DNA.'],
    ['Eggdonasjon','Den som gir egget, bidrar med genetisk materiale. En annen person kan bære fram barnet.'],
    ['Surrogati','En kvinne bærer fram et barn for andre. Hvem som bidrar med eggcellen, er et eget spørsmål.'],
    ['Etikk','Hvordan veier vi ønsket om å unngå alvorlig sykdom mot bekymring for press og sortering?']
  ],model:ivf},
  {title:'Stamceller og genterapi',lead:'En stamcelle kan både fornye seg selv og gi opphav til mer spesialiserte celler.',facts:[
    ['Utvikling','Stamceller fra et tidlig embryo kan bli til nesten alle celletyper. Hos voksne har stamceller ofte færre muligheter.'],
    ['Behandling','Blodstamceller i beinmargen kan erstatte tapte blodceller. Genterapi retter seg mot hvordan gener virker i celler.'],
    ['Etikk','Å hente stamceller fra et tidlig embryo kan ødelegge embryoet. Hvilken vekt bør dette ha når forskningen kan hjelpe syke?']
  ],model:stem},
  {title:'Hvor like er kloner?',lead:'Kloner er genetisk like eller nesten like. Ulikt oppvekstmiljø kan likevel gi ulik fenotype.',facts:[
    ['Planter','Ukjønnet formering kan gi mange planter med de samme arveanleggene.'],
    ['Dyr','Ved kloning med kjerneoverføring kommer cellekjernen og resten av eggcellen fra ulike celler.'],
    ['Dyrevelferd','Mange klonede embryoer utvikler seg ikke normalt. Det må veies mot mulig nytte for mennesker og dyr.']
  ],model:clone}
];

const terms=[
  ['Bioteknologi','Bruk av levende organismer, celler eller deler av dem til å lage produkter eller løse oppgaver.'],
  ['Genteknologi','Metoder for å undersøke eller endre arvestoff direkte.'],
  ['GMO','Genmodifisert organisme. Arvestoffet er endret ved hjelp av genteknologi.'],
  ['Genspleising','Sammenkobling av DNA fra forskjellige kilder.'],
  ['Plasmid','Lite DNA-molekyl som kan kopieres uavhengig av hovedkromosomet. Ofte ringformet hos bakterier.'],
  ['Restriksjonsenzym','Enzym som gjenkjenner bestemte mønstre i DNA og kutter DNA.'],
  ['DNA-ligase','Enzym som binder sammen brudd i DNA-trådens sukker- og fosfatkjede.'],
  ['Genredigering','Målrettet endring av arvestoffet på et bestemt sted.'],
  ['CRISPR','Navn på et system som kan brukes til målrettet genredigering.'],
  ['Gentest','Undersøkelse av arvestoffet, for eksempel for å finne en bestemt genvariant.'],
  ['DNA-profil','Et mønster av utvalgte kjennetegn i DNA som kan brukes til å sammenligne prøver.'],
  ['Elektroforese','Metode som kan skille DNA-biter etter lengde ved at de beveger seg i et elektrisk felt gjennom en gel.'],
  ['IVF','Prøverørsbefruktning. Eggcellen befruktes utenfor kroppen.'],
  ['Embryo','Et individ på et tidlig utviklingstrinn etter befruktningen.'],
  ['PGT','Preimplantasjonsgenetisk testing. Et embryo undersøkes genetisk før det settes inn i livmoren. Også kalt PGD eller preimplantasjonsdiagnostikk.'],
  ['Fosterdiagnostikk','Undersøkelser av fosterets utvikling eller helse under et svangerskap.'],
  ['Eggdonasjon','En person gir eggceller som en annen kan bruke for å bli gravid.'],
  ['Surrogati','En kvinne bærer fram et barn for andre som skal være barnets foreldre.'],
  ['Stamcelle','Celle som kan fornye seg selv og gi opphav til mer spesialiserte celler.'],
  ['Genterapi','Behandling av sykdom ved å tilføre eller endre genetisk informasjon i celler.'],
  ['Kloning','Å lage genetisk like eller nesten like kopier av DNA, celler eller organismer.']
];

const dataTable=(title,headers,rows)=>still(()=>`<table class="bt-data"><caption>${title}</caption>
  <thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(([label,...values])=>`<tr><th scope="row">${label}</th>${values.map(val=>`<td>${val}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
const samples=[[1,4,6,7],[1,4,6,8],[2,4,6,7],[1,4,6,7]];
const questions=[
  {id:'bt-yoghurt',level:1,title:'På meieriet',type:'mc',
    q:'Et meieri lager yoghurt med vanlige melkesyrebakterier. Hvorfor er dette bioteknologi?',
    options:['Meieriet bruker bakterienes stoffskifte til å endre melken.','Bakteriene må få nye gener for at melken skal bli sur.','Nedkjøling av melken endrer arvestoffet i den.'],
    hint:'Tenk på hvor melkesyren kommer fra.',
    why:'Bakteriene omdanner melkesukker til melkesyre. Meieriet bruker levende celler til å lage et produkt. Det krever ingen genmodifisering.',
    fig:still(()=>pairArt(rods(),yogurt,'Bakterier','Yoghurt','Melkesyrebakterier og yoghurt.'))},
  {id:'bt-bakeri',level:1,title:'På kjøkkenet',type:'match',
    q:'Hvilken oppgave har hver av disse i matproduksjon?',
    pairs:[['Danner CO₂ i brøddeig','Gjærsopp'],['Bryter ned pektin','Pektinase'],['Danner melkesyre i yoghurt','Melkesyrebakterier'],['Bryter ned stivelse','Amylase']],
    hint:'To av navnene er enzymer. De to andre er levende organismer.',
    why:'Gjærsopp lager gassen som hever deigen. Melkesyrebakterier gjør melken surere. Pektinase bryter ned pektin, mens amylase bryter ned stivelse.'},
  {id:'bt-felt',level:1,title:'På forsøksfeltet',type:'mc',
    q:'En planteforedler velger hvert år frø fra planter som tåler tørke best. Hva er dette et eksempel på?',
    options:['Kunstig utvalg','Genredigering','Kloning'],
    hint:'Hvem bestemmer hvilke planter som får føre genene videre?',
    why:'Planteforedleren velger foreldrene gjennom flere generasjoner. Det er kunstig utvalg. Beskrivelsen sier ingenting om at noen endrer DNA direkte.',
    fig:still(()=>canvas('Fire planter som har vokst med lite vann.',list(4,i=>group(65+i*116,131,sprout([.59,.88,1.22,.72][i]))),215))},
  {id:'bt-korte',level:1,title:'Lengden på DNA-bitene',type:'input',
    q:'DNA-bitene startet ved den svarte streken øverst i hver kolonne. I hvilken nummerert rad ligger det korteste fragmentet i prøve B?',
    answers:['7','rad 7','rad nr 7'],
    hint:'Små biter beveger seg lettere gjennom gelen enn store biter.',
    why:'Prøve B har bånd i rad 2, 4, 6 og 7. Båndet i rad 7 har beveget seg lengst fra toppen og består derfor av de korteste bitene i denne prøven.',
    fig:still(()=>gel(samples))},
  {id:'bt-ord',level:1,title:'To enzymer og en DNA-ring',type:'match',
    q:'Hva skiller de tre begrepene fra hverandre?',
    pairs:[['Et lite, ofte ringformet DNA-molekyl','Plasmid'],['Et enzym som kan gjenkjenne og kutte DNA ved bestemte sekvenser','Restriksjonsenzym'],['Et enzym som binder sammen brudd i en DNA-tråd','DNA-ligase']],
    hint:'To av begrepene viser til proteiner. Det tredje viser til arvestoff.',
    why:'Et plasmid består av DNA. De to enzymene virker på DNA, men har ulike oppgaver. Restriksjonsenzymet kan kutte DNA, mens DNA-ligase knytter ender sammen.'},
  {id:'bt-skille',level:1,title:'Tre ulike formål',type:'match',
    q:'Koble hvert formål til riktig begrep.',
    pairs:[['Lete etter en arvelig genvariant','Gentest'],['Behandle sykdom ved å endre genfunksjon','Genterapi'],['Lage en genetisk kopi av en plante','Kloning']],
    hint:'Skiller du mellom å undersøke, behandle og kopiere?',
    why:'En gentest gir informasjon. Genterapi skal påvirke sykdom gjennom genfunksjon. Ved kloning er målet en genetisk kopi.'},
  {id:'bt-stam',level:1,title:'En vedvarende cellekilde',type:'multi',n:2,
    q:'Hvilke to egenskaper gjør at blodstamceller kan opprettholde produksjonen av blodceller gjennom livet?',
    options:['De kan danne nye blodstamceller.','De kan gi opphav til ulike typer blodceller.','De kan utvikle seg til alle celletyper i kroppen.','De trenger aldri å dele seg.'],
    hint:'Tenk både på cellene som forblir stamceller, og på dem som får andre oppgaver.',
    why:'Selvfornyelse opprettholder lageret av blodstamceller. Spesialisering gir blant annet røde og hvite blodceller. En blodstamcelle kan ikke bli til alle kroppens celletyper.',
    fig:still(()=>canvas('Ulike celletyper i blodet.',[[70,70],[160,143],[210,38],[392,72],[314,163],[415,161],[63,164]].map(([x,y],i)=>group(x,y,i===1||i===3?whiteCell:redCell,.91,i*27)).join(''),212))},
  {id:'bt-eple',level:2,title:'Hvor mye saft?',type:'input',
    q:'To like store porsjoner epler presses på samme måte. Hvor mange prosent mer juice ga porsjonen med pektinase sammenlignet med den uten?',
    answers:['25','25 %','25,0','25,0 %'],unit:'%',
    hint:'Finn forskjellen i milliliter. Hvilken av de to målingene er utgangspunktet?',
    why:'Forskjellen er 500 − 400 = 100 mL. Sammenlignet med 400 mL blir økningen 100/400 = 25 %. Pektinase bryter ned pektin i plantevevet.',
    fig:dataTable('Eplepressing · tenkte målinger',['Tilsetning','Epler','Juice'],[['Ingen','1 kg','400 mL'],['Pektinase','1 kg','500 mL']])},
  {id:'bt-produkt',level:2,title:'Hva er genmodifisert?',type:'mc',
    q:'En produsent bruker genmodifiserte bakterier til å lage humant insulin. Hva gjelder for det ferdige, rensede insulinet?',
    options:['Det er et protein laget ved hjelp av en GMO.','Det er en GMO siden bakterien som laget det, er en GMO.','Det er et plasmid som pasientens kropp oversetter til protein.'],
    hint:'Hva står O for i forkortelsen GMO?',
    why:'Bakterien er en organisme med endret arvestoff. Insulin er et protein og kan ikke selv være en genmodifisert organisme.',
    fig:still(()=>pairArt(microbe,hormone,'Bakterie','Insulin','Bakterie og et stilisert insulinmolekyl.'))},
  {id:'bt-profil',level:2,title:'Hvem kan utelukkes?',type:'multi',n:2,
    q:'Sporet kommer fra én person. Alle bånd er synlige og målingene er feilfrie. Hvilke prøver kan utelukkes som kilden?',
    options:['Prøve A','Prøve B','Prøve C'],
    hint:'Kontroller både de øverste og de nederste båndene. Én forskjell er nok.',
    why:'A har bånd i rad 8 i stedet for 7. B har bånd i rad 2 i stedet for 1. Bare C stemmer på alle fire radene. Det utelukker ikke andre personer med samme mønster.',
    fig:still(()=>gel(samples))},
  {id:'bt-ivf',level:2,title:'Et mulig svangerskap',type:'order',
    q:'Et par får et barn etter IVF med PGT. Sett hendelsene i riktig rekkefølge.',
    items:['Befruktning utenfor kroppen','Genetisk undersøkelse av embryoet','Innsetting i livmoren','Fosterdiagnostikk under svangerskapet'],
    hint:'Hvilken undersøkelse kan påvirke valget av embryo?',
    why:'Etter befruktningen kan et embryo undersøkes med PGT før innsetting. Fosterdiagnostikk hører til et påfølgende svangerskap. IVF kan også gjennomføres uten disse testene.'},
  {id:'bt-klon',level:2,title:'Tre sauer og ett lam',type:'mc',
    q:'Lammet er en klon laget ved kjerneoverføring. Hvilken sau har lammet arvet mest DNA fra?',
    options:['Sau A','Sau B','Sau C'],
    hint:'Hvor i cellen ligger de aller fleste genene?',
    why:'A bidrar med DNA i cellekjernen, som utgjør nesten alt arvestoffet. Eggcellen fra B inneholder litt DNA i mitokondriene. C gir fosteret et oppvekstmiljø i livmoren.',
    fig:still(cloneArt)},
  {id:'bt-forklaring',level:2,title:'Insulin på tvers av arter',type:'open',
    q:'En elev sier at bare menneskeceller kan lese informasjon for humant insulin. Forklar feilen med ordene mRNA, ribosom, kodon og aminosyre.',
    hint:'Hva har den genetiske koden hos mennesker og bakterier til felles?',
    why:'Den genetiske koden er nesten universell. Når informasjonen er tilgjengelig som mRNA i bakterien, leser ribosomene kodonene og kobler sammen de samme aminosyrene i riktig rekkefølge. Proteinet kan trenge videre bearbeiding før det er virksomt insulin.'},
  {id:'bt-blod',level:2,title:'Går behandlingen i arv?',type:'mc',
    q:'Genterapi endrer DNA bare i en pasients blodstamceller. Hvilke celler kan arve akkurat denne endringen?',
    options:['Nye celler som dannes fra de behandlede stamcellene','Alle kroppens celler, fordi blodet går overalt','Pasientens kjønnsceller, fordi endringen gjelder DNA'],
    hint:'Følg hvilke celler som oppstår ved deling av en behandlet celle.',
    why:'Endringen kan kopieres når blodstamcellene deler seg. Eggceller og sædceller stammer ikke fra blodstamcellene. Derfor går ikke endringen videre til pasientens barn.'},
  {id:'bt-risiko',level:2,title:'Et svar om framtiden',type:'mc',
    q:'Hvilken påstand støttes av tallene? De to gruppene er fulgt like lenge.',
    options:['Andelen som utviklet tilstanden, var tre ganger så høy med varianten.','De fleste med genvarianten utviklet tilstanden.','Uten genvarianten er det umulig å få tilstanden.'],
    hint:'Sammenlign andelene innenfor hver gruppe, ikke bare antallet personer.',
    why:'Med varianten utviklet 30 av 100 tilstanden, altså 30 %. Uten varianten gjaldt det 20 av 200, altså 10 %. En forhøyet risiko er ingen sikker spådom for én person.',
    fig:dataTable('Fiktiv oppfølgingsstudie',['Gruppe','Antall','Fikk tilstanden'],[['Med variant','100','30'],['Uten variant','200','20']])},
  {id:'bt-rolle',level:3,title:'Hvem bidrar med hva?',type:'open',
    q:'I et tenkt tilfelle gir Ada eggcellen og Bo sædcellen. Etter IVF bærer Cora fram barnet for Ada og Bo. Forklar forskjellen på genetisk slektskap og svangerskap. Nevn ett etisk dilemma.',
    hint:'Hvem bidrar med kromosomene? Hvem bærer belastningen ved svangerskapet?',
    why:'Ada og Bo bidrar hver med ett kromosomsett. Cora er surrogatmor og påvirker fosterets utviklingsmiljø. Et ønske om barn kan tale for ordningen. Samtidig må man vurdere risikoen for Cora, hvor fritt hun kan velge og hvilke interesser barnet har.'},
  {id:'bt-pgt',level:3,title:'Et valg før innsetting',type:'open',
    q:'Et par har høy risiko for å få barn med en alvorlig arvelig sykdom. De vurderer PGT. Forklar hva testen kan endre for paret, og drøft ett argument på hver side.',
    hint:'Skill mellom å velge et embryo og å endre et gen. Hvilke verdier kan stå mot hverandre?',
    why:'Ved IVF kan testen gi informasjon om hvilke embryoer som har den aktuelle genvarianten. Valg av embryo kan redusere sykdomsrisikoen uten å endre DNA. Paret kan ønske å forebygge lidelse. Samtidig kan utvelgelse skape press eller bidra til stigmatisering. En begrunnet konklusjon bør veie hensynene mot hverandre.',
    fig:still(()=>timeline())},
  {id:'bt-korn',level:3,title:'Gyllen ris i en region',type:'open',
    q:'I et område med vitamin A-mangel vil noen innføre ris som lager betakaroten i den spiselige delen av kornet. Hvilke to typer informasjon ville du etterspurt før du tok stilling? Begrunn valget.',
    hint:'Vurder én mulig gevinst og én kostnad eller usikkerhet. Sammenlign gjerne med en alternativ løsning.',
    why:'Betakaroten kan omdannes til vitamin A. Først ville jeg undersøkt hvor mye betakaroten folk faktisk får i seg etter lagring og koking. Så ville jeg undersøkt avling, kostnad eller miljøvirkninger lokalt. Jeg ville sammenlignet resultatene med andre måter å redusere vitaminmangelen på.',
    fig:still(()=>pairArt(rice('milk'),rice('gold'),'Hvit ris','Gyllen ris','To typer riskorn med ulik farge.'))},
  {id:'bt-stikling',level:3,title:'Lys eller vann?',type:'open',
    q:'Fire genetisk like stiklinger var like store ved start. Hva kan vi si om effekten av lys og vann? Vis til to sammenligninger og foreslå én forbedring.',
    hint:'Sammenlign to planter som bare skiller seg i én faktor om gangen.',
    why:'Med lite vann vokste planten med mye lys 2 cm mer enn den med lite lys. Med mye lys vokste planten med mye vann 5 cm mer enn den med lite vann. Begge faktorer kan ha betydning. Vi trenger flere stiklinger i hver gruppe for å vurdere tilfeldige forskjeller.',
    fig:dataTable('Vekst etter fire uker · tenkte målinger',['Plante','Lys','Vann','Vekst'],[['A','Lite','Lite','2 cm'],['B','Mye','Lite','4 cm'],['C','Lite','Mye','3 cm'],['D','Mye','Mye','9 cm']])},
  {id:'bt-test',level:3,title:'En test i familien',type:'open',
    q:'En voksen person ønsker å teste seg for en arvelig sykdom. Et søsken vil helst ikke vite noe om egen risiko. Hva kan testsvaret røpe, og hvordan kan begge hensyn ivaretas?',
    hint:'Vurder både retten til kunnskap og ønsket om å slippe informasjon.',
    why:'Søsken deler en del av arvestoffet. Et funn hos én kan derfor si noe om en mulig risiko hos den andre, uten å fastslå søskenets genotype. Personen kan ønske å planlegge framtiden. Søskenet kan ønske å unngå uro. De kan avtale på forhånd hva som skal deles og hvem som får vite det.'},
  {id:'bt-stam-etikk',level:3,title:'To kilder til stamceller',type:'open',
    q:'Et forskningsprosjekt trenger flere ulike celletyper. Sammenlign stamceller fra tidlige embryoer med blodstamceller fra voksne. Hvilket faglig og hvilket etisk spørsmål må avklares?',
    hint:'Hvilke celletyper skal brukes, og hvor kommer stamcellene fra?',
    why:'Embryonale stamceller kan utvikle seg til langt flere celletyper enn blodstamceller. Er målet bare blodceller, kan voksne stamceller være tilstrekkelige. Bruk av tidlige embryoer kan innebære at embryoet ødelegges. Det må vurderes mot forventet nytte, mulige alternativer og samtykke fra dem som donerer.'},
  {id:'bt-tolk',level:4,title:'Hvor treffsikker er testen?',type:'input',
    q:'En reklame sier «Testen fanger opp 90 % av dem som har tilstanden». Hvor stor prosentandel av dem med positiv test har faktisk tilstanden? Oppgi svaret som et helt prosenttall.',
    hint:'Alle med positiv test er i samme rad. Hvilke tall må legges sammen for å finne antallet i denne gruppen?',
    answers:['15','15 %','15,0','15,0 %'],unit:'%',
    why:'Av 9 + 51 = 60 personer med positiv test har 9 tilstanden. Det er 15 %. Reklamens 90 % er også riktig, siden 9 av 10 med tilstanden tester positivt. De to prosentene svarer på forskjellige spørsmål.',
    fig:dataTable('Fiktiv test av 1 000 personer',['Test','Har tilstanden','Har ikke tilstanden'],[['Positiv','9','51'],['Negativ','1','939']])}
];

export const topics=[{id:'biotek',title:'Bioteknologi',terms,lessons,questions}];
