import {backgroundRadiationHtml,cmbMapSource,cmbPhysics,cmbScale,mountBackgroundRadiation} from './background-radiation-lab.js?v=20261129-kosmologi-oppfolging';
import {mountPrimordialElements,primordialAbundance,primordialElementsHtml} from './primordial-elements-lab.js?v=20261129-kosmologi';

// Three independent, schematic teaching models. Sources are linked beside each model.
const bbFmt=(x,d=0)=>Number(x).toLocaleString('nb-NO',{maximumFractionDigits:d,minimumFractionDigits:d});
const bbMix=(a,b,t)=>a+(b-a)*t;
const bbRow=(label,value)=>'<span class="bb-readout-row"><span>'+label+'</span><strong>'+value+'</strong></span>';
const bbSvg=(label,body,height=390,width=760)=>'<svg viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+label+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
const bbWave=(left,right,cy,period,phase=0,amplitude=9)=>{
  let path='';
  for(let x=left;x<=right;x+=2)path+=(x===left?'M':'L')+x+' '+(cy+amplitude*Math.sin((x-left)/period*2*Math.PI-phase)).toFixed(2);
  return path;
};
const bbGalaxy=(x,y,color,angle=0)=>'<g transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+') rotate('+angle+')"><ellipse rx="11" ry="4.5" fill="'+color+'" opacity=".38"/><ellipse rx="7" ry="2" fill="'+color+'"/><circle r="2" fill="#fff1cf"/></g>';
export {cmbMapSource};
export const bigBangEvidencePhysics=Object.freeze({
  redshift(scale,emittedNm=486.13){return {scale,wavelength:emittedNm*scale,z:scale-1};},
  cmbScale,
  cmb:cmbPhysics,
  abundance:primordialAbundance
});
const bbStyles=`<style>
.bb-evidence{margin:30px 0 42px}
.bb-evidence>h3{margin:0 0 8px;font-size:18px}
.bb-evidence>p{margin:0 0 13px;max-width:85ch}
.bb-widget svg{display:block;width:100%;height:auto;background:var(--bg,#eff4f1);border-radius:11px;overflow:visible}
.bb-widget svg text{font-family:inherit;fill:var(--ink,#19322d);font-size:14px}
.bb-widget .readout{display:block}
.bb-widget .bb-readout-row{display:block;margin:6px 0}
.bb-widget .bb-readout-row>span{display:block;font-size:11px;color:var(--muted)}
.bb-widget .bb-readout-row>strong{display:block;font-size:14px;color:var(--green);font-weight:650}
.bb-sources{font-size:11px!important;line-height:1.6;color:var(--muted)}
.bb-model-details{font-size:11px;margin:6px 0}
.bb-model-details summary{cursor:pointer;color:var(--green)}
.bb-model-details p{margin:7px 0}
@media(max-width:600px){.bb-evidence>h3{font-size:16px}.bb-evidence{margin:24px 0 34px}}
</style>`;

const bbRedshiftStyles=`<style>
.topic-page #bb-redshift-model{max-width:none}
#bb-redshift-comparison,#bb-redshift-lower{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}
#bb-redshift-comparison figure{min-width:0;margin:0}
#bb-redshift-comparison figcaption,#bb-redshift-spectrum>strong{display:block;margin:0 0 6px;color:var(--ink);font-size:.9rem;font-weight:700}
#bb-redshift-comparison p{margin:7px 0 0;font-size:.82rem;line-height:1.45}
.topic-page #bb-redshift-scene svg{display:block;width:100%;height:auto;max-height:none;background:#102b38}
#bb-redshift-lower{grid-template-columns:minmax(0,2fr) minmax(205px,1fr);margin-top:13px;padding-top:12px;border-top:1px solid var(--line)}
#bb-redshift-spectrum{min-width:0}
#bb-redshift-spectrum svg{max-height:none;background:transparent}
.bb-redshift-plot{display:grid;grid-template-columns:max-content minmax(0,1fr);align-items:center;gap:3px 9px;font-size:.75rem}
.bb-redshift-track,.bb-redshift-axis{position:relative}
.bb-redshift-track{height:21px;border-radius:4px;background:#142a33;overflow:hidden}
.bb-redshift-track::before{content:"";position:absolute;inset:0 auto 0 var(--bb-visible-left);
  width:var(--bb-visible-width);background:#829f91;opacity:.2}
.bb-redshift-track span{position:absolute;top:3px;bottom:3px;width:3px;transform:translateX(-50%);border-radius:1px}
.bb-redshift-axis{min-height:28px;color:var(--muted);font-size:.69rem}
.bb-redshift-axis span{position:absolute;left:var(--bb-axis-x);transform:translateX(-50%);white-space:nowrap}
.bb-redshift-axis [data-bb-tick]::before{content:"";display:block;width:1px;height:4px;margin:0 auto 1px;background:var(--muted)}
.bb-redshift-axis .bb-spectrum-region{top:19px}
#bb-redshift-scale-panel .control{display:grid;grid-template-columns:1fr auto;align-items:center;max-width:none;margin:0;font-size:.8rem;gap:2px 8px}
#bb-redshift-scale-panel input{grid-column:1/-1;margin:0;min-height:34px}
#bb-redshift-scale-value{white-space:nowrap;font-weight:700}
#bb-redshift-readout{margin:0;padding:5px 9px;background:var(--green-soft);border-radius:8px}
#bb-redshift-model>.bb-model-details{margin-bottom:0}
.bb-redshift-answer{max-width:78ch;margin:11px 0 0;font-size:.85rem;line-height:1.55}
#bb-dough-art{position:relative;aspect-ratio:480/210;overflow:hidden;border-radius:11px;isolation:isolate;
  background:radial-gradient(ellipse at 42% 22%,#faf4e8,transparent 78%),linear-gradient(158deg,#e9ddcc,#cdb69e)}
#bb-dough-art .bb-dough-body,#bb-dough-art .bb-dough-shadow{position:absolute;left:50%;bottom:12%;
  transform:translateX(-50%) scale(var(--bb-dough-scale,1.6));transform-origin:50% 100%}
#bb-dough-art .bb-dough-shadow{width:35%;height:7%;border-radius:50%;bottom:9%;
  background:radial-gradient(ellipse,#754e3c88 0%,#805a4259 55%,transparent 72%)}
#bb-dough-art .bb-dough-body{width:35%;height:31%;border-radius:54% 48% 38% 34% / 78% 80% 32% 34%;
  box-shadow:inset 0 -1px 4px #9a673648,inset 1px 1px 2px #ffffff83;
  background:
    radial-gradient(ellipse at 26% 34%,#fff1d6 1%,transparent 35%),
    radial-gradient(ellipse at 28% 65%,#c7966335 0 1.4%,transparent 3%),
    radial-gradient(ellipse at 57% 25%,#c4936038 0 1%,transparent 2.5%),
    radial-gradient(ellipse at 76% 62%,#c49a643a 0 1.5%,transparent 2.8%),
    radial-gradient(ellipse at 86% 49%,#b1825436 0 1%,transparent 2.5%),
    linear-gradient(158deg,#f6dcb0 12%,#eacb9e 60%,#ca9967)}
#bb-dough-art .bb-raisin{position:absolute;left:calc(50% + var(--bb-x)*var(--bb-dough-scale,1.6)*1%);
  bottom:calc(12% + var(--bb-y)*var(--bb-dough-scale,1.6)*1%);
  width:var(--bb-size);aspect-ratio:1.38;transform:translate(-50%,50%) rotate(var(--bb-tilt));
  border-radius:56% 43% 51% 38% / 57% 39% 56% 40%;box-shadow:1px 1px 1px #995d4299;
  background:repeating-linear-gradient(18deg,transparent 0 20%,#26132355 22% 27%,transparent 33%),
    radial-gradient(ellipse at 32% 30%,#815145,#4d2d38 58%,#301f2b)}
@media(max-width:640px){
  #bb-redshift-comparison,#bb-redshift-lower{grid-template-columns:minmax(0,1fr);gap:11px}
  #bb-redshift-lower{margin-top:11px}
}
</style>`;
const bbRaisins=[
  {x:-12.4,y:10.8,tilt:-18,size:3.4},
  {x:-8.3,y:19.8,tilt:27,size:3.8},
  {x:-5.2,y:7.3,tilt:-23,size:3.7},
  {x:-1.1,y:24.5,tilt:-12,size:3.5},
  {x:3.7,y:13.3,tilt:19,size:4},
  {x:8.5,y:22.1,tilt:-17,size:3.6},
  {x:12.1,y:9.2,tilt:15,size:3.9},
];
const bbDoughHtml=`<figure id="bb-raisin-dough" data-model-visual>
  <figcaption>Rosiner i en bolledeig</figcaption>
  <div id="bb-dough-art" aria-hidden="true"><div class="bb-dough-shadow"></div><div class="bb-dough-body"></div>
    ${bbRaisins.map(({x,y,tilt,size},index)=>`<span class="bb-raisin" data-bb-raisin="${index+1}" style="--bb-x:${x};--bb-y:${y};--bb-tilt:${tilt}deg;--bb-size:${size}%"></span>`).join('')}
  </div>
  <p>Deigen svarer til rommet og rosinene til galaksene. Avstandene øker når deigen hever, og rosinene beholder størrelsen.</p>
</figure>`;

const bbSpectrumPosition=wavelength=>(wavelength-350)/1450*100;
const bbHydrogenLines=[434.05,486.13,656.28];
const bbRedshiftHtml=`<div class="model bb-widget" id="bb-redshift-model" data-model-layout="custom" data-no-animation-controls>
  <div id="bb-redshift-comparison">
    <figure>
      <figcaption>Galakser</figcaption>
      <div id="bb-redshift-scene" data-model-visual></div>
      <p id="bb-galaxy-caption">Dra i glideren for å se avstanden mellom galaksene øke. Den lille bølgepakken viser lys på vei mellom dem. Når rommet utvider seg, strekkes lyset og får lengre bølgelengde.</p>
    </figure>
    ${bbDoughHtml}
  </div>
  <p class="bb-redshift-answer">Uansett hvilken galakse eller rosin du tar utgangspunkt i, øker avstanden til de andre. Big Bang skjedde overalt i rommet. Observasjonene passer med et univers uten sentrum.</p>
  <div id="bb-redshift-lower">
    <div id="bb-redshift-spectrum">
      <strong>Lyset strekkes</strong>
      ${bbSvg('Lysets bølgelengde er markert med λ.',`<path id="bb-redshift-wave" fill="none" stroke="#b97469" stroke-width="2.8"/>
        <path id="bb-redshift-wavelength" fill="none" stroke="#7e8d97"/><text id="bb-redshift-lambda" y="53" text-anchor="middle">λ</text>`,56,500)}
      <div class="bb-redshift-plot" style="--bb-visible-left:${bbSpectrumPosition(380)}%;--bb-visible-width:${bbSpectrumPosition(780)-bbSpectrumPosition(380)}%">
        <span>Laboratoriet</span><div class="bb-redshift-track" id="bb-spectrum-reference" role="img"></div>
        <span>Galaksen</span><div class="bb-redshift-track" id="bb-spectrum-observed" role="img"></div>
        <span>Bølgelengde (nm)</span><div class="bb-redshift-axis" aria-hidden="true">
          ${[400,800,1200,1600].map(nm=>`<span data-bb-tick style="--bb-axis-x:${bbSpectrumPosition(nm)}%">${nm}</span>`).join('')}
          <span class="bb-spectrum-region" style="--bb-axis-x:${bbSpectrumPosition(580)}%">Synlig</span>
          <span class="bb-spectrum-region" style="--bb-axis-x:${bbSpectrumPosition(1290)}%">Infrarødt</span>
        </div>
      </div>
    </div>
    <div id="bb-redshift-scale-panel">
      <label class="control" for="bb-redshift-scale">Utvidelse siden lyset ble sendt <output id="bb-redshift-scale-value">1,6 ×</output><input type="range" id="bb-redshift-scale" min="1" max="2.6" step=".01" value="1.6"></label>
      <div class="readout" id="bb-redshift-readout" aria-live="polite"></div>
    </div>
  </div>
  <details class="bb-model-details"><summary>Om utvidelsen og spektrallinjene</summary><p>Alle avstander mellom de ubundne galaksegruppene følger den samme skalafaktoren. Tegningen viser et lite utsnitt av rommet. Galaksene beholder størrelsen.</p><p>Linjemønsteret i et spekter viser hvilke grunnstoffer vi ser. Tre hydrogenlinjer er brukt her, omtrent 434, 486 og 656 nm. Bølgelengdene multipliseres med skalafaktoren. Bevegelse mellom nære galakser kan i tillegg gi rød- eller blåforskyvning.</p></details>
</div>`;

export const bigBangEvidenceHtml=bbStyles+bbRedshiftStyles+
'<article class="bb-evidence"><h3>Rødforskyvning: rommet strekker lyset</h3>'+
'<p id="bb-redshift-intro">Universet utvider seg og de fleste galaksene beveger seg vekk fra oss. Betyr det da at vi er sentrum i universet? Skjedde Big Bang her vi er?</p>'+
bbRedshiftHtml+
'<p class="bb-sources">Kilde: <a href="https://science.nasa.gov/universe/overview/" target="_blank" rel="noopener">NASA – universets utvidelse</a>.</p></article>'+

backgroundRadiationHtml+

`<article class="bb-evidence">
  <h3>De første atomkjernene</h3>
  <p>Da universet kjølnet, kunne protoner og nøytroner danne lette atomkjerner. Big Bang-modellen gir omtrent <strong>75 % hydrogen og 25 % helium etter masse</strong>. Det passer med fordelingen vi finner i gass som har blitt lite endret av stjerner.</p>
  ${primordialElementsHtml}
</article>`;

function bbSpectralColor(nm){
  if(nm>780)return '#c38577';
  if(nm<450)return '#a78be0';
  if(nm<510)return '#42b9ce';
  return '#e07760';
}
function redshiftGalaxyView(scale){
  const width=480,height=210,stepX=52,stepY=33;
  const referenceX=width/2,referenceY=height/2;
  const separation=stepX*scale;
  const leftX=referenceX-separation,sourceX=referenceX+separation;
  let galaxies='';
  for(let r=-6;r<=6;r++)for(let c=-7;c<=7;c++){
    const x=referenceX+c*separation,y=referenceY+r*stepY*scale;
    if(x<-12||x>width+12||y<-12||y>height+12)continue;
    const reference=c===0&&r===0;
    const ink=reference?'#f4c56b':c===1&&r===0?'#ee9780':'#79b0c4';
    const glyph=bbGalaxy(x,y,ink,c*13+r*9);
    galaxies+=reference?`<g data-bb-reference-galaxy><circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#f4c56b" stroke-width="1.7"/>${glyph}</g>`:glyph;
  }
  const segment=(side,end)=>`<line data-bb-distance="${side}" x1="${referenceX}" y1="${referenceY}" x2="${end}" y2="${referenceY}" stroke="#c3d6dc" stroke-width="1.4" stroke-dasharray="4 4"/>`;
  const scene=bbSvg('Avstanden mellom galaksene øker og bølgepakken strekkes når rommet utvider seg.',
    `<defs><clipPath id="bb-galaxy-clip"><rect width="${width}" height="${height}" rx="11"/></clipPath></defs>
    <g clip-path="url(#bb-galaxy-clip)">
      ${segment('left',leftX)}${segment('right',sourceX)}
      ${galaxies}
      <path id="bb-redshift-photon" d="M-10 0l3-4 3 8 3-8 3 8 3-4h4" fill="none" stroke="#f3dba1" stroke-width="2.3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    </g>`,height,width);
  return {scene,referenceX,referenceY,sourceX};
}

function bbRenderRedshiftTrack(track,factor,label){
  const wavelengths=bbHydrogenLines.map(nm=>bigBangEvidencePhysics.redshift(factor,nm).wavelength);
  track.setAttribute('aria-label',label+'. Linjer ved '+wavelengths.map(nm=>bbFmt(nm,1)+' nm').join(', ')+'.');
  track.innerHTML=wavelengths.map(nm=>`<span data-bb-wavelength="${nm}" style="left:${bbSpectrumPosition(nm)}%;background:${bbSpectralColor(nm)}" title="${bbFmt(nm,1)} nm"></span>`).join('');
}

function mountRedshift(root,api){
  const find=id=>root.querySelector('#'+id),scene=find('bb-redshift-scene'),scaleInput=find('bb-redshift-scale');
  if(!scene)return ()=>{};
  const dough=find('bb-raisin-dough');
  const wave=find('bb-redshift-wave'),wavelength=find('bb-redshift-wavelength'),lambda=find('bb-redshift-lambda');
  const observed=find('bb-spectrum-observed'),readout=find('bb-redshift-readout');
  const scaleValue=find('bb-redshift-scale-value');
  let scale=+scaleInput.value,view,photon;
  const draw=t=>{
    if(!photon)return;
    const photonX=bbMix(view.sourceX,view.referenceX,(t*.16)%1);
    photon.setAttribute('transform',`translate(${photonX} ${view.referenceY}) scale(${scale} 1)`);
    wave.setAttribute('d',bbWave(10,490,17,36*scale,t*1.3));
  };
  const updateScale=()=>{
    scale=+scaleInput.value;
    const shift=bigBangEvidencePhysics.redshift(scale);
    const period=36*scale;
    dough.style.setProperty('--bb-dough-scale',scale);
    dough.setAttribute('data-bb-dough-scale',scale);
    scaleValue.textContent=bbFmt(scale,2)+' ×';
    readout.innerHTML=bbRow('Avstand mellom galaksegruppene',bbFmt(scale,2)+' × startavstanden')+
      bbRow('Én av hydrogenlinjene','486 nm → '+bbFmt(shift.wavelength)+' nm');
    wavelength.setAttribute('d',`M10 30v6m0-3h${period}m0-3v6`);
    lambda.setAttribute('x',10+period/2);
    bbRenderRedshiftTrack(observed,scale,'Observerte hydrogenlinjer fra den fjerne galaksen');
    view=redshiftGalaxyView(scale);
    scene.innerHTML=view.scene;
    photon=find('bb-redshift-photon');
    api.repaint(scene);
  };
  bbRenderRedshiftTrack(find('bb-spectrum-reference'),1,'Hydrogenlinjer i laboratoriet');
  scaleInput.addEventListener('input',updateScale);
  const remove=api.onFrame(draw,scene);updateScale();
  return ()=>{remove?.();scaleInput.removeEventListener('input',updateScale);};
}
export function mountBigBangEvidence(root,api){
  const cleanups=[mountRedshift(root,api),mountBackgroundRadiation(root,api),mountPrimordialElements(root,api)];
  return ()=>cleanups.forEach(cleanup=>cleanup?.());
}
