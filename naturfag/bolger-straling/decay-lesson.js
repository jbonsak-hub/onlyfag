const styles = `<style>
[data-move="alpha"]{--move-color:#f3c743}
[data-move="beta-"]{--move-color:#38c875}
[data-move="beta+"]{--move-color:#38b8e5}
[data-move="gamma"]{--move-color:#e0e6ef}
.rd-lesson{container:rd-lesson / inline-size;--rd-proton:#ed955f;--rd-neutron:#7fc2f4;--rd-particle:#c9a5f4;--rd-photon:#f8cc6f;--rd-quiet:#a7bbd6;--rd-scene:#111d30;--rd-scene-ink:#eef5ff}
.topic-page .model.rd-layout{display:grid;max-width:none;margin:0;padding:0;box-shadow:none;background:none;border:0;overflow:visible;grid-template-columns:minmax(0,1.07fr) minmax(0,1fr);gap:clamp(12px,1.45cqi,20px);align-items:stretch}
.rd-table-wrap{background:var(--surface);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.rd-table,.rd-table tbody{display:grid;height:100%;width:100%;text-align:left}
.rd-table{font-size:13px;line-height:1.4}
.rd-table thead{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}
.rd-table tbody{grid-template-rows:repeat(4,1fr)}
.rd-table tbody tr{display:grid;grid-template-columns:35% minmax(0,1fr);align-content:center;align-items:center;gap:5px 0;padding:9px clamp(12px,1.7cqi,22px);min-width:0}
.rd-table tbody tr+tr{border-top:1px solid var(--line)}
.rd-table :is(th,td){padding:0}
.rd-table tbody tr[data-current=true]{background:color-mix(in srgb,var(--move-color) 8%,var(--surface));box-shadow:inset 4px 0 var(--move-color)}
.rd-select,.rd-emission{display:flex;align-items:center;gap:7px}
.rd-select{border:0;border-radius:5px;background:transparent;color:var(--ink);padding:0;font-size:clamp(13px,1.45cqi,15px)}
.rd-select:focus-visible,.rd-select:hover{color:var(--green);text-decoration:underline;text-underline-offset:3px}
.rd-type{display:grid;place-items:center;color:#152437;background:var(--move-color);border-radius:6px;width:30px;height:30px;font-size:18px;font-weight:750;line-height:1}
.rd-emission{justify-content:space-between;gap:4px 8px}
.rd-emitted{font-weight:650;line-height:1.32}
.rd-help,.rd-dialog button{border:1px solid var(--line);border-radius:7px;background:var(--surface);padding:5px 8px;font:inherit;cursor:pointer}
.rd-help{flex:none;min-height:32px;background:transparent;color:var(--muted);font-size:12px;font-weight:550;white-space:nowrap}
.rd-dialog button{color:var(--green);font-weight:700}
.rd-help:hover,.rd-dialog button:hover{background:var(--green-soft);border-color:var(--green);color:var(--green)}
.rd-counts{justify-self:start;display:grid;grid-template-columns:auto auto;align-items:baseline;gap:1px 7px;font-size:12px;font-variant-numeric:tabular-nums}
.rd-counts span{display:grid;grid-template-columns:subgrid;grid-column:1/-1;gap:inherit}
.rd-counts strong{text-align:right}
.rd-reaction{display:flex;align-items:center;flex-wrap:wrap;gap:.35em .45em;font-size:1.1em;font-weight:700;line-height:1.25}
.rd-term{display:inline-flex;align-items:center;gap:.35em;white-space:nowrap}
.rd-nuclide{display:inline-grid;grid-template-columns:auto auto;grid-template-rows:auto auto;gap:0 .11em;align-items:center;vertical-align:middle;line-height:1}
.rd-nuclide-top,.rd-nuclide-bottom{font-size:.63em;text-align:right;line-height:1.05}
.rd-nuclide-symbol{grid-column:2;grid-row:1 / 3}
.rd-example .rd-reaction{font-size:clamp(17px,2.05cqi,22px);gap:.28em .32em}
.rd-example .rd-nuclide-top,.rd-example .rd-nuclide-bottom{font-size:.71em;font-variant-numeric:tabular-nums}
.rd-layout .rd-model{border-radius:12px;background:var(--surface);border:1px solid var(--line);display:flex;flex-direction:column;justify-content:space-evenly;gap:8px;max-width:none;margin:0;min-width:0;padding:clamp(10px,1.3cqi,17px)}
.rd-modes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
.rd-modes button{display:flex;align-items:center;justify-content:center;gap:5px;min-height:38px;padding:5px 2px;background:var(--surface);color:var(--ink);font-size:13px;line-height:1.2}
.rd-modes button[aria-pressed=true]{border-color:var(--green);background:var(--green-soft);color:var(--green)}
.rd-modes button span{font-size:1.15em}
.rd-model .rd-visual{width:100%;margin:auto 0}
.rd-lesson .rd-layout .rd-plot text{fill:var(--rd-scene-ink)}
.rd-lesson .rd-layout .rd-plot .rd-schematic-label{fill:var(--rd-quiet)}
.topic-page .rd-model svg.rd-plot{display:block;min-height:0;max-height:none;background:var(--rd-scene);border-radius:9px}
.rd-plot text{font:700 16px system-ui,sans-serif;text-anchor:middle}
.rd-plot .rd-schematic-label{font-size:13px;font-weight:600}
.rd-plot .rd-eject-label{font-size:13px}
.rd-plot .rd-bead{stroke:#0b1930;stroke-width:.85}
.rd-plot .rd-ray{fill:none;stroke:var(--rd-photon);stroke-width:3;stroke-linecap:round;filter:drop-shadow(0 0 3px #f8cc6f91)}
.rd-plot .rd-ray-secondary{opacity:.76}
.rd-plot .rd-track{fill:none;stroke-width:1.4;stroke-dasharray:3 5}
.rd-legend{display:flex;justify-content:center;gap:8px 15px;flex-wrap:wrap;padding-top:7px;color:var(--muted);font-size:.8rem}
.rd-legend span{display:inline-flex;align-items:center;gap:5px}
.rd-legend i{width:10px;height:10px;border-radius:50%;display:inline-block;box-shadow:inset 0 0 0 1px #1a2d4b54}
.rd-proton{background:var(--rd-proton)}.rd-neutron{background:var(--rd-neutron)}
.rd-model .rd-reaction{justify-content:center;margin:2px 0;color:var(--ink);font-size:clamp(20px,2.4cqi,25px)}
.rd-model .rd-short{display:grid;align-items:center;margin:0;color:var(--ink);text-align:center;text-wrap:balance;font-size:13px;line-height:1.48;min-height:2.96em}
.rd-dialog{max-width:515px;padding:18px 21px}
.rd-dialog .rd-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
.rd-dialog h3{margin:0;font-size:1.14rem}
.rd-dialog .rd-dialog-head button{min-height:34px;font-size:.88rem}
.rd-dialog p{margin:8px 0;line-height:1.52}
.rd-dialog .rd-detail-figure{background:var(--green-soft);border:1px solid var(--line);border-radius:10px;padding:10px;margin:8px 0}
.rd-detail-figure svg{display:block;max-width:365px;width:100%;height:auto;margin:auto}
.rd-detail-figure svg text{fill:var(--ink);font:600 12px system-ui,sans-serif}
.rd-detail-figure .rd-reaction{justify-content:center;font-size:1.24rem}
.rd-dialog .rd-step{display:grid;gap:5px;margin:8px 0;font-size:.85rem}
.rd-dialog .rd-step .rd-reaction{font-size:1.08rem}
@container rd-lesson (max-width:925px){
 .rd-table tbody tr{grid-template-columns:39% minmax(0,1fr);padding:8px 10px}
 .rd-modes{grid-template-columns:repeat(2,minmax(0,1fr))}
 .rd-emission{font-size:12px}
 .rd-help{padding:5px 6px}
 .rd-model .rd-plot .rd-schematic-label{font-size:14px}
}
@container rd-lesson (max-width:735px){
 .topic-page .model.rd-layout{grid-template-columns:minmax(0,1fr);gap:0;border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:10px}
 .rd-layout .rd-model{display:contents}
 .rd-modes{grid-row:1;grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:7px}
 .rd-table-wrap{border:0;border-radius:0}
 .rd-table tbody{grid-template-rows:auto}
 .rd-table tbody tr{display:none}
 .rd-table tbody tr[data-current=true]{display:flex;flex-direction:column;align-items:stretch;gap:6px;border:0;background:none;box-shadow:none;padding:0 2px 10px}
 .rd-table tbody th,.rd-example{display:none}
 .rd-emission{font-size:14px}
 .rd-counts{display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap}
 .rd-counts span{display:flex;gap:5px}
 .rd-model .rd-visual{max-width:min(510px,80svh);justify-self:center}
 .rd-model .rd-reaction{margin:8px 0}
 .rd-model .rd-short{min-height:0}
 .rd-help{min-height:35px}
 .rd-model .animation-surface>.animation-toolbar{inset:4px 4px auto auto}
}
@container rd-lesson (max-width:430px){
 .rd-modes button{flex-direction:column;font-size:12px;gap:2px;min-height:48px}
 .rd-modes button span{font-size:16px}
 .rd-modes{gap:4px}
 .rd-model .rd-plot .rd-schematic-label{font-size:15px}
}
@container rd-lesson (max-width:345px){
 .rd-modes{grid-template-columns:.85fr 1.14fr 1.14fr .87fr;gap:3px}
 .rd-modes button{font-size:11px;padding:3px 0;min-height:42px}
 .rd-counts{font-size:11.5px}
 .rd-modes button span{font-size:15px}
 .rd-model .rd-plot .rd-schematic-label{font-size:16px}
 .rd-model .rd-plot .rd-schematic-label[x="322"]{transform:translateX(-15px)}
}
</style>`;

const isotope = (symbol, mass, protons, name) => ({symbol, mass, protons, name});
const radon = isotope('Rn', 222, 86, 'Radon-222');
const polonium = isotope('Po', 218, 84, 'Polonium-218');
const helium = isotope('He', 4, 2, 'Helium-4');
const phosphorus = isotope('P', 32, 15, 'Fosfor-32');
const sulfur = isotope('S', 32, 16, 'Svovel-32');
const fluorine = isotope('F', 18, 9, 'Fluor-18');
const oxygen = isotope('O', 18, 8, 'Oksygen-18');
const cobalt = isotope('Co', 60, 27, 'Kobolt-60');
const excitedNickel = isotope('Ni*', 60, 28, 'Eksitert nikkel-60');
const nickel = isotope('Ni', 60, 28, 'Nikkel-60');

function nuclideHtml({symbol, mass, protons, name}) {
  return `<span class="rd-nuclide" role="img" aria-label="${name}, ${protons} protoner"><span class="rd-nuclide-top" aria-hidden="true">${mass}</span><span class="rd-nuclide-bottom" aria-hidden="true">${protons}</span><span class="rd-nuclide-symbol" aria-hidden="true">${symbol}</span></span>`;
}
const electron = '<span aria-label="elektron">e<sup>−</sup></span>';
const positron = '<span aria-label="positron">e<sup>+</sup></span>';
const gamma = '<span aria-label="gammafoton">γ</span>';
function equation(first, ...products) {
  return `<span class="rd-reaction"><span>${first}</span>${products.map((item, i) => `<span class="rd-term"><span>${i === 0 ? '→' : '+'}</span>${item}</span>`).join('')}</span>`;
}
function reaction(parent, ...products) {
  return equation(nuclideHtml(parent), ...products.map(item => typeof item === 'string' ? item : nuclideHtml(item)));
}

// Chart picks arrive as records from a same-origin iframe.
export function guideReaction({nuclide, daughter, mode, count}) {
  const read = (record, excited=false)=>{
    if (!record || !/^[A-Z][a-z]?$/.test(record.symbol) ||
        !Number.isInteger(record.a) || !Number.isInteger(record.z)) return null;
    const name = record.symbol+'-'+record.a;
    return isotope(record.symbol+(excited?'*':''),record.a,record.z,excited?'Eksitert '+name:name);
  };
  const parent = read(nuclide,mode==='gamma');
  if (!parent) return '';
  if (mode==='stable') return `<p><strong>${parent.name} er stabil.</strong> Kjernen blir værende i samme rute.</p>`;
  const product = read(daughter);
  if (!product) return `<p>Kartet har ikke nok opplysninger til å vise kjernereaksjonen for ${parent.name}.</p>`;
  const double = count===2;
  if (mode==='ec') {
    const capture = `<span class="rd-term">${nuclideHtml(parent)} <span>+</span> ${double?'2 ':''}${electron}</span>`;
    const label = double ? 'To protoner blir til to nøytroner.' : 'Et proton blir til et nøytron når kjernen tar opp et elektron.';
    return `<p>${label}</p>`+equation(capture,nuclideHtml(product));
  }
  const labels = {alpha:'Alfahenfall','beta-':'Beta minus','beta+':'Beta pluss',gamma:'Gammaovergang'};
  const particles = {alpha:helium,'beta-':electron,'beta+':positron,gamma};
  if (!Object.hasOwn(particles,mode)) return '<p>Denne omdanningen er ikke med i oversikten over strålingstyper.</p>';
  return `<p><strong>${labels[mode]}</strong>${mode==='gamma'?' · * betyr at kjernen har ekstra energi.':''}</p>`+
    reaction(parent,product,...Array(double?2:1).fill(particles[mode]));
}

const decayExamples = {
  alpha:{
    symbol:'α', label:'Alfa', parent:radon, daughter:polonium, protonChange:'−2', neutronChange:'−2',
    emitted:'Heliumkjerne', reaction:reaction(radon, polonium, helium),
    short:'To protoner og to nøytroner forlater kjernen samlet som én alfapartikkel.',
    title:'Hvorfor dannes en alfapartikkel?',
    detail:'Alfastråling kommer oftest fra svært tunge, ustabile atomkjerner. To protoner og to nøytroner er tett bundet sammen i en helium-4-kjerne. I et alfahenfall får både alfapartikkelen og datterkjernen bevegelsesenergi.'
  },
  'beta-':{
    symbol:'β⁻', label:'Beta minus', parent:phosphorus, daughter:sulfur, protonChange:'+1', neutronChange:'−1',
    emitted:'Elektron', reaction:reaction(phosphorus, sulfur, electron),
    short:'Ett nøytron i kjernen blir til et proton. Et elektron dannes og sendes ut.',
    title:'Hvordan blir et nøytron til et proton?',
    detail:'Beta minus er vanlig i ustabile kjerner med for mange nøytroner i forhold til protoner. Et nøytron i kjernen blir til et proton, og et elektron dannes og sendes ut.'
  },
  'beta+':{
    symbol:'β⁺', label:'Beta pluss', parent:fluorine, daughter:oxygen, protonChange:'−1', neutronChange:'+1',
    emitted:'Positron', reaction:reaction(fluorine, oxygen, positron),
    short:'Ett proton i kjernen blir til et nøytron. Et positron dannes og sendes ut.',
    title:'Hvordan blir et proton til et nøytron?',
    detail:'Beta pluss kan skje i ustabile kjerner med for mange protoner i forhold til nøytroner. Når det er nok energi til henfallet, blir et proton til et nøytron mens et positron dannes og sendes ut. Et positron har samme masse som et elektron og positiv ladning.'
  },
  gamma:{
    symbol:'γ', label:'Gamma', parent:excitedNickel, daughter:nickel, protonChange:'uendret', neutronChange:'uendret',
    emitted:'Ett eller flere fotoner', reaction:reaction(excitedNickel, nickel, gamma, gamma),
    short:'Nikkel-60* mister overskuddsenergi i to trinn, ett gammafoton om gangen.',
    title:'Hvor kommer gammafotonene fra?',
    detail:'Gammastråling kommer fra eksiterte atomkjerner, det vil si kjerner som har ekstra energi. Etter beta minus fra kobolt-60 går datterkjernen nikkel-60* vanligvis ned to energitrinn og sender ut ett gammafoton i hvert trinn. Protontallet og nøytrontallet er uendret under gammaovergangene.'
  }
};

// The four examples from the printed chart. The offsets follow directly from
// the change in proton number and mass, including zero change for a photon.
const carbon = isotope('C',14,6,'Karbon-14');
const nitrogen = isotope('N',14,7,'Nitrogen-14');
const barium = isotope('Ba',137,56,'Barium-137');
export const mapDecays = [
  ['alpha',radon,polonium,helium,'To til venstre og to ned','To protoner og to nøytroner sendes ut sammen som en heliumkjerne.'],
  ['beta-',carbon,nitrogen,electron,'Én til venstre og én opp','Et nøytron blir til et proton. Kjernen sender ut et elektron.'],
  ['beta+',fluorine,oxygen,positron,'Én til høyre og én ned','Et proton blir til et nøytron. Kjernen sender ut et positron.'],
  ['gamma',{...barium,symbol:'Ba*',name:'Eksitert barium-137'},barium,gamma,'Samme rute','Kjernen gir fra seg overskuddsenergi (*) som et foton og blir i samme rute.']
].map(([id,parent,daughter,particle,direction,description])=>{
  const dp=daughter.protons-parent.protons;
  return {id,dp,dn:daughter.mass-parent.mass-dp,direction,description,
    symbol:decayExamples[id].symbol,label:decayExamples[id].label,reaction:reaction(parent,daughter,particle)};
});

const modes = Object.entries(decayExamples);
const selectorHtml = modes.map(([key, d], i) => `<button type="button" data-rd-mode="${key}" aria-pressed="${i === 0}"><span aria-hidden="true">${d.symbol}</span>${d.label}</button>`).join('');
const tableHtml = modes.map(([key,d]) => `<tr role="row" data-move="${key}">
  <th role="rowheader" scope="row"><button class="rd-select" type="button" data-rd-choice="${key}" aria-label="Vis ${d.label.toLowerCase()} i animasjonen"><span class="rd-type">${d.symbol}</span>${d.label}</button></th>
  <td class="rd-emission-cell" role="cell"><div class="rd-emission"><strong class="rd-emitted">${d.emitted}</strong><button type="button" class="rd-help" data-rd-detail="${key}" aria-haspopup="dialog" aria-label="Se forklaring om ${d.label.toLowerCase()}">Se forklaring</button></div></td>
  <td class="rd-counts" role="cell"><span>Protontall <strong>${d.protonChange}</strong></span><span>Nøytrontall <strong>${d.neutronChange}</strong></span></td>
  <td class="rd-example" role="cell">${d.reaction}</td>
</tr>`).join('');

export const decayLessonHTML = `${styles}
<div class="rd-lesson" id="rd-lesson">
  <div class="model rd-layout" id="rd-decay-model" data-model-layout="custom">
  <div class="rd-table-wrap">
    <table role="table" class="rd-table" aria-label="Fire typer radioaktiv stråling">
      <thead role="rowgroup"><tr role="row"><th scope="col">Type</th><th scope="col">Utsendt stråling</th><th scope="col">Endring i kjernen</th><th scope="col">Eksempel på kjernereaksjon</th></tr></thead>
      <tbody role="rowgroup">${tableHtml}</tbody>
    </table>
  </div>
  <div class="rd-model">
    <div class="rd-modes" role="group" aria-label="Velg henfallstype">${selectorHtml}</div>
    <div class="model-visual rd-visual">
      <svg class="rd-plot" viewBox="0 0 440 192" role="img" aria-labelledby="rd-plot-title rd-plot-desc">
        <title id="rd-plot-title">Alfahenfall</title>
        <desc id="rd-plot-desc">Radon-222 sender ut en heliumkjerne og blir til polonium-218.</desc>
        <defs>
          <radialGradient id="rd-proton-shade" cx=".32" cy=".29" r=".72"><stop stop-color="#ffdbac"/><stop offset=".38" stop-color="#f1a36e"/><stop offset="1" stop-color="#aa593c"/></radialGradient>
          <radialGradient id="rd-neutron-shade" cx=".32" cy=".29" r=".72"><stop stop-color="#e0f4fd"/><stop offset=".38" stop-color="#8bc9f4"/><stop offset="1" stop-color="#3b6ba1"/></radialGradient>
          <radialGradient id="rd-field"><stop stop-color="#253f61"/><stop offset="1" stop-color="#111d30" stop-opacity="0"/></radialGradient>
        </defs>
        <ellipse cx="128" cy="96" rx="122" ry="88" fill="url(#rd-field)"/>
        <path d="M32 95H411" stroke="#7090ad" stroke-width=".7" opacity=".35"/>
        <text x="115" y="22" class="rd-schematic-label">Atomkjerne</text>
        <text x="322" y="22" class="rd-schematic-label">Utsendt stråling</text>
        <g id="rd-particles"></g>
        <text id="rd-core-name" x="115" y="173">Radon-222</text>
        <text id="rd-stage" x="322" y="173" class="rd-schematic-label">Før henfallet</text>
      </svg>
      <div class="rd-legend"><span><i class="rd-proton" aria-hidden="true"></i>Proton</span><span><i class="rd-neutron" aria-hidden="true"></i>Nøytron</span></div>
    </div>
    <div id="rd-current-equation" aria-live="polite">${decayExamples.alpha.reaction}</div>
    <p class="rd-short" id="rd-current-short">${decayExamples.alpha.short}</p>
  </div>
  </div>
  <dialog class="rd-dialog" id="rd-decay-dialog" aria-labelledby="rd-dialog-title">
    <div class="rd-dialog-head"><h3 id="rd-dialog-title"></h3><form method="dialog"><button type="submit">Lukk</button></form></div>
    <div id="rd-dialog-body"></div>
  </dialog>
</div>`;

const svgBead = (x, y, radius, proton, marker = '') => `<circle class="rd-bead" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${radius.toFixed(2)}" fill="url(#rd-${proton ? 'proton' : 'neutron'}-shade)" ${marker}/>`;
const centre = {x:115, y:95};

function coreBeads(isotope, betaMode) {
  const {mass, protons} = isotope;
  const radius = mass > 100 ? 49 : mass > 30 ? 41 : 36;
  const dotRadius = Math.min(8.5, radius * 1.03 / Math.sqrt(mass));
  const points = Array.from({length:mass}, (_, i) => {
    const r = radius * Math.sqrt((i + .5) / mass);
    const angle = i * Math.PI * (3 - Math.sqrt(5));
    const proton = Math.floor((i + 1) * protons / mass) > Math.floor(i * protons / mass);
    return {x:centre.x + r * Math.cos(angle),y:centre.y + r * Math.sin(angle),proton};
  });
  const desiredProton = betaMode === 'beta+';
  const converting = betaMode ? points.filter(p => p.proton === desiredProton).reduce((best,p) => p.x > best.x ? p : best) : null;
  const ordinary = points.filter(p => p !== converting).map(p => svgBead(p.x,p.y,dotRadius,p.proton)).join('');
  const change = converting ? svgBead(converting.x, converting.y, dotRadius, converting.proton, 'data-rd-converting') : '';
  return {ordinary, change, converting, dotRadius};
}

function alphaCluster() {
  return svgBead(-5.3,-5.3,6.6,true) + svgBead(5.3,-5.3,6.6,false) +
    svgBead(-5.3,5.3,6.6,false) + svgBead(5.3,5.3,6.6,true);
}
const rayPath = 'M-24 0 Q-20 -10 -16 0 T-8 0 T0 0 T8 0 T16 0 T24 0';

function sceneHtml(d, key) {
  const beta = key === 'beta-' || key === 'beta+';
  const core = coreBeads(key === 'alpha' ? d.daughter : d.parent, beta ? key : null);
  const glow = key === 'gamma' ? '<circle data-rd-glow cx="115" cy="95" r="49" fill="none" stroke="#f8cc6f" stroke-width="2" stroke-dasharray="3 5"/>' : '';
  const focus = core.converting ? `<circle data-rd-focus cx="${core.converting.x}" cy="${core.converting.y}" r="${core.dotRadius + 4}" stroke="#ffe8ad" stroke-width="1.7" fill="none" />` : '';
  const alpha = key === 'alpha' ? `<g data-rd-emit-a>${alphaCluster()}<text y="-19" class="rd-eject-label">α</text></g>` : '';
  const betaParticle = beta ? `<g data-rd-emit-a><circle r="7" fill="#c9a5f4" stroke="#f4e7ff" stroke-width="1.3"/><text y="-14" class="rd-eject-label">e${key === 'beta+' ? '⁺' : '⁻'}</text></g>` : '';
  const rays = key === 'gamma' ? `<g data-rd-emit-a><path d="${rayPath}" class="rd-ray"/><text y="-17" class="rd-eject-label">γ</text></g>
    <g data-rd-emit-b><path d="${rayPath}" class="rd-ray rd-ray-secondary"/><text y="-17" class="rd-eject-label">γ</text></g>` : '';
  const tracks = '<path data-rd-track-a class="rd-track" stroke="#be95f0"/><path data-rd-track-b class="rd-track" stroke="#a8ded8"/>';
  return {html:`${tracks}<g data-rd-core>${glow}${focus}${core.ordinary}${core.change}</g>${alpha}${betaParticle}${rays}`, from:core.converting || {x:158,y:95}};
}

const limit = x => Math.min(1, Math.max(0, x));
const ease = x => 1 - (1 - x) ** 2;
const lerp = (a,b,t) => a + (b-a) * t;
const translate = (node,x,y) => node.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);

function moveParticle(node, track, from, end, elapsed, release, travel, showBefore = false) {
  if (!node) return;
  const progress = ease(limit((elapsed - release) / travel));
  const x = lerp(from.x,end.x,progress), y = lerp(from.y,end.y,progress);
  const emitted = elapsed >= release;
  translate(node,x,y);
  node.setAttribute('opacity', emitted || showBefore ? '1' : '0');
  const label = node.querySelector('text');
  if (label) label.setAttribute('opacity', progress >= .3 ? '1' : '0');
  track.setAttribute('d', emitted ? `M${from.x} ${from.y}L${x} ${y}` : '');
}

function alphaDetails() {
  return `<svg viewBox="0 0 290 87" role="img" aria-label="En helium-4-kjerne med to protoner og to nøytroner">
    <circle cx="113" cy="44" r="35" fill="none" stroke="var(--green)" stroke-width="1.6"/>
    <circle cx="101" cy="32" r="14" fill="var(--rd-proton)"/><circle cx="125" cy="32" r="14" fill="var(--rd-neutron)"/>
    <circle cx="101" cy="56" r="14" fill="var(--rd-neutron)"/><circle cx="125" cy="56" r="14" fill="var(--rd-proton)"/>
    <circle cx="169" cy="34" r="6" fill="var(--rd-proton)"/><text x="181" y="38">2 protoner</text>
    <circle cx="169" cy="55" r="6" fill="var(--rd-neutron)"/><text x="181" y="59">2 nøytroner</text>
  </svg>`;
}

function betaDetails(minus) {
  const starting = minus ? ['n','rd-neutron'] : ['p','rd-proton'];
  const ending = minus ? ['p','rd-proton'] : ['n','rd-neutron'];
  return `<svg viewBox="0 0 295 82" role="img" aria-label="${minus ? 'Et nøytron blir til et proton, og et elektron sendes ut' : 'Et proton blir til et nøytron, og et positron sendes ut'}">
    <circle cx="38" cy="40" r="18" fill="var(--${starting[1]})"/><text x="38" y="44" text-anchor="middle" style="fill:#182b42;font-size:16px">${starting[0]}</text>
    <path d="M66 40h42m-7-6 7 6-7 6" fill="none" stroke="var(--ink)" stroke-width="2"/>
    <circle cx="141" cy="40" r="18" fill="var(--${ending[1]})"/><text x="141" y="44" text-anchor="middle" style="fill:#182b42;font-size:16px">${ending[0]}</text>
    <path d="M171 40h12m-6-6v12" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
    <circle cx="205" cy="40" r="6.5" fill="var(--rd-particle)"/><text x="219" y="44">${minus ? 'e⁻' : 'e⁺'}</text>
  </svg>${minus ? equation('n','p',electron) : equation('p','n',positron)}`;
}

function gammaDetails() {
  return `<svg viewBox="0 0 300 102" role="img" aria-label="Kjernen går ned to energitrinn og sender ut ett foton i hvert trinn">
    <text x="171" y="19">Høyere energi</text><text x="171" y="90">Grunntilstand</text>
    <path d="M28 15H155M28 52H155M28 86H155" stroke="var(--green)" stroke-width="2"/>
    <path d="M80 18v31m-5-6 5 6 5-6M110 55v28m-5-6 5 6 5-6" stroke="var(--ink)" stroke-width="2" fill="none"/>
    <path d="M168 38q6-8 12 0t12 0t12 0t12 0m-48 28q6-8 12 0t12 0t12 0t12 0" fill="none" stroke="var(--orange)" stroke-width="2"/>
    <text x="225" y="42">γ</text><text x="225" y="70">γ</text>
  </svg>`;
}

function detailHtml(key,d) {
  const figures = key === 'alpha' ? alphaDetails() : key === 'gamma' ? gammaDetails() : betaDetails(key === 'beta-');
  const steps = key === 'gamma' ? `<div class="rd-step"><strong>Først beta minus</strong>${reaction(cobalt,excitedNickel,electron)}<strong>Så to gammaoverganger</strong>${d.reaction}</div>` : '';
  return `<p>${d.detail}</p><div class="rd-detail-figure">${figures}</div>${steps}`;
}

export function mountDecayLesson(root, api) {
  const lesson = root.querySelector('#rd-lesson');
  if (!lesson) return;
  const scope = '#rd-decay-model';
  const find = selector => lesson.querySelector(selector);
  const holder = find('#rd-particles');
  const modeButtons = [...lesson.querySelectorAll('[data-rd-mode],[data-rd-choice]')];
  const modeFor = button => button.dataset.rdMode || button.dataset.rdChoice;
  const model = find(scope);
  const dialog = find('#rd-decay-dialog');
  const reducedMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let selected, decay, scene, elements, start, lastStage;

  function draw(now) {
    if (!decay) return;
    const release = 1.4, second = 2.28, period = 6.7;
    const elapsed = (reducedMotion?.matches || api.isPaused?.(scope)) && now === start ? 5 : (now - start) % period;
    const products = elapsed >= release;
    const recoil = ease(limit((elapsed - release) / 1.4));
    translate(elements.core,-10 * recoil,2 * recoil);
    if (elements.converting) {
      const proton = selected === 'beta-' ? products : !products;
      elements.converting.setAttribute('fill',`url(#rd-${proton ? 'proton' : 'neutron'}-shade)`);
      elements.focus.setAttribute('opacity', String(.3 + .7 * (1 - limit((elapsed - release) / .75))));
    }
    if (elements.glow) {
      const light = elapsed < release ? 1 : elapsed < second ? .5 : 0;
      elements.glow.setAttribute('opacity', String(light));
    }
    const pointA = {x:selected === 'gamma' ? 366 : 390,y:selected === 'gamma' ? 65 : 95};
    moveParticle(elements.a,elements.trackA,scene.from,pointA,elapsed,release,2.05,selected === 'alpha');
    moveParticle(elements.b,elements.trackB,scene.from,{x:352,y:128},elapsed,second,1.9);
    const stage = !products ? 'before' : selected === 'gamma' && elapsed < second ? 'middle' : 'after';
    if (stage === lastStage) return;
    lastStage = stage;
    model.setAttribute('data-rd-stage',stage);
    find('#rd-core-name').textContent = stage === 'after' ? decay.daughter.name : stage === 'middle' ? 'Nikkel-60*' : decay.parent.name;
    find('#rd-stage').textContent = stage === 'before' ? 'Før henfallet' : stage === 'middle' ? 'Første gammafoton' : selected === 'gamma' ? 'To gammafotoner' : decay.emitted;
  }

  function activate(key) {
    selected = key;
    decay = decayExamples[key];
    scene = sceneHtml(decay,key);
    holder.innerHTML = scene.html;
    elements = {
      core:holder.querySelector('[data-rd-core]'),
      converting:holder.querySelector('[data-rd-converting]'),
      focus:holder.querySelector('[data-rd-focus]'),
      glow:holder.querySelector('[data-rd-glow]'),
      a:holder.querySelector('[data-rd-emit-a]'),
      b:holder.querySelector('[data-rd-emit-b]'),
      trackA:holder.querySelector('[data-rd-track-a]'),
      trackB:holder.querySelector('[data-rd-track-b]')
    };
    model.setAttribute('data-rd-active', key);
    for (const button of modeButtons) button.setAttribute('aria-pressed',String(modeFor(button) === key));
    for (const row of lesson.querySelectorAll('[data-move]'))row.setAttribute('data-current',String(row.dataset.move===key));
    find('#rd-current-equation').innerHTML = decay.reaction;
    find('#rd-current-short').textContent = decay.short;
    find('#rd-plot-title').textContent = decay.label + ' – radioaktivt henfall';
    find('#rd-plot-desc').textContent = decay.short;
    start = api.now(scope);
    lastStage = null;
    draw(start);
    api.repaint(scope);
  }
  for (const button of modeButtons) button.addEventListener('click', () => activate(modeFor(button)));
  for (const button of lesson.querySelectorAll('[data-rd-detail]')) {
    button.addEventListener('click', () => {
      const id = button.dataset.rdDetail;
      const d = decayExamples[id];
      if (id !== selected) activate(id);
      find('#rd-dialog-title').textContent = d.title;
      find('#rd-dialog-body').innerHTML = detailHtml(id,d);
      dialog.showModal();
    });
  }
  api.onFrame(draw,scope);
  activate('alpha');
}
