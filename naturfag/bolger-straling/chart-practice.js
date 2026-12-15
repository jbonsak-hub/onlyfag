import {elements} from '../../assets/periodic-table/elements.js';
import {nuclideChartFigure} from './nuclide-chart-figure.js?v=20261215-bank';

// Ground-state snapshot from the full nuklidekart, ordered by Z and then by N = 118…134.
const leadRegion = [
  [85,'At','pppppppppaaaaaaaa'],
  [84,'Po','ppppppaaaaaaaaaaa'],
  [83,'Bi','ppppppppamammmmmm'],
  [82,'Pb','ppppapsssmmmmmmmm'],
  [81,'Tl','ppppsmsmmmmmmmmmm'],
  [80,'Hg','sssssmsmmmmm?mmmm'],
  [79,'Au','smmmmmmmmmmmmm...']
];
const colors = {s:'#32468d',m:'#38c875',p:'#38b8e5',a:'#f3c743','?':'#979eaa'};

function leadChart(firstN,lastN,size) {
  const firstZ=85, left=45, top=12, cell=33, width=left+(lastN-firstN+1)*cell+10;
  const bottom=top+leadRegion.length*cell;
  const nuclei=leadRegion.map(([z,symbol,row])=>{
    const y=top+(firstZ-z)*cell;
    const tiles=[...row.slice(firstN-118,lastN-117)].map((mode,index)=>{
      if(mode==='.')return '';
      const x=left+index*cell, mass=z+firstN+index, ink=mode==='s'?'#fff':'#07090c';
      return `<g fill="${ink}"><rect x="${x+1}" y="${y+1}" width="${cell-2}" height="${cell-2}" rx="2" fill="${colors[mode]}"/>
        <text x="${x+cell/2}" y="${y+13}" font-size="13.5" font-weight="650">${mass}</text>
        <text x="${x+cell/2}" y="${y+27}" font-size="15" font-weight="700">${symbol}</text></g>`;
    }).join('');
    return `${tiles}<text x="33" y="${y+cell/2+4}" font-size="13" fill="var(--muted)">${z}</text>`;
  }).join('');
  const ticks=Array.from({length:lastN-firstN+1},(_,index)=>
    `<text x="${left+(index+.5)*cell}" y="${bottom+17}" font-size="13" fill="var(--muted)">${firstN+index}</text>`).join('');
  return `<svg class="q-lead-grid-${size}" viewBox="0 0 ${width} ${bottom+44}" role="img" aria-labelledby="q-lead-title-${size} q-lead-description-${size}">
      <title id="q-lead-title-${size}">Nuklidekartet rundt bly</title>
      <desc id="q-lead-description-${size}">Nøytrontallet øker mot høyre fra ${firstN} til ${lastN}. Radene ovenfra er astat (85 protoner), polonium (84), vismut (83), bly (82), tallium (81), kvikksølv (80) og gull (79). På blyraden er Pb-${firstN+82} til Pb-203 lyseblå, Pb-204 gul, Pb-205 lyseblå, Pb-206 til Pb-208 mørkeblå og Pb-209 til Pb-${lastN+82} grønne.</desc>
      <g font-family="system-ui,sans-serif" text-anchor="middle" fill="var(--ink)">
        <text x="15" y="${(top+bottom)/2}" font-size="14" font-weight="700" transform="rotate(-90 15 ${(top+bottom)/2})">Protontall</text>
        ${nuclei}${ticks}
        <text x="${(left+width)/2}" y="${bottom+38}" font-size="14" font-weight="700">Nøytrontall</text>
      </g>
    </svg>`;
}

const modes = [
  ['stable','Stabil'],['alpha','Alfa'],['beta-minus','Beta minus'],['beta-plus','Beta pluss']
];
const leadRows = [
  {mass:201, mode:'beta-plus', daughterMass:201, daughterNames:['Tl','tallium','thallium']},
  {mass:204, mode:'alpha', daughterMass:200, daughterNames:['Hg','kvikksølv']},
  {mass:208, mode:'stable'},
  {mass:209, mode:'beta-minus', daughterMass:209, daughterNames:['Bi','vismut']}
];

const leadForm=`<form class="q-chart-practice" data-chart-practice="lead" autocomplete="off">
  <label for="q-lead-colors"><strong>a)</strong> Hva betyr de ulike fargene i dette utsnittet av nuklidekartet?</label>
  <textarea class="q-open" id="q-lead-colors" name="colors" rows="2"></textarea>
  <p><strong>b)</strong> Velg henfallstype ut fra fargen i kartet, og skriv hvilken datterkjerne du får. Er kjernen stabil, kan du la datterfeltet stå tomt.</p>
  <table class="q-matrix-table q-chart-table" aria-label="Henfallstyper og datterkjerner">
    <thead><tr><th scope="col">Isotop</th><th scope="col">Henfallstype</th><th scope="col">Datterkjerne</th></tr></thead>
    <tbody>${leadRows.map(({mass})=>`<tr><th scope="row">Pb-${mass}</th><td>
      <select aria-label="Henfallstype for Pb-${mass}" name="mode-${mass}"><option value="">Velg</option>${modes.map(([mode,label])=>`<option value="${mode}">${label}</option>`).join('')}</select>
    </td><td><input type="text" aria-label="Datterkjerne for Pb-${mass}" name="daughter-${mass}" spellcheck="false"></td></tr>`).join('')}</tbody>
  </table>
  <div class="q-chart-check"><button type="submit">Sjekk</button><p role="status"></p></div>
</form>`;

const uraniumForm=`<form class="q-chart-practice" data-chart-practice="uranium" autocomplete="off">
  <label for="q-uranium-end"><strong>a)</strong> Hvilken stabil isotop ender kjeden i?</label>
  <input id="q-uranium-end" type="text" name="endpoint" spellcheck="false">
  <fieldset>
    <legend><strong>b)</strong> Hvor mange henfall av hver type skjer på veien?</legend>
    <div class="q-chart-counts">
      <label>Alfahenfall<input name="alpha" type="text" inputmode="numeric"></label>
      <label>Beta minus-henfall<input name="beta" type="text" inputmode="numeric"></label>
    </div>
  </fieldset>
  <div class="q-chart-check"><button type="submit">Sjekk</button><p role="status"></p></div>
</form>`;

const normalized = value => value.normalize('NFKC').toLocaleLowerCase('nb-NO').replace(/[\s‐‑–—−-]/g,'');
const matchesNuclide = (value,mass,names) => names.some(name=>{
  const symbol=normalized(name);
  return value===`${symbol}${mass}`||value===`${mass}${symbol}`;
});

function checkLead(values) {
  const completed=values.colors.trim()&&leadRows.every(({mass})=>{
    const mode=values[`mode-${mass}`];
    return mode&&(mode==='stable'||values[`daughter-${mass}`].trim());
  });
  if(!completed)return {message:'Svar på del a, og fyll ut radene før du sjekker.'};

  let correctRows=0;
  const invalid=[];
  for(const {mass,mode,daughterMass,daughterNames} of leadRows){
    const modeName=`mode-${mass}`, daughterName=`daughter-${mass}`;
    const modeCorrect=values[modeName]===mode;
    const daughter=normalized(values[daughterName]);
    const daughterCorrect=daughterNames
      ? matchesNuclide(daughter,daughterMass,daughterNames)
      : ['', 'ingen','ingendatterkjerne','stabil'].includes(daughter);
    if(!modeCorrect)invalid.push(modeName);
    if(!daughterCorrect)invalid.push(daughterName);
    if(modeCorrect&&daughterCorrect)correctRows++;
  }
  const correct=invalid.length===0;
  const message=correct?'Alle radene stemmer. Sammenlign svaret på a med forklaringen.':`${correctRows} av ${leadRows.length} rader er riktige.`;
  return {correct,invalid,message};
}

function checkChain(values,{mass,names,alpha,beta}) {
  if(Object.values(values).some(value=>!value.trim()))return {message:'Fyll ut alle tre feltene før du sjekker.'};
  const valid={
    endpoint:matchesNuclide(normalized(values.endpoint),mass,names),
    alpha:Number(values.alpha)===alpha,
    beta:Number(values.beta)===beta
  };
  const invalid=Object.keys(valid).filter(field=>!valid[field]);
  const correct=invalid.length===0;
  return {correct,invalid,message:correct?'Riktig!':`${3-invalid.length} av 3 svar er riktige.`};
}

function mountChartPractice(root,{draft,onDraft,onCheck}={},check=checkLead) {
  const form=root.querySelector('[data-chart-practice]');
  const status=form.querySelector('[role="status"]');
  const fields=[...form.elements].filter(field=>field.name);
  const values=()=>Object.fromEntries(fields.map(field=>[field.name,field.value]));
  for(const field of fields)field.value=draft?.[field.name]??'';
  const onInput=event=>{
    event.target.removeAttribute('aria-invalid');
    status.textContent='';
    onDraft?.(values());
  };
  const onSubmit=event=>{
    event.preventDefault();
    const {correct,invalid,message}=check(values());
    status.textContent=message;
    if(!invalid)return;
    for(const field of fields){
      if(invalid.includes(field.name))field.setAttribute('aria-invalid','true');
      else field.removeAttribute('aria-invalid');
    }
    onCheck?.(correct);
  };
  form.addEventListener('input',onInput);
  form.addEventListener('submit',onSubmit);
  return ()=>{
    form.removeEventListener('input',onInput);
    form.removeEventListener('submit',onSubmit);
  };
}

export const leadQuestion={
  id:'ra-q5',type:'reaction',level:'Bruk',figure:`<div class="q-lead-grid">${leadChart(118,134,'wide')}${leadChart(119,128,'narrow')}</div>`,reaction:leadForm,mountFigure:mountChartPractice,
  prompt:'Bruk det fargelagte utsnittet av nuklidekartet til å undersøke blyisotopene.',
  hint:'Bruk protontallet til å finne grunnstoffet til datterkjernen. Legg sammen protontallet og nøytrontallet for å få massetallet.',
  answer:`<div><p><strong>a)</strong> Mørkeblå ruter viser stabile kjerner, gule viser alfa og grønne viser beta minus. I lyseblå ruter blir et proton til et nøytron, som ved beta pluss. Grått betyr andre henfall eller manglende data.</p>
    <p>Ved beta pluss får kjernen ett proton mindre og ett nøytron mer. Derfor blir Pb-201 til Tl-201, med samme massetall.</p>
    <p>Pb-204 er markert med mulig alfahenfall til Hg-200. Henfallet er ennå ikke observert. Forsøk har gitt en nedre grense for halveringstiden. <a href="https://doi.org/10.1140/epja/i2013-13050-7" target="_blank" rel="noopener">Beeman mfl.</a></p></div>
    <div><table class="q-matrix-table q-chart-table"><caption>b) Henfall og datterkjerner</caption><thead><tr><th scope="col">Isotop</th><th scope="col">Henfallstype</th><th scope="col">Datterkjerne</th></tr></thead>
    <tbody><tr><th scope="row">Pb-201</th><td>Beta pluss</td><td>Tl-201</td></tr><tr><th scope="row">Pb-204</th><td>Mulig alfa</td><td>Hg-200</td></tr><tr><th scope="row">Pb-208</th><td>Stabil</td><td>Ingen</td></tr><tr><th scope="row">Pb-209</th><td>Beta minus</td><td>Bi-209</td></tr></tbody></table></div>`
};

const chainExercise={
  id:'ra-q14',type:'reaction',level:'Utfordring',reaction:uraniumForm
};

const mountChain=key=>(root,options)=>mountChartPractice(root,options,values=>checkChain(values,key));

export const uraniumQuestion={
  ...chainExercise,figure:nuclideChartFigure('uranium'),
  mountFigure:mountChain({mass:206,names:['Pb','bly'],alpha:8,beta:6}),
  prompt:'Søk opp U-238, og slå på «Kjede». Følg hovedkjeden helt til den ender.',
  answer:'<p><strong>a)</strong> Hovedkjeden ender i stabilt <strong>bly-206 (Pb-206)</strong>.</p><p><strong>b)</strong> Det skjer <strong>åtte alfahenfall</strong> og <strong>seks beta minus-henfall</strong>. Massetallet minker fra 238 til 206. Hvert alfahenfall reduserer massetallet med 4, så vi får (238 − 206) / 4 = 8. Åtte alfahenfall senker protontallet fra 92 til 76. Seks beta minus-henfall øker det til 82.</p>'
};

// For these main chains only α and β⁻ change the proton or mass number.
function chain(source,endpoint,context,note='') {
  const [start,initialMass]=source.split('-');
  const [end,finalMass]=endpoint.split('-');
  const initial=elements.find(e=>e.symbol===start);
  const product=elements.find(e=>e.symbol===end);
  const mass=Number(finalMass);
  const alpha=(Number(initialMass)-mass)/4;
  const beta=product.z-initial.z+2*alpha;
  const names=[end,product.name];
  if(end==='Tl')names.push('tallium');
  if(end==='Ru')names.push('rutenium');
  const explanation=alpha
    ? `Hvert alfahenfall fjerner fire nukleoner. Det gir (${initialMass} − ${mass}) / 4 = ${alpha} alfahenfall. Protontallet går ned med to for hvert alfahenfall og opp med én for hvert beta minus-henfall. Vi får ${initial.z} − 2 · ${alpha} + ${beta} = ${product.z}.`
    : `Massetallet er fortsatt ${mass}, så det har ikke skjedd noe alfahenfall. Protontallet øker med én for hvert beta minus-henfall. Det gir ${product.z} − ${initial.z} = ${beta} beta minus-henfall.`;
  return {
    ...chainExercise,figure:nuclideChartFigure(source),
    mountFigure:mountChain({mass,names,alpha,beta}),
    prompt:`<p>${context.replace(source,`<strong>${source}</strong>`)}</p><p>Velg isotopen i kartet, slå på «Kjede» og følg hovedkjeden til den ender.</p>`,
    answer:`<p><strong>a)</strong> Kjeden ender i <strong>${product.name}-${mass} (${endpoint})</strong>.</p>
      <p><strong>b)</strong> <strong>${alpha} alfahenfall</strong> og <strong>${beta} beta minus-henfall</strong>.</p>
      <p>${explanation}</p>${note?`<p>${note}</p>`:''}`
  };
}

export const chainVariants=[
  chain('Ra-223','Pb-207','Ra-223 brukes i behandling av prostatakreft som har spredt seg til skjelettet.'),
  chain('Rn-222','Pb-206','Radongass med isotopen Rn-222 kan sive opp fra bakken og inn i en kjeller.'),
  chain('Sr-90','Zr-90','Etter en atomulykke kan Sr-90 havne i melk og tas opp i skjelettet på samme måte som kalsium.'),
  chain('Th-232','Pb-208','I eldre gasslykter brukte man glødenett med thorium. Nesten alt naturlig thorium er Th-232.'),
  chain('Pb-210','Pb-206','Med Pb-210 kan forskere datere lag av slam på bunnen av en innsjø.'),
  chain('Ra-226','Pb-206','Selvlysende visere på gamle armbåndsur kan inneholde Ra-226.'),
  chain('U-235','Pb-207','U-235 brukes i kjernekraftverk. Her følger vi det naturlige henfallet i berggrunnen.'),
  chain('Am-241','Tl-205','En ioniserende røykvarsler inneholder litt Am-241.',
    'Kjeden fortsetter forbi Bi-209, selv om halveringstiden er omtrent 2 · 10<sup>19</sup> år. Det er over en milliard ganger universets alder.'),
  chain('Mo-99','Ru-99','Sykehus bruker Mo-99 til å lage et sporstoff som gir bilder av skjelettet.',
    'Sporstoffet er Tc-99m. Det kan sende ut gammastråling og bli til Tc-99. Da endres verken protontallet eller massetallet, så dette trinnet har ingen egen rute i kartet.'),
  chain('Ru-106','Pd-106','En liten plate med Ru-106 kan brukes til å behandle en svulst i øyet.')
];

function detail(label,source,context,questionA,questionB,answerA,answerB) {
  const pair=(a,b)=>`<p><strong>a)</strong> ${a}</p><p><strong>b)</strong> ${b}</p>`;
  return {
    label,figure:nuclideChartFigure(source,{details:true}),
    prompt:`<p>${context} Bruk detaljpanelet i kartet.</p>${pair(questionA,questionB)}`,
    answer:pair(answerA,answerB)
  };
}

const isotopeUses=[
  {
    label:'Astat og kalium',figure:nuclideChartFigure('astatine',{details:true}),
    prompt:'<p>Søk i kartet og bruk detaljpanelet.</p><p><strong>a) At-220.</strong> Finn datterkjernen i hver gren. Hvilken gren er vanligst?</p><p><strong>b) K-40</strong> finnes blant annet i bananer. Hvor stor andel av naturlig kalium er <span class="rp-example">K-40</span>? Hvor mange av 10 000 kaliumatomer tilsvarer det?</p>',
    answer:'<p><strong>a)</strong> Omtrent 92 % av henfallene er beta minus til <strong>Rn-220</strong>. Omtrent 8 % er alfa til <strong>Bi-216</strong>.</p><p><strong>b)</strong> Andelen er <strong>0,0117 %</strong>. Det tilsvarer omtrent ett K-40-atom per 10 000 kaliumatomer.</p>'
  },
  detail('PET-transport','F-18','Et sykehus skal få levert sporstoff til en PET-undersøkelse.',
    'Finn halveringstidene til F-18 og O-15. Oppgi begge i minutter.',
    'Kjøreturen tar 20 minutter. Hvilken isotop er best egnet for transporten? Begrunn svaret.',
    'F-18 har en halveringstid på omtrent <strong>110 minutter</strong>. For O-15 er den 122 sekunder, altså omtrent <strong>2 minutter</strong>.',
    '<strong>F-18</strong>. Etter 20 minutter er mesteparten av F-18 igjen. For O-15 har det gått nesten ti halveringstider, så bare omtrent én tusendel er igjen.'),
  detail('Jod i medisin','I-123','Skjoldbruskkjertelen tar opp jod. Leger bruker I-123 til å undersøke kjertelen og I-131 til behandling.',
    'Hvilken datterkjerne får vi ved det første henfallet av hver isotop?',
    'Omtrent hvor stor andel er igjen av hver jodisotop etter åtte døgn?',
    'I-123 blir til <strong>Te-123</strong>, mens I-131 blir til <strong>Xe-131</strong>.',
    'Omtrent <strong>halvparten av I-131</strong> er igjen etter én halveringstid. For I-123 er halveringstiden bare 13,2 timer. Etter åtte døgn har det gått over 14 halveringstider, så <strong>under 0,01 %</strong> er igjen.'),
  detail('PET av svulster','Cu-64','Leger kan bruke Cu-64 til å finne svulster med en PET-skanner.',
    'Finn begge datterkjernene til Cu-64. Hvilken av dem dannes oftest?',
    'Omtrent hvor mange kjerner av hver type forventer du hvis 200 Cu-64-kjerner henfaller?',
    'Henfallet gir oftest <strong>Ni-64</strong> (61,5 %). Den andre datterkjernen er <strong>Zn-64</strong> (38,5 %).',
    '200 · 0,615 = <strong>123 Ni-64-kjerner</strong>. De øvrige 200 − 123 = <strong>77</strong> blir til <strong>Zn-64</strong>.'),
  detail('Vannprøver','H-3','Hydrogenet i en vannprøve kan fortelle oss når vannet trengte ned i bakken.',
    'Sammenlign H-2 og H-3. Hvilken isotop kan brukes som en radioaktiv klokke? Hva blir den til?',
    'Hvor stor andel av denne isotopen er igjen etter omtrent 25 år i en lukket prøve?',
    '<strong>H-3</strong> er radioaktiv og blir til <strong>He-3</strong>. H-2 er stabil.',
    'Halveringstiden er 12,32 år. Etter omtrent to halveringstider står vi igjen med halvparten av halvparten, altså <strong>25 %</strong>.'),
  detail('Pustetest','C-13','Ved en pustetest for magesårbakterier kan pasienten drikke en løsning med ekstra C-13.',
    'Hvorfor gir C-13 ingen stråledose fra radioaktivt henfall? Sammenlign med C-14.',
    'Hvor mange C-13-atomer forventer du blant 10 000 karbonatomer i en vanlig prøve før testen?',
    '<strong>C-13 er stabil</strong>. C-14 sender derimot ut beta minus-stråling og blir til N-14.',
    'Kartet oppgir den naturlige andelen som 1,06 %. Det gir 10 000 · 0,0106 = <strong>106 C-13-atomer</strong>.'),
  detail('Sterilisering','Co-60','Gammastråling fra en Co-60-kilde kan sterilisere medisinsk utstyr.',
    'Kartet viser beta minus-henfall for Co-60. Hvilken kjerne dannes, og hvordan kan det også komme gammastråling?',
    'Hvor lang tid tar det før bare en firedel av de opprinnelige Co-60-kjernene er igjen? Oppgi svaret i år.',
    'Ved beta minus-henfall dannes <strong>Ni-60</strong>. Datterkjernen har overskuddsenergi som den sender ut som <strong>gammastråling</strong>.',
    'Én halveringstid er omtrent 1 925 døgn. To halveringstider gir 2 · 1 925 / 365 ≈ <strong>10,5 år</strong>.'),
  detail('Tsjernobyl','Cs-137','Etter Tsjernobyl-ulykken i 1986 fant man blant annet Cs-137 og Sr-90 i nedfallet.',
    'Hvor lang halveringstid har hver av de to isotopene?',
    'Hvilken av dem hadde størst andel igjen i 2016 hvis vi bare regner med radioaktivt henfall?',
    '<strong>Cs-137</strong> har en halveringstid på <strong>30,08 år</strong>. For <strong>Sr-90</strong> er den <strong>28,91 år</strong>.',
    '<strong>Cs-137</strong>. Etter 30 år var litt over halvparten av Cs-137 igjen. For Sr-90 hadde det gått litt mer enn én halveringstid, så litt under halvparten var igjen.'),
  {
    label:'Fortidens klima',
    figure:nuclideChartFigure('O-18',{details:true}),
    prompt:`<p>Hva kan O-18 i en iskjerne fra Grønland fortelle om klimaet da snøen falt?</p>
      <table class="q-matrix-table q-ice-core-data">
        <caption>Eksempelverdier fra to islag</caption>
        <thead><tr><th scope="col">Islag</th><th scope="col">O-18-atomer per million oksygenatomer</th></tr></thead>
        <tbody>
          <tr><th scope="row">A</th><td>1 905</td></tr>
          <tr><th scope="row">B</th><td>1 930</td></tr>
        </tbody>
      </table>
      <p><strong>a)</strong> Finn O-18 i nuklidekartet. Kan radioaktivt henfall ha endret andelen O-18 i isen? Begrunn.</p>
      <p>Vann med O-18 kondenserer litt lettere enn vann med O-16. I kalde perioder faller mer av fuktigheten ut som nedbør før lufta når innlandsisen.</p>
      <p><strong>b)</strong> Hvilket lag tyder på kaldest klima? Bruk tallene og forklar hva som skjer med O-18 på vei mot innlandsisen.</p>`,
    answer:`<p><strong>a) O-18 er stabil.</strong> Andelen O-18 i islaget endrer seg derfor ikke på grunn av radioaktivt henfall.</p>
      <p><strong>b) Lag A</strong> tyder på kaldest klima. Det har 1 905 O-18-atomer per million oksygenatomer, mot 1 930 i lag B. Nedbøren underveis tar med seg forholdsvis mer O-18 enn O-16. Når mer fuktighet faller ut før lufta når innlandsisen, synker andelen O-18 i vanndampen som er igjen. Da får snøen på innlandsisen også en lavere andel O-18.</p>`
  },
  detail('Grunnvann','Cl-36','Forskere kan bruke Cl-36 til å finne alderen på svært gammelt grunnvann.',
    'Hvilke to grunnstoffer kan Cl-36 bli til? Hvilket av dem er en edelgass?',
    'Omtrent hvor mange av 1 000 henfall vil gi en kjerne av edelgassen?',
    'De to mulighetene er <strong>argon (Ar-36)</strong> og svovel (S-36). Argon er en edelgass.',
    '98,1 % av henfallene gir Ar-36. Det tilsvarer 1 000 · 0,981 = <strong>981 argonkjerner</strong>.'),
  detail('Sveiseskjøter','Ir-192','Med Ir-192 kan man oppdage sprekker i sveiseskjøter uten å skjære opp røret.',
    'Hvilke to datterkjerner kan Ir-192 danne?',
    'Omtrent hvor mange av 1 000 henfall vil følge den sjeldneste grenen?',
    'Datterkjernene er <strong>Pt-192</strong> (95,24 %) og <strong>Os-192</strong> (4,76 %).',
    'Den sjeldneste grenen gir Os-192. Vi forventer 1 000 · 0,0476 ≈ <strong>48 henfall</strong>.'),
  detail('Kobberledning','Cu-63','En elektrisk ledning inneholder kobber med naturlig isotopsammensetning.',
    'Finn de to stabile kobberisotopene. Hvor stor andel utgjør hver av dem?',
    'Må det være nøyaktig 692 Cu-63-atomer blant 1 000 tilfeldig valgte kobberatomer? Begrunn svaret.',
    '<strong>Cu-63</strong> utgjør <strong>69,15 %</strong> og <strong>Cu-65</strong> utgjør <strong>30,85 %</strong>.',
    'Vi forventer 1 000 · 0,6915 ≈ <strong>692 Cu-63-atomer</strong>. Dette er et gjennomsnitt. Antallet kan variere fra én liten prøve til en annen.')
];

export const isotopeUsesQuestion={
  ...isotopeUses[0],
  id:'ra-q16',
  type:'open',
  level:'Utfordring',
  title:'Bruk av isotoper',
  tabs:isotopeUses
};
