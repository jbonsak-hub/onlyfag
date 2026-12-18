// The illustrations and the discrete generations below use fictitious populations.
const range=n=>Array.from({length:n},(_,i)=>i);
const svg=(w,h,label,s)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" style="width:100%;height:auto" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
const ar=(x,y,scale,content)=>`<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
const word=(x,y,t,size=16,c='var(--ink)')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${c}" font-weight="650">${t}</text>`;
function bark(dark,seed=27){
 let z=seed;
 const r=()=>((z=z*16807%2147483647)/2147483647);
 const pal=dark?['#615c53','#363b38','#736f5e','#252a2c','#8c907b']:['#ddd9bf','#a5a58e','#eeead4','#716f63','#bbb69f'];
 let s=`<rect width="600" height="238" fill="${pal[0]}"/>`;
 for(let i=0;i<225;i++){
   const x=r()*624-12,y=r()*260-58;
   s+=`<path d="M${x} ${y} l${r()*22-11} ${15+r()*24} l${r()*24-13} ${10+r()*38} l${r()*36-22} ${r()*57}" stroke="${pal[i%5]}" stroke-width="${r()**2*20+1}" opacity="${.15+r()*.64}" stroke-linecap="round" fill="none"/>`;
 }
 for(let i=0;i<470;i++){
  s+=`<ellipse cx="${r()*600}" cy="${r()*238}" rx="${r()*5+1}" ry="${r()*3+1}" fill="${pal[i%5]}" opacity=".7"/>`;
 }
 return s;
}
function moth(dark){
 const a=dark?'#403f3d':'#e7e2c9',b=dark?'#b2b29d':'#696453',c=dark?'#242321':'#ada994';
 const wing=`<path d="M2 -8Q15 -20 39 -16L36 -4Q33 10 19 13Q21 23 8 21L2 14Z" fill="${a}" stroke="${c}" stroke-width="1.4"/>
 <path d="M5 8Q23 9 36 -3M15 -12l4 4-4 3 7 3-2 6 7 2M28 -15l2 5-3 4 5 5M6 14l6-2 3 5" stroke="${b}" fill="none" stroke-width="2.1" opacity=".8"/>
 <path d="M3 -6L36 -11M5 -4L32 2M6 0L18 11M7 10L10 19" stroke="${c}" fill="none"/>
 <g fill="${b}">${[[12,-6],[25,-12],[12,1],[24,3],[14,17],[33,-7],[9,6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3"/>`).join('')}</g>`;
 return wing+`<g transform="scale(-1 1)">${wing}</g><path d="M0 -10q5 -12 10 -13M0 -10q-5 -12-10 -13" stroke="#35332a" fill="none"/><ellipse rx="4" ry="17" fill="${c}"/><ellipse cy="-5" rx="4" ry="8" fill="${a}"/><circle cy="-13" r="3.5" fill="#343129"/>`;
}
const textures=[bark(false),bark(true)];
function forest(p,dark,show){
 const n=Math.round(p*24);
 return svg(600,238,`24 målere, ${n} mørke og ${24-n} lyse på ${dark?'mørk':'lys'} bark`,textures[Number(dark)]+range(24).map(i=>{
 const d=(i*13+3)%24<n;
 return ar(36+i%6*103+9*Math.sin(i*3.2),29+Math.floor(i/6)*59+6*Math.cos(i*2.5),.87,`<g transform="rotate(${42*Math.sin(i*2.6+3)})">${show?`<ellipse rx="45" ry="31" fill="none" stroke="${d?'#172f56':'#fff'}" stroke-width="3"/>`:''}${moth(d)}</g>`);
 }).join(''));
}
function controls(labels,selected){
 return `<div class="ev-control">${labels.map((l,i)=>`<button aria-pressed="${selected===i}" data-ev="${i}">${l}</button>`).join('')}</div>`;
}
function mount(root,state,draw,act){
 root.classList.add('ev-box');
 function update(){
   const key=root.contains(document.activeElement)?document.activeElement.dataset.ev:null;
   root.innerHTML=draw(state);
   root.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>{act(state,+b.dataset.ev);update()});
   if(key!=null)root.querySelector('[data-ev="'+key+'"]')?.focus({preventScroll:true});
 }
 update();
}
function selection(root){
 mount(root,{dark:0,values:[.5],show:false},({dark,values,show})=>{
  const p=values.at(-1);
  return controls(['Lys bark','Mørk bark','Lik overlevelse'],dark)+
   '<div class="ev-forest">'+forest(p,dark===1,show)+'</div>'+
   `<div class="ev-line"><b>Generasjon ${values.length-1}</b><span>${Math.round(p*100)} % mørke</span></div><div class="ev-bar"><i style="width:${100*p}%"></i></div>
   <div class="ev-control"><button data-ev="3" class="primary">Neste generasjon</button><button data-ev="4">${show?'Skjul ringer':'Marker dyrene'}</button><button data-ev="5">Start på nytt</button></div>
   <p class="ev-note" aria-live="polite">${dark===2?'Begge fargene får like mange avkom i snitt.':(dark?'Mørke':'Lyse')+' målere får i snitt 50 % flere avkom på denne barken.'} De 24 dyrene viser andelene avrundet.</p>`;
 },(s,i)=>{
  if(i<3)s.dark=i;
  if(i===3){const p=s.values.at(-1),a=s.dark===1?1.5:1,b=s.dark===0?1.5:1;s.values.push(p*a/(p*a+(1-p)*b))}
  if(i===4)s.show=!s.show;
  if(i===5){s.values=[.5];s.show=false}
 });
}
function meadow(winter,late){
 const white=winter&&!late;
 const hare=(x,y,flip,snow)=>`<g transform="translate(${x} ${y}) scale(${flip} 1)">
 <ellipse cy="29" rx="66" ry="9" fill="#23393432"/>
 <g fill="${snow?'#f8f9fa':'#926445'}" stroke="${snow?'#9daeba':'#45372e'}" stroke-width="1.6">
 <circle cx="-44" cy="1" r="12"/><path d="M-36 23C-57 8-36-32-6-28S34-25 39 11L56 22Q59 29 47 28H29L17 19L4 21Q17 30 1 30H-37Z"/>
 <path d="M-31 17C-41-7-6-21 1 2Q4 14-20 20L0 24" fill="${snow?'#e6eef1':'#77513c'}"/>
 <path d="M23-26Q-9-67 4-73Q15-78 34-29M37-25Q14-81 29-80Q46-78 47-27"/>
 <path d="M18-12C14-38 49-44 58-20Q73-14 58-4Q36 6 18-5" />
 </g><path d="M24-37 6-67M39-37l-9-35" stroke="#d79a84" stroke-width="4" stroke-linecap="round"/>
 <circle cx="45" cy="-22" r="4" fill="#1b2528"/><circle cx="46" cy="-23" r="1.5" fill="white"/><circle cx="63" cy="-13" r="2.5" fill="#38322e"/></g>`;
 return svg(600,294,'To harer med ulikt tidspunkt for pelsskifte i det samme landskapet',`<defs><linearGradient id="evsky" x2="0" y2="1"><stop stop-color="#86b5cc"/><stop offset="1" stop-color="#f7f0d8"/></linearGradient></defs><rect width="600" height="294" fill="url(#evsky)"/><circle fill="#fff7cc" cx="438" cy="53" r="32"/>
 <path d="M0 108L70 34 166 118 274 18 388 121 515 70 600 96V225H0Z" fill="#7396a2"/>
 <path fill="#dfebea" d="M29 78 70 34 131 88 82 59 69 76 64 55ZM201 85 274 18 354 91 283 54 272 72 254 53Z"/>
 <path d="M0 110Q180 85 265 137T600 119V219H0Z" fill="#51786d"/>
 ${range(40).map(i=>ar(i*16,154+17*Math.sin(i*.25),.23+.49*Math.sin(i*4)**2,'<path d="M0-95L21-50H13L26-22H18L31 0H-31L-18-22H-26L-13-50H-21Z" fill="#2c554c"/>')).join('')}
 <path d="M0 145Q180 170 350 144T600 130V300H0Z" fill="${white?'#d2e1ea':'#a09b68'}"/>
 <path d="M0 198Q150 160 331 197T600 174V300H0Z" fill="${white?'#edf3f7':'#b5ab76'}"/>
 ${range(93).map(i=>ar((i*107)%600,166+(i*43)%120,1,white?'<path d="M0 0q12-5 28-2" stroke="#d6e4ee" stroke-width="3" fill="none"/>':'<path d="M-5-6L0 0 1-9 3-3 8-7" fill="none" stroke="#796d46" stroke-width="2"/>')).join('')}
 ${hare(145,212,1,winter)}${hare(457,212,-1,false)}
 ${[150,450].map((x,i)=>ar(x,267,1,`<rect x="-84" y="-16" width="168" height="31" rx="10" fill="#143930"/>`+word(0,5,i?'Senere pelsskifte':'Tidlig pelsskifte',15,'#fff'))).join('')}`);
}
function climate(root){
 mount(root,{i:1},({i})=>controls(['Tidlig høst','Oktober med snø','Oktober uten snø'],i)+meadow(i>0,i===2)+`<p class="ev-note">${['Begge har brun sommerpels. Den ene får hvit vinterpels tidligere enn den andre.','Med tidlig snøfall er haren som skifter først, best kamuflert.','Hvilken hare vil et rovdyr lettest få øye på nå? Tenk deg mange høster med sen snø.'][i]}</p>`,(s,i)=>s.i=i);
}
function stems(groups){
 return svg(520,240,'Antall frø per plante i to grupper',groups.map((v,i)=>ar(41+i*86,194,1,
  `<path d="M0 0V-147M0-50Q-41-46-35-80Q-9-80 0-50M0-35Q3-61 36-61Q39-34 0-35Z" fill="#75af63" stroke="#38765b" stroke-width="3"/>`+
  range(v).map(k=>ar(0,-74-k*9,k%2?1:-1,`<ellipse transform="rotate(-45 10 -10)" cx="10" cy="-10" rx="14" ry="7" stroke="#aa6c22" fill="#f2c34a"/>`)).join('')+word(0,26,v,20))).join(''));
}
function breeding(root){
 mount(root,{i:0},({i})=>controls(['Start','Avl','Tørke'],i)+stems([4,9,5,8,6,7])+`<div class="ev-note">${['Seks planter med ulikt antall frø. Velg avl eller tørke og sammenlign utvalget.','Dyrkeren sår bare frø fra plantene med 8 og 9 frø. Hva må være arvelig for at dette skal virke over tid?','Bare plantene med 4, 5 og 6 frø overlever tørken og får modne frø. Hva avgjør utvalget her?'][i]}</div>`+
 (i?`<p class="ev-em">${i===1?'Dyrkeren velger foreldre':'Miljøet påvirker hvem som får avkom'}</p>`:''),(s,i)=>s.i=i);
}
const table=(title,columns,rows)=>root=>{
 root.classList.add('ev-box');root.innerHTML=`<table class="ev-data"><caption>${title}</caption><thead><tr>${columns.map(c=>'<th>'+c+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table>`;
};
const patch=root=>{root.classList.add('ev-box');root.innerHTML='<div class="ev-forest">'+forest(.5,false,false)+'</div><p class="ev-note">På stammen sitter det like mange av hver farge.</p>'};
const lessons=[
 {title:'Naturlig utvalg',lead:'Hvorfor kan mørke sommerfugler bli vanligere uten at én eneste sommerfugl skifter farge?',facts:[
 ['Variasjon','Individene i en populasjon er ulike. Mutasjoner kan gi nye genvarianter. Kjønnet formering blander variantene på nye måter.'],
 ['Utvalg','Målere er sommerfugler. Fugler finner lettere målere som skiller seg ut mot barken. De best kamuflerte får i snitt flere avkom.'],
 ['Arv over tid','Når fargen går i arv, kan fordelingen endre seg fra generasjon til generasjon. Det er evolusjon ved naturlig utvalg. I modellen arver avkommet samme farge som forelderen.']
 ],model:selection},
 {title:'Når klimaet endres',lead:'En hare kan skifte pels i løpet av en høst. En bestand kan endre seg gjennom mange høster.',facts:[
 ['Tilpasning','Hvis tidspunktet for pelsskiftet er delvis arvelig, kan naturlig utvalg over tid favorisere harer som skifter senere.'],
 ['Utbredelse','Når snøen blir liggende kortere, kan områder lenger nord eller høyere i fjellet passe bedre. Arten må også kunne komme seg dit.'],
 ['Biologisk mangfold','Bestander kan bli mindre eller forsvinne lokalt hvis miljøet endrer seg raskere enn de kan tilpasse seg eller flytte.']
 ],model:climate},
 {title:'Avl og formering',lead:'Hvilke planter skal gi frø til neste års avling? Svaret avhenger av hvem som velger.',facts:[
 ['Kunstig utvalg','Mennesker velger hvilke individer som får formere seg. Avl virker over tid hvis forskjellene er arvelige.'],
 ['Kjønnet formering','Når kjønnsceller smelter sammen, får avkommet en ny kombinasjon av genvarianter.'],
 ['Ukjønnet formering','Én forelder er nok. En stikling er genetisk nesten lik morplanten. Det er effektivt, men liten variasjon kan gjøre en hel avling sårbar.']
 ],model:breeding}
];

const terms=[
 ['Populasjon','Individer av samme art i et område som kan få avkom med hverandre.'],
 ['Genetisk variasjon','Forskjeller i arvestoff mellom individer i en populasjon.'],
 ['Evolusjon','Endring i populasjonens arvelige sammensetning over generasjoner.'],
 ['Naturlig utvalg','Individer med bestemte arvelige egenskaper får i snitt flere avkom enn andre i samme miljø.'],
 ['Tilpasning','Arvelig trekk som har blitt vanligere ved naturlig utvalg fordi det gir en fordel i et bestemt miljø.'],
 ['Kunstig utvalg','Mennesker velger hvilke individer som får formere seg, for eksempel ved avl.'],
 ['Kjønnet formering','Formering der kjønnsceller smelter sammen og kombinerer arvestoff.'],
 ['Ukjønnet formering','Formering uten sammensmelting av kjønnsceller. Avkommet er vanligvis genetisk nesten likt forelderen.'],
 ['Kamuflasje','Egenskaper som gjør det vanskeligere å oppdage en organisme i omgivelsene.'],
 ['Signalfarge','Iøynefallende farge som formidler informasjon, for eksempel en advarsel til rovdyr.'],
 ['Antibiotikaresistens','Evnen bakterier kan ha til å tåle antibiotika som vanligvis hemmer eller dreper dem.'],
 ['Biologisk mangfold','Variasjon innenfor arter, mellom arter og mellom økosystemer.']
];
const birds=table('To grupper i samme hekkesesong',['Nebb','Voksne','Avkom som selv får unger'],[['Smalt',20,42],['Kraftig',10,31]]);
const mothData=table('Registrerte målere på samme sted',['År','Lyse','Mørke'],[['2010',80,20],['2020',90,60],['2030',140,60]]);
const questions=[
 {id:'ev-bark',title:'På trestammen',type:'mc',level:1,fig:patch,
 q:'En fugl jakter ved hjelp av synet. Hvilken forutsigelse passer best med det du ser?',
 options:['De lyse målerne har størst sjanse til å slippe unna.','De mørke målerne er så få at fuglen overser dem.','Begge fargene blir tatt like ofte fordi det er like mange av hver.'],
 hint:'Hvilke dyr var lettest å finne ved første øyekast?',why:'De lyse målerne ligner mer på barken. Hvis kamuflasjen virker, finner fuglene en mindre andel av de lyse.'},
 {id:'ev-begrep',title:'Fire forklaringer',level:1,type:'match',q:'Koble hver observasjon til begrepet den illustrerer best.',
 pairs:[['Noen biller har et annet allel enn resten.','Genetisk variasjon'],['To kjønnsceller møtes.','Kjønnet formering'],['Dyrkeren velger planter med store bær.','Kunstig utvalg'],['Godt skjulte biller får flest avkom på grunn av en arvelig farge.','Naturlig utvalg']],
 hint:'Se etter hvem som avgjør hvilke individer som får avkom.',why:'Genetisk variasjon gir utvalget noe å virke på. Ved avl velger mennesker. Ved naturlig utvalg er det forhold i miljøet som gir forskjeller i antall avkom.'},
 {id:'ev-klon',title:'Jordbæråkeren',level:1,type:'multi',q:'En dyrker lager nye planter med utløpere fra én jordbærplante. Hvilke to påstander stemmer?',
 options:['Dette er ukjønnet formering.','Plantene kan være sårbare for den samme sykdommen.','Hver plante får en ny blanding av arvestoff fra to foreldre.','Plantene må bli like store uansett vekstvilkår.'],n:2,
 hint:'En utløper vokser ut fra morplanten uten befruktning.',why:'Utløperne dannes ved vanlig celledeling. De nye plantene får nesten samme arvestoff, men ulik tilgang til lys og vann kan gi ulik vekst.'},
 {id:'ev-hare',title:'Én hare, to årstider',level:1,type:'mc',
 fig:r=>{r.innerHTML=meadow(true,true)},
 q:'En hare får hvit vinterpels i oktober. Hva må du undersøke for å finne ut om tidspunktet for pelsskifte er i ferd med å utvikle seg ved naturlig utvalg?',
 options:['Om tidspunktet er arvelig og påvirker hvor mange avkom harene får.','Om samme hare også skiftet pels i fjor.','Om snøen kommer før eller etter pelsskiftet ett bestemt år.'],
 hint:'Skill et sesongskifte hos ett dyr fra en endring i en hel bestand.',why:'En sesongendring hos ett individ er ikke i seg selv evolusjon. Følg arvelige forskjeller og antall avkom gjennom flere generasjoner.'},
 {id:'ev-historie',title:'En øy blir mørkere',level:2,type:'order',q:'En billebestand har arvelig fargevariasjon. Ordne hendelsene fra vulkanutbruddet til virkningen etter flere generasjoner.',
 items:['Mørk lava dekker den lyse bakken.','Fuglene ser de lyse billene lettere og spiser flere av dem.','Flere mørke biller overlever til paring.','Avkommet arver fargevarianter fra de overlevende.','Andelen mørke biller stiger over flere generasjoner.'],
 hint:'Start med miljøet og avslutt med en endring i bestanden.',why:'Både lyse og mørke biller fantes før utbruddet. Utvalget endret hvilke varianter som ble ført videre oftest.'},
 {id:'ev-andel',title:'Et større utvalg',level:2,type:'input',fig:mothData,
 q:'Hvor stor prosentandel av målerne var mørke i 2020?',answers:['40'],unit:'%',hint:'Finn først det totale antallet målere i 2020.',why:'Det var 60 mørke blant 150 målere. Andelen var 60 / 150 = 0,40, altså 40 %.'},
 {id:'ev-nebb',title:'Hvilket nebb har en fordel?',level:2,type:'mc',fig:birds,
 q:'Hvilken gruppe fikk flest avkom per voksen som selv endte med å få unger?',
 options:['Kraftig nebb','Smalt nebb','Gruppene kom likt ut'],hint:'Gruppene startet med ulikt antall voksne.',why:'Kraftig nebb ga 31 / 10 = 3,1 per voksen. Smalt nebb ga 42 / 20 = 2,1. Dersom forskjellen skyldes arvelig nebbform og gjentar seg, kan kraftige nebb bli vanligere.'},
 {id:'ev-medisin',title:'Hvem ble motstandsdyktig?',level:2,type:'mc',
 q:'En elev sier «Etter antibiotikakuren ble kroppen min resistent». Hvilken rettelse er mest presis?',
 options:['Bakterier kan være resistente. De som tåler antibiotika, kan bli en større andel av bakteriepopulasjonen.','Kroppscellene lærer å produsere antibiotika slik at bakteriene blir vant til det.','Alle bakteriene får akkurat den mutasjonen de trenger når de møter antibiotika.'],
 hint:'Hvilke organismer utsettes for utvalg?',why:'Antibiotika kan påvirke hvilke bakterier som overlever og formerer seg. En arvelig forskjell i motstandskraft kan derfor endre sammensetningen av populasjonen.'},
 {id:'ev-avl',title:'Store frøavlinger',level:2,type:'open',fig:r=>{r.innerHTML=stems([4,9,5,8,6,7])},
 q:'Tallene viser antall frø per plante. Du velger de to med flest frø til videre avl. Hvorfor kan neste generasjon likevel få færre frø i snitt?',
 hint:'Hva hvis de to største plantene sto på den beste jorda?',why:'Plantene med 9 og 8 frø kan ha fått mer lys eller næring. En fordel som bare skyldes vekststedet, arves ikke. Sammenlign mange avkom fra utvalgte og tilfeldig valgte foreldre under like forhold.'},
 {id:'ev-farge',title:'Usynlig eller iøynefallende?',level:3,type:'open',
 q:'To insektarter blir spist av samme fugleart. Den ene ligner et blad. Den andre smaker vondt og er knallgul. Bruk Darwins teori til å forklare begge fargene.',
 hint:'Fuglen må først oppdage insektet og så velge om den vil spise det.',
 why:'Tidligere generasjoner hadde arvelig fargevariasjon. Bladlignende insekter ble oftere oversett. Fugler som hadde smakt et vondt insekt, kunne lære å unngå det gule varselet. I hver art fikk de best beskyttede i snitt flere avkom, som kunne arve trekket. Slik kan både kamuflasje og signalfarger bli vanligere.'},
 {id:'ev-tall',title:'En påstand om tre år',level:3,type:'multi',fig:mothData,
 q:'Du får se tre tellinger. Hvilke konklusjoner kan du forsvare med tallene alene?',
 options:['Andelen mørke målere var størst i 2020.','Fra 2020 til 2030 sank andelen mørke selv om antallet var uendret.','Barken ble helt sikkert mørkere fra 2010 til 2020.','Tallene beviser at de lyse målerne i 2010 fikk en mutasjon.'],n:2,
 hint:'Sammenlign andeler. Hvilke mulige årsaker er faktisk målt?',why:'Andelen mørke var 20 %, 40 % og 30 %. Tallene sier ingenting direkte om bark, mutasjoner, innvandring eller hvor mange avkom hvert individ fikk.'},
 {id:'ev-fjell',title:'Når fjellet tar slutt',level:3,type:'open',
 fig:table('Areal med passende temperatur på et fjell',['Høyde','Nå','Varmere klima'],[['600–900 m','42 km²','0 km²'],['900–1200 m','17 km²','12 km²'],['Over 1200 m','0 km²','5 km²']]),
 q:'En planteart kan spre frø oppover fjellsiden. Kan den da trygt fortsette å leve på fjellet? Bruk tallene og forklar to ulike utfordringer.',
 hint:'Sammenlign samlet areal. Er temperatur alt som betyr noe for planten?',
 why:'Egnet areal ut fra temperatur faller fra 59 til 17 km². Det kan bli plass til færre planter, og små bestander kan miste genetisk variasjon. Høyere opp kan også jordsmonn, vann eller pollinerende insekter mangle. Færre arter lokalt kan redusere det biologiske mangfoldet.'},
 {id:'ev-nytt',title:'Variasjon uten en ny mutasjon',level:3,type:'open',q:'Tenk deg at alle nye mutasjoner uteblir i ti generasjoner. Kan en bestand likevel utvikle seg? Forklar både hva som fortsatt er mulig, og hva som blir begrenset.',
 hint:'Hvilken variasjon fantes før de ti generasjonene begynte?',why:'Ja. Kjønnet formering gir nye kombinasjoner av eksisterende genvarianter. Naturlig utvalg kan endre hvor vanlige variantene er. Mutasjoner er en kilde til nye varianter, så uten dem og uten tilførsel utenfra begrenses hvilke nye egenskaper som kan oppstå.'},
 {id:'ev-utfordring',title:'Tilfeldig eller tilpasset?',level:4,type:'open',
 fig:table('Andel mørke individer i like miljøer',['Bestand','Start','Etter 8 generasjoner'],[['A · 10 dyr','50 %','90 %'],['B · 10 dyr','50 %','10 %'],['C · 1 000 dyr','50 %','51 %']]),
 q:'Begge farger gir samme sjanse til å overleve og få avkom. Bruk myntkast som modell for å forklare hvorfor to små bestander kan ende så ulikt. Hvordan ville du testet forklaringen?',
 hint:'Sammenlign variasjonen i andelen kron etter 10 og 1 000 kast. Gjenta mange ganger.',
 why:'Kast en mynt én gang per avkom i første generasjon. Kron betyr mørk. I små utvalg svinger andelen mye ved ren tilfeldighet. For senere generasjoner kan du trekke lapper med tilbakelegging i fordelingen fra forrige runde. Gjenta med små og store bestander. Slike tilfeldige endringer i hvor vanlige genvarianter er, kalles genetisk drift.'}
];
// A fictional pigment model. Only one codon from each allele is shown.
function wingCard(pair,lit,mode='model'){
 const normal=pair.replaceAll('p','').length;
 const cards=[...pair].map((a,i)=>{
   const stop=a==='p';
   const short=mode==='code';
   return `<div class="ev-copy"><b>Allel ${a}</b><div class="ev-dna">${stop?'TGA':'TGG'}</div>
   ${short?'':`<div class="ev-rna">${stop?'UGA':'UGG'}</div>
   ${svg(160,55,stop?'Kort kjede':'Hel kjede',range(stop?3:8).map((k)=>`<circle cx="${15+18*k}" cy="${28-10*Math.sin(1.3*k)}" r="10" stroke-width="2" stroke="var(--surface)" fill="${['#318f84','#4972ab','#d58043'][k%3]}"/>`).join(''))}
   <span>${stop?'Tidlig stopp':'Aktivt enzym'}</span>`}</div>`
 }).join('');
 const scene=(d,x)=>ar(x,75,1.28,moth(d));
 return `<div class="ev-chain"><div class="ev-axis"><b>Genvariant</b><div>Kodende DNA</div>${mode==='code'?'':'<div>mRNA</div><span>Aminosyrekjede</span>'}</div>${cards}</div>
 ${mode==='code'?'<p class="ev-note">Utsnitt av samme gen. UGG gir tryptofan. UGA er stopp.</p>':
 '<div class="ev-backdrop">'+svg(580,145,'Modell av '+(normal?'mørk':'lys')+' måler på '+(lit?'lys':'mørk')+' bark',textures[lit?0:1]+scene(!!normal,150)+ar(422,73,1,'<rect x="-113" y="-38" width="226" height="76" rx="13" fill="#fffcf0"/>'+word(0,-5,pair+' · '+(normal?'Mørke':'Lyse')+' vinger',19,'#183531')+word(0,21,normal?'Mørkt pigment':'Uten mørkt pigment',16,'#455854')))+'</div>'}`;
}
function pigment(root){
 mount(root,{i:1,light:1},({i,light})=>`<div class="ev-control">${['PP','Pp','pp'].map((p,n)=>`<button data-ev="${n}" aria-pressed="${n===i}">${p}</button>`).join('')}<button data-ev="3">Bytt bark</button></div>`+
 wingCard(['PP','Pp','pp'][i],light)+`<p class="ev-note">Utsnitt av et tenkt gen. Sammenlign de tre genotypene på begge bakgrunnene.</p>`,(s,i)=>{if(i===3)s.light=1-s.light;else s.i=i});
}
lessons.push({title:'Fra gen til farge',lead:'Hos en tenkt sommerfugl lager et enzym mørkt pigment. Hva skal til for å få lyse vinger?',facts:[
 ['Fra base til enzym','Vi ser på ett kodon midt i genet. Hos P gir UGG aminosyren tryptofan. Hos p gir UGA tidlig stopp. Da virker ikke enzymet.'],
 ['Fra enzym til farge','Ett P er nok til å lage pigment. Derfor har PP og Pp samme farge selv om de har ulik genotype.'],
 ['Fra farge til overlevelse','Bytt bark. Omgivelsene endrer hvor godt vingene skjules. DNA-et i sommerfuglen er det samme.']
],model:pigment});
questions.splice(questions.length-1,0,
 {id:'ev-spor-kode',level:3,title:'Vingefarge 1 · Spor i genet',type:'mc',fig:r=>{r.innerHTML=wingCard('Pp',1,'code')},
 q:'Et enzym lager mørkt pigment hos en tenkt sommerfugl. Se på ett kodon midt i genet. Hva vil skje med kjeden som lages fra p, sammenlignet med P?',
 options:['Kjeden blir kortere fordi ribosomet møter et stoppkodon tidligere.','Kjeden blir like lang, med en annen aminosyre på dette stedet.','Alle kodonene etter basebyttet forskyves med én plass.'],
 hint:'Figuren viser kodende DNA. Skriv de to kodonene med RNA-baser.',
 why:'TGG svarer til UGG i mRNA, mens TGA svarer til UGA. UGA signaliserer stopp. Det er et basebytte, så leserammen er uendret.'},
 {id:'ev-spor-arv',level:3,title:'Vingefarge 2 · De mørke foreldrene',type:'input',unit:'%',answers:['25'],
 fig:r=>{r.innerHTML=svg(540,168,'To mørke foreldre og ett lyst avkom',ar(270,14,1,'<path d="M-132 26H132M0 26V94" stroke="var(--muted)" stroke-width="2"/>')+ar(138,40,1.24,moth(true))+ar(402,40,1.24,moth(true))+ar(270,112,1.12,moth(false))+word(270,161,'Lyst avkom'))},
 q:'Hos en sommerfugl er ett P nok til å lage mørkt pigment. Bare pp gir lyse vinger. To mørke foreldre har fått et lyst avkom. Hvor mange prosent er sjansen for at også det neste avkommet blir lyst? Se bort fra nye mutasjoner.',
 hint:'Hvilket allel må hver av foreldrene ha bidratt med til det lyse avkommet?',
 why:'Begge har gitt videre p, men har selv mørke vinger. Begge må være Pp. Pp × Pp gir PP, Pp, Pp eller pp med like stor sannsynlighet. Hvert nytt avkom har 25 % sjanse for pp.'},
 {id:'ev-spor-samtale',level:3,title:'Vingefarge 3 · Forklar sammenhengen',type:'open',fig:pigment,
 q:'Hold en kort fagsamtale om modellen. Hvordan kan ett basebytte gi lyse vinger, og hvorfor kan allelet for lyse vinger bli værende i en bestand på mørk bark? Bruk figuren mens du forklarer.',
 hint:'Bytt mellom Pp og pp. Kan fuglene skille PP fra Pp? Bytt også bark.',
 why:'Ved basebyttet blir UGG til UGA i mRNA. Ribosomet stopper tidlig. Det korte proteinet virker ikke som pigmentenzym. Bare pp mangler aktivt enzym og får lys farge. På mørk bark kan fugler lettere se lyse individer. Hvis de får færre avkom, kan p bli sjeldnere. Pp er like mørke som PP og kan føre p videre. På lys bark kan fordelen snu.'}
);
export const topics=[{id:'evolusjon',title:'Evolusjon',lessons,terms,questions}];
