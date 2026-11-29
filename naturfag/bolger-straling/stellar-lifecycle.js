const stages = {
  cloud:{name:'Gass og støv',description:'Stjerner dannes i kalde skyer av gass og støv. Tyngdekraften kan samle deler av skyen til tette klumper.'},
  protostar:{name:'Protostjerne',description:'Gassen faller inn mot sentrum og blir varmere. Når kjernen blir varm og tett nok til å holde i gang fusjon av hydrogen, har det blitt en stjerne.'},
  sun:{name:'Hovedseriestjerne',description:'Hydrogenkjerner smelter sammen til helium i kjernen og frigjør energi. Sola har vært i denne fasen i rundt 4,6 milliarder år og har omtrent fem milliarder år igjen i hovedserien.',flag:'Sola er her nå'},
  giant:{name:'Rød kjempe',description:'Når hydrogenet i kjernen tar slutt, krymper kjernen og de ytre lagene utvider seg. Overflaten blir kjøligere og rødere.'},
  nebula:{name:'Planetarisk tåke',description:'Stjernen mister de ytre gasslagene. Lys fra den varme kjernen får gassen rundt til å lyse.'},
  white:{name:'Hvit dverg',description:'Den varme, tette kjernen blir igjen. En hvit dverg er omtrent på størrelse med jorda og kjøles langsomt ned.'},
  massive:{name:'Massiv hovedseriestjerne',description:'Den store massen gir høyt trykk og temperatur i kjernen. Stjernen bruker opp hydrogenet i kjernen raskere enn sola og har derfor en kortere hovedseriefase.'},
  supergiant:{name:'Rød superkjempe',description:'Mange massive stjerner svulmer opp til røde superkjemper. I de varmeste delene kan fusjon bygge tyngre grunnstoffer helt opp til jern.'},
  explosion:{name:'Supernova',description:'Kjernen i en massiv stjerne kan kollapse. Da kan en voldsom eksplosjon slynge de ytre lagene ut i rommet.'},
  neutron:{name:'Nøytronstjerne',description:'En kollapset kjerne kan bli en ekstremt tett stjernerest, med omtrent en solmasse eller mer i en kule rundt 20 km i diameter. Strålene viser en roterende nøytronstjerne som kalles en pulsar.'},
  blackhole:{name:'Sort hull',description:'En svært tung restkjerne kan kollapse videre og danne et sort hull. Innenfor hendelseshorisonten kan ingenting slippe ut, heller ikke lys. Den lyse ringen viser varm gass utenfor hullet.'}
};

const styles = `<style>
.topic-page .stl-model{max-width:none;margin:12px 0;padding:clamp(10px,1.6vw,18px);container-type:inline-size}
.stl-diagram{--stl-bg:#0a1421;--stl-faint:#c4d1dd;position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(110px,1fr) minmax(0,4.9fr);gap:26px;padding:17px;color:#eef4f9;background:radial-gradient(ellipse at 0% 38%,#152337,var(--stl-bg) 44%);border:1px solid #263449;border-radius:12px}
.stl-diagram h4{color:#edf4fb;font-size:13px;line-height:1.25;margin:0}
.stl-origin{display:grid;align-content:center;gap:10px;min-width:0}
.stl-origin h4{text-align:center}
.stl-stage{--stl-active:#8dd9eb;position:relative;display:flex;flex-direction:column;width:100%;height:100%;min-width:0;padding:0;color:#edf4fb;background:#101e2d;border:1px solid #324355;border-radius:8px;overflow:hidden;font:inherit;text-align:center;cursor:pointer}
.stl-stage:hover,.stl-stage[aria-pressed=true]{border-color:var(--stl-active);background:#1a2a3c}
.stl-stage:focus-visible{outline:2px solid var(--stl-active);outline-offset:3px;z-index:3}
.stl-art{display:block;width:100%;aspect-ratio:1.38;min-height:0;max-height:128px;object-fit:cover;background:#0a121e}
[data-stellar-stage=massive] .stl-art{filter:saturate(.6)}
.stl-stage-name{display:grid;align-content:center;justify-items:center;gap:3px;width:100%;flex:1;padding:6px 3px;min-height:38px;font-size:12px;font-weight:650;line-height:1.17;overflow-wrap:anywhere}
.stl-stage-flag{color:#ffdaad;font-size:10px;font-weight:550}
.stl-origin-arrow{justify-self:center;width:9px;height:12px;color:var(--stl-faint);background:currentColor;clip-path:polygon(44% 0,56% 0,56% 65%,100% 65%,50% 100%,0 65%,44% 65%)}
.stl-routes{position:relative;display:grid;gap:13px;min-width:0}
.stl-routes::before{content:'';position:absolute;left:-14px;top:30%;height:50%;width:13px;border-left:1px solid #7a97ad;border-block:1px solid #7a97ad;pointer-events:none}
.stl-routes::after{content:'';position:absolute;left:-26px;top:63%;width:12px;border-top:1px solid #7a97ad;pointer-events:none}
.stl-route{min-width:0;border-radius:9px;--stl-accent:#80d0e4}
.stl-route-sun{--stl-accent:#ffce92}
.stl-route-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 9px;margin-bottom:7px}
.stl-route-head h4{color:var(--stl-accent)}
.stl-mass{color:var(--stl-faint);font-size:11px}
.stl-chain{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch;gap:14px;margin:0;padding:0;list-style:none}
.stl-chain li{position:relative;min-width:0}
.stl-chain>li+li::before{content:'';position:absolute;left:-13px;top:43%;width:11px;height:8px;background:var(--stl-accent);opacity:.72;clip-path:polygon(0 43%,66% 43%,66% 0,100% 50%,66% 100%,66% 57%,0 57%);pointer-events:none}
.stl-route .stl-stage{--stl-active:var(--stl-accent)}
.stl-chain>.stl-ending{display:grid;align-content:center;gap:4px}
.stl-ending .stl-stage{display:grid;grid-template-columns:minmax(26px,42px) minmax(0,1fr);align-items:center;min-height:40px}
.stl-ending .stl-art{height:100%;min-height:39px;aspect-ratio:auto}
.stl-ending .stl-stage-name{justify-items:start;text-align:left;font-size:11px;padding:5px 3px}
.stl-ending .stl-either{color:var(--stl-faint);font-size:10px;line-height:1.1;text-align:center}
.stl-switcher{display:none}
.stl-readout{display:grid;grid-template-columns:minmax(110px,1fr) minmax(0,4fr);gap:4px 12px;align-content:start;padding:10px 11px;min-height:70px;margin:10px 0 0;border:1px solid var(--line);border-radius:9px;background:var(--green-soft)}
.stl-readout strong{color:var(--green);font-size:13px;line-height:1.45}
.stl-readout p{margin:0;color:var(--ink);font-size:13px;line-height:1.45}
.stl-more{margin-top:10px;font-size:12px;color:var(--muted)}
.stl-more summary{width:fit-content;color:var(--green);font-weight:650;cursor:pointer}
.stl-more p{margin:6px 0 0;max-width:81ch}
@container (max-width:670px){
  .stl-diagram{grid-template-columns:minmax(0,1fr);padding:12px;gap:12px}
  .stl-origin{grid-template-columns:minmax(0,1fr) 14px minmax(0,1fr);align-items:center}
  .stl-origin h4{grid-column:1/-1;text-align:left}
  .stl-origin .stl-art{max-height:82px}
  .stl-origin-arrow{rotate:-90deg}
  .stl-routes::before,.stl-routes::after{display:none}
  .stl-switcher{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
  .stl-switcher button{padding:6px;min-height:32px;background:#132337;border:1px solid #3b5063;border-radius:6px;color:#e2edf5;font:inherit;font-size:12px;font-weight:650;cursor:pointer}
  .stl-switcher button[aria-pressed=true]{background:#26394c;border-color:#a9cfe1}
  .stl-switcher button:focus-visible{outline:2px solid #c2edff;outline-offset:2px}
  .stl-diagram[data-stellar-route-active=sun] .stl-route-massive,.stl-diagram[data-stellar-route-active=massive] .stl-route-sun{display:none}
}
@container (max-width:510px){
  .stl-origin .stl-stage-name{min-height:31px}
  .stl-chain{grid-template-columns:minmax(0,1fr);gap:12px}
  .stl-chain>li+li::before{top:-11px;left:29px;rotate:90deg}
  .stl-chain .stl-stage{display:grid;grid-template-columns:66px minmax(0,1fr);align-items:center;min-height:52px}
  .stl-chain .stl-art{width:66px;height:100%;max-height:61px;aspect-ratio:auto}
  .stl-chain .stl-stage-name{justify-items:start;text-align:left;padding:6px 9px}
  .stl-chain>.stl-ending{gap:5px;padding-left:12px;border-left:1px solid #7093aa}
  .stl-chain>.stl-ending::before{left:17px}
  .stl-ending .stl-either{text-align:left;margin-left:10px}
  .stl-readout{grid-template-columns:1fr;min-height:105px}
}
</style>`;

const artwork = key => new URL(`./stellar-art/${key}.webp`,import.meta.url).href;

function stageButton(key) {
  const {name,flag,description} = stages[key];
  return `<button type="button" class="stl-stage" data-stellar-stage="${key}" aria-pressed="false" aria-describedby="stl-description-${key}">
    <img class="stl-art" src="${artwork(key)}" width="320" height="320" alt="" loading="lazy" decoding="async">
    <span class="stl-stage-name">${name}${flag?`<span class="stl-stage-flag">${flag}</span>`:''}</span>
    <span id="stl-description-${key}" hidden>${description}</span>
  </button>`;
}
const listStages = keys => keys.map(key=>`<li>${stageButton(key)}</li>`).join('');
const overview = {name:'Startmassen styrer livsløpet',description:'Massive stjerner bruker opp brenselet raskere. Hvor mye masse som er igjen på slutten, påvirker hvilken stjernerest som blir dannet. Velg et stadium for å lese mer.'};

export const stellarLifecycleHtml = `${styles}
<div class="model stl-model" id="ce-stellar-lifecycle" data-model-layout="custom">
  <div class="stl-diagram" data-stellar-route-active="sun" role="group" aria-label="Stjernedannelse og to veier gjennom stjernelivet">
    <div class="stl-origin">
      <h4>Stjernedannelse</h4>
      ${stageButton('cloud')}
      <span class="stl-origin-arrow" aria-hidden="true"></span>
      ${stageButton('protostar')}
    </div>
    <div class="stl-switcher" role="group" aria-label="Velg livsløp">
      <button type="button" data-stellar-route-choice="sun" aria-controls="ce-stellar-route-sun" aria-pressed="true">Stjerne som sola</button>
      <button type="button" data-stellar-route-choice="massive" aria-controls="ce-stellar-route-massive" aria-pressed="false">Massiv stjerne</button>
    </div>
    <div class="stl-routes">
      <section class="stl-route stl-route-sun" id="ce-stellar-route-sun" aria-labelledby="ce-stellar-sun-title">
        <div class="stl-route-head"><h4 id="ce-stellar-sun-title">Stjerne som sola</h4><span class="stl-mass">Eksempel med 1 solmasse</span></div>
        <ol class="stl-chain" aria-label="Livsløp for en stjerne som sola">${listStages(['sun','giant','nebula','white'])}</ol>
      </section>
      <section class="stl-route stl-route-massive" id="ce-stellar-route-massive" aria-labelledby="ce-stellar-massive-title">
        <div class="stl-route-head"><h4 id="ce-stellar-massive-title">Massiv stjerne</h4><span class="stl-mass">Fra rundt 8 solmasser</span></div>
        <ol class="stl-chain" aria-label="Et mulig livsløp for en massiv stjerne">
          ${listStages(['massive','supergiant','explosion'])}
          <li class="stl-ending">
            ${stageButton('neutron')}
            <span class="stl-either">eller</span>
            ${stageButton('blackhole')}
          </li>
        </ol>
      </section>
    </div>
  </div>
  <div class="stl-readout" id="ce-stellar-stage-info" aria-live="polite" aria-atomic="true">
    <strong data-stellar-info-title>${overview.name}</strong>
    <p data-stellar-info-text>${overview.description}</p>
  </div>
  <details class="stl-more">
    <summary>Om massegrensene i modellen</summary>
    <p>Én solmasse er massen til sola. En protostjerne trenger omtrent 0,08 solmasser for å holde i gang hydrogenfusjon. Lettere objekter som dannes på samme måte, kalles brune dverger.</p>
    <p>Grensen for kjernekollaps ligger rundt 8 solmasser ved fødselen. Hvor mye masse stjernen mister underveis, kan påvirke utfallet. Resten kan bli en nøytronstjerne eller et sort hull, og noen massive stjerner kollapser direkte til sorte hull.</p>
    <p>Bildene viser typiske stadier med illustrerte farger og størrelser.</p>
  </details>
</div>`;

export function mountStellarLifecycle(root) {
  const model = root.querySelector('#ce-stellar-lifecycle');
  if (!model) return;
  const diagram = model.querySelector('.stl-diagram');
  const panel = model.querySelector('#ce-stellar-stage-info');
  const infoTitle = panel.querySelector('[data-stellar-info-title]');
  const infoText = panel.querySelector('[data-stellar-info-text]');
  const stageButtons = Array.from(diagram.querySelectorAll('[data-stellar-stage]'));
  const routeButtons = Array.from(diagram.querySelectorAll('[data-stellar-route-choice]'));
  const listeners = [];
  let selected = null;
  let showing = null;
  let pointerX, pointerY;
  const listen = (target,type,handler) => {
    target.addEventListener(type,handler);
    listeners.push(()=>target.removeEventListener(type,handler));
  };
  function show(button) {
    if (showing === button) return;
    showing = button;
    const stage = button ? stages[button.getAttribute('data-stellar-stage')] : overview;
    infoTitle.textContent = stage.name;
    infoText.textContent = stage.description;
  }
  function select(button) {
    selected?.setAttribute('aria-pressed','false');
    selected = button;
    selected?.setAttribute('aria-pressed','true');
    show(selected);
  }
  for (const button of stageButtons) {
    listen(button,'pointermove',event=>{
      // Scrolling the readout into view can move a different stage under a stationary pointer.
      if (event.pointerType==='touch' || (event.clientX===pointerX && event.clientY===pointerY)) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      show(button);
    });
    listen(button,'pointerleave',()=>{if(model.ownerDocument.activeElement!==button)show(selected);});
    listen(button,'focus',()=>show(button));
    listen(button,'blur',()=>show(selected));
    listen(button,'click',event=>{
      if (event.detail>0) {
        pointerX = event.clientX;
        pointerY = event.clientY;
      }
      select(button);
      const view = model.ownerDocument.defaultView;
      const bounds = panel.getBoundingClientRect();
      if (view && bounds.bottom>view.innerHeight) panel.scrollIntoView({block:'nearest',behavior:'instant'});
    });
    listen(button,'keydown',event=>{if(event.key==='Escape')select(null);});
  }
  for (const button of routeButtons) {
    listen(button,'click',()=>{
      const route = button.getAttribute('data-stellar-route-choice');
      diagram.setAttribute('data-stellar-route-active',route);
      routeButtons.forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
      const routeSection = selected?.closest('.stl-route');
      if (routeSection && routeSection.id!==button.getAttribute('aria-controls')) select(null);
      else show(selected);
    });
  }
  return ()=>listeners.forEach(remove=>remove());
}
