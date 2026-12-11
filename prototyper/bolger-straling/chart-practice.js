import {nuclideChartFigure} from '../../naturfag/bolger-straling/nuclide-chart-figure.js?v=20261211-ionisering';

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
        <text x="15" y="${(top+bottom)/2}" font-size="14" font-weight="700" transform="rotate(-90 15 ${(top+bottom)/2})">Protontall (Z)</text>
        ${nuclei}${ticks}
        <text x="${(left+width)/2}" y="${bottom+38}" font-size="14" font-weight="700">Nøytrontall (N)</text>
      </g>
    </svg>`;
}

const modes = [
  ['stable','Stabil'],['alpha','Alfa'],['beta-minus','Beta minus'],['ec','β⁺ / EC']
];
const leadRows = [
  {mass:204, mode:'alpha', daughterMass:200, daughterNames:['Hg','kvikksølv']},
  {mass:205, mode:'ec', daughterMass:205, daughterNames:['Tl','tallium']},
  {mass:208, mode:'stable'},
  {mass:209, mode:'beta-minus', daughterMass:209, daughterNames:['Bi','vismut']}
];

const leadForm=`<form class="q-chart-practice" data-chart-practice="lead" autocomplete="off">
  <label for="q-lead-colors"><strong>a)</strong> Hva betyr de ulike fargene i dette utsnittet av nuklidekartet?</label>
  <textarea class="q-open" id="q-lead-colors" name="colors" rows="2"></textarea>
  <p><strong>b)</strong> Velg henfallstypen slik den er gruppert i kartet, og skriv forventet datterkjerne. Er kjernen stabil, kan du la datterfeltet stå tomt.</p>
  <table class="q-matrix-table q-chart-table" aria-label="Henfallstyper og datterkjerner">
    <thead><tr><th scope="col">Isotop</th><th scope="col">Henfallstype</th><th scope="col">Datterkjerne</th></tr></thead>
    <tbody>${leadRows.map(({mass})=>`<tr><th scope="row">Pb-${mass}${mass===204?'*':''}</th><td>
      <select aria-label="Henfallstype for Pb-${mass}" name="mode-${mass}"><option value="">Velg</option>${modes.map(([mode,label])=>`<option value="${mode}">${label}</option>`).join('')}</select>
    </td><td><input type="text" aria-label="Datterkjerne for Pb-${mass}" name="daughter-${mass}" spellcheck="false"></td></tr>`).join('')}</tbody>
  </table>
  <p class="q-chart-note">* Den gule Pb-204-ruta viser et mulig alfahenfall. Henfallet er ennå ikke observert.</p>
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

function checkUranium(values) {
  if(Object.values(values).some(value=>!value.trim()))return {message:'Fyll ut alle tre feltene før du sjekker.'};
  const valid={
    endpoint:matchesNuclide(normalized(values.endpoint),206,['Pb','bly']),
    alpha:Number(values.alpha)===8,
    beta:Number(values.beta)===6
  };
  const invalid=Object.keys(valid).filter(field=>!valid[field]);
  const correct=invalid.length===0;
  return {correct,invalid,message:correct?'Riktig!':`${3-invalid.length} av 3 svar er riktige.`};
}

function mountChartPractice(root,{draft,onDraft,onCheck}={}) {
  const form=root.querySelector('[data-chart-practice]');
  const status=form.querySelector('[role="status"]');
  const fields=[...form.elements].filter(field=>field.name);
  const check=form.dataset.chartPractice==='lead'?checkLead:checkUranium;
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
  id:'ra-q5',type:'reaction',level:'Bruk',figure:`<div class="q-lead-grid">${leadChart(118,134,'wide')}${leadChart(120,128,'narrow')}</div>`,reaction:leadForm,mountFigure:mountChartPractice,
  prompt:'Bruk det fargelagte utsnittet av nuklidekartet til å undersøke blyisotopene.',
  hint:'Pb-205 henfaller ved elektroninnfanging (EC). Da fanger kjernen inn et elektron, og ett proton blir til et nøytron.',
  answer:`<p><strong>a)</strong> Mørkeblått viser stabile kjerner, gult viser alfa, grønt viser beta minus, og lyseblått viser beta pluss eller elektroninnfanging (EC). Grå ruter i kartet brukes for andre henfall eller manglende data.</p>
    <p><strong>b)</strong></p>
    <table class="q-matrix-table q-chart-table"><thead><tr><th scope="col">Isotop</th><th scope="col">Henfallstype</th><th scope="col">Datterkjerne</th></tr></thead>
    <tbody><tr><th scope="row">Pb-204</th><td>Mulig alfa</td><td>Hg-200</td></tr><tr><th scope="row">Pb-205</th><td>Elektroninnfanging (EC)</td><td>Tl-205</td></tr><tr><th scope="row">Pb-208</th><td>Stabil</td><td>Ingen</td></tr><tr><th scope="row">Pb-209</th><td>Beta minus</td><td>Bi-209</td></tr></tbody></table>
    <p>Ved elektroninnfanging (EC) reduseres protontallet med én, mens massetallet er uendret.</p>
    <p>Hvis Pb-204 sender ut en alfapartikkel, får vi Hg-200. Forsøk har hittil bare gitt en nedre grense for halveringstiden. <a href="https://doi.org/10.1140/epja/i2013-13050-7" target="_blank" rel="noopener">Beeman mfl.</a></p>`
};

export const uraniumQuestion={
  id:'ra-q14',type:'reaction',level:'Utfordring',figure:nuclideChartFigure('uranium'),reaction:uraniumForm,mountFigure:mountChartPractice,
  prompt:'Søk opp U-238, og slå på «Kjede». Følg hovedkjeden helt til den ender.',
  answer:'<p><strong>a)</strong> Hovedkjeden ender i stabilt <strong>bly-206 (Pb-206)</strong>.</p><p><strong>b)</strong> Det skjer <strong>åtte alfahenfall</strong> og <strong>seks beta minus-henfall</strong>. Massetallet minker fra 238 til 206. Hvert alfahenfall reduserer massetallet med 4, så vi får (238 − 206) / 4 = 8. Åtte alfahenfall senker protontallet fra 92 til 76. Seks beta minus-henfall øker det til 82.</p>'
};
