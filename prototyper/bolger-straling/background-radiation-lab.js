import {blackbodyPhysics} from './blackbody-viewport.js?v=20261129-planck-sammenlikning';

export const cmbMapSource=Object.freeze({
  image:new URL('./planck-cmb.webp',import.meta.url).href,
  page:'https://www.esa.int/media/planck-cmb-en-374995',
  credit:'ESA og Planck-samarbeidet',
  license:'CC BY-SA 3.0 IGO'
});

const releaseTemperature=3000;
const todayTemperature=2.725;
const release=260;
const last=1000;
const duration=15;
const clamp=value=>Math.max(0,Math.min(1,value));
const mix=(from,to,fraction)=>from+(to-from)*fraction;
const smooth=value=>value*value*(3-2*value);
const number=(value,digits=0)=>value.toLocaleString('nb-NO',{minimumFractionDigits:digits,maximumFractionDigits:digits});
const todayCelsius='(≈ −270,4 °C)';

export const cmbScale=releaseTemperature/todayTemperature;
export function cmbPhysics(progress){
  const scale=cmbScale**clamp(progress);
  const temperature=releaseTemperature/scale;
  return {scale,temperature,wavelengthUm:blackbodyPhysics.peakWavelength(temperature)};
}

const stages={
  plasma:{name:'Ugjennomsiktig plasma',time:'Før ca. 380 000 år',description:'Frie elektroner sprer lyset. Fotonene skifter retning så ofte at de kommer kort.'},
  release:{name:'Lyset slipper fri',time:'Ca. 380 000 år',description:'Elektroner bindes til kjerner, og lyset kan reise langt. Lyset vi måler i dag, ble sist spredt omtrent da.'},
  expansion:{name:'Rommet strekker lyset',time:'Etter ca. 380 000 år',description:'Fotonene reiser fritt mens rommet utvider seg. Bølgelengdene blir lengre, og strålingen får lavere temperatur.'},
  today:{name:'Bakgrunnsstrålingen i dag',time:'I dag',description:'Det gamle lyset kommer fra alle himmelretninger. De fleste bølgelengdene ligger i mikrobølgeområdet.'}
};
const stops=[{value:0,stage:'plasma',label:'Plasma'},{value:release,stage:'release',label:'Fritt lys'},{value:650,stage:'expansion',label:'Utvidelse'},{value:last,stage:'today',label:'I dag'}];
const plot={left:48,right:302,top:30,bottom:106,minLog:-1,maxLog:4};
const wavelengthTicks=[[.1,'0,1 µm'],[1,'1 µm'],[10,'10 µm'],[100,'100 µm'],[1000,'1 mm'],[10000,'1 cm']];
const plotX=log=>mix(plot.left,plot.right,(log-plot.minLog)/(plot.maxLog-plot.minLog));
const planckAxisMarkup=wavelengthTicks.map(([wavelength,label])=>{
  const x=plotX(Math.log10(wavelength));
  return `<path d="M${x} ${plot.bottom}v4" stroke="#7894a6"/>
    <text x="${x}" y="124" text-anchor="middle">${label}</text>`;
}).join('');

const planckFigure=`<figure class="cmb-planck">
  <figcaption><h4>Planck-kurven</h4><span id="bb-cmb-planck-temperature"></span></figcaption>
  <svg id="bb-cmb-planck" viewBox="0 0 330 147" role="img" aria-labelledby="bb-cmb-planck-title" aria-describedby="bb-cmb-planck-description">
    <title id="bb-cmb-planck-title">Spekteret til bakgrunnsstrålingen</title>
    <desc id="bb-cmb-planck-description"></desc>
    <defs><linearGradient id="cmb-planck-fill" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="#70e1e6" stop-opacity=".48"/><stop offset="1" stop-color="#4795c0" stop-opacity=".05"/>
    </linearGradient></defs>
    <g fill="none">
      <path d="M${plot.left} ${plot.top}H${plot.right}M${plot.left} ${(plot.top+plot.bottom)/2}H${plot.right}" stroke="#344960"/>
      <path d="M${plot.left} ${plot.top}V${plot.bottom}H${plot.right}" stroke="#7894a6"/>
      <path id="bb-cmb-planck-area" fill="url(#cmb-planck-fill)"/>
      <path id="bb-cmb-planck-marker" stroke="#b5f9f4" stroke-width="1" stroke-dasharray="3 4" opacity=".62"/>
      <path id="bb-cmb-planck-halo" stroke="#7df5ed" stroke-width="7" stroke-opacity=".25" stroke-linejoin="round"/>
      <path id="bb-cmb-planck-curve" stroke="#a5fff1" stroke-width="2.6" stroke-linejoin="round"/>
      <circle id="bb-cmb-planck-peak" cy="${plot.top}" r="3.4" fill="#e7fffa" stroke="#a5fff1"/>
    </g>
    <g>
      <text x="${plot.left}" y="19">Relativ intensitet</text>
      <text x="${plot.left-5}" y="${plot.top+4}" text-anchor="end">100 %</text>
      <text x="${plot.left-5}" y="${plot.bottom+4}" text-anchor="end">0</text>
      ${planckAxisMarkup}
      <text x="${(plot.left+plot.right)/2}" y="141" text-anchor="middle">Bølgelengde (logaritmisk skala)</text>
    </g>
  </svg>
  <p>Kurvens topp er satt til 100 % ved hvert trinn.</p>
</figure>`;

const styles=`<style>
.topic-page #bb-cmb-model{max-width:none}
#bb-cmb-model{color:var(--ink);min-width:0}
.cmb-layout{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(0,1fr);gap:16px;align-items:start}
.cmb-experiment{min-width:0}
.cmb-stage{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 10px;margin:0 0 7px}
.cmb-stage h4{font-size:1.04rem;margin:0}
.cmb-stage span{font-size:.83rem;color:var(--muted);font-weight:650}
#bb-cmb-scene{overflow:hidden;background:#111a2a;border-radius:11px;position:relative}
.topic-page #bb-cmb-scene svg{display:block;width:100%;max-height:none;height:auto;background:transparent}
.cmb-legend{display:flex;flex-wrap:wrap;gap:4px 13px;margin:7px 0;font-size:.76rem;color:var(--muted)}
.cmb-legend span{display:flex;align-items:center;gap:6px;white-space:nowrap}
.cmb-legend i{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--cmb-dot)}
.cmb-legend .cmb-atom-dot{background:#fff4;border:2px solid #8fc3a8}
#bb-cmb-stage-description{margin:0;font-size:.89rem;line-height:1.48;min-height:3em}
.cmb-timeline{display:grid;gap:4px 9px;margin:5px 0 10px;grid-template-columns:auto minmax(0,1fr);align-items:center}
#bb-cmb-play{display:inline-flex;gap:5px;align-items:center;justify-content:center;min-width:82px;min-height:41px;padding:6px 9px;font-size:.8rem}
#bb-cmb-play span[aria-hidden]{font-size:12px;line-height:1}
.cmb-timeline label{display:grid;gap:1px;font-size:.78rem;font-weight:650}
#bb-cmb-time{min-height:31px;margin:0;accent-color:var(--green)}
.cmb-stops{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
.cmb-stops button{min-height:37px;padding:3px 2px;border-radius:7px;background:var(--surface);color:var(--ink);line-height:1.18;font-size:.78rem}
.cmb-stops button[aria-pressed=true]{color:var(--green);border-color:var(--green);background:var(--green-soft);font-weight:750}
#bb-cmb-readout{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:0 0 10px}
.cmb-measure{min-width:0;margin:0;padding:6px 7px;border-radius:7px;background:var(--green-soft);font-size:.76rem;line-height:1.4;overflow-wrap:anywhere}
.cmb-measure dt{color:var(--muted);font-weight:650}
.cmb-measure dd{margin:0;font-size:.97rem;color:var(--ink);font-weight:700;font-variant-numeric:tabular-nums}
.cmb-measure small{color:var(--muted);font-size:.74rem;font-weight:500}
.cmb-wavelengths{margin:0;padding:8px 10px;border:1px solid var(--line);border-radius:9px}
.cmb-wavelengths figcaption{font-size:.81rem;font-weight:700;margin-bottom:4px}
.cmb-wave-row{display:grid;grid-template-columns:minmax(79px,25%) minmax(0,1fr);gap:5px 8px;align-items:center;font-size:.75rem;line-height:1.2}
.cmb-wave-row>span{white-space:normal}
.cmb-wave-row output,.cmb-wave-row b{display:block;font-size:.78rem;color:var(--ink);font-weight:700}
.cmb-wave-row svg{display:block;width:100%;height:28px;max-height:none;min-height:0;background:none;border-radius:0}
.cmb-observables{display:grid;gap:10px;min-width:0}
.cmb-observation,.cmb-planck{min-width:0;margin:0;padding:11px 12px;border:1px solid var(--line);border-radius:11px;background:var(--bg)}
.cmb-observation h4,.cmb-planck h4{margin:0;font-size:.97rem}
.cmb-observation img{display:block;width:100%;height:auto;aspect-ratio:2;clip-path:ellipse(50% 50%);object-fit:contain}
.cmb-observation p,.cmb-planck p{font-size:.82rem;line-height:1.45;margin:7px 0 0}
.cmb-observation-value{font-size:.87rem;font-weight:750;margin:3px 0 7px;color:var(--green);font-variant-numeric:tabular-nums}
.cmb-legend-temperature{display:grid;grid-template-columns:auto minmax(36px,1fr) auto;gap:6px;align-items:center;color:var(--muted);font-size:.75rem}
.cmb-legend-temperature i{height:7px;border-radius:4px;background:linear-gradient(90deg,#3b59a7,#66adae,#f5e9a8,#ca642a)}
.cmb-planck figcaption{display:flex;align-items:baseline;flex-wrap:wrap;justify-content:space-between;gap:2px 8px;margin:0 0 6px}
.cmb-planck figcaption span{font-size:.75rem;color:var(--muted);font-variant-numeric:tabular-nums}
.topic-page #bb-cmb-planck{display:block;width:100%;height:auto;max-height:none;background:#111a2a;border-radius:7px}
.topic-page #bb-cmb-planck text{fill:#c8dae5;font:11px system-ui,sans-serif}
.cmb-guidance{margin-top:10px}
.cmb-guidance p{margin:5px 0;max-width:85ch}
@media(max-width:750px){.cmb-layout{grid-template-columns:minmax(0,1fr);gap:12px}.cmb-observation img{max-width:560px;margin-inline:auto}}
@media(max-width:450px){.cmb-legend{gap:3px 9px}.cmb-stage h4{font-size:.98rem}.cmb-stops button,.cmb-measure{font-size:.73rem}.cmb-measure{padding:5px}.cmb-wave-row svg{height:25px}}
</style>`;

export const backgroundRadiationHtml=styles+`<article class="bb-evidence">
  <h3>Bakgrunnsstråling fra det tidlige universet</h3>
  <p>Følg lyset fra det varme plasmaet til mikrobølgestrålingen vi måler i dag.</p>
  <div class="model bb-widget" id="bb-cmb-model" data-model-layout="custom" data-no-animation-controls data-bb-cmb-stage="plasma" data-bb-cmb-playing="false">
    <div class="cmb-layout">
      <div class="cmb-experiment">
        <div class="cmb-stage">
          <h4 id="bb-cmb-stage-name">${stages.plasma.name}</h4><span id="bb-cmb-age">${stages.plasma.time}</span>
        </div>
        <div id="bb-cmb-scene"></div>
        <div class="cmb-legend" aria-hidden="true">
          <span><i style="--cmb-dot:#62c9ee"></i>Fritt elektron</span>
          <span><i class="cmb-atom-dot"></i>Atom</span>
          <span><i style="--cmb-dot:#ef997b"></i>Atomkjerne</span>
          <span><i style="--cmb-dot:#f6ca62"></i>Foton</span>
        </div>
        <p id="bb-cmb-stage-description" aria-live="polite">${stages.plasma.description}</p>
        <div class="cmb-timeline">
          <button type="button" id="bb-cmb-play" aria-label="Spill av forløpet"><span aria-hidden="true">▸︎</span> Spill av</button>
          <label for="bb-cmb-time">Forløp fra plasma til i dag<input type="range" id="bb-cmb-time" min="0" max="${last}" value="0" step="1"></label>
          <div class="cmb-stops" role="group" aria-label="Hopp til del av forløpet">
            ${stops.map(({value,label})=>`<button type="button" data-bb-cmb="${value}" aria-pressed="${value===0}">${label}</button>`).join('')}
          </div>
        </div>
        <dl id="bb-cmb-readout">
          <div class="cmb-measure"><dt>Strålings&shy;temperatur</dt><dd><span id="bb-cmb-temp"></span><small id="bb-cmb-temp-c"></small></dd></div>
          <div class="cmb-measure"><dt>Toppbølge&shy;lengde</dt><dd id="bb-cmb-length"></dd></div>
          <div class="cmb-measure"><dt>Utvidelse siden lyset slapp fri</dt><dd id="bb-cmb-scale"></dd></div>
        </dl>
        <figure class="cmb-wavelengths">
          <figcaption>Samme lys, lengre bølgelengde</figcaption>
          <div class="cmb-wave-row"><span>Da lyset slapp fri <b>ca. 1 µm</b></span>
            <svg viewBox="0 0 390 41" preserveAspectRatio="none" aria-hidden="true"><path id="bb-cmb-wave-reference" fill="none" stroke="#d48f56" stroke-width="2.1"/><path id="bb-cmb-wave-reference-mark" fill="none" stroke="#aa7954" stroke-width="1.4"/></svg>
          </div>
          <div class="cmb-wave-row"><span>Valgt steg <output id="bb-cmb-wave-value"></output></span>
            <svg viewBox="0 0 390 41" preserveAspectRatio="none" aria-hidden="true"><path id="bb-cmb-wave-stretched" fill="none" stroke="#4793a5" stroke-width="2.1"/><path id="bb-cmb-wave-stretched-mark" fill="none" stroke="#4e90a0" stroke-width="1.4"/></svg>
          </div>
        </figure>
      </div>
      <div class="cmb-observables">
        <figure class="cmb-observation" id="bb-cmb-observation">
          <figcaption>
            <h4>Bakgrunnsstrålingen på himmelen</h4>
            <div class="cmb-observation-value">2,725 K ${todayCelsius} i gjennomsnitt</div>
          </figcaption>
          <img width="960" height="480" src="${cmbMapSource.image}" loading="lazy" decoding="async" alt="Målt temperaturvariasjon i bakgrunnsstrålingen, vist på et ovalt kart av hele himmelen.">
          <div class="cmb-legend-temperature"><span>Litt kaldere</span><i aria-hidden="true"></i><span>Litt varmere</span></div>
          <p>Hele himmelen er brettet ut på kartet. Planck-satellitten målte strålingen vi mottar i dag fra hver retning. Fargene viser hvor strålingen er ørlite varmere eller kaldere enn gjennomsnittet.</p>
          <p>Forskjellene fantes da universet ble gjennomsiktig og forteller om små variasjoner i tetthet. Tyngdekraften trakk mer stoff inn i de tettere områdene. Slik vokste strukturer som galakser og galaksehoper fram.</p>
        </figure>
        ${planckFigure}
      </div>
    </div>
    <details class="bb-model-details cmb-guidance">
      <summary>Om tid, bølgelengde og temperatur i modellen</summary>
      <p>Glidebryteren viser rekkefølgen av hendelsene med spesielt god plass rundt tiden da lyset slapp fri. Etterpå følger den utvidelsen på en logaritmisk skala.</p>
      <p>Når avstander dobles, dobles lysets bølgelengder og strålingstemperaturen halveres. Siden lyset slapp fri har avstandene i det ekspanderende rommet økt omtrent 1100 ganger. Bølgetegningen komprimerer denne endringen.</p>
    </details>
  </div>
  <p class="bb-sources">Kilder <a href="https://science.nasa.gov/universe/glossary/" target="_blank" rel="noopener">NASA – rekombinasjon og bakgrunnsstråling</a> · <a href="https://lambda.gsfc.nasa.gov/product/cobe/firas_overview.html" target="_blank" rel="noopener">NASA/COBE – målt strålingstemperatur</a>.<br>
    <a href="${cmbMapSource.page}" target="_blank" rel="noopener">${cmbMapSource.credit}</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/igo/" target="_blank" rel="noopener">${cmbMapSource.license}</a>. Kartet er nedskalert og komprimert.</p>
</article>`;

const viewWidth=620,viewHeight=244;
const nuclei=[
  [55,67],[114,168],[178,45],[202,176],[251,62],[272,177],[326,84],[369,157],[412,63],[456,180],[508,75],[556,153],[580,54],[75,206],[394,213],[483,117]
];
const electrons=[
  [83,117],[173,132],[126,67],[233,210],[208,91],[268,136],[295,50],[328,201],[381,103],[423,141],[473,67],[510,198],[560,100],[100,212],[550,217],[462,111]
];
const scatteredPaths=[
  [[28,158],electrons[0],electrons[2],electrons[1],electrons[4],electrons[5]],
  [[339,34],electrons[6],electrons[8],electrons[10],electrons[9],[509,145]],
  [[486,224],electrons[11],electrons[12],electrons[15],electrons[14],[590,204]]
];
const starNoise=Array.from({length:78},(_,i)=>{
  const x=13+(i*83.43)%588,y=10+(i*57.74)%222;
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i%9===0?1.15:.63}" opacity="${.14+i%6*.06}"/>`;
}).join('');

const sceneMarkup=`<svg viewBox="0 0 ${viewWidth} ${viewHeight}" role="img" aria-labelledby="bb-cmb-visual-title">
  <title id="bb-cmb-visual-title">${stages.plasma.description}</title>
  <defs>
    <linearGradient id="cmb-space" x1="0" x2="1" y1="0" y2="1" gradientUnits="objectBoundingBox">
      <stop stop-color="#182a43"/><stop offset=".5" stop-color="#101b32"/><stop offset="1" stop-color="#101729"/>
    </linearGradient>
    <radialGradient id="cmb-haze" cx=".2" cy=".4" r=".85">
      <stop stop-color="#9c485d" stop-opacity=".65"/><stop offset=".54" stop-color="#6d385f" stop-opacity=".28"/><stop offset="1" stop-color="#231c4b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cmb-cool-haze" cx=".87" cy=".58" r=".78">
      <stop stop-color="#3c6b83" stop-opacity=".37"/><stop offset="1" stop-color="#1d284f" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cmb-amber-flare"><stop stop-color="#ffe4a7" stop-opacity=".72"/><stop offset="1" stop-color="#e8a14c" stop-opacity="0"/></radialGradient>
    <linearGradient id="cmb-flight" gradientUnits="userSpaceOnUse" x1="236" x2="608">
      <stop stop-color="#f4bd63"/><stop offset="1" stop-color="#82c7e4"/>
    </linearGradient>
  </defs>
  <rect width="${viewWidth}" height="${viewHeight}" fill="url(#cmb-space)"/>
  <rect width="${viewWidth}" height="${viewHeight}" fill="url(#cmb-cool-haze)"/>
  <rect id="bb-cmb-haze" width="${viewWidth}" height="${viewHeight}" fill="url(#cmb-haze)"/>
  <g fill="#c2dbf8">${starNoise}</g>
  <g id="bb-cmb-particles"></g><g id="bb-cmb-traces"></g>
</svg>`;

const point=([x,y])=>x.toFixed(1)+' '+y.toFixed(1);
const pathThrough=points=>points.map((p,i)=>(i?'L':'M')+point(p)).join(' ');
const wavelengthText=um=>um>=1000?number(um/1000,2)+' mm':number(um,um<10?2:um<100?1:0)+' µm';

function particles(value){
  const stretch=clamp((value-release)/(last-release));
  return nuclei.map(([x,y],i)=>{
    // Electrons bind over a period: each pair reaches the neutral state at a different point.
    const bound=smooth(clamp((value-126-((i*17)%61))/(58+i%7)));
    const alpha=(1-stretch*.58).toFixed(2);
    const angle=i*2.13;
    const centreX=310+(x-310)*(1+stretch*.22),centreY=122+(y-122)*(1+stretch*.16);
    const ex=mix(electrons[i][0],centreX+Math.cos(angle)*13,bound);
    const ey=mix(electrons[i][1],centreY+Math.sin(angle)*13,bound);
    return `<g opacity="${alpha}">
      <circle cx="${centreX.toFixed(1)}" cy="${centreY.toFixed(1)}" r="6.3" fill="#f47d6f" opacity=".24"/>
      <circle cx="${centreX.toFixed(1)}" cy="${centreY.toFixed(1)}" r="3.8" fill="#ef997b"/>
      <circle cx="${centreX.toFixed(1)}" cy="${centreY.toFixed(1)}" r="13.5" fill="none" stroke="#99c5b6" stroke-opacity="${(bound*.78).toFixed(2)}"/>
      <circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${mix(3.4,2.5,bound).toFixed(1)}" fill="${bound>.8?'#a3d4c3':'#66cdef'}"/>
    </g>`;
  }).join('');
}

function photon([x,y],angle,color,opacity=1){
  return `<g transform="translate(${point([x,y])}) rotate(${angle.toFixed(1)})" opacity="${opacity.toFixed(2)}">
    <circle r="21" fill="url(#cmb-amber-flare)" opacity=".48"/>
    <path d="M-13 0q3.25-7 6.5 0t6.5 0t6.5 0t6.5 0" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
  </g>`;
}

function scattering(value){
  const visibility=1-smooth(clamp((value-198)/121));
  if(visibility<=0)return '';
  const lightVisibility=1-smooth(clamp((value-198)/(release-198)));
  return scatteredPaths.map((route,i)=>{
    const phase=(value/24+[2.04,.32,2.68][i])%(route.length-1);
    const index=Math.floor(phase),fraction=phase-index;
    const [x0,y0]=route[index],[x1,y1]=route[index+1];
    const angle=Math.atan2(y1-y0,x1-x0)*180/Math.PI;
    const isCollision=index>0&&fraction<.3;
    const color=i===0?'#ffdb8c':'#f5bd76';
    const trailOpacity=(visibility*(i===0?.77:.33)).toFixed(2);
    const flashes=isCollision?`<circle cx="${x0}" cy="${y0}" r="${(9+fraction*22).toFixed(1)}" stroke="${color}" fill="none" stroke-opacity="${(lightVisibility*(1-fraction/.3)).toFixed(2)}"/>`:'';
    const mark=i===0?route.slice(1,-1).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="#ecc172" stroke-opacity="${(visibility*.64).toFixed(2)}"/>`).join(''):'';
    return `<path d="${pathThrough(route)}" fill="none" stroke="${color}" stroke-width="${i===0?1.5:1}" stroke-dasharray="4 5" opacity="${trailOpacity}"/>${mark}${flashes}
    ${photon([mix(x0,x1,fraction),mix(y0,y1,fraction)],angle,color,lightVisibility*(i===0?1:.62))}`;
  }).join('');
}

function flight(value){
  const visibility=smooth(clamp((value-190)/70));
  if(visibility<=0)return '';
  const rays=[[electrons[5],595,120],[electrons[10],606,43],[electrons[11],606,212]];
  const [mainLaunch]=rays[0];
  return rays.map(([launch,x,y],i)=>{
    const length=clamp((value-193)/118);
    const flightProgress=clamp((value-227-i*15)/(last-227-i*15));
    const position=[mix(launch[0],x,flightProgress),mix(launch[1],y,flightProgress)];
    const opacity=visibility*(i===0?1:.32);
    return `<path d="${pathThrough([launch,[mix(launch[0],x,length),mix(launch[1],y,length)]])}" stroke="url(#cmb-flight)"
      stroke-width="${i===0?2:1.35}" fill="none" stroke-opacity="${opacity.toFixed(2)}"/>
      ${photon(position,Math.atan2(y-launch[1],x-launch[0])*180/Math.PI,i===0?'#d4ecf1':'#a0c9dc',opacity)}`;
  }).join('')+`<circle data-bb-cmb-last-scatter cx="${mainLaunch[0]}" cy="${mainLaunch[1]}" r="13" fill="url(#cmb-amber-flare)" opacity="${(visibility*.8).toFixed(2)}"/>`;
}

function comparisonWave(period){
  let path='';
  for(let x=6;x<=386;x+=2)path+=(x===6?'M':'L')+x+' '+(16+5.7*Math.sin((x-6)*Math.PI*2/period)).toFixed(2);
  return {path,marker:`M6 28v7m0-3.5h${period.toFixed(1)}m0-3.5v7`};
}

function stageFor(value){
  if(value<191)return 'plasma';
  if(value<=300)return 'release';
  return value<last?'expansion':'today';
}

function planckCurve(temperature,peakWavelength){
  const peakLog=Math.log10(peakWavelength);
  const peakX=plotX(peakLog).toFixed(2);
  const peakIntensity=blackbodyPhysics.spectralExitance(peakWavelength,temperature);
  const steps=100;
  const samples=Array.from({length:steps+1},(_,i)=>mix(plot.minLog,plot.maxLog,i/steps));
  samples.push(peakLog);
  samples.sort((a,b)=>a-b);
  const path=samples.map((log,i)=>{
    const intensity=blackbodyPhysics.spectralExitance(10**log,temperature)/peakIntensity;
    const y=mix(plot.bottom,plot.top,clamp(intensity));
    return `${i===0?'M':'L'}${plotX(log).toFixed(2)} ${y.toFixed(2)}`;
  }).join('');
  return {peakX,path,area:`${path}L${plot.right} ${plot.bottom}H${plot.left}Z`};
}

export function mountBackgroundRadiation(root,api){
  const find=id=>root.querySelector('#'+id);
  const model=find('bb-cmb-model');
  if(!model)return ()=>{};
  const scene=find('bb-cmb-scene'),slider=find('bb-cmb-time'),play=find('bb-cmb-play');
  const buttons=[...model.querySelectorAll('[data-bb-cmb]')];
  const description=find('bb-cmb-stage-description'),age=find('bb-cmb-age'),stageName=find('bb-cmb-stage-name');
  const temperature=find('bb-cmb-temp'),celsius=find('bb-cmb-temp-c'),wavelength=find('bb-cmb-length'),scaleLabel=find('bb-cmb-scale');
  const waveValue=find('bb-cmb-wave-value'),wave=find('bb-cmb-wave-stretched'),waveMarker=find('bb-cmb-wave-stretched-mark');
  const chartTemperature=find('bb-cmb-planck-temperature'),chartDescription=find('bb-cmb-planck-description');
  const chartArea=find('bb-cmb-planck-area'),chartMarker=find('bb-cmb-planck-marker'),chartPeak=find('bb-cmb-planck-peak');
  const chartCurve=find('bb-cmb-planck-curve'),chartHalo=find('bb-cmb-planck-halo');
  const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  scene.innerHTML=sceneMarkup;
  const haze=find('bb-cmb-haze'),material=find('bb-cmb-particles'),traces=find('bb-cmb-traces'),figureTitle=find('bb-cmb-visual-title');
  const reference=comparisonWave(35);
  find('bb-cmb-wave-reference').setAttribute('d',reference.path);
  find('bb-cmb-wave-reference-mark').setAttribute('d',reference.marker);
  let value=0,stage='',removeFrame=null,plottedTemperature=null;
  function drawPlanck(kelvin,wavelengthUm,tooEarly,tempText){
    chartTemperature.textContent=tooEarly?'Da lyset slapp fri · ca. 3 000 K':tempText;
    if(plottedTemperature===kelvin)return;
    plottedTemperature=kelvin;
    const {peakX,path,area}=planckCurve(kelvin,wavelengthUm);
    chartCurve.setAttribute('d',path);
    chartHalo.setAttribute('d',path);
    chartArea.setAttribute('d',area);
    chartPeak.setAttribute('cx',peakX);
    chartMarker.setAttribute('d',`M${peakX} ${plot.top}V${plot.bottom}`);
    chartDescription.textContent=`Planck-kurven har topp ved ${wavelengthText(wavelengthUm)}. Bølgelengdeaksen er logaritmisk, og intensiteten i toppen er satt til 100 %.`;
  }
  function syncPlay(){
    const playing=!!removeFrame;
    play.innerHTML=playing?'<span aria-hidden="true">Ⅱ</span> Pause':
      value===last?'<span aria-hidden="true">↻</span> Spill på nytt':'<span aria-hidden="true">▸︎</span> Spill av';
    play.setAttribute('aria-label',playing?'Sett forløpet på pause':value===last?'Spill forløpet på nytt':'Spill av forløpet');
    model.setAttribute('data-bb-cmb-playing',String(playing));
  }
  function draw(nextValue){
    value=nextValue;
    const nextStage=stageFor(value);
    if(nextStage!==stage){
      stage=nextStage;
      const current=stages[stage];
      model.setAttribute('data-bb-cmb-stage',stage);
      stageName.textContent=current.name;
      age.textContent=current.time;
      description.textContent=current.description;
      figureTitle.textContent=current.description;
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(stops[i].stage===stage)));
    }
    const progress=clamp((value-release)/(last-release));
    const {temperature:kelvin,wavelengthUm,scale}=cmbPhysics(progress);
    const tooEarly=value<release;
    const tempText=tooEarly?(stage==='plasma'?'Over 3 000 K':'Ca. 3 000 K'):number(kelvin,kelvin<10?3:0)+' K';
    const lengthText=tooEarly?'–':wavelengthText(wavelengthUm);
    temperature.textContent=tempText;
    celsius.textContent=stage==='today'?' '+todayCelsius:'';
    wavelength.textContent=lengthText;
    scaleLabel.textContent=tooEarly?'–':number(scale,scale<10?2:0)+' ×';
    slider.value=String(value);
    slider.setAttribute('aria-valuetext',stages[stage].name+'. '+tempText+(tooEarly?'':'. Toppbølgelengde '+lengthText));
    haze.setAttribute('opacity',String(mix(1,.1,smooth(clamp(value/700)))));
    material.innerHTML=particles(value);
    traces.innerHTML=scattering(value)+flight(value);
    const stretched=comparisonWave(mix(35,198,progress));
    wave.setAttribute('d',tooEarly?'':stretched.path);
    waveMarker.setAttribute('d',tooEarly?'':stretched.marker);
    waveValue.textContent=lengthText;
    drawPlanck(kelvin,wavelengthUm,tooEarly,tempText);
  }
  function stop(){
    removeFrame?.();
    removeFrame=null;
    syncPlay();
  }
  function start(){
    if(value===last)draw(0);
    const startAt=value;
    let startTime;
    const frame=time=>{
      startTime??=time;
      const target=Math.min(last,Math.round(startAt+(time-startTime)*last/duration));
      const next=reducedMotion?.matches?Math.max(value,...stops.filter(item=>item.value<=target).map(item=>item.value)):target;
      if(next!==value)draw(next);
      if(target===last&&removeFrame)stop();
    };
    removeFrame=api.onFrame(frame,model);
    syncPlay();
    api.play(model);
  }
  const toggle=()=>removeFrame?stop():start();
  const seek=()=>{stop();draw(+slider.value);syncPlay();};
  const pick=event=>{stop();draw(+event.currentTarget.dataset.bbCmb);syncPlay();};
  play.addEventListener('click',toggle);
  slider.addEventListener('input',seek);
  buttons.forEach(button=>button.addEventListener('click',pick));
  draw(+slider.value);
  return ()=>{
    removeFrame?.();
    play.removeEventListener('click',toggle);
    slider.removeEventListener('input',seek);
    buttons.forEach(button=>button.removeEventListener('click',pick));
  };
}
