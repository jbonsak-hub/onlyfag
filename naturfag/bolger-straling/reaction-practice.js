import {elementNames, rotation, shuffled} from './practice-isotopes.js?v=20261215-bank';
import {sceneFigure,ionisingScene} from './atom-scenes.js?v=20261230-ko2';
import {periodicTableFigure} from './periodic-table-figure.js?v=20261213-kjerne';

const styles = `<style>
.q-card:has(.ra-reaction-practice .rp-chain){display:block}
.q-card:has(.ra-reaction-practice .rp-chain) .q-figure{margin-bottom:12px}
.ra-reaction-practice{container:reaction-practice / inline-size;color:var(--ink);padding:3px}
.ra-reaction-practice .rp-nuclide{display:inline-grid;grid-template-columns:auto auto;grid-template-rows:auto auto;gap:0 .16em;align-items:center;vertical-align:middle;font-size:1.18em;font-weight:700;line-height:1}
.ra-reaction-practice .rp-nuclide span:nth-child(-n+2){grid-column:1;justify-self:end;font-size:.66em;font-variant-numeric:tabular-nums}
.ra-reaction-practice .rp-nuclide span:nth-child(2){grid-row:2}
.ra-reaction-practice .rp-nuclide span:last-child{grid-area:1/2/3/3}
.ra-reaction-practice .rp-equations,.ra-reaction-practice .rp-chain{margin:0;padding:0;list-style:none}
.ra-reaction-practice .rp-equations{display:grid;gap:4px}
.ra-reaction-practice .rp-equations>li{display:grid;grid-template-columns:1.45em minmax(0,1fr);align-items:center;gap:6px;padding:5px 7px;border-bottom:1px solid var(--line)}
.ra-reaction-practice .rp-part-label{font-size:.85rem;color:var(--muted)}
.ra-reaction-practice .rp-equation{display:flex;align-items:center;flex-wrap:wrap;gap:4px 7px;font-size:1rem}
.ra-reaction-practice .rp-isotope,.rp-example{white-space:nowrap}
.ra-reaction-practice .rp-isotope{font-weight:650}
.ra-reaction-practice .rp-term{display:inline-flex;align-items:center;gap:6px}
.ra-reaction-practice .rp-radiation{font-size:1.08em;font-weight:650}
.ra-reaction-practice .rp-field{display:inline-flex;position:relative;min-width:0;align-items:center}
.ra-reaction-practice :is(input,select){width:100%;min-height:36px;min-width:0;border:1px solid var(--line);border-radius:6px;padding:3px 6px;background:var(--surface);color:var(--ink);font:inherit;font-size:.88rem}
.ra-reaction-practice input{width:5.2rem}
.ra-reaction-practice .rp-equations input{width:6.4rem}
.ra-reaction-practice .rp-equations select{width:8.6rem;max-width:100%;padding-inline:3px}
.ra-reaction-practice :is(input,select):focus-visible{outline:2px solid var(--blue);outline-offset:1px}
.ra-reaction-practice [data-result=correct] :is(input,select){border-color:var(--green)}
.ra-reaction-practice [data-result=wrong] :is(input,select){border-color:var(--red)}
.ra-reaction-practice .rp-mark:not(:empty){position:absolute;inset-block-start:-.45rem;inset-inline-end:-.35rem;z-index:1;pointer-events:none;border:1px solid currentColor;border-radius:50%;background:var(--surface);width:1rem;height:1rem;text-align:center;font-size:.73rem;font-weight:750;line-height:.94rem;color:var(--green)}
.ra-reaction-practice [data-result=wrong] .rp-mark{color:var(--red)}
.ra-reaction-practice .rp-chain{display:grid;justify-content:center;gap:1px;margin:4px 0 8px}
.ra-reaction-practice .rp-chain>li{display:grid;grid-template-columns:5.2rem 4.2rem;align-items:center}
.ra-reaction-practice .rp-node{display:grid;justify-items:center;align-items:center;min-height:36px;width:100%;border:1px solid var(--line);border-radius:6px;background:var(--surface)}
.ra-reaction-practice .rp-chain>li>.rp-field{grid-column:1}
.ra-reaction-practice .rp-edge{display:grid;grid-column:1/-1;grid-template-columns:5.2rem 4.2rem;align-items:center;min-height:25px;text-align:center}
.ra-reaction-practice .rp-edge .rp-arrow{grid-area:1/1;font-size:1.55rem;line-height:1;color:var(--muted);transform:rotate(90deg)}
.ra-reaction-practice .rp-edge .rp-field{width:3.8rem;justify-self:center}
.ra-reaction-practice .rp-edge .rp-radiation{color:var(--green)}
.ra-reaction-practice .rp-edge select{cursor:pointer;padding-inline:3px;font-size:.84rem}
.ra-reaction-practice .rp-tools{display:flex;flex-wrap:wrap;align-items:center;gap:6px 11px;margin-top:10px}
.ra-reaction-practice .rp-tools button{min-height:35px;padding:4px 10px;font-size:.86rem}
.ra-reaction-practice .rp-feedback{margin:0;color:var(--muted);font-size:.86rem;line-height:1.35}
.ra-reaction-practice .rp-feedback[data-result=correct]{color:var(--green)}
.ra-reaction-practice .rp-periodic{margin-top:12px;border-top:1px solid var(--line);padding-top:8px}
.ra-reaction-practice .rp-periodic summary{cursor:pointer;color:var(--green);font-size:.86rem}
.ra-reaction-practice .rp-periodic[open] summary{margin-bottom:8px}
@container reaction-practice (min-width:375px){
 .ra-reaction-practice .rp-equations{grid-template-columns:1.45em 6.4rem max-content minmax(0,1fr);column-gap:9px}
 .ra-reaction-practice .rp-equations>li{grid-column:1/-1;grid-template-columns:subgrid;padding-inline:2px}
 .ra-reaction-practice .rp-equation{display:contents}
 .ra-reaction-practice .rp-isotope{flex:1;text-align:center}
 .ra-reaction-practice .rp-term{min-width:0}
}
@container reaction-practice (max-width:374px){
 .ra-reaction-practice .rp-equations>li{padding-inline:0;grid-template-columns:1.15em minmax(0,1fr);gap:3px}
 .ra-reaction-practice .rp-equation{gap:3px}
 .ra-reaction-practice .rp-equations select{width:7.9rem}
 .ra-reaction-practice .rp-term{gap:4px}
}
@container reaction-practice (max-width:273px){
 .ra-reaction-practice .rp-equation{font-size:.92rem;gap:2px}
 .ra-reaction-practice .rp-term{gap:2px}
}
@container reaction-practice (min-width:550px){
 .ra-reaction-practice .rp-chain{display:flex;align-items:center;justify-content:center;gap:3px;padding-top:2.45rem}
 .ra-reaction-practice .rp-chain>li{display:flex;align-items:center;gap:3px}
 .ra-reaction-practice .rp-node{width:4rem}
 .ra-reaction-practice .rp-edge{grid-template-columns:1fr;position:relative;width:3.8rem;min-height:0}
 .ra-reaction-practice .rp-edge .rp-arrow{transform:none}
 .ra-reaction-practice .rp-edge>:not(.rp-arrow){position:absolute;top:0;left:50%;transform:translate(-50%,-100%)}
}
/* Keep the arrows in reading order by turning the chain back below the fourth nucleus. */
@container reaction-practice (min-width:550px) and (max-width:946px){
 .ra-reaction-practice .rp-chain{display:grid;grid-template-columns:repeat(3,9.5rem) 5.2rem;row-gap:5rem;padding-right:2.8rem}
 .ra-reaction-practice .rp-node{width:5.2rem}
 .ra-reaction-practice .rp-chain>li{position:relative}
 .ra-reaction-practice .rp-chain>li:nth-child(n+5){grid-row:2;flex-direction:row-reverse;justify-content:space-between;width:9.5rem;margin-left:-4.3rem}
 .ra-reaction-practice .rp-chain>li:nth-child(5){grid-column:4}
 .ra-reaction-practice .rp-chain>li:nth-child(6){grid-column:3}
 .ra-reaction-practice .rp-chain>li:nth-child(7){grid-column:2}
 .ra-reaction-practice .rp-chain>li:nth-child(8){grid-column:1;margin-left:0;width:5.2rem}
 .ra-reaction-practice .rp-chain>li:nth-child(4) .rp-edge{position:absolute;top:calc(100% + 1.65rem);left:.7rem}
 .ra-reaction-practice .rp-chain>li:nth-child(4) .rp-arrow{transform:rotate(90deg)}
 .ra-reaction-practice .rp-chain>li:nth-child(4) .rp-field{left:70%;transform:translateY(-18%)}
 .ra-reaction-practice .rp-chain>li:nth-child(n+5) .rp-arrow{transform:rotate(180deg)}
}
</style>`;

const nuclides = {
  np:{symbol:'Np', mass:237, protons:93, name:'neptunium'},
  pa:{symbol:'Pa', mass:233, protons:91, name:'protaktinium'},
  u:{symbol:'U', mass:233, protons:92, name:'uran'},
  thStar:{symbol:'Th', mass:229, protons:90, name:'thorium', excited:true},
  th:{symbol:'Th', mass:229, protons:90, name:'thorium'},
  ra225:{symbol:'Ra', mass:225, protons:88, name:'radium'},
  ac:{symbol:'Ac', mass:225, protons:89, name:'actinium'},
  fr:{symbol:'Fr', mass:221, protons:87, name:'francium'}
};

const radiation = {
  alpha:{symbol:'α', particle:'He-4', name:'Alfa', label:'Alfapartikkel'},
  'beta-':{symbol:'β⁻', particle:'e⁻', name:'Beta minus', label:'Elektron'},
  'beta+':{symbol:'β⁺', particle:'e⁺', name:'Beta pluss', label:'Positron'},
  gamma:{symbol:'γ', particle:'γ', name:'Gamma', label:'Gammafoton'}
};

const isotopeName = ({symbol,mass,excited}) => `${symbol}-${mass}${excited?'*':''}`;
const periodicReference = `<details class="rp-periodic"><summary>Vis periodesystemet</summary>${periodicTableFigure}</details>`;

function nuclideNotation({symbol,mass,protons,name,excited}) {
  return `<span class="rp-nuclide" role="img" aria-label="${excited?'Eksitert ':''}${name}-${mass}, protontall ${protons}"><span aria-hidden="true">${mass}</span><span aria-hidden="true">${protons}</span><span aria-hidden="true">${symbol}${excited?'*':''}</span></span>`;
}

function radiationLabel(key,particle) {
  const {symbol,particle:mark,name,label} = radiation[key];
  const description=particle && key==='alpha'?'Alfapartikkel, fire nukleoner og to protoner':particle?label:name;
  return `<span class="rp-radiation" role="img" aria-label="${description}">${particle?mark:symbol}</span>`;
}

function practice(id,render,{reference='',separateReference=false}={}) {
  const fields=[];
  function field(label, key, kind) {
    const index=fields.length, elementId=`${id}-field-${index}`;
    fields.push({key,kind});
    const attributes=`id="${elementId}" data-rp-field aria-label="${label}" aria-describedby="${elementId}-result"`;
    const answer = kind==='nuclide'||kind==='symbol-mass' ? `<input ${attributes} type="text" autocapitalize="off" spellcheck="false" placeholder="${kind==='symbol-mass'?'Symbol-tall':'Nuklide'}">`
      : `<select ${attributes}><option value="">Velg</option>${Object.entries(radiation).map(([value,entry])=>
        `<option value="${value}"${kind==='radiation'?` aria-label="${entry.name}"`:''}>${kind==='particle'?entry.label:entry.symbol}</option>`).join('')}</select>`;
    return `<span class="rp-field">${answer}<span class="rp-mark" aria-hidden="true"></span><span class="sr-only" id="${elementId}-result"></span></span>`;
  }
  const content=render(field);
  const exercise=`${styles}<div class="ra-reaction-practice"><form aria-labelledby="prompt-${id}" autocomplete="off">
    ${content}<div class="rp-tools"><button type="submit">Sjekk</button><p class="rp-feedback" role="status"></p></div>
    </form>${separateReference?'':reference}</div>`;
  const mountFigure=(root,options)=>mountPractice(root,fields,options);
  return separateReference ? {figure:reference,reaction:exercise,mountFigure} : {figure:exercise,mountFigure};
}

function normalize(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[\s\-‐‑‒–—−^_{}()]/g,'');
}

function checkField(raw,{key,kind}) {
  const value=raw.trim();
  if(!value)return null;
  if(kind==='symbol-mass'){
    if(!/^[a-z]{1,2}[-‐‑‒–—−]\d+$/i.test(value))return 'format';
    return normalize(value)===normalize(key);
  }
  if(kind!=='nuclide')return value===key;
  const {symbol,mass,protons,name} = nuclides[key];
  const isotopicSymbol=symbol.toLowerCase();
  return [`${isotopicSymbol}${mass}`,`${mass}${isotopicSymbol}`,`${name}${mass}`,`${mass}${protons}${isotopicSymbol}`].includes(normalize(value));
}

function mountPractice(root,fields,{draft,onDraft,onCheck}={}) {
  const form=root.querySelector('.ra-reaction-practice form');
  const inputs=[...form.querySelectorAll('[data-rp-field]')];
  const feedback=form.querySelector('.rp-feedback');
  if(Array.isArray(draft))inputs.forEach((input,index)=>{input.value=draft[index]??'';});

  function mark(input,result) {
    const {parentElement:wrapper}=input;
    const symbol=wrapper.querySelector('.rp-mark');
    const status=wrapper.querySelector('.sr-only');
    if(result===null){
      delete wrapper.dataset.result;
      input.removeAttribute('aria-invalid');
      symbol.textContent='';
      status.textContent='';
      return;
    }
    const correct=result===true;
    wrapper.dataset.result=correct?'correct':'wrong';
    input.setAttribute('aria-invalid',String(!correct));
    symbol.textContent=correct?'✓':'×';
    status.textContent=result==='format'?'Bruk symbol-nukleontall.':correct?'Riktig':'Prøv igjen';
  }

  form.addEventListener('input',event=>{
    event.stopPropagation();
    mark(event.target,null);
    feedback.textContent='';
    delete feedback.dataset.result;
    onDraft?.(inputs.map(input=>input.value));
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const results=inputs.map((input,index)=>checkField(input.value,fields[index]));
    results.forEach((result,index)=>mark(inputs[index],result));
    const correct=results.filter(result=>result===true).length;
    if(results.includes(null)){
      feedback.textContent='Fyll ut alle feltene før du sjekker.';
      delete feedback.dataset.result;
      return;
    }
    const solved=correct===inputs.length;
    feedback.dataset.result=solved?'correct':'wrong';
    const formatReminder=results.includes('format')?' Skriv kjerner som symbol-nukleontall.':'';
    feedback.textContent=solved?'Riktig! Alle feltene stemmer.':`${correct} av ${inputs.length} riktige.${formatReminder}`;
    onCheck?.(solved);
  });
}

// [Protons, nucleons] selected from the nuclide chart. Beta plus examples
// have a positron branch. Gamma examples start in an excited state (*).
const nextParent = {
  alpha:rotation([
    [60,144],[62,147],[83,211],[84,210],[84,214],[84,216],[84,218],[86,220],[88,222],
    [88,223],[88,224],[89,225],[90,228],[90,230],[90,232],[92,234],[92,235],[92,238],[95,241]
  ]),
  'beta-':rotation([
    [4,10],[6,14],[11,24],[13,28],[14,31],[15,33],[16,35],[17,38],[19,42],[20,45],
    [26,59],[27,60],[28,63],[38,90],[39,90],[43,99],[53,131],[55,137],[82,210],[83,210]
  ]),
  'beta+':rotation([
    [6,10],[6,11],[7,13],[8,14],[8,15],[9,17],[10,19],[11,21],[11,22],[12,23],
    [13,26],[15,30],[19,38],[21,43],[21,44],[25,51],[29,61],[29,62],[31,68]
  ]),
  gamma:rotation([
    [3,7],[5,10],[6,12],[7,14],[8,16],[10,22],[12,24],[13,27],[14,28],
    [18,40],[20,40],[26,57],[28,60],[49,113],[54,131],[56,137],[77,191]
  ])
};

function equation([z,mass],emission,missing) {
  const dz={alpha:-2,'beta-':1,'beta+':-1,gamma:0}[emission];
  const daughterMass=emission==='alpha'?mass-4:mass;
  const parent=isotopeName({symbol:elementNames[z][0],mass,excited:emission==='gamma'});
  const daughter=isotopeName({symbol:elementNames[z+dz][0],mass:daughterMass});
  const reason={
    alpha:`Alfapartikkelen tar med seg to protoner og to nøytroner. Protontallet går fra ${z} til ${z+dz} og nukleontallet fra ${mass} til ${daughterMass}.`,
    'beta-':`Et nøytron blir til et proton, og et elektron sendes ut. Protontallet øker fra ${z} til ${z+dz}. Nukleontallet er fortsatt ${mass}.`,
    'beta+':`Et proton blir til et nøytron, og et positron sendes ut. Protontallet minker fra ${z} til ${z+dz}. Nukleontallet er fortsatt ${mass}.`,
    gamma:'Et gammafoton tar med seg energi. Kjernen beholder protonene og nøytronene.'
  }[emission];
  return {parent,daughter,emission,missing,reason};
}

function equationPractice(equations) {
  const exercise=practice('ra-q23',field=>`<ol class="rp-equations" role="list">${equations.map(({parent,daughter,emission,missing},index)=>{
    const part=String.fromCharCode(97+index);
    const isotope=key=>`<span class="rp-isotope">${key}</span>`;
    const start=missing==='parent'?field(`${part}) Startkjerne`,parent,'symbol-mass'):isotope(parent);
    const end=missing==='daughter'?field(`${part}) Datterkjerne`,daughter,'symbol-mass'):isotope(daughter);
    const particle=missing==='emission'?field(`${part}) Utsendt partikkel`,emission,'particle'):radiationLabel(emission,true);
    return `<li><span class="rp-part-label">${part})</span><span class="rp-equation">${start}<span class="rp-term">→ ${end}</span><span class="rp-term">+ ${particle}</span></span></li>`;
  }).join('')}</ol>`, {reference:periodicTableFigure,separateReference:true});
  return {
    id:'ra-q23',type:'reaction',level:'Bruk',...exercise,
    prompt:'<p>Fyll inn kjernen eller partikkelen som mangler i hver reaksjon.</p><p>Skriv kjerner som <span class="rp-example">Rn-222</span>. Stjernen (*) viser at kjernen har ekstra energi.</p>',
    hint:'Slå opp protontallene i periodesystemet. Ved alfa mister kjernen to protoner og to nøytroner. Ved beta minus øker protontallet med én og ved beta pluss minker det med én. Nukleontallet er uendret i begge betahenfallene. Ved gamma endres bare energien.',
    answer:equations.map(({parent,daughter,emission,reason},index)=>
      `<p><strong>${String.fromCharCode(97+index)}) ${parent} → ${daughter} + ${radiation[emission].particle}.</strong> ${reason}</p>`).join('')
  };
}

export const missingReactions = equationPractice([
  equation([86,222],'alpha','daughter'),
  equation([15,32],'beta-','parent'),
  equation([9,18],'beta+','emission'),
  equation([43,99],'gamma','daughter'),
  equation([1,3],'beta-','emission')
]);

const types=['alpha','beta-','beta+'];
const nextExtraType=rotation(types);

export function createReactionVariant() {
  // Mix the unknowns without ever asking the pupil to type an excited state.
  const extra=nextExtraType();
  const [first,second]=shuffled(types.filter(type=>type!==extra));
  const [otherBlank,gammaBlank]=shuffled(['daughter','emission']);
  const tasks=[
    [first,'parent'],[second,otherBlank],['gamma',gammaBlank],
    [extra,'emission'],[extra,shuffled(['parent','daughter'])[0]]
  ];
  const used=new Set();
  const equations=tasks.map(([emission,missing])=>{
    // Keep one equation from disclosing a missing nucleus in another.
    const draw=()=>equation(nextParent[emission](),emission,missing);
    let row=draw();
    while(used.has(row.parent)||used.has(row.daughter))row=draw();
    used.add(row.parent);
    used.add(row.daughter);
    return row;
  });
  return equationPractice(shuffled(equations));
}

const series = [
  {nuclide:'np',emission:'alpha'},
  {nuclide:'pa',blank:true,emission:'beta-',chooseEmission:true},
  {nuclide:'u',emission:'alpha',chooseEmission:true},
  {nuclide:'thStar',emission:'gamma',chooseEmission:true},
  {nuclide:'th',emission:'alpha'},
  {nuclide:'ra225',blank:true,emission:'beta-'},
  {nuclide:'ac',blank:true,emission:'alpha',chooseEmission:true},
  {nuclide:'fr'}
];

const chainPractice = practice('ra-q24',field=>`<ol class="rp-chain" role="list" aria-label="Henfallskjede fra neptunium-237">${series.map(({nuclide,blank,emission,chooseEmission},index)=>{
  const node=blank?field(`Kjerne ${index+1} i kjeden`,nuclide,'nuclide'):`<span class="rp-node">${nuclideNotation(nuclides[nuclide])}</span>`;
  const arrow=emission?`<span class="rp-edge"><span class="rp-arrow" aria-hidden="true">→</span>${chooseEmission?field(`Strålingstype i overgang ${index+1}`,emission,'radiation'):radiationLabel(emission,false)}</span>`:'';
  return `<li>${node}${arrow}</li>`;
}).join('')}</ol>`, {reference:periodicReference});

export const neptuniumChain = {
  id:'ra-q24',type:'reaction',level:'Bruk',...chainPractice,
  prompt:'<p>Fullfør denne delen av henfallskjeden fra Np-237. Skriv symbol og nukleontall i rutene, og velg strålingstype ved pilene.</p><p>Stjernen (*) viser at kjernen har ekstra energi.</p>',
  answer:`<p>${series.map(({nuclide,emission})=>`${isotopeName(nuclides[nuclide])}${emission?` <strong>→<sub>${radiation[emission].symbol}</sub></strong> `:''}`).join('')}</p><p>Alfahenfall gir to færre protoner og to færre nøytroner. Beta minus gir ett proton mer og ett nøytron mindre. I den viste grenen dannes Th-229 med ekstra energi. Etter gammaovergangen er proton- og nøytrontallet uendret.</p>`
};

export const ionisation = {
  id:'ra-q25',type:'open',level:'Start',
  figure:sceneFigure('ionise','En partikkel passerer et atom med tre elektroner. Ett av elektronene blir slått løs.'),
  mountFigure:root=>ionisingScene(root.querySelector('canvas')).dispose,
  prompt:'Når en ustabil atomkjerne henfaller, kan den sende ut ioniserende stråling. Se hva strålingen gjør med atomet. Hva betyr det at strålingen er ioniserende?',
  answer:'Strålingen har nok energi til å rive løs elektroner fra atomer eller molekyler. Når et nøytralt atom mister et elektron, sitter vi igjen med et positivt ladd ion.'
};
