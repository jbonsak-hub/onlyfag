const protonCount = 14;
const neutronCount = 2;
const heliumCount = neutronCount/2;
const hydrogenCount = protonCount-2*heliumCount;
const nucleonCount = protonCount+neutronCount;
const nucleusCount = hydrogenCount+heliumCount;

export function primordialAbundance(mode='mass') {
  return mode==='count'
    ? {hydrogen:hydrogenCount/nucleusCount,helium:heliumCount/nucleusCount}
    : {hydrogen:hydrogenCount/nucleonCount,helium:4*heliumCount/nucleonCount};
}

const stages = [
  {key:'free',at:0,jump:0,tab:'Start',title:'Før kjernene dannes',
    explanation:'Teorien gir omtrent sju protoner per nøytron etter noen minutter. Her følger vi 14 protoner og 2 nøytroner.',
    description:'Fjorten protoner og to nøytroner beveger seg fritt.'},
  {key:'deuterium',at:24,jump:32,tab:'Hydrogen-2',title:'De første parene holder sammen',
    explanation:'Når universet kjøles ned, kan et proton og et nøytron holde sammen. De danner hydrogen‑2 (deuterium).',
    description:'To par av protoner og nøytroner danner to deuteriumkjerner og sender ut gammafotoner.'},
  {key:'intermediate',at:53,jump:64,tab:'Helium-3',title:'Et proton til gir helium',
    explanation:'Den ene deuteriumkjernen fanger et proton og sender ut et gammafoton. Med to protoner er den blitt helium.',
    description:'Helium-3 med to protoner og ett nøytron ligger ved siden av en deuteriumkjerne.'},
  {key:'finished',at:81,jump:100,tab:'Helium-4',title:'Fire av seksten i helium-4',
    explanation:'To protoner og to nøytroner blir igjen i helium-4. De tolv andre protonene er hydrogenkjerner.',
    description:'Tolv frie protoner er hydrogenkjerner. To protoner og to nøytroner er bundet i én helium-4-kjerne.'}
];

const styles = `<style>
.topic-page #bb-abundance-model{max-width:none;padding:12px 14px 9px;container-type:inline-size}
.bb-pe-upper{display:grid;grid-template-columns:minmax(0,1.8fr) minmax(272px,1fr);gap:16px;align-items:stretch}
.bb-pe-visual,.bb-pe-side{min-width:0;margin:0}
.bb-pe-visual{display:grid;grid-template-rows:1fr auto;gap:8px}
.bb-pe-theater{display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;margin:0;border-radius:10px;color:#e6f3ff;background:#061526}
#bb-abundance-scene{display:block;width:100%;height:clamp(226px,min(33cqw,40svh),342px);flex:1 1 auto;max-height:none;border-radius:0;background:#061526;overflow:hidden}
#bb-abundance-scene text{fill:#f1f8ff;font:600 13px system-ui,sans-serif;paint-order:stroke;stroke-width:3px;stroke:#071425;stroke-linejoin:round}
#bb-abundance-scene .bb-pe-atom-label{font-size:12px}
#bb-abundance-scene .bb-pe-photon-label{fill:#ffe6a2;font-style:italic}
.bb-pe[data-highlight=hydrogen] #bb-abundance-scene [data-bb-pe-species=helium],
.bb-pe[data-highlight=helium] #bb-abundance-scene [data-bb-pe-species=hydrogen]{opacity:.2}
.bb-pe-visual figcaption{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 16px;padding:10px 3px 2px;color:#e0ebf5;font-size:12px;line-height:1.4}
.bb-pe-visual figcaption span{display:inline-flex;gap:6px;align-items:center}
.bb-pe-visual figcaption i{width:11px;height:11px;border-radius:50%;background:radial-gradient(circle at 35% 23%,#fff,var(--light) 40%,var(--shade) 95%);box-shadow:0 0 8px color-mix(in srgb,var(--light) 45%,transparent)}
.bb-pe-transport{display:flex;align-items:center;padding:5px 12px 7px;gap:13px;background:linear-gradient(transparent,#0003);border-top:1px solid #d5f7ff20}
#bb-abundance-model #bb-pe-play{display:grid;place-items:center;background:#b2efd8;color:#073c33;flex:none;width:36px;height:36px;padding:0;border:0;border-radius:50%}
#bb-abundance-model #bb-pe-play svg{height:20px;width:20px;background:none}
#bb-abundance-model #bb-pe-play:focus-visible,#bb-nuclei-progress:focus-visible{outline:2px solid #fff;outline-offset:2px}
#bb-nuclei-progress{flex:1;min-width:0;height:30px;margin:0;padding:0;appearance:none;cursor:pointer;touch-action:pan-y;background:transparent;--rail:linear-gradient(to right,#9debd4 var(--played,0%),#7790a980 var(--played,0%))}
#bb-nuclei-progress::-webkit-slider-runnable-track{height:5px;background:var(--rail);border-radius:4px}
#bb-nuclei-progress::-moz-range-track{height:5px;background:var(--rail);border-radius:4px}
#bb-nuclei-progress::-webkit-slider-thumb{appearance:none;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 0 10px #68ffd880;margin-top:-5.5px}
#bb-nuclei-progress::-moz-range-thumb{width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 0 10px #68ffd880;border:0}
#bb-pe-counter{font-size:13px;font-variant-numeric:tabular-nums;color:#d4e5ef;white-space:nowrap}
.bb-pe-stages,.bb-pe-modes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.bb-pe-modes{grid-template-columns:repeat(2,minmax(0,1fr))}
#bb-abundance-model button{font:inherit;font-size:13px;font-weight:600;color:var(--ink);padding:6px 2px;line-height:1.25;min-width:0;min-height:34px;border:1px solid var(--line);border-radius:7px;background:var(--surface)}
#bb-abundance-model :is(.bb-pe-stages,.bb-pe-modes) button[aria-pressed=true]{background:var(--green-soft);border-color:var(--green);color:var(--green)}
.bb-pe-side{display:grid;align-content:space-between;gap:10px}
.bb-pe-stage{min-height:80px}
.bb-pe-side h4{font-size:15px;line-height:1.28;margin:0 0 5px;font-weight:700}
.bb-pe-side p{font-size:13px;line-height:1.42;margin:0}
.bb-pe-result,.bb-pe-check{display:grid;gap:7px;padding-top:10px;border-top:1px solid var(--line)}
.bb-pe .bb-pe-h{--tone:#499d94}
.bb-pe .bb-pe-he{--tone:#ad86e5}
.bb-pe-result-cards{display:grid;grid-template-columns:1.06fr 1fr;gap:5px}
#bb-abundance-model .bb-pe-result-cards button{display:flex;justify-content:space-between;gap:2px;flex-wrap:wrap;align-items:baseline;padding:5px 7px;font-size:12px;border-left:4px solid var(--tone);text-align:left}
#bb-abundance-model .bb-pe-result-cards button[aria-pressed=true]{background:var(--green-soft);border-color:var(--tone)}
.bb-pe-result-cards button strong{font-size:16px;white-space:nowrap;font-variant-numeric:tabular-nums}
.bb-pe-result-cards button small{width:100%;font-size:11.5px;color:var(--muted);font-weight:500}
.bb-pe-units{display:flex;gap:3px}
.bb-pe-unit{flex:1 1 auto;background:var(--tone);height:11px;border-radius:2px}
.bb-pe[data-highlight=hydrogen] .bb-pe-units .bb-pe-he,.bb-pe[data-highlight=helium] .bb-pe-units .bb-pe-h{opacity:.24}
.bb-pe-result h4,.bb-pe-check h4{margin-bottom:0}
.bb-pe-scale{position:relative;margin:1px 17px 0;min-height:32px;padding-top:8px}
.bb-pe-scale::before{content:"";display:block;height:3px;border-radius:2px;background:var(--line)}
.bb-pe-scale span{position:absolute;top:3px;left:19%;width:68%;height:13px;border:1px solid var(--blue);background:color-mix(in srgb,var(--blue) 25%,transparent);border-radius:3px}
.bb-pe-scale span::before{content:"";display:block;height:100%;width:2px;background:var(--blue);margin:auto}
.bb-pe-scale i{position:absolute;left:69%;top:0;height:19px;border-left:3px solid var(--green);transform:translateX(-50%)}
.bb-pe-scale i::before{content:"";position:absolute;left:-7px;top:-2px;border:5.5px solid transparent;border-top-color:var(--green)}
.bb-pe-scale small{position:absolute;top:17px;left:0;transform:translateX(-50%);font-size:11px;color:var(--muted);white-space:nowrap}
.bb-pe-scale small:last-child{left:100%}
.bb-pe-keys{display:flex;justify-content:space-between;gap:4px}
.bb-pe-keys span{display:flex;align-items:center;gap:5px;color:var(--muted);font-size:12px}
.bb-pe-keys b{font-size:13px;color:var(--ink);white-space:nowrap}
.bb-pe-keys span::before{content:"";width:3px;height:13px;background:var(--green)}
.bb-pe-keys span+span::before{width:12px;height:9px;background:color-mix(in srgb,var(--blue) 25%,transparent);border:1px solid var(--blue);border-radius:2px}
.bb-pe-check p{font-size:12.5px;text-wrap:pretty}
.bb-pe-details{margin:8px 0 0;font-size:12px;line-height:1.5;color:var(--muted)}
.bb-pe-details summary{width:fit-content;cursor:pointer;color:var(--green)}
.bb-pe-details p{font-size:13px;margin:5px 0 0}
.bb-pe-equations{display:flex;gap:4px 22px;flex-wrap:wrap;list-style:none;padding:0;margin:6px 0}
@container(min-width:940px){
 .bb-pe-side h4{font-size:16px}
 .bb-pe-stage p{font-size:14px}
 .bb-pe-check p,.bb-pe-keys span,#bb-abundance-model .bb-pe-result-cards button{font-size:13px}
 .bb-pe-result-cards button small{font-size:12px}
}
@container(max-width:730px){
 #bb-abundance-model .bb-pe-stages button{font-size:11px}
 .bb-pe-upper{gap:10px}
}
@container(max-width:615px){
 .bb-pe-upper{grid-template-columns:minmax(0,1fr);gap:12px}
 .bb-pe-side{grid-template-columns:repeat(2,minmax(0,1fr))}
 .bb-pe-stage{grid-column:1/-1}
 #bb-abundance-scene{height:clamp(205px,62cqw,286px)}
 .bb-pe-check{align-content:start}
}
@container(max-width:550px){
 .bb-pe-side{grid-template-columns:1fr}
 #bb-abundance-model .bb-pe-stages button{font-size:12px}
 .bb-pe-visual figcaption{font-size:11px;gap:10px}
}
@container(max-width:400px){
 #bb-abundance-model .bb-pe-stages button{font-size:11px}
 .bb-pe-stages{grid-template-columns:.68fr 1.26fr 1fr 1fr;gap:3px}
 .bb-pe-side h4{font-size:14px}
}
@container(max-width:290px){
 #bb-abundance-model .bb-pe-stages button{font-size:10px}
 .bb-pe-keys span{gap:3px}
 .bb-pe-visual figcaption{gap:8px}
}
@media(max-width:480px){.topic-page #bb-abundance-model{padding:9px}}
</style>`;

const gradients=`<defs>
  <radialGradient id="bb-pe-sun"><stop stop-color="#f5a143" stop-opacity=".62"/><stop offset=".28" stop-color="#fc762f" stop-opacity=".3"/><stop offset="1" stop-color="#dd5f40" stop-opacity="0"/></radialGradient>
  <radialGradient id="bb-pe-blue"><stop stop-color="#2378bc" stop-opacity=".65"/><stop offset="1" stop-color="#0f438f" stop-opacity="0"/></radialGradient>
  <radialGradient id="bb-pe-gloss" cx=".33" cy=".24" r=".5"><stop stop-color="#fff"/><stop offset=".19" stop-color="#fff" stop-opacity=".9"/><stop offset=".48" stop-color="#fff" stop-opacity=".19"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="bb-pe-proton" cx=".38" cy=".3" r=".73"><stop stop-color="#ffdc8c"/><stop offset=".41" stop-color="#ff8c36"/><stop offset=".8" stop-color="#c63011"/><stop offset=".94" stop-color="#ff8b36"/><stop offset="1" stop-color="#ffc786"/></radialGradient>
  <radialGradient id="bb-pe-neutron" cx=".38" cy=".3" r=".73"><stop stop-color="#b7ffff"/><stop offset=".41" stop-color="#43d6ff"/><stop offset=".8" stop-color="#225cd1"/><stop offset=".94" stop-color="#429dfb"/><stop offset="1" stop-color="#93e8ff"/></radialGradient>
  <radialGradient id="bb-pe-light"><stop stop-color="#fffde8"/><stop offset=".16" stop-color="#ffdb61" stop-opacity=".84"/><stop offset="1" stop-color="#f78623" stop-opacity="0"/></radialGradient>
</defs>`;

export const primordialElementsHtml = `${styles}
<div class="model bb-pe" id="bb-abundance-model" data-model-layout="custom" data-no-animation-controls
     data-stage="free" data-mode="mass" data-playing="false">
  <div class="bb-pe-upper">
    <div class="bb-pe-visual">
      <figure class="bb-pe-theater">
        <figcaption>
          <span><i style="--light:#ff9053;--shade:#b4300c"></i>Proton</span>
          <span><i style="--light:#6edaff;--shade:#2053b8"></i>Nøytron</span>
          <span><i style="--light:#ffda7a;--shade:#d58409"></i>Gammafoton</span>
        </figcaption>
        <svg id="bb-abundance-scene" viewBox="0 0 560 300" role="img" aria-labelledby="bb-pe-svg-title bb-pe-svg-desc" xmlns="http://www.w3.org/2000/svg">
          <title id="bb-pe-svg-title">Fra protoner og nøytroner til hydrogen og helium</title>
          <desc id="bb-pe-svg-desc">${stages[0].description}</desc>
          ${gradients}
          <g id="bb-pe-background" aria-hidden="true"></g>
          <g id="bb-pe-canvas" aria-hidden="true"></g>
        </svg>
        <div class="bb-pe-transport">
          <button type="button" id="bb-pe-play" aria-label="Spill av"></button>
          <input type="range" id="bb-nuclei-progress" aria-label="Fra frie partikler til helium-4" min="0" max="100" step="1" value="0">
          <span id="bb-pe-counter" aria-hidden="true">1 / 4</span>
        </div>
      </figure>
      <div class="bb-pe-stages" role="group" aria-label="Velg trinn i kjernedannelsen">
        ${stages.map(({jump,tab})=>`<button type="button" data-bb-pe-jump="${jump}" aria-pressed="${jump===0}">${tab}</button>`).join('')}
      </div>
    </div>
    <div class="bb-pe-side">
      <div class="bb-pe-stage" aria-live="polite">
        <h4 id="bb-pe-stage-title">${stages[0].title}</h4>
        <p id="bb-pe-stage-copy">${stages[0].explanation}</p>
      </div>
      <div class="bb-pe-result">
        <h4>Sluttfordeling i modellen</h4>
        <div class="bb-pe-modes" role="group" aria-label="Vis sluttfordelingen">
          <button type="button" id="bb-by-mass" aria-pressed="true">Etter masse</button>
          <button type="button" id="bb-by-count" aria-pressed="false">Etter antall kjerner</button>
        </div>
        <div class="bb-pe-result-cards">
          <button type="button" class="bb-pe-h" data-bb-pe-element="hydrogen" aria-pressed="false">Hydrogen <strong id="bb-pe-percent-h">75 %</strong><small id="bb-pe-count-h">12 av 16 nukleoner</small></button>
          <button type="button" class="bb-pe-he" data-bb-pe-element="helium" aria-pressed="false">Helium <strong id="bb-pe-percent-he">25 %</strong><small id="bb-pe-count-he">4 av 16 nukleoner</small></button>
        </div>
        <div class="bb-pe-units" id="bb-pe-units" aria-hidden="true"></div>
        <p id="bb-abundance-readout" class="sr-only" role="status">75 % H og 25 % He etter masse.</p>
      </div>
      <div class="bb-pe-check">
        <h4>Hvor mye av massen ble helium?</h4>
        <div class="bb-pe-keys"><span>Teori <b>24,7 %</b></span><span>Fra gass <b>24,5 ± 0,3 %</b></span></div>
        <div class="bb-pe-scale" aria-hidden="true"><span></span><i></i><small>24 %</small><small>25 %</small></div>
        <p>Det blå feltet viser usikkerheten i målingene. Teorien forutsier en verdi innenfor dette feltet.</p>
      </div>
    </div>
  </div>
  <details class="bb-pe-details">
    <summary>Om beregningene, målingene og kildene</summary>
    <p>I et varmt univers i rask utvidelse kan fysikere beregne hvor mange nøytroner som rekker å bli til protoner før lette kjerner dannes. Forholdet blir omtrent ett nøytron per sju protoner. Nesten alle de gjenværende nøytronene bindes i helium-4.</p>
    <p>Hadde universet utvidet seg raskere, ville flere nøytroner ha overlevd og gitt mer helium. Mengden helium forteller oss derfor noe om hvor raskt universet utvidet seg i starten.</p>
    <p>Våre 16 partikler viser én mulig reaksjonsvei. Vi regner protoner og nøytroner som like tunge og ser bort fra små mengder andre kjerner. Derfor får vi 25 % helium etter masse og rundt 8 % etter antall kjerner.</p>
    <ul class="bb-pe-equations" aria-label="Reaksjonene i modellen">
      <li>p + n → deuterium + γ</li><li>deuterium + p → helium-3 + γ</li><li>helium-3 + deuterium → helium-4 + p</li>
    </ul>
    <p>Mer presise beregninger med data fra bakgrunnsstrålingen gir 24,69 % helium. Fra spektrallinjer i 16 gassområder med lite tunge grunnstoffer anslo astronomene den opprinnelige heliumandelen til 24,53 % med en usikkerhet på 0,34 prosentpoeng.</p>
    <p>Kilder · <a href="https://arxiv.org/pdf/2010.04180" target="_blank" rel="noopener">Aver mfl., tabell 5</a> · <a href="https://pdg.lbl.gov/2025/reviews/rpp2025-rev-bbang-nucleosynthesis.pdf" target="_blank" rel="noopener">Particle Data Group om de første atomkjernene</a></p>
  </details>
</div>`;

const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(v,hi));
const decimal=n=>n.toFixed(2);
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(value,start,end){
  const t=clamp((value-start)/(end-start));
  return t*t*(3-2*t);
}

function backdrop(width,height) {
  const size=width+height;
  return `<ellipse cx="${width*.5}" cy="${height*.58}" rx="${width*.6}" ry="${height*.56}" fill="url(#bb-pe-blue)" opacity=".45"/>
    ${Array.from({length:Math.round(size*.18)},(_,i)=>`<circle cx="${width*((i*87.23)%103)/103}" cy="${height*((i*2.47*i)%101)/101}"
      r="${i%8===0?1.3:.65}" fill="${i%3?'#ffdfa8':'#b7e4ff'}" opacity="${.24+.14*Math.sin(8*i)}"/>`).join('')}`;
}

// Loose protons remain near the perimeter as the two deuterons assemble.
// All trajectories are functions of the slider so they can be rewound.
function sceneFrame(width,height,t) {
  const r=Math.min(width*.043,height*.084);
  const middle=height*.49;
  const bind=smooth(t,4,24),capture=smooth(t,36,53),merge=smooth(t,66,81);
  const release=smooth(t,81,95),arrange=smooth(t,80,96);
  const center=width*(.5+.23*arrange);
  const separation=(1-merge)*width*.184;
  const a=center-separation,b=center+separation;
  const size=r*(.76+.24*bind);
  const orbit=.21*Math.sin(t*.24)*(1-merge);
  const particles=[];
  function add(id,x,y,depth,scale) {
    particles.push({id,x,y,depth,scale});
  }

  // The five participating nucleons have fixed identities throughout.
  const inputs=[[.17,.37],[.84,.34],[.426,.65],[.387,.32],[.59,.73]];
  function active(i,x,y,z) {
    const [u,v]=inputs[i];
    const drift=1-bind, startX=u*width+Math.sin(i*4+t*.38)*r*.38, startY=v*height+Math.cos(t*.34+i)*r*.56;
    const radius=size*(1+.075*z+.09*drift);
    add([2,1,0,14,15][i],mix(startX,x,bind),mix(startY,y,bind),z,i===0?mix(radius,.77*r,release):radius);
  }
  const gridX=i=>width*(.095+(i%4)*.11);
  const gridY=i=>height*(.25+Math.floor(i/4)*.205);
  const rot=orbit*r;
  const escapingX=a+rot-(capture*.67+1.26*merge)*r;
  const escapingY=middle+(.88-.26*capture+.60*merge)*r;
  active(0,mix(escapingX,gridX(7),release),mix(escapingY,gridY(7),release),1);
  active(1,b+(.86*merge)*r-rot,middle-.86*r,.15);
  active(3,a-.86*r*merge-rot,middle-(.86+.26*capture*(1-merge))*r,.2);
  active(4,b+.86*r*merge+rot,middle+.86*r,1);
  const protonX=mix(width*.50,a+r*(1.03-1.89*merge),capture);
  const protonY=mix(height*.54,middle+r*(.51+.37*merge),capture);
  active(2,protonX,protonY,.9);
  const edge=[[.064,.16],[.245,.12],[.46,.115],[.689,.12],[.914,.165],[.935,.52],[.864,.826],[.675,.887],[.395,.884],[.158,.89],[.073,.59]];
  // The unbound protons fan out around the fusion, leaving the centre clear.
  const lanes=[[.09,.19],[.21,.16],[.31,.16],[.42,.16],[.58,.19],[.59,.82],[.45,.87],[.32,.88],[.15,.87],[.20,.56],[.08,.51]];
  const gridOrder=[0,1,2,3,6,11,10,9,8,5,4];
  edge.forEach(([u,v],i)=>{
    const j=gridOrder[i];
    const drift=.72-.29*bind;
    const x=width*u+Math.cos(i*2.77+t*.16)*r*drift;
    const y=height*v+Math.sin(i*1.21+t*.27)*r*drift*.78;
    const spread=smooth(t,68,83),k=smooth(t,82,97);
    const [laneX,laneY]=lanes[i];
    add(i+3,mix(mix(x,laneX*width,spread),gridX(j),k),mix(mix(y,laneY*height,spread),gridY(j),k),-.6,r*mix(.68+.09*Math.sin(i*3.4),.77,k));
  });
  return {particles,a,b,center,r,middle};
}

function lightBurst(x,y,r,age,angle) {
  if(age<0||age>1)return '';
  const fade=1-smooth(age,.12,1),size=r*(1.3+age*3.4);
  const rays=Array.from({length:18},(_,i)=>`<path transform="rotate(${i*20})" d="M${size*.28} 0 H${size*(1+.35*Math.cos(i*14))}" stroke="#ffe6a2" opacity=".6" stroke-width="1"/>`).join('');
  const wave=angle===null?'':`<g transform="rotate(${angle}) translate(${(2.1+age*2.35)*r} 0)">
    <path d="M-12 0 q3-8 6 0 t6 0 t6 0 t6 0" fill="none" stroke="#ffe6a2" stroke-width="2" stroke-linecap="round"/>
    <circle cx="13" cy="0" r="9" fill="url(#bb-pe-light)"/>
    <text class="bb-pe-photon-label" transform="rotate(${-angle})" y="-9">γ</text></g>`;
  return `<g transform="translate(${x} ${y})" opacity="${decimal(fade)}">
    <circle r="${r*3.8}" fill="url(#bb-pe-light)" opacity="${decimal(fade)}"/>
    <ellipse rx="${r*3.2}" ry="${r*.18}" fill="url(#bb-pe-light)" opacity="${decimal(fade)}"/>
    <g opacity="${decimal(fade)}">${rays}<circle r="${size}" fill="none" stroke="#ffc56f" stroke-opacity=".44"/></g>${wave}</g>`;
}

function drawScene({width,height},t) {
  const {particles,a,b,center,r,middle}=sceneFrame(width,height,t);
  const heat=1-smooth(t,0,62);
  const glow=`<ellipse cx="${width*.5}" cy="${height*.5}" rx="${width*.74}" ry="${height*.56}" fill="url(#bb-pe-sun)" opacity="${.16+heat*.59}"/>`;
  const beads=particles.sort((u,v)=>u.depth-v.depth).map(({id,x,y,scale})=>{
    const type=id>=protonCount?'neutron':'proton';
    const species=id<2||id>=protonCount?'helium':'hydrogen';
    return `<g data-bb-pe-particle="${id}" data-bb-pe-nucleon="${type}" data-bb-pe-species="${species}" transform="translate(${decimal(x)} ${decimal(y)})">
      <circle r="${decimal(scale*2.3)}" fill="url(#bb-pe-${type==='proton'?'sun':'blue'})" opacity=".60"/>
      <circle r="${decimal(scale)}" fill="url(#bb-pe-${type})" stroke="${type==='proton'?'#ffde9a':'#a0ecff'}" stroke-opacity=".65" stroke-width=".65"/>
      <circle r="${decimal(scale)}" fill="url(#bb-pe-gloss)"/>
    </g>`;
  }).join('');
  const label=(type,x,y,name,opacity,species='')=>`<g data-bb-pe-cluster="${type}" opacity="${decimal(opacity)}" ${species?`data-bb-pe-species="${species}"`:''}>
    <text x="${decimal(x)}" y="${decimal(y)}" class="bb-pe-atom-label" text-anchor="middle">${name}</text>
  </g>`;
  const clusters=[];
  const labelY=middle+2.2*r+14;
  if(t>=24&&t<72){
    const first=t<53?'deuterium':'helium-3';
    clusters.push(label(first,a,labelY,t<53?'Hydrogen-2':'Helium-3',smooth(t,24,29)*(1-smooth(t,65,70))));
    clusters.push(label('deuterium',b,labelY,'Hydrogen-2',smooth(t,24,29)*(1-smooth(t,65,70))));
  }
  if(t>=81){
    const opacity=smooth(t,88,97);
    clusters.push(label('hydrogen',width*.26,height*.85,'12 hydrogenkjerner',opacity,'hydrogen'));
    clusters.push(label('helium-4',center,height*.85,'1 heliumkjerne',opacity,'helium'));
  }
  const energy=lightBurst(a,middle,r,(t-24)/14,-48)+lightBurst(b,middle,r,(t-24)/14,-123)+
    lightBurst(a,middle,r,(t-53)/13,-47)+lightBurst(center,middle,r,(t-81)/11,null);
  return glow+beads+energy+clusters.join('');
}

export function mountPrimordialElements(root,api) {
  const find=id=>root.querySelector('#'+id);
  const model=find('bb-abundance-model');
  if(!model) return ()=>{};
  const scene=find('bb-abundance-scene'), sceneDescription=find('bb-pe-svg-desc');
  const field=find('bb-pe-background'), canvas=find('bb-pe-canvas');
  const slider=find('bb-nuclei-progress'), play=find('bb-pe-play');
  const stageTitle=find('bb-pe-stage-title'), stageCopy=find('bb-pe-stage-copy');
  const byMass=find('bb-by-mass'), byCount=find('bb-by-count');
  const unitStrip=find('bb-pe-units'),readout=find('bb-abundance-readout');
  const jumps=[...model.querySelectorAll('[data-bb-pe-jump]')];
  const elements=[...model.querySelectorAll('[data-bb-pe-element]')];
  const media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const cleanup=[];
  let progress=0, stage=null, highlight='';
  let stopFrames=null, geometry, playing=false, autoStart=!media?.matches;

  function listen(target,type,listener) {
    target?.addEventListener(type,listener);
    if(target) cleanup.push(()=>target.removeEventListener(type,listener));
  }

  function paintScene() {
    canvas.innerHTML=drawScene(geometry,progress);
  }

  function resize() {
    const box=scene.getBoundingClientRect();
    const width=Math.round(box.width)||560, height=Math.round(box.height)||300;
    if(geometry?.width===width&&geometry?.height===height)return;
    geometry={width,height};
    scene.setAttribute('viewBox',`0 0 ${width} ${height}`);
    field.innerHTML=backdrop(width,height);
    paintScene();
  }

  function syncPlay() {
    model.setAttribute('data-playing',String(playing));
    const label=progress===100?'Spill på nytt':media?.matches?'Neste trinn':playing?'Pause':'Spill av';
    play.setAttribute('aria-label',label);
    play.title=label;
    const path=playing?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l15-9z';
    play.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg>`;
  }

  function setHighlight(value='') {
    highlight=value;
    if(value) model.setAttribute('data-highlight',value);
    else model.removeAttribute('data-highlight');
    elements.forEach(button=>button.setAttribute('aria-pressed',String(button.getAttribute('data-bb-pe-element')===value)));
  }

  function setProgress(value) {
    const next=clamp(value,0,100);
    const nextStage=stages.findLast(item=>item.at<=next);
    if(stage!==nextStage) {
      stage=nextStage;
      model.setAttribute('data-stage',stage.key);
      stageTitle.textContent=stage.title;
      stageCopy.textContent=stage.explanation;
      sceneDescription.textContent=stage.description;
      slider.setAttribute('aria-valuetext',stage.title);
      find('bb-pe-counter').textContent=(1+stages.indexOf(stage))+' / 4';
      jumps.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.getAttribute('data-bb-pe-jump'))===stage.jump)));
    }
    if(highlight&&next<100) setHighlight();
    if(progress!==next) {
      progress=next;
      slider.value=String(Math.round(next));
      slider.style.setProperty('--played',progress+'%');
      paintScene();
    }
  }

  function stop() {
    playing=false;
    stopFrames?.();
    stopFrames=null;
    syncPlay();
  }

  function seek(value) {
    autoStart=false;
    stop();
    setProgress(value);
    syncPlay();
  }

  function togglePlay() {
    autoStart=false;
    if(media?.matches||!api?.onFrame) {
      const next=stages.find(item=>item.jump>progress);
      seek(next?.jump??0);
    } else if(playing) stop();
    else {
      if(progress===100) setProgress(0);
      const start=progress, entered=api.now?.(scene)??0;
      playing=true;
      stopFrames=api.onFrame(time=>{
        setProgress(start+(time-entered)/.18);
        if(progress===100)stop();
      },scene);
      api.play?.(scene);
      syncPlay();
    }
  }

  function changeMode(mode) {
    const count=mode==='count', fractions=primordialAbundance(mode);
    const heliumUnits=count?heliumCount:4*heliumCount;
    const unitLabel=count?'kjerner':'nukleoner';
    const total=count?nucleusCount:nucleonCount;
    const hydrogenPercent=Math.round(100*fractions.hydrogen), heliumPercent=100-hydrogenPercent;
    model.setAttribute('data-mode',mode);
    byMass.setAttribute('aria-pressed',String(!count));
    byCount.setAttribute('aria-pressed',String(count));
    find('bb-pe-percent-h').textContent=`${hydrogenPercent} %`;
    find('bb-pe-percent-he').textContent=`${heliumPercent} %`;
    find('bb-pe-count-h').textContent=`${hydrogenCount} av ${total} ${unitLabel}`;
    find('bb-pe-count-he').textContent=`${heliumUnits} av ${total} ${unitLabel}`;
    unitStrip.innerHTML='<span class="bb-pe-unit bb-pe-h"></span>'.repeat(hydrogenCount)+
      '<span class="bb-pe-unit bb-pe-he"></span>'.repeat(heliumUnits);
    readout.textContent=`${count?'Omtrent ':''}${hydrogenPercent} % H og ${heliumPercent} % He ${count?'etter antall kjerner':'etter masse'}.`;
  }

  listen(slider,'input',()=>seek(Number(slider.value)));
  listen(slider,'pointerdown',()=>seek(progress));
  listen(play,'click',togglePlay);
  listen(byMass,'click',()=>{seek(100);changeMode('mass');});
  listen(byCount,'click',()=>{seek(100);changeMode('count');});
  jumps.forEach(button=>listen(button,'click',()=>seek(Number(button.getAttribute('data-bb-pe-jump')))));
  elements.forEach(button=>listen(button,'click',()=>{
    const key=button.getAttribute('data-bb-pe-element');
    seek(100);
    setHighlight(highlight===key?'':key);
  }));
  listen(media,'change',()=>{autoStart=false;stop();});
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
  const visible=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting&&entry.intersectionRatio>=.3){
      if(autoStart)togglePlay();
    }else if(playing)stop();
  },{threshold:[0,.3]}):null;
  resize();
  setProgress(0);
  syncPlay();
  changeMode('mass');
  observer?.observe(scene);
  visible?.observe(scene);
  return ()=>{
    stop();
    observer?.disconnect();
    visible?.disconnect();
    cleanup.forEach(remove=>remove());
  };
}
