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
const duration=21;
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
  plasma:{name:'Lyset spres i plasmaet',time:'Før 380 000 år',description:'Følg det gule fotonet. Frie elektroner får det til å skifte retning så ofte at universet er ugjennomsiktig.'},
  release:{name:'Lyset slipper fri',time:'Ca. 380 000 år',description:'Universet kjøles ned. Elektronene bindes til kjernene og danner atomer. Nå kan lyset reise fritt.'},
  expansion:{name:'Rommet strekker lyset',time:'Senere',description:'Se hvordan toppen av Planck-kurven flytter seg. Bølgelengdene øker og temperaturen synker.'},
  today:{name:'Mikrobølger fra alle kanter',time:'I dag',description:'Lyset når oss som mikrobølger. På kartet ser vi spor etter de første små klumpene av stoff.'}
};
const stops=[{value:0,stage:'plasma',label:'Plasma'},{value:release,stage:'release',label:'Atomer'},{value:650,stage:'expansion',label:'Utvidelse'},{value:last,stage:'today',label:'I dag'}];
const plot={left:48,right:302,top:32,bottom:129,minLog:-1,maxLog:4};
const wavelengthTicks=[[.1,'0,1 µm'],[1,'1 µm'],[10,'10 µm'],[100,'100 µm'],[1000,'1 mm'],[10000,'1 cm']];
const plotX=log=>mix(plot.left,plot.right,(log-plot.minLog)/(plot.maxLog-plot.minLog));
const planckAxisMarkup=wavelengthTicks.map(([wavelength,label])=>{
  const x=plotX(Math.log10(wavelength));
  return `<path d="M${x} ${plot.bottom}v4" stroke="#7894a6"/>
    <text x="${x}" y="${plot.bottom+18}" text-anchor="middle">${label}</text>`;
}).join('');

const planckFigure=`<figure class="cmb-planck">
  <figcaption><h4>Planck-kurven</h4><span id="bb-cmb-planck-temperature"></span></figcaption>
  <svg id="bb-cmb-planck" viewBox="0 0 330 172" role="img" aria-labelledby="bb-cmb-planck-title" aria-describedby="bb-cmb-planck-description">
    <title id="bb-cmb-planck-title">Spekteret til bakgrunnsstrålingen</title>
    <desc id="bb-cmb-planck-description"></desc>
    <defs><linearGradient id="cmb-planck-fill" x1="0" x2="0" y1="0" y2="1">
      <stop stop-color="#70e1e6" stop-opacity=".48"/><stop offset="1" stop-color="#4795c0" stop-opacity=".05"/>
    </linearGradient></defs>
    <g fill="none">
      <path d="M${plot.left} ${plot.top}H${plot.right}M${plot.left} ${(plot.top+plot.bottom)/2}H${plot.right}" stroke="#344960"/>
      <path d="M${plot.left} ${plot.top}V${plot.bottom}H${plot.right}" stroke="#7894a6"/>
      <path id="bb-cmb-then" stroke="#ffdb89" stroke-width="1.7" stroke-dasharray="4 4"/>
      <path id="bb-cmb-planck-area" fill="url(#cmb-planck-fill)"/>
      <path id="bb-cmb-planck-marker" stroke="#b5f9f4" stroke-width="1" stroke-dasharray="3 4" opacity=".62"/>
      <path id="bb-cmb-planck-halo" stroke="#7df5ed" stroke-width="7" stroke-opacity=".25" stroke-linejoin="round"/>
      <path id="bb-cmb-planck-curve" stroke="#a5fff1" stroke-width="2.6" stroke-linejoin="round"/>
      <circle id="bb-cmb-planck-peak" cy="${plot.top}" r="3.4" fill="#e7fffa" stroke="#a5fff1"/>
    </g>
    <g>
      <text x="${plot.left}" y="19">Relativ intensitet</text>
      <g class="cmb-planck-key">
        <path d="M178 15h24" stroke="#ffdb89" stroke-width="1.7" stroke-dasharray="4 4"/>
        <text x="208" y="19">Da lyset slapp fri</text>
      </g>
      <text x="${plot.left-5}" y="${plot.top+4}" text-anchor="end">100 %</text>
      <text x="${plot.left-5}" y="${plot.bottom+4}" text-anchor="end">0</text>
      ${planckAxisMarkup}
      <text x="${(plot.left+plot.right)/2}" y="${plot.bottom+35}" text-anchor="middle">Bølgelengde (logaritmisk skala)</text>
    </g>
  </svg>
</figure>`;

const styles=`<style>
.topic-page #bb-cmb-model{max-width:none;container-type:inline-size;padding:10px 12px 8px;color:var(--ink);margin:0}
.cmb-layout{display:grid;grid-template-columns:minmax(0,1.74fr) minmax(299px,1fr);gap:14px}
.cmb-layout :is(h4,figure,dl,dd){margin:0}
.cmb-layout h4{font-size:14px;line-height:1.25}
.cmb-experiment,.cmb-observables{min-width:0;display:flex;flex-direction:column}
.cmb-stage,.cmb-planck figcaption{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:2px 8px;margin:0 0 7px}
.cmb-stage span,.cmb-planck figcaption span{font-size:12px;color:var(--muted);font-weight:600;font-variant-numeric:tabular-nums}
.cmb-theater{display:flex;flex-direction:column;flex:1;border-radius:10px;overflow:hidden;background:#061526;color:#e8f6ff}
#bb-cmb-scene{position:relative;flex:1;min-height:clamp(210px,27cqw,255px);isolation:isolate}
#bb-cmb-scene canvas,.topic-page #bb-cmb-waves{position:absolute;inset:0;width:100%;height:100%;background:none;max-height:none;display:block;overflow:hidden}
.cmb-legend{display:flex;justify-content:center;align-items:center;gap:12px;position:absolute;inset:0 0 auto;font-size:12px;padding:9px 0 16px;background:linear-gradient(#061526e0,#061526aa 45%,transparent);text-shadow:0 0 3px #061526}
.cmb-legend span{display:flex;align-items:center;gap:5px}
.cmb-legend i{width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff,var(--cmb-dot) 42%,var(--cmb-edge));box-shadow:0 0 9px var(--cmb-dot)}
.cmb-legend .cmb-atom-dot{box-shadow:0 0 7px #9effdd;background:radial-gradient(circle,#ff9e56,#132536 52%);border:1px solid #9effdd}
#bb-cmb-model[data-bb-cmb-stage=plasma] .cmb-key-atom,
#bb-cmb-scene.cmb-space .cmb-key-atom,
#bb-cmb-model:not([data-bb-cmb-stage=plasma]) .cmb-free,
#bb-cmb-model[data-bb-cmb-stage=today] .cmb-legend{display:none}
.cmb-transport{display:flex;align-items:center;gap:13px;padding:5px 12px;border-top:1px solid #d5f7ff20;background:#07172b}
#bb-cmb-play{border:0;border-radius:50%;padding:0;flex:none;display:grid;place-items:center;width:34px;height:34px;min-height:34px;background:#b2efd8;color:#073c33}
#bb-cmb-play:hover{background:#dcfff7}
#bb-cmb-play svg{width:18px;height:18px;background:none;border-radius:0}
#bb-cmb-time{width:100%;margin:0;min-height:32px;background:none;cursor:pointer;accent-color:#b2efd8;color-scheme:dark}
#bb-cmb-model :is(button,input):focus-visible{outline:2px solid var(--green);outline-offset:2px}
#bb-cmb-model .cmb-transport :focus-visible{outline-color:white}
#bb-cmb-number{font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.cmb-stops{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:7px 0 0}
.cmb-stops button{min-height:33px;min-width:0;padding:3px 2px;border-radius:7px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:13px;font-weight:650;line-height:1.15}
.cmb-stops button:hover{background:var(--green-soft)}
.cmb-stops button[aria-pressed=true]{color:white;background:#20634e;border-color:#20634e}
body.dark .cmb-stops button[aria-pressed=true]{background:#9ddac5;color:#0c302c}
#bb-cmb-stage-description{font-size:13px;line-height:1.42;margin:8px 2px;min-height:2.84em}
#bb-cmb-readout{display:grid;grid-template-columns:1.15fr 1fr 1fr;gap:5px;padding:7px 9px;background:var(--green-soft);border-radius:8px}
.cmb-measure{min-width:0;font-size:12px;line-height:1.4;color:var(--muted);overflow-wrap:anywhere}
.cmb-measure dd{font-size:15px;color:var(--ink);font-weight:700;font-variant-numeric:tabular-nums}
.cmb-measure small{color:var(--muted);font-size:11px;font-weight:500}
.cmb-observables{justify-content:space-between;border-left:1px solid var(--line);padding-left:14px;gap:10px}
.cmb-observation figcaption{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 5px}
.cmb-observation-value{font-size:12px;color:var(--green);font-weight:650}
.cmb-observation img{display:block;width:min(100%,364px);height:auto;aspect-ratio:2;clip-path:ellipse(50% 50%);margin:5px auto}
.cmb-observation .cmb-map-note{margin:6px auto 0;max-width:52ch;font-size:12px;line-height:1.42;color:var(--muted)}
.cmb-legend-temperature{display:grid;grid-template-columns:auto minmax(36px,1fr) auto;gap:6px;align-items:center;color:var(--muted);font-size:11px}
.cmb-legend-temperature i{height:6px;border-radius:4px;background:linear-gradient(90deg,#3b59a7,#66adae,#f5e9a8,#ca642a)}
.topic-page #bb-cmb-planck{display:block;width:100%;height:auto;max-height:176px;background:#061526;border-radius:9px}
.topic-page #bb-cmb-planck text{fill:#d6e5f2;font:11.5px system-ui,sans-serif}
#bb-cmb-model:is([data-bb-cmb-stage=plasma],[data-bb-cmb-stage=release]) .cmb-planck-key{visibility:hidden}
.cmb-guidance{margin:7px 0 0;font-size:12px}
.cmb-guidance summary{color:var(--green);cursor:pointer}
.cmb-guidance p{margin:5px 0;max-width:90ch;line-height:1.5}
@media(max-height:735px){
 @container(min-width:750px){
  #bb-cmb-scene{min-height:clamp(167px,30svh - 25px,210px)}
  .cmb-observation img{width:clamp(225px,47svh - 80px,265px);margin-block:2px}
  .cmb-transport{padding-block:3px}
  .cmb-observables{gap:5px}
  #bb-cmb-stage-description{margin-block:4px}
  #bb-cmb-readout{padding-block:5px}
  .cmb-guidance{margin-top:5px}
 }
}
@container(max-width:769px){
 #bb-cmb-stage-description{min-height:4.26em}
 .cmb-measure small{display:block}
 #bb-cmb-readout{min-height:70px;grid-template-columns:1.06fr 1.24fr .9fr}
}
@container(max-width:610px){
 .cmb-layout{display:block}
 .cmb-observables{border:0;padding:0;display:grid;align-items:center;margin-top:12px;grid-template-columns:1fr 1fr}
 #bb-cmb-scene{min-height:clamp(192px,54cqw,260px)}
}
@container(max-width:550px){
 .cmb-observables{grid-template-columns:1fr;gap:15px}
 .cmb-planck{order:-1}
 .cmb-legend{font-size:10px;gap:10px}
 .cmb-measure{font-size:11px}
 .cmb-measure dd{font-size:13px}
 .cmb-stops button{font-size:12px}
 .cmb-stage h4{font-size:13px}
 .cmb-stage{min-height:24px}
}
@container(max-width:313px){
 .cmb-observation h4,.cmb-planck h4{font-size:13px}
 .cmb-measure dd{font-size:12px}
 .cmb-measure small{font-size:10px}
 .cmb-stops button{font-size:11px}
 #bb-cmb-readout{padding:7px;min-height:63px}
}
</style>`;

export const backgroundRadiationHtml=styles+`
<div class="model bb-widget" id="bb-cmb-model" data-model-layout="custom" data-no-animation-controls data-bb-cmb-stage="plasma" data-bb-cmb-playing="false">
  <div class="cmb-layout">
    <div class="cmb-experiment">
      <div class="cmb-stage">
        <h4 id="bb-cmb-stage-name">${stages.plasma.name}</h4>
        <span id="bb-cmb-age">${stages.plasma.time}</span>
      </div>
      <div class="cmb-theater">
        <div id="bb-cmb-scene" role="img" aria-labelledby="bb-cmb-stage-name" aria-describedby="bb-cmb-stage-description">
          <canvas id="bb-cmb-sky" aria-hidden="true"></canvas>
          <svg id="bb-cmb-waves" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 244" preserveAspectRatio="none" aria-hidden="true">
            <path id="bb-cmb-wave-stretched" stroke="#ffe191" stroke-width="2" stroke-linecap="round" fill="none"/>
          </svg>
          <div class="cmb-legend" aria-hidden="true">
            <span class="cmb-free"><i style="--cmb-dot:#ff9550;--cmb-edge:#df4923"></i>Atomkjerne</span>
            <span class="cmb-free"><i style="--cmb-dot:#5bcdfa;--cmb-edge:#1442cb"></i>Elektron</span>
            <span class="cmb-key-atom"><i class="cmb-atom-dot"></i>Atom</span>
            <span><i style="--cmb-dot:#ffe080;--cmb-edge:#ffae13"></i>Foton</span>
          </div>
        </div>
        <div class="cmb-transport">
          <button type="button" id="bb-cmb-play" aria-label="Spill av forløpet"></button>
          <input type="range" id="bb-cmb-time" min="0" max="${last}" value="0" step="1" aria-label="Fra plasma til i dag">
          <span id="bb-cmb-number" aria-hidden="true"></span>
        </div>
      </div>
      <div class="cmb-stops" role="group" aria-label="Velg et trinn">
        ${stops.map(({value,label})=>`<button type="button" data-bb-cmb="${value}" aria-pressed="${value===0}">${label}</button>`).join('')}
      </div>
      <p id="bb-cmb-stage-description" aria-live="polite">${stages.plasma.description}</p>
      <dl id="bb-cmb-readout">
        <div class="cmb-measure"><dt>Temperatur</dt><dd><span id="bb-cmb-temp"></span><small id="bb-cmb-temp-c"></small></dd></div>
        <div class="cmb-measure"><dt>Toppbølge&shy;lengde</dt><dd id="bb-cmb-length"></dd></div>
        <div class="cmb-measure"><dt>Utvidelse</dt><dd id="bb-cmb-scale"></dd></div>
      </dl>
    </div>
    <div class="cmb-observables">
      <figure class="cmb-observation" id="bb-cmb-observation">
        <figcaption>
          <h4>Himmelen i dag</h4>
          <div class="cmb-observation-value">2,725 K ${todayCelsius} i snitt</div>
        </figcaption>
        <img width="960" height="480" src="${cmbMapSource.image}" loading="lazy" decoding="async" alt="Planck-satellittens kart over små temperaturforskjeller i bakgrunnsstrålingen fra hele himmelen.">
        <div class="cmb-legend-temperature"><span>Litt kaldere</span><i aria-hidden="true"></i><span>Litt varmere</span></div>
        <p class="cmb-map-note">Fargene viser ørsmå temperaturforskjeller som Planck-satellitten målte på himmelen.</p>
      </figure>
      ${planckFigure}
    </div>
  </div>
  <details class="bb-model-details cmb-guidance">
    <summary>Om kartet, Planck-kurven og kildene</summary>
    <p>Planck-satellitten målte mikrobølger fra alle retninger. Kartet viser små temperaturforskjeller som vi har forsterket med farger. De gir spor etter små tetthetsforskjeller da lyset slapp fri. Tyngdekraften trakk mer stoff til de tettere områdene, der galakser etter hvert ble dannet.</p>
    <p>Planck-kurven viser hvordan intensiteten er fordelt på ulike bølgelengder. Toppen er satt til 100 % ved hvert trinn. Den stiplede kurven viser strålingen da lyset slapp fri.</p>
    <p>Når avstandene dobles, dobles bølgelengdene og strålingstemperaturen halveres. Siden lyset slapp fri har rommet utvidet seg omtrent 1 100 ganger. Animasjonen komprimerer endringen i bølgelengde. Glideren viser rekkefølgen av hendelsene og gir god plass til de første atomene.</p>
    <p class="bb-sources"><a href="https://science.nasa.gov/universe/glossary/" target="_blank" rel="noopener">NASA om bakgrunnsstråling</a> · <a href="https://lambda.gsfc.nasa.gov/product/cobe/firas_overview.html" target="_blank" rel="noopener">COBE om strålingstemperaturen</a> ·
    <a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/" target="_blank" rel="noopener">NASA Blue Marble, august 2004</a>.<br>
    Himmelkart fra <a href="${cmbMapSource.page}" target="_blank" rel="noopener">${cmbMapSource.credit}</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/igo/" target="_blank" rel="noopener">${cmbMapSource.license}</a>. Kartet er nedskalert og komprimert.</p>
  </details>
</div>`;

const tau=Math.PI*2;
const ease=(a,b,t)=>smooth(clamp((t-a)/(b-a)));
const wavelengthText=um=>um>=1000?number(um/1000,2)+' mm':number(um,um<10?2:um<100?1:0)+' µm';
const noise=index=>{const n=Math.sin(index*113.17+12.21)*5233.91;return n-Math.floor(n);};

// Successive points on the photon's path are free electrons. Each is paired
// with a nearby nucleus, so that the same group can be followed into the fog.
const electrons=[
  [9,53],[21,27],[30,64],[45,34],[61,70],[77,24],[90,64],[70,82],[52,55],[34,82],[16,59],
  [6,82],[34,21],[65,20],[93,18],[53,91],[82,49],[6,16],[94,86],[56,26],[37,42]
];
const nuclei=[
  [13,31],[22,46],[35,69],[47,20],[57,77],[72,34],[95,43],[81,88],[62,43],[23,87],[11,70],
  [4,41],[28,15],[68,13],[85,22],[44,83],[79,66],[4,8],[94,78],[52,34],[34,32]
];

// Project NASA's equirectangular surface onto a sphere. Cached once at the
// size needed by the final shot, with soft illumination and a blue limb.
function earthDisc(texture){
  const image=document.createElement('canvas'),n=256;
  image.width=2*n;image.height=n;
  const c=image.getContext('2d',{willReadFrequently:true});
  c.drawImage(texture,0,0,2*n,n);
  const map=c.getImageData(0,0,2*n,n).data;
  image.width=n;
  const disc=c.createImageData(n,n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(2*i+1)/n-1,y=(2*j+1)/n-1;
    const q=1-x*x-y*y;
    if(q<=0)continue;
    const z=Math.sqrt(q);
    const u=Math.floor((.56+Math.atan2(x,z)/tau)*2*n);
    const v=Math.floor((.5+Math.asin(y)/Math.PI)*n);
    const from=(v*2*n+u)*4,to=(j*n+i)*4;
    const daylight=.17+1.15*Math.max(0,-.57*x-.55*y+.59*z);
    const sky=(1.15-z)**3;
    disc.data[to]=map[from]*daylight+70*sky;
    disc.data[to+1]=map[from+1]*daylight+128*sky;
    disc.data[to+2]=map[from+2]*daylight+210*sky+26;
    disc.data[to+3]=255;
  }
  c.putImageData(disc,0,0);
  return image;
}

function createView(canvas,wave){
  const c=canvas.getContext('2d',{alpha:false});
  let earth;
  function orb(x,y,r,colors){
    const g=c.createRadialGradient(x-r*.28,y-r*.35,0,x,y,r);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    c.fillStyle=g;
    c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function glow(x,y,r,color,alpha=1){
    c.save();
    c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(.23,color+'7b');g.addColorStop(.55,color+'28');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    c.restore();
  }
  function line(points,color,width){
    c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function photon(x,y,r){
    glow(x,y,r*6,'#ffaf22',.46);
    glow(x,y,r*2.3,'#ffcf4d',.82);
    orb(x,y,r,['#fff','#fffcda','#ffd14f']);
  }
  function drawPlasma(t,w,h,unit){
    const zoom=ease(258,830,t),turn=t*.005;
    c.save();
    c.globalAlpha=1-ease(560,870,t);
    const route=[];
    for(let i=0;i<nuclei.length;i++){
      const [px,py]=nuclei[i],angle=turn+i*2.5;
      const x=w*(.5+(px/100-.5)*(1+zoom*.95))+unit*4*Math.cos(angle);
      const y=h*(.5+(py/100-.5)*(1+zoom*.73))+unit*6*Math.sin(angle);
      const ex=electrons[i][0]*w/100,ey=electrons[i][1]*h/100;
      const r=unit*(4.8+noise(i)*3.9);
      const attach=ease(148+noise(i)*48+(i===10?16:0),248+noise(43+i)*9,t);
      const size=r*2.4;
      glow(x,y,r*4.6,'#f56628',.29*(1-attach));
      orb(x,y,r,['#fff5d5','#ffa452','#eb5825','#9b3024']);
      if(attach){
        c.save();
        c.globalAlpha*=attach;
        glow(x,y,size*1.85,'#57c8dd',.38);
        c.beginPath();c.arc(x,y,size,0,tau);c.strokeStyle='#abfff8af';c.lineWidth=1.5;c.stroke();
        c.restore();
      }
      const fx=mix(ex+unit*4*Math.sin(angle),x+size*Math.cos(angle),attach);
      const fy=mix(ey+unit*4*Math.cos(angle),y+size*Math.sin(angle),attach);
      if(i<=10)route.push([fx,fy]);
      const radius=unit*(4.7-1.24*attach);
      glow(fx,fy,radius*4.5,'#2b9dff',.8);
      orb(fx,fy,radius,['#e5faff','#64d8ff','#075de9']);
    }
    c.restore();

    if(t>=release)return;
    // Back and forth before last scattering. Retain the camera-facing trail
    // so a paused frame shows both the direction change and its cause.
    const phase=Math.min(10,2.28+7.72*t/175);
    const segment=Math.min(9,Math.floor(phase));
    const u=phase-segment;
    const [ax,ay]=route[segment],[bx,by]=route[segment+1];
    const launch=ease(175,release,t);
    const x=mix(mix(ax,bx,u),w*.302,launch),y=mix(mix(ay,by,u),h*.52,launch);
    c.save();
    c.globalAlpha=1-ease(170,227,t);
    const tail=route.slice(0,segment+1);
    tail.push([x,y]);
    line(tail,'#ff972031',6);line(tail,'#ffdc6b',1.9);
    c.setLineDash([3,5]);
    line([[x,y],...route.slice(segment+1)],'#ffdc6b77',1.1);
    c.setLineDash([]);
    const hit=1-ease(0,.6,u);
    glow(ax,ay,40*unit,'#ffbc35',hit*.73);
    c.strokeStyle='#ffe392';c.lineWidth=1;
    c.globalAlpha*=hit;c.beginPath();c.arc(ax,ay,(10+18*u)*unit,0,tau);c.stroke();
    c.restore();
    glow(x,y,unit*100,'#ffbd57',.62*Math.sin(Math.PI*launch));
    photon(x,y,unit*(6-launch));
  }

  function drawObserver(t,w,h){
    const r=Math.min(h*.228,w*.159)*(.64+.36*ease(850,990,t));
    const cx=w*.5,cy=h*.5;
    glow(cx,cy,r*2.1,'#2384de',.83);
    for(let i=0;i<10;i++){
      const a=(i+.5)*tau/10;
      const len=1/Math.max(Math.abs(Math.cos(a))/w,Math.abs(Math.sin(a))/h)*.5;
      c.save();c.translate(cx,cy);c.rotate(a);
      const path=[];
      const limit=Math.min(len*.988,r+w*.34);
      for(let d=limit;d>=r*1.11;d-=1.6){
        path.push([d,4*Math.sin(d*.19+t*.11+i)]);
      }
      line(path,'#ffaf3040',5);line(path,'#ffe79d',1.9);
      const d=mix(limit,r*1.12,(i*.73+t*.014)%1);
      photon(d,4*Math.sin(d*.19+t*.11+i),2.7);
      c.restore();
    }
    if(earth)c.drawImage(earth,cx-r,cy-r,2*r,2*r);
    else orb(cx,cy,r,['#b3eefc','#4676a7','#172654']);
    c.strokeStyle='#97eaff';c.lineWidth=1.4;c.beginPath();c.arc(cx,cy,r,0,tau);c.stroke();
  }

  function render(t){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    const ratio=Math.min(2,window.devicePixelRatio||1);
    const ww=Math.round(width*ratio),hh=Math.round(height*ratio);
    if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh;}
    c.setTransform(ww/width,0,0,hh/height,0,0);
    c.fillStyle='#061526';c.fillRect(0,0,width,height);
    c.save();
    const now=ease(876,942,t);
    const inset=27*(1-now),h=height-inset-4,w=width,unit=Math.min(w/435,h/186,1.35);
    c.translate(0,inset);c.lineJoin='round';c.lineCap='round';
    const hot=1-ease(15,340,t);
    glow(.34*w,h*.44,w*.73,'#cb4532',.56*hot);
    glow(.84*w,h*.78,w*.6,'#aa4b3c',hot*.5);
    glow(.76*w,h*.42,w*.72,'#34398c',.55);
    glow(.21*w,h*.74,w*.46,'#147e9b',.34*(1-hot));
    const drift=ease(360,940,t);
    for(let i=0;i<230;i++){
      const z=noise(30+i);
      const x=(noise(i)-.5)*w*(1+drift*z*.68)+.5*w+Math.cos(i+t*.006)*z*12;
      const y=(noise(i+512)-.5)*(h+70)*(1+drift*z*.65)+.5*h+Math.sin(i+t*.008)*z*7;
      const tone=i%4===0?'#fbb77e':'#9ad8ff';
      if(i%7===0)glow(x,y,3+z*11,tone,.26);
      c.fillStyle=tone+'80';c.beginPath();c.arc(x,y,.28+z*z*(.7+hot),0,tau);c.fill();
    }
    drawPlasma(t,w,h,unit);
    if(t>194&&t<942){
      const p=clamp((t-release)/(942-release));
      const alpha=ease(194,release,t)*(1-now);
      const packet=mix(.302,.974,p);
      const length=.047+.176*p;
      const path=[];
      let d='';
      for(let i=0;i<=330;i++){
        const x=i/330;
        const y=.52+.099*Math.sin(tau*(x-packet)/length)*ease(0,.06,x)*ease(0,.06,1-x);
        path.push([x*w,h*y]);
        d+=(i?'L':'M')+(620*x).toFixed(1)+' '+(244*(h*y+inset)/height).toFixed(1);
      }
      c.save();
      c.globalAlpha=alpha;
      line(path,'#ffb93924',13);line(path,'#ffbc3e59',5);
      if(t>=release)photon(packet*w,.52*h,5*unit);
      wave.setAttribute('d',d);wave.setAttribute('opacity',alpha);
      c.restore();
    }else wave.setAttribute('d','');
    if(now>0){c.globalAlpha=now;drawObserver(t,w,h);}
    c.restore();
  }
  return {render,setTexture(image){earth=earthDisc(image);}};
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
  const find=id=>root.querySelector('#'+id),model=find('bb-cmb-model');
  if(!model)return ()=>{};
  const scene=find('bb-cmb-scene'),slider=find('bb-cmb-time'),play=find('bb-cmb-play');
  const buttons=[...model.querySelectorAll('[data-bb-cmb]')];
  const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const view=createView(find('bb-cmb-sky'),find('bb-cmb-wave-stretched'));
  let value=0,stage='',unsubscribe=null,plottedTemperature=null,texture;
  let auto=!reducedMotion?.matches;
  const initial=cmbPhysics(0);
  find('bb-cmb-then').setAttribute('d',planckCurve(initial.temperature,initial.wavelengthUm).path);
  function drawPlanck(kelvin,wavelengthUm,tooEarly,tempText){
    find('bb-cmb-planck-temperature').textContent=tooEarly?'Ved 380 000 år · 3 000 K':tempText;
    if(plottedTemperature===kelvin)return;
    plottedTemperature=kelvin;
    const {peakX,path,area}=planckCurve(kelvin,wavelengthUm);
    find('bb-cmb-planck-curve').setAttribute('d',path);
    find('bb-cmb-planck-halo').setAttribute('d',path);
    find('bb-cmb-planck-area').setAttribute('d',area);
    find('bb-cmb-planck-peak').setAttribute('cx',peakX);
    find('bb-cmb-planck-marker').setAttribute('d',`M${peakX} ${plot.top}V${plot.bottom}`);
    find('bb-cmb-planck-description').textContent=`Planck-kurven har topp ved ${wavelengthText(wavelengthUm)}. Bølgelengdeaksen er logaritmisk, og intensiteten i toppen er satt til 100 %.`;
  }
  function paint(){
    if(value>600&&!texture&&scene.clientWidth){
      texture=new Image();
      texture.onload=()=>{view.setTexture(texture);view.render(value);};
      texture.src='/assets/geography/global-circulation/earth-physical.webp';
    }
    view.render(value);
  }
  function syncPlay(){
    const playing=!!unsubscribe;
    const label=playing?'Pause':value===last?'Spill på nytt':'Spill av';
    play.innerHTML=`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${playing?'M4 3h4v14H4zM12 3h4v14h-4z':'M5 2v16l13-8z'}" fill="currentColor"/></svg>`;
    play.setAttribute('aria-label',label);
    play.setAttribute('title',label);
    model.setAttribute('data-bb-cmb-playing',String(playing));
  }
  function draw(nextValue){
    value=nextValue;
    const index=value<183?0:value<=313?1:value<942?2:3;
    if(stops[index].stage!==stage){
      stage=stops[index].stage;
      const current=stages[stage];
      model.setAttribute('data-bb-cmb-stage',stage);
      find('bb-cmb-stage-name').textContent=current.name;
      find('bb-cmb-age').textContent=current.time;
      find('bb-cmb-stage-description').textContent=current.description;
      find('bb-cmb-number').textContent=`${index+1} / 4`;
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    }
    // Hold today's readings during the final close-up of Earth.
    const progress=clamp((value-release)/(942-release));
    const {temperature:kelvin,wavelengthUm,scale}=cmbPhysics(progress);
    const early=value<release;
    const temp=early?(stage==='plasma'?'Over 3 000 K':'Ca. 3 000 K'):number(kelvin,kelvin<10?3:0)+' K';
    const length=early?'–':wavelengthText(wavelengthUm);
    find('bb-cmb-temp').textContent=temp;
    find('bb-cmb-temp-c').textContent=stage==='today'?' '+todayCelsius:'';
    find('bb-cmb-length').textContent=length;
    find('bb-cmb-scale').textContent=early?'–':number(scale,scale<10?2:0)+' ×';
    slider.value=String(value);
    slider.setAttribute('aria-valuetext',stages[stage].name+'. '+temp+(early?'':'. Toppbølgelengde '+length));
    scene.classList.toggle('cmb-space',value>807);
    paint();
    drawPlanck(kelvin,wavelengthUm,early,temp);
  }
  function stop(){
    unsubscribe?.();unsubscribe=null;
    syncPlay();
  }
  function start(){
    if(value===last)draw(0);
    const startAt=value,startTime=api.now(model);
    unsubscribe=api.onFrame(time=>{
      const target=Math.min(last,Math.round(startAt+(time-startTime)*last/duration));
      if(target!==value)draw(target);
      if(target===last)stop();
    },model);
    syncPlay();
    api.play(model);
  }
  const pause=()=>{auto=false;stop();};
  const toggle=()=>{auto=false;unsubscribe?stop():start();};
  const seek=()=>{pause();draw(+slider.value);syncPlay();};
  const pick=event=>{pause();draw(+event.currentTarget.getAttribute('data-bb-cmb'));syncPlay();};
  const motionChange=()=>{if(reducedMotion.matches)pause();};
  const size=new ResizeObserver(paint);
  const observer=globalThis.IntersectionObserver&&new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting&&entry.intersectionRatio>=.35){
      if(auto){auto=false;start();}
    }else if(unsubscribe){
      stop();auto=true;
    }
  },{threshold:[0,.35]});
  play.addEventListener('click',toggle);
  slider.addEventListener('pointerdown',pause);
  slider.addEventListener('input',seek);
  buttons.forEach(button=>button.addEventListener('click',pick));
  reducedMotion?.addEventListener('change',motionChange);
  size.observe(scene);observer?.observe(scene);
  draw(+slider.value);syncPlay();
  return ()=>{
    unsubscribe?.();
    size.disconnect();observer?.disconnect();
    if(texture)texture.onload=null;
    play.removeEventListener('click',toggle);
    slider.removeEventListener('pointerdown',pause);
    slider.removeEventListener('input',seek);
    buttons.forEach(button=>button.removeEventListener('click',pick));
    reducedMotion?.removeEventListener('change',motionChange);
  };
}
