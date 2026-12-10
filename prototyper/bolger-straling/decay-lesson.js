const styles = `<style>
.rd-lesson{container:rd-lesson / inline-size;--rd-proton:#ed955f;--rd-neutron:#7fc2f4;--rd-particle:#c9a5f4;--rd-photon:#f8cc6f;--rd-quiet:#a7bbd6;--rd-scene:#111d30;--rd-scene-ink:#eef5ff}
.rd-table-wrap{margin:12px 0 16px;border:1px solid var(--line);border-radius:12px;overflow:hidden}
.rd-table{width:100%;border-collapse:collapse;text-align:left;font-size:.88rem}
.rd-table thead{background:var(--green-soft);color:var(--ink)}
.rd-table th,.rd-table td{padding:9px 11px;vertical-align:middle}
.rd-table tbody tr+tr{border-top:1px solid var(--line)}
.rd-table tbody th{min-width:96px}
.rd-table .rd-help{display:block;margin-top:5px}
.rd-help,.rd-dialog button{border:1px solid var(--line);border-radius:7px;background:var(--surface);color:var(--green);padding:5px 8px;font:inherit;font-size:.84em;font-weight:700;cursor:pointer}
.rd-help:hover,.rd-dialog button:hover{background:var(--green-soft);border-color:var(--green)}
.rd-type{display:inline-block;margin-right:.26em;color:var(--green);font-size:1.23em}
.rd-counts span{display:block;white-space:nowrap}
.rd-reaction{display:flex;align-items:center;flex-wrap:wrap;gap:.35em .45em;font-size:1.1em;font-weight:700;line-height:1.25}
.rd-term{display:inline-flex;align-items:baseline;gap:.35em;white-space:nowrap}
.rd-nuclide{display:inline-grid;grid-template-columns:auto auto;grid-template-rows:auto auto;gap:0 .11em;align-items:center;vertical-align:middle;line-height:1}
.rd-nuclide-top,.rd-nuclide-bottom{font-size:.63em;text-align:right;line-height:1.05}
.rd-nuclide-symbol{grid-column:2;grid-row:1 / 3}
.rd-example .rd-reaction{font-size:1.5rem;gap:.28em .35em}
.rd-example .rd-term{align-items:center}
.rd-example .rd-nuclide-top,.rd-example .rd-nuclide-bottom{font-size:.74em;font-variant-numeric:tabular-nums}
.topic-page .rd-model.model{max-width:820px}
.rd-model .rd-modes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:10px}
.rd-modes button{min-height:37px;padding:6px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:inherit;font-size:.89rem;font-weight:700;cursor:pointer}
.rd-modes button[aria-pressed=true]{border-color:var(--green);background:var(--green-soft);color:var(--green)}
.rd-modes button span{font-size:1.12em;margin-right:.24em}
.rd-model .rd-visual{max-width:650px;margin-inline:auto}
.rd-model.model svg.rd-plot{display:block;min-height:0;max-height:none;background:var(--rd-scene);border-radius:10px}
.rd-plot text{fill:var(--rd-scene-ink);font:700 15px system-ui,sans-serif;text-anchor:middle}
.rd-plot .rd-schematic-label{fill:var(--rd-quiet);font-size:12px;font-weight:600}
.rd-plot .rd-eject-label{font-size:13px}
.rd-plot .rd-bead{stroke:#0b1930;stroke-width:.85}
.rd-plot .rd-ray{fill:none;stroke:var(--rd-photon);stroke-width:3;stroke-linecap:round;filter:drop-shadow(0 0 3px #f8cc6f91)}
.rd-plot .rd-ray-secondary{opacity:.76}
.rd-plot .rd-track{fill:none;stroke-width:1.4;stroke-dasharray:3 5}
.rd-legend{display:flex;justify-content:center;gap:8px 15px;flex-wrap:wrap;padding-top:7px;color:var(--muted);font-size:.8rem}
.rd-legend span{display:inline-flex;align-items:center;gap:5px}
.rd-legend i{width:10px;height:10px;border-radius:50%;display:inline-block;box-shadow:inset 0 0 0 1px #1a2d4b54}
.rd-proton{background:var(--rd-proton)}.rd-neutron{background:var(--rd-neutron)}
.rd-model .rd-reaction{justify-content:center;margin:12px 0 5px;color:var(--ink);font-size:clamp(1.05rem,2.3vw,1.32rem)}
.rd-model .rd-short{margin:6px 0;color:var(--ink);text-align:center;font-size:.89rem}
.rd-model .rd-note{margin:7px 0 0;color:var(--muted);text-align:center;font-size:.79rem}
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
@container rd-lesson (max-width:620px){
 .rd-table-wrap{border:0;overflow:visible}
 .rd-table,.rd-table tbody{display:block;width:100%}
 .rd-table thead{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%)}
 .rd-table tbody tr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding:9px 10px;gap:6px 8px;border:1px solid var(--line);border-radius:9px;margin:0 0 7px}
 .rd-table th,.rd-table td{padding:0;min-width:0}
 .rd-table tbody th,.rd-table .rd-example{grid-column:1 / -1}
 .rd-example{border-top:1px solid var(--line);padding-top:6px!important}
 .rd-table .rd-help{display:inline-block;margin:4px 0 0;min-height:29px}
 .rd-counts span{white-space:normal}
 .rd-model .rd-modes{grid-template-columns:repeat(2,minmax(0,1fr))}
 .rd-model .rd-visual{margin-inline:-3px}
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
const neutrino = '<span aria-label="elektronnøytrino">ν<sub>e</sub></span>';
const antineutrino = '<span aria-label="elektronantinøytrino">ν̄<sub>e</sub></span>';
const gamma = '<span aria-label="gammafoton">γ</span>';
function equation(first, ...products) {
  return `<div class="rd-reaction"><span>${first}</span>${products.map((item, i) => `<span class="rd-term"><span>${i === 0 ? '→' : '+'}</span>${item}</span>`).join('')}</div>`;
}
function reaction(parent, ...products) {
  return equation(nuclideHtml(parent), ...products.map(item => typeof item === 'string' ? item : nuclideHtml(item)));
}

const decayExamples = {
  alpha:{
    symbol:'α', label:'Alfa', parent:radon, daughter:polonium, protonChange:'−2', neutronChange:'−2',
    emitted:'Heliumkjerne', reaction:reaction(radon, polonium, helium),
    short:'To protoner og to nøytroner forlater kjernen samlet som én alfapartikkel.',
    title:'Hvorfor dannes en alfapartikkel?',
    detail:'De to protonene og de to nøytronene er særlig tett bundet i en helium-4-kjerne. De laveste energitilstandene er fylt for både protoner og nøytroner. I noen tunge kjerner kan en heliumkjerne og den gjenværende datterkjernen dannes med lavere samlet energi.'
  },
  'beta-':{
    symbol:'β⁻', label:'Beta minus', parent:phosphorus, daughter:sulfur, protonChange:'+1', neutronChange:'−1',
    emitted:'Elektron og antinøytrino', reaction:reaction(phosphorus, sulfur, electron, antineutrino),
    short:'Ett nøytron i kjernen blir til et proton. Elektronet og antinøytrinoet dannes og sendes ut.',
    title:'Hvordan blir et nøytron til et proton?',
    detail:'Et nøytron i kjernen omdannes til et proton gjennom den svake kjernekraften. Det dannes samtidig et elektron og et elektronantinøytrino, som begge forlater kjernen.'
  },
  'beta+':{
    symbol:'β⁺', label:'Beta pluss', parent:fluorine, daughter:oxygen, protonChange:'−1', neutronChange:'+1',
    emitted:'Positron og nøytrino', reaction:reaction(fluorine, oxygen, positron, neutrino),
    short:'Ett proton i kjernen blir til et nøytron. Positronet og nøytrinoet dannes og sendes ut.',
    title:'Hvordan blir et proton til et nøytron?',
    detail:'I enkelte kjerner er det nok energi til at et proton omdannes til et nøytron. Samtidig dannes et positron, som har samme masse som elektronet og positiv ladning, og et elektronnøytrino. Begge sendes ut.'
  },
  gamma:{
    symbol:'γ', label:'Gamma', parent:excitedNickel, daughter:nickel, protonChange:'uendret', neutronChange:'uendret',
    emitted:'Ett eller flere fotoner', reaction:reaction(excitedNickel, nickel, gamma, gamma),
    short:'Nikkel-60* mister overskuddsenergi i to trinn, ett gammafoton om gangen.',
    title:'Hvor kommer gammafotonene fra?',
    detail:'Kobolt-60 kan først henfalle med beta minus. Datterkjernen nikkel-60* har da ekstra energi. Protonene og nøytronene ordner seg i en tilstand med lavere energi. I dette eksemplet sendes det vanligvis ut et gammafoton ved hver av to overganger. Protontallet og nøytrontallet er de samme gjennom gammaovergangene.'
  }
};

const modes = Object.entries(decayExamples);
const selectorHtml = modes.map(([key, d], i) => `<button type="button" data-rd-mode="${key}" aria-pressed="${i === 0}"><span aria-hidden="true">${d.symbol}</span>${d.label}</button>`).join('');
const tableHtml = modes.map(([key,d]) => `<tr role="row">
  <th role="rowheader" scope="row"><span class="rd-type">${d.symbol}</span>${d.label}</th>
  <td role="cell">${d.emitted}<button type="button" class="rd-help" data-rd-detail="${key}" aria-haspopup="dialog" aria-label="Se hvordan ${d.label.toLowerCase()} skjer">Se forklaring</button></td>
  <td class="rd-counts" role="cell"><span>Protontall <strong>${d.protonChange}</strong></span><span>Nøytrontall <strong>${d.neutronChange}</strong></span></td>
  <td class="rd-example" role="cell">${d.reaction}</td>
</tr>`).join('');

export const decayLessonHTML = `${styles}
<div class="rd-lesson" id="rd-lesson">
  <p>Ved et radioaktivt henfall endrer kjernen seg og sender ut stråling. En datterkjerne med ekstra energi kan sende ut gammastråling etterpå.</p>
  <div class="rd-table-wrap">
    <table role="table" class="rd-table" aria-label="Fire typer radioaktiv stråling">
      <thead role="rowgroup"><tr role="row"><th scope="col">Type</th><th scope="col">Det som sendes ut</th><th scope="col">Endring i kjernen</th><th scope="col">Eksempel på kjernereaksjon</th></tr></thead>
      <tbody role="rowgroup">${tableHtml}</tbody>
    </table>
  </div>
  <div class="model rd-model" id="rd-decay-model" data-model-layout="custom">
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
    <p class="rd-note">Kjernene er skjematiske. Størrelser og bevegelse er forstørret for å gjøre henfallet synlig.</p>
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
  const betaParticles = beta ? `<g data-rd-emit-a><circle r="7" fill="#c9a5f4" stroke="#f4e7ff" stroke-width="1.3"/><text y="-14" class="rd-eject-label">e${key === 'beta+' ? '⁺' : '⁻'}</text></g>
    <g data-rd-emit-b><path d="M0 -5 5 0 0 5 -5 0Z" fill="#172942" stroke="#b4f4e1" stroke-width="1.8"/><text y="-12" class="rd-eject-label">${key === 'beta+' ? 'νₑ' : 'ν̄ₑ'}</text></g>` : '';
  const rays = key === 'gamma' ? `<g data-rd-emit-a><path d="${rayPath}" class="rd-ray"/><text y="-17" class="rd-eject-label">γ</text></g>
    <g data-rd-emit-b><path d="${rayPath}" class="rd-ray rd-ray-secondary"/><text y="-17" class="rd-eject-label">γ</text></g>` : '';
  const tracks = '<path data-rd-track-a class="rd-track" stroke="#be95f0"/><path data-rd-track-b class="rd-track" stroke="#a8ded8"/>';
  return {html:`${tracks}<g data-rd-core>${glow}${focus}${core.ordinary}${core.change}</g>${alpha}${betaParticles}${rays}`, from:core.converting || {x:158,y:95}};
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
  return `<svg viewBox="0 0 295 82" role="img" aria-label="${minus ? 'Nøytron blir til proton' : 'Proton blir til nøytron'} og sender ut to partikler">
    <circle cx="38" cy="40" r="18" fill="var(--${starting[1]})"/><text x="38" y="44" text-anchor="middle" style="fill:#182b42;font-size:16px">${starting[0]}</text>
    <path d="M66 40h42m-7-6 7 6-7 6" fill="none" stroke="var(--ink)" stroke-width="2"/>
    <circle cx="141" cy="40" r="18" fill="var(--${ending[1]})"/><text x="141" y="44" text-anchor="middle" style="fill:#182b42;font-size:16px">${ending[0]}</text>
    <path d="M170 40L217 22m-8-3 8 3-4 7M170 40l47 17m-4-7 4 7-8 3" fill="none" stroke="var(--muted)" stroke-width="1.6"/>
    <circle cx="230" cy="19" r="6.5" fill="var(--rd-particle)"/><text x="244" y="23">${minus ? 'e⁻' : 'e⁺'}</text>
    <path d="M230 53 236 59 230 65 224 59Z" fill="none" stroke="var(--green)" stroke-width="1.6"/><text x="244" y="63">${minus ? 'ν̄ₑ' : 'νₑ'}</text>
  </svg>${minus ? equation('n','p',electron,antineutrino) : equation('p','n',positron,neutrino)}`;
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
  const steps = key === 'gamma' ? `<div class="rd-step"><strong>Først beta minus</strong>${reaction(cobalt,excitedNickel,electron,antineutrino)}<strong>Så to gammaoverganger</strong>${d.reaction}</div>` : '';
  return `<div class="rd-detail-figure">${figures}</div><p>${d.detail}</p>${steps}`;
}

export function mountDecayLesson(root, api) {
  const lesson = root.querySelector('#rd-lesson');
  if (!lesson) return;
  const scope = '#rd-decay-model';
  const find = selector => lesson.querySelector(selector);
  const holder = find('#rd-particles');
  const modeButtons = [...lesson.querySelectorAll('[data-rd-mode]')];
  const model = find(scope);
  const dialog = find('#rd-decay-dialog');
  const reducedMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let selected, decay, scene, elements, start, lastStage;

  function draw(now) {
    if (!decay) return;
    const release = 1.4, second = 2.28, period = 6.7;
    const elapsed = (reducedMotion?.matches || api.isPaused?.(scope)) && now === start ? 5 : (now - start) % period;
    const isBeta = selected === 'beta-' || selected === 'beta+';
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
    const pointA = {x:390,y:isBeta ? 63 : selected === 'gamma' ? 65 : 95};
    moveParticle(elements.a,elements.trackA,scene.from,pointA,elapsed,release,2.05,selected === 'alpha');
    const pointB = {x:365,y:isBeta ? 138 : 128};
    moveParticle(elements.b,elements.trackB,scene.from,pointB,elapsed,isBeta ? release : second,1.9);
    const stage = !products ? 'before' : selected === 'gamma' && elapsed < second ? 'middle' : 'after';
    if (stage === lastStage) return;
    lastStage = stage;
    model.setAttribute('data-rd-stage',stage);
    find('#rd-core-name').textContent = stage === 'after' ? decay.daughter.name : stage === 'middle' ? 'Nikkel-60*' : decay.parent.name;
    find('#rd-stage').textContent = stage === 'before' ? 'Før henfallet' : stage === 'middle' ? 'Første gammafoton' : decay.emitted;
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
    for (const button of modeButtons) button.setAttribute('aria-pressed',String(button.dataset.rdMode === key));
    find('#rd-current-equation').innerHTML = decay.reaction;
    find('#rd-current-short').textContent = decay.short;
    find('#rd-plot-title').textContent = decay.label + ' – radioaktivt henfall';
    find('#rd-plot-desc').textContent = decay.short;
    start = api.now(scope);
    lastStage = null;
    draw(start);
    api.repaint(scope);
  }
  for (const button of modeButtons) button.addEventListener('click', () => activate(button.dataset.rdMode));
  for (const button of lesson.querySelectorAll('[data-rd-detail]')) {
    button.addEventListener('click', () => {
      const id = button.dataset.rdDetail;
      const d = decayExamples[id];
      find('#rd-dialog-title').textContent = d.title;
      find('#rd-dialog-body').innerHTML = detailHtml(id,d);
      dialog.showModal();
    });
  }
  api.onFrame(draw,scope);
  activate('alpha');
}
