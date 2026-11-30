import {chromaticityFigure,planckChromaticity,setChromaticityMarker} from './cie-chromaticity.js?v=20261130-cieoppgaver';
import {xyToDisplayRgb} from './stellar-color.js?v=20261130-stjernefarge';

const id='em-20';
const choices=[2500,5500,12000,15000];
const initial=choices[0];
const format=kelvin=>kelvin.toLocaleString('nb-NO');
const decimal=new Intl.NumberFormat('nb-NO',{minimumFractionDigits:3,maximumFractionDigits:3});
const colorText=kelvin=>kelvin<2850?'oransje lys':kelvin<4200?'gulhvitt lys':kelvin<6800?'nesten hvitt lys':'blåhvitt lys';
const rgbColor=rgb=>`rgb(${rgb.join(',')})`;
const positionLabel=([x,y])=>`x = ${decimal.format(x)} · y = ${decimal.format(y)}`;
const firstPoint=planckChromaticity(initial);
const firstColor=xyToDisplayRgb(...firstPoint);
const styles=`<style>
.q-card[data-question="em-20"]{display:block}
.q-card[data-question="em-20"] .q-figure{margin-bottom:10px}
.cie-planck{min-width:0;container-type:inline-size}
.cie-planck-layout{display:grid;min-width:0}
.cie-planck-tools{margin:9px 0 0;padding:8px 5px 0;border-top:1px solid var(--line)}
.cie-planck-head{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;font-size:.87rem;font-weight:650}
.cie-planck-color{display:flex;align-items:center;gap:6px;font-variant-numeric:tabular-nums}
.cie-planck-swatch{display:inline-block;flex:none;width:34px;height:20px;border:1px solid var(--muted);border-radius:5px}
.cie-planck-tools input[type=range]{display:block;width:100%;min-width:0;min-height:26px;margin:4px 0 6px}
.cie-planck-presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.cie-planck-tools button{min-height:34px;min-width:0;padding:3px 2px;border-radius:6px;background:var(--surface);color:var(--ink);font-size:.8rem}
.cie-planck-tools .cie-planck-presets button{white-space:nowrap}
.cie-planck-tools button[aria-pressed=true]{border-color:var(--green);color:var(--green);background:var(--green-soft)}
.cie-planck-marking{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;margin:6px 0 0;font-size:.78rem;color:var(--muted)}
.cie-planck-marking button{padding-inline:7px}
.cie-planck-marking output{margin-inline-start:auto;font-variant-numeric:tabular-nums;white-space:nowrap}
.cie-planck-reference{display:flex;align-items:center;gap:4px}
.cie-planck-reference .cie-planck-swatch{width:22px;height:15px}
.cie-planck-reference [hidden]{display:none}
@container (min-width:620px){
  .cie-planck-layout{grid-template-columns:minmax(0,1.24fr) minmax(0,1fr);align-items:center;gap:18px}
  .cie-planck-tools{padding:10px 8px 10px 17px;margin:0;border-top:0;border-inline-start:1px solid var(--line)}
  .cie-planck-color .cie-planck-swatch{width:68px;height:36px}
}
</style>`;

const figure=`${styles}<div class="cie-planck" data-cie-planck-question>
  <div class="cie-planck-layout">
  ${chromaticityFigure({id,planck:true,markers:[{key:'pin',kind:'target',label:'Festet punkt'},{key:'planck',kind:'point',label:'Farge ved valgt temperatur',xy:firstPoint}]})}
  <div class="cie-planck-tools">
    <div class="cie-planck-head">
      <label for="${id}-temperature">Temperatur</label>
      <div class="cie-planck-color"><output for="${id}-temperature" data-cie-temperature-value>${format(initial)} K</output>
        <span data-cie-planck-swatch data-rgb="${firstColor.join(',')}" class="cie-planck-swatch" style="background:${rgbColor(firstColor)}" role="img" aria-label="${colorText(initial)}"></span>
      </div>
    </div>
    <input id="${id}-temperature" data-cie-temperature type="range" min="1500" max="20000" step="50" value="${initial}" aria-valuetext="${format(initial)} K, ${colorText(initial)}">
    <div class="cie-planck-presets" role="group" aria-label="Temperaturer i oppgaven">
      ${choices.map(kelvin=>`<button type="button" data-cie-temp-preset="${kelvin}" aria-pressed="${kelvin===initial}">${format(kelvin)} K</button>`).join('')}
    </div>
    <div class="cie-planck-marking">
      <button type="button" data-cie-pin aria-pressed="false">Fest punkt</button>
      <span class="cie-planck-reference"><span class="cie-planck-swatch" data-cie-pin-swatch hidden role="img"></span><span data-cie-pin-status role="status"></span></span>
      <output data-cie-planck-position>${positionLabel(firstPoint)}</output>
    </div>
  </div>
  </div>
</div>`;

function mountFigure(root){
  const get=selector=>root.querySelector(selector);
  const control=get('[data-cie-temperature]');
  const value=get('[data-cie-temperature-value]');
  const position=get('[data-cie-planck-position]');
  const swatch=get('[data-cie-planck-swatch]');
  const pin=get('[data-cie-pin]');
  const pinSwatch=get('[data-cie-pin-swatch]');
  const pinStatus=get('[data-cie-pin-status]');
  const presets=[...root.querySelectorAll('[data-cie-temp-preset]')];
  let pinned=null;

  function update(){
    const kelvin=Number(control.value);
    const xy=planckChromaticity(kelvin);
    const rgb=xyToDisplayRgb(...xy);
    const color=colorText(kelvin);
    value.textContent=`${format(kelvin)} K`;
    position.textContent=positionLabel(xy);
    control.setAttribute('aria-valuetext',`${format(kelvin)} K, ${color}`);
    swatch.setAttribute('aria-label',color);
    swatch.setAttribute('data-rgb',rgb.join(','));
    swatch.style.background=rgbColor(rgb);
    setChromaticityMarker(root,'planck',xy);
    for(const button of presets)button.setAttribute('aria-pressed',String(Number(button.dataset.cieTempPreset)===kelvin));
  }
  function changePreset(event){
    control.value=event.currentTarget.dataset.cieTempPreset;
    update();
  }
  function togglePin(){
    pinned=pinned===null?Number(control.value):null;
    const xy=pinned===null?null:planckChromaticity(pinned);
    setChromaticityMarker(root,'pin',xy);
    pinSwatch.hidden=!xy;
    if(xy){
      pinSwatch.style.background=rgbColor(xyToDisplayRgb(...xy));
      pinSwatch.setAttribute('aria-label',colorText(pinned));
    }
    pin.setAttribute('aria-pressed',String(pinned!==null));
    pin.textContent=pinned===null?'Fest punkt':'Fjern merke';
    pinStatus.textContent=pinned===null?'':`Merke ved ${format(pinned)} K`;
  }

  control.addEventListener('input',update);
  pin.addEventListener('click',togglePin);
  for(const button of presets)button.addEventListener('click',changePreset);
  update();
  return ()=>{
    control.removeEventListener('input',update);
    pin.removeEventListener('click',togglePin);
    for(const button of presets)button.removeEventListener('click',changePreset);
  };
}

export const planckChromaticityQuestion={
  id,
  type:'open',
  level:'Utfordring',
  prompt:`<p>To ideelle lyskilder varmes opp med 3 000 K. Den ene går fra 2 500 K til 5 500 K. Den andre går fra 12 000 K til 15 000 K.</p>
    <p>Bruk glidebryteren til å følge fargen langs temperaturlinja. Fest gjerne startpunktet før du flytter det aktive punktet. Hvilken oppvarming gir størst fargeendring? Bruk både fargen og avstanden i diagrammet til å begrunne svaret.</p>`,
  figure,
  mountFigure,
  answer:`<p><strong>Fra 2 500 K til 5 500 K.</strong> Punktet flytter seg et godt stykke fra den oransje delen av diagrammet mot hvitpunktet. Fra 12 000 K til 15 000 K flytter det seg bare litt, og lyset holder seg blåhvitt.</p>
    <p>Ved høye temperaturer endres forholdet mellom de synlige bølgelengdene mindre når temperaturen øker med 3 000 K. Da endres fargen mindre.</p>`
};
