// Three independent, schematic teaching models. Sources are linked beside each model.
const bbClamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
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
const bbPhoton=(x,y,color='#e4b85c')=>'<g transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+')"><path d="M-10 0l3-4 3 8 3-8 3 8 3-4h4" fill="none" stroke="'+color+'" stroke-width="2.3" stroke-linejoin="round"/></g>';
export const cmbMapSource=Object.freeze({
  image:'https://media.esa.int/legacy/web/images/esa_multimedia/images/2013/03/planck_cmb/12583930-4-eng-GB/148467/image-thumb__148467__fit_large/Planck_CMB.8cba2c63.webp',
  page:'https://www.esa.int/media/planck-cmb-en-374995',
  credit:'ESA og Planck-samarbeidet',
  license:'CC BY-SA 3.0 IGO / ESA Standard Licence'
});
export const bigBangEvidencePhysics=Object.freeze({
  redshift(scale,emittedNm=486.13){return {scale,wavelength:emittedNm*scale,z:scale-1};},
  cmbScale:3000/2.725,
  cmb(progress){
    const p=bbClamp(progress);
    const scale=Math.pow(3000/2.725,p);
    return {scale,temperature:3000/scale,wavelengthUm:scale};
  },
  abundance(mode='mass'){
    return mode==='count'?{hydrogen:12/13,helium:1/13}:{hydrogen:12/16,helium:4/16};
  }
});
const bbStyles='<style>'+
'.bb-evidence{margin:30px 0 42px}.bb-evidence>h3{margin:0 0 8px;font-size:18px}.bb-evidence>p{margin:0 0 13px;max-width:85ch}.bb-widget svg{display:block;width:100%;height:auto;background:var(--bg,#eff4f1);border-radius:11px;overflow:visible}.bb-widget svg text{font-family:inherit;fill:var(--ink,#19322d);font-size:14px}.bb-widget svg .bb-small{font-size:12px;fill:var(--muted,#5d726c)}.bb-widget svg .bb-dark-label{fill:#e6efeb}.bb-widget svg .bb-title{font-weight:650;font-size:16px}.bb-widget .readout{display:block}.bb-widget .bb-readout-row{display:block;margin:6px 0}.bb-widget .bb-readout-row>span{display:block;font-size:11px;color:var(--muted)}.bb-widget .bb-readout-row>strong{display:block;font-size:14px;color:var(--green);font-weight:650}.bb-widget .bb-presets{display:grid;gap:6px}.bb-widget .bb-presets button[aria-pressed="true"]{background:var(--green);color:white}.bb-sources{font-size:11px!important;line-height:1.6;color:var(--muted)}.bb-model-details{font-size:11px;margin:6px 0}.bb-model-details summary{cursor:pointer;color:var(--green)}.bb-model-details p{margin:7px 0}.bb-widget .bb-map-caption{font-size:11px}.bb-widget .control{max-width:none}.bb-widget .bb-map-key{color:var(--muted);font-size:11px}@media(max-width:600px){.bb-evidence>h3{font-size:16px}.bb-evidence{margin:24px 0 34px}}'+
'</style>';

const bbRedshiftStyles=`<style>
.topic-page #bb-redshift-model{max-width:none}
#bb-redshift-comparison,#bb-redshift-lower{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}
#bb-redshift-comparison figure{min-width:0;margin:0}
#bb-redshift-comparison figcaption,#bb-redshift-spectrum>strong{display:block;margin:0 0 6px;color:var(--ink);font-size:.9rem;font-weight:700}
#bb-redshift-comparison p{margin:7px 0 0;font-size:.82rem;line-height:1.45}
.topic-page #bb-redshift-scene svg{display:block;width:100%;height:auto;max-height:none;background:#102b38}
#bb-redshift-scene .bb-galaxy-label{font-size:20px;font-weight:700;paint-order:stroke;stroke:#102b38;stroke-width:4px}
#bb-observer-controls{display:flex;flex-wrap:wrap;align-items:center;gap:5px 10px;margin-top:7px}
#bb-observer-controls label{font-size:.8rem;font-weight:650}
#bb-observer{min-height:36px;padding:4px 8px;border:1px solid var(--line);border-radius:6px;
  font:inherit;font-size:.82rem;color:var(--ink);background:var(--bg)}
#bb-redshift-comparison #bb-observer-feedback{flex:1 0 100%;margin:0;color:var(--muted)}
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
.bb-redshift-answer{margin:9px 0 0;font-size:.85rem}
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
const bbRedshiftHtml=`<div class="model bb-widget" id="bb-redshift-model" data-model-layout="custom">
  <div id="bb-redshift-comparison">
    <figure>
      <figcaption>Galakser</figcaption>
      <div id="bb-redshift-scene" data-model-visual></div>
      <div id="bb-observer-controls">
        <label for="bb-observer">Se fra</label>
        <select id="bb-observer"><option value="0">Galakse A</option><option value="1">Galakse B</option><option value="2">Galakse C</option></select>
        <p id="bb-observer-feedback" aria-live="polite"></p>
      </div>
    </figure>
    ${bbDoughHtml}
  </div>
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
  <p class="bb-redshift-answer">Utvidelsen ser lik ut fra hver av galaksene. Big Bang skjedde overalt i rommet.</p>
  <details class="bb-model-details"><summary>Om utvidelsen og spektrallinjene</summary><p>Alle avstander mellom de ubundne galaksegruppene følger den samme skalafaktoren. Tegningen viser et lite utsnitt av rommet. Galaksene beholder størrelsen.</p><p>Linjemønsteret i et spekter viser hvilke grunnstoffer vi ser. Tre hydrogenlinjer er brukt her, omtrent 434, 486 og 656 nm. Bølgelengdene multipliseres med skalafaktoren. Bevegelse mellom nære galakser kan i tillegg gi rød- eller blåforskyvning.</p></details>
</div>`;

export const bigBangEvidenceHtml=bbStyles+bbRedshiftStyles+
'<article class="bb-evidence"><h3>Rødforskyvning: rommet strekker lyset</h3>'+
'<p id="bb-redshift-intro">Universet utvider seg og de fleste galaksene beveger seg vekk fra oss. Betyr det da at vi er sentrum i universet? Skjedde Big Bang her vi er?</p>'+
bbRedshiftHtml+
'<p class="bb-sources">Kilde: <a href="https://science.nasa.gov/universe/overview/" target="_blank" rel="noopener">NASA – universets utvidelse</a>.</p></article>'+

'<article class="bb-evidence"><h3>Bakgrunnsstråling: gammelt lys i et større univers</h3>'+
'<p>Det varme, unge universet var fullt av stråling. Etter omtrent <strong>380 000 år</strong> kunne elektroner bindes til kjerner. Da ble universet gjennomsiktig. Dette lyset kommer fortsatt mot oss fra alle retninger.</p>'+
'<div class="model bb-widget" id="bb-cmb-model"><div id="bb-cmb-scene" data-model-visual></div>'+
'<div class="controls"><label class="control" for="bb-cmb-time">Fra ugjennomsiktig univers til i dag<input type="range" id="bb-cmb-time" min="0" max="1000" step="1" value="1000"></label>'+
'<div class="bb-presets"><button type="button" data-bb-cmb="0" aria-pressed="false">Før atomer</button><button type="button" data-bb-cmb="1" aria-pressed="false">Lyset slippes fri</button><button type="button" data-bb-cmb="1000" aria-pressed="true">I dag</button></div></div>'+
'<div class="readout" id="bb-cmb-readout" aria-live="polite"></div>'+
'<p class="model-note bb-map-caption">Plancks målte himmelkart: blått og rødt viser <strong>ørsmå temperaturforskjeller</strong> rundt 2,725 K, ikke synlige farger eller varme og kalde galakser. © <a href="'+cmbMapSource.page+'" target="_blank" rel="noopener">ESA og Planck-samarbeidet · åpne kartet</a>.</p>'+
'<details class="bb-model-details"><summary>Koblingen mellom utvidelse, bølgelengde og temperatur</summary><p>Når rommet blir 2 ganger større, blir strålingens bølgelengder 2 ganger lengre og strålingstemperaturen halveres. Siden lyset slapp fri har rommet blitt omtrent 1100 ganger større: omtrent 3000 K er blitt til 2,725 K. Bølgelengden ved toppen av bølgelengdespekteret var omtrent 1 µm og er nå omtrent 1,1 mm.</p><p>Glideren følger forhold i størrelse, ikke en lineær tidsakse. Bølgetegningene viser retningen på endringen; den store forskjellen i bølgelengde er komprimert. Himmelkartet viser alltid dagens måling. Det er ikke et bilde tatt utenfra universet.</p></details></div>'+
'<p class="bb-sources">Kilder: <a href="https://science.nasa.gov/universe/glossary/" target="_blank" rel="noopener">NASA – rekombinasjon og bakgrunnsstråling</a> · <a href="https://lambda.gsfc.nasa.gov/product/cobe/firas_overview.html" target="_blank" rel="noopener">NASA/COBE – målt strålingstemperatur</a>. Kart: ESA/Planck, CC BY-SA 3.0 IGO / ESA Standard Licence.</p></article>'+

'<article class="bb-evidence"><h3>Lette grunnstoffer: mest hydrogen, mye helium</h3>'+
'<p>Big Bang-modellen gir en konkret forventning til stoffet etter de første minuttene: omtrent <strong>75 % hydrogen og 25 % helium av massen i de opprinnelige atomkjernene</strong>. Mengdene vi finner i gammel, lite bearbeidet gass passer godt med dette.</p>'+
'<div class="model bb-widget" id="bb-abundance-model"><div id="bb-abundance-scene" data-model-visual></div>'+
'<div class="controls"><label class="control" for="bb-nuclei-progress">Avkjøling gjennom kjernedannelsen<input type="range" id="bb-nuclei-progress" min="0" max="100" step="1" value="100"></label>'+
'<div class="bb-presets" role="group" aria-label="Vis grunnstoffenes andeler"><button type="button" id="bb-by-mass" aria-pressed="true">Etter masse</button><button type="button" id="bb-by-count" aria-pressed="false">Etter antall kjerner</button></div></div>'+
'<div class="readout" id="bb-abundance-readout" aria-live="polite"></div>'+
'<details class="bb-model-details"><summary>Hvorfor viser modellen 14 protoner og 2 nøytroner?</summary><p>Da lette kjerner kunne bygges, var det omtrent sju protoner for hvert nøytron. Nesten alle nøytronene endte i helium-4: to protoner og to nøytroner i hver kjerne. Med 14 protoner og 2 nøytroner får vi derfor én heliumkjerne og 12 hydrogenkjerner.</p><p>Heliumkjernen har fire nukleoner. Den utgjør derfor 4 av 16 massedeler (25 %), men bare 1 av 13 kjerner (omtrent 8 %). Små mengder deuterium, helium-3 og litium er utelatt her. Utregningen bruker omtrent lik masse for protoner og nøytroner.</p><p>Bildet er en forenklet oppsummering av mange kjernereaksjoner. De detaljerte mengdene regnes ut med temperatur, tetthet og reaksjonshastigheter. Det tidlige universet rakk ikke å bygge store mengder tyngre kjerner før det ble for kaldt og tynt.</p></details></div>'+
'<p class="bb-sources">Kilder: <a href="https://pdg.lbl.gov/2025/reviews/rpp2025-rev-bbang-nucleosynthesis.pdf" target="_blank" rel="noopener">Particle Data Group – Big Bang-nukleosyntese</a> · <a href="https://supernova.eso.org/germany/exhibition/1104/?lang=en" target="_blank" rel="noopener">ESO – de første grunnstoffene</a>.</p></article>';

function bbSpectralColor(nm){
  if(nm>780)return '#c38577';
  if(nm<450)return '#a78be0';
  if(nm<510)return '#42b9ce';
  return '#e07760';
}
const bbObserverLocations=[[-1,0],[0,-1],[1,0]];
const bbObserverNames=['A','B','C'];

function redshiftGalaxyView(scale,observer){
  const width=480,height=210,stepX=52,stepY=33;
  const [column,row]=bbObserverLocations[observer];
  const observerX=width/2+column*stepX,observerY=100+row*stepY;
  const name=bbObserverNames[observer];
  const separation=stepX*scale;
  const leftX=observerX-separation,sourceX=observerX+separation;
  let galaxies='';
  for(let r=-6;r<=6;r++)for(let c=-7;c<=7;c++){
    const x=observerX+(c-column)*separation,y=observerY+(r-row)*stepY*scale;
    if(x<-12||x>width+12||y<-12||y>height+12)continue;
    const namedIndex=bbObserverLocations.findIndex(([gc,gr])=>gc===c&&gr===r);
    const selected=namedIndex===observer;
    const isSource=c===column+1&&r===row;
    const ink=selected?'#f4c56b':isSource?'#ee9780':'#79b0c4';
    const glyph=bbGalaxy(x,y,ink,c*13+r*9);
    if(namedIndex<0){
      galaxies+=glyph;
    }else{
      const galaxyName=bbObserverNames[namedIndex];
      galaxies+=`<g data-bb-galaxy="${galaxyName}"${selected?` data-bb-observer-galaxy="${galaxyName}"`:''}>
        ${selected?`<circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#f4c56b" stroke-width="1.7"/>`:''}
        ${glyph}<text x="${x}" y="${y+30}" class="bb-galaxy-label" text-anchor="middle" style="fill:${selected?'#ffda90':'#e6efeb'}">${galaxyName}</text>
      </g>`;
    }
  }
  const segment=(side,end)=>`<line data-bb-distance="${side}" x1="${observerX}" y1="${observerY}" x2="${end}" y2="${observerY}" stroke="#c3d6dc" stroke-width="1.4" stroke-dasharray="4 4"/>`;
  const scene=bbSvg(`Observatør ${name}. Avstanden til nabogalaksene øker i begge retninger når rommet utvider seg.`,
    `<defs><clipPath id="bb-galaxy-clip"><rect width="${width}" height="${height}" rx="11"/></clipPath></defs>
    <g clip-path="url(#bb-galaxy-clip)">
      ${segment('left',leftX)}${segment('right',sourceX)}
      ${galaxies}
      <g id="bb-redshift-photon">${bbPhoton(0,0,'#f3dba1')}</g>
    </g>`,height,width);
  return {scene,observerX,observerY,sourceX};
}

function bbRenderRedshiftTrack(track,factor,label){
  const wavelengths=bbHydrogenLines.map(nm=>bigBangEvidencePhysics.redshift(factor,nm).wavelength);
  track.setAttribute('aria-label',label+'. Linjer ved '+wavelengths.map(nm=>bbFmt(nm,1)+' nm').join(', ')+'.');
  track.innerHTML=wavelengths.map(nm=>`<span data-bb-wavelength="${nm}" style="left:${bbSpectrumPosition(nm)}%;background:${bbSpectralColor(nm)}" title="${bbFmt(nm,1)} nm"></span>`).join('');
}

function mountRedshift(root,api){
  const find=id=>root.querySelector('#'+id),scene=find('bb-redshift-scene'),scaleInput=find('bb-redshift-scale'),observerInput=find('bb-observer');
  if(!scene)return ()=>{};
  const dough=find('bb-raisin-dough');
  const wave=find('bb-redshift-wave'),wavelength=find('bb-redshift-wavelength'),lambda=find('bb-redshift-lambda');
  const observed=find('bb-spectrum-observed'),feedback=find('bb-observer-feedback'),readout=find('bb-redshift-readout');
  const scaleValue=find('bb-redshift-scale-value');
  let scale=+scaleInput.value,view,photon;
  const draw=t=>{
    if(!photon)return;
    const photonX=bbMix(view.sourceX,view.observerX,(t*.16)%1);
    photon.setAttribute('transform',`translate(${photonX} ${view.observerY})`);
    wave.setAttribute('d',bbWave(10,490,17,36*scale,t*1.3));
  };
  const updateObserver=()=>{
    const observer=+observerInput.value;
    view=redshiftGalaxyView(scale,observer);
    scene.innerHTML=view.scene;
    photon=find('bb-redshift-photon');
    const message=`Fra galakse ${bbObserverNames[observer]} øker avstandene til de andre galaksene i alle retninger når rommet utvider seg.`;
    if(feedback.textContent!==message)feedback.textContent=message;
    api.repaint(scene);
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
    updateObserver();
  };
  bbRenderRedshiftTrack(find('bb-spectrum-reference'),1,'Hydrogenlinjer i laboratoriet');
  scaleInput.addEventListener('input',updateScale);
  observerInput.addEventListener('change',updateObserver);
  const remove=api.onFrame(draw,scene);updateScale();
  return ()=>{remove?.();scaleInput.removeEventListener('input',updateScale);observerInput.removeEventListener('change',updateObserver);};
}
function mountCmb(root,api){
  const find=id=>root.querySelector('#'+id),scene=find('bb-cmb-scene'),input=find('bb-cmb-time');
  if(!scene)return ()=>{};
  const presets=[...root.querySelectorAll('[data-bb-cmb]')];
  let before=false,progress=1,disposed=false,dynamic=null;
  const state=()=>bigBangEvidencePhysics.cmb(progress);
  const draw=t=>{
    if(disposed)return;
    const {scale}=state(),dots=[[57,81],[133,110],[216,75],[290,122],[75,154],[175,165],[260,175]];
    let particles='';
    for(let i=0;i<dots.length;i++){
      const [x0,y0]=dots[i],x=x0+2*Math.sin(t*.5+i),y=y0+2*Math.cos(t*.4+i);
      particles+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="#cc876e"/>';
      if(before)particles+='<circle cx="'+(x+18*Math.cos(i*2+t*.2))+'" cy="'+(y+14*Math.sin(i*2+t*.2))+'" r="3" fill="#58b9cd"/>';
      else particles+='<ellipse cx="'+x+'" cy="'+y+'" rx="12" ry="8" fill="none" stroke="#9db7b1" stroke-width="1"/><circle cx="'+(x+12*Math.cos(t*.4+i))+'" cy="'+(y+8*Math.sin(t*.4+i))+'" r="2.5" fill="#58b9cd"/>';
    }
    const route=before?[[38,137],[97,94],[157,158],[212,92],[310,145]]:[[38,137],[310,137]];
    const step=(t*(before?.28:.16))%(route.length-1),segment=Math.floor(step),fraction=step-segment;
    const p0=route[segment],p1=route[segment+1];
    const photon=bbPhoton(bbMix(p0[0],p1[0],fraction),bbMix(p0[1],p1[1],fraction),'#f1cd6f');
    const currentPeriod=20*Math.sqrt(scale),wavePhase=t*1.2;
    const contents=
      '<text x="24" y="25" class="bb-title">'+(before?'Før nøytrale atomer':'Etter at universet ble gjennomsiktig')+'</text>'+
      '<rect x="22" y="43" width="322" height="159" rx="9" fill="#102b38"/>'+particles+
      '<path d="'+route.map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join(' ')+'" fill="none" stroke="#e4c672" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="4 5"/>'+photon+
      '<text x="183" y="226" text-anchor="middle" class="bb-small">'+(before?'Frie elektroner sprer lyset igjen og igjen.':'Da elektroner ble bundet, kunne lyset reise langt.')+'</text>'+
      '<text x="548" y="57" text-anchor="middle" class="bb-title">Målt over hele himmelen i dag</text>'+
      '<text x="549" y="243" text-anchor="middle" class="bb-small">Rødt: litt varmere · blått: litt kaldere</text>'+
      '<path d="M357 127h15m-5-5 5 5-5 5" fill="none" stroke="#6d8d80" stroke-width="2"/>'+
      '<text x="24" y="276" class="bb-small">Da lyset slapp fri · omtrent 3000 K</text>'+
      '<text x="410" y="276" class="bb-small">'+(before?'Senere, når rommet utvider seg':'Etter '+bbFmt(scale)+' × utvidelse')+'</text>'+
      '<rect x="22" y="287" width="316" height="58" rx="7" fill="#e2ebe6"/><rect x="394" y="287" width="333" height="58" rx="7" fill="#e2ebe6"/>'+
      '<path d="'+bbWave(34,326,315,20,wavePhase,9)+'" fill="none" stroke="#a1799d" stroke-width="2.5"/>'+
      '<path d="'+bbWave(406,715,315,currentPeriod,wavePhase,9)+'" fill="none" stroke="#308a9d" stroke-width="2.5"/>'+
      '<text x="180" y="368" text-anchor="middle" class="bb-small">Kortere bølgelengde · rundt 1 µm</text>'+
      '<text x="560" y="368" text-anchor="middle" class="bb-small">'+(scale>=1000?'Mikrobølger · rundt 1,1 mm':'Bølgelengden blir lengre')+'</text>';
    // Keep the measured sky map mounted while only the teaching scene redraws.
    if(!dynamic){
      scene.innerHTML=bbSvg('Fra varmt plasma til fritt lys og dagens mikrobølgestråling. Det virkelige Planck-kartet viser temperaturforskjeller over hele himmelen.','<g id="bb-cmb-dynamic">'+contents+'</g>'+'<image href="'+cmbMapSource.image.replace(/&/g,'&amp;')+'" x="385" y="73" width="342" height="153" preserveAspectRatio="xMidYMid meet"><title>Plancks målte kart over den kosmiske bakgrunnsstrålingen. ESA og Planck-samarbeidet.</title></image>',390);
      dynamic=scene.querySelector('#bb-cmb-dynamic');
    }else dynamic.innerHTML=contents;
  };
  const update=()=>{
    before=+input.value===0;progress=before?0:(+input.value-1)/999;
    const s=state(),current=+input.value;
    presets.forEach(button=>button.setAttribute('aria-pressed',String(+button.dataset.bbCmb===current)));
    find('bb-cmb-readout').innerHTML=before?
      bbRow('Tidlig univers','Varmt plasma før omtrent 380 000 år')+bbRow('Hvorfor er det ugjennomsiktig?','Lyset spres av frie elektroner'):
      bbRow('Strålingstemperatur',bbFmt(s.temperature,s.temperature<10?3:0)+' K')+
      bbRow('Utvidelse siden lyset slapp fri',bbFmt(s.scale)+' ×')+
      bbRow('Hva skjer med lyset?',progress>.98?'Bølgelengdene er blitt mikrobølgelange.':'Rommet strekker bølgene. Strålingen kjøles.')+
      (progress>.98?bbRow('Hvorfor er dette et spor?','Gammelt lys finnes fortsatt, slik et varmt tidlig univers forutsier.'):'');
    api.repaint(scene);
  };
  const usePreset=event=>{input.value=event.currentTarget.dataset.bbCmb;update();};
  input.addEventListener('input',update);presets.forEach(button=>button.addEventListener('click',usePreset));
  const remove=api.onFrame(draw,scene);update();
  return ()=>{disposed=true;remove?.();input.removeEventListener('input',update);presets.forEach(button=>button.removeEventListener('click',usePreset));};
}
function mountAbundance(root,api){
  const find=id=>root.querySelector('#'+id),scene=find('bb-abundance-scene'),input=find('bb-nuclei-progress'),massButton=find('bb-by-mass'),countButton=find('bb-by-count');
  if(!scene)return ()=>{};
  let progress=1,mode='mass',disposed=false;
  const draw=t=>{
    if(disposed)return;
    const fusion=bbClamp((progress-.2)/.55),done=fusion>.98;
    let particles='',remaining=0;
    const heMembers=[0,1,14,15],heOffsets=[[-7,-7],[7,7],[7,-7],[-7,7]];
    for(let i=0;i<16;i++){
      const start=[66+(i%8)*88,92+Math.floor(i/8)*60],member=heMembers.indexOf(i);
      const destination=member>=0?[611+heOffsets[member][0],124+heOffsets[member][1]]:[58+(remaining%6)*72,94+Math.floor(remaining/6)*59];
      if(member<0)remaining++;
      const drift=member>=0?1-fusion:1;
      const x=bbMix(start[0],destination[0],fusion)+3*Math.sin(t*.45+i*2.4)*drift;
      const y=bbMix(start[1],destination[1],fusion)+3*Math.cos(t*.39+i)*drift;
      particles+='<circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="10" fill="'+(i>=14?'#d1ad61':'#3a94a6')+'" stroke="#ffffff" stroke-width="1.4"/>'+
        '<text x="'+x.toFixed(2)+'" y="'+(y+4).toFixed(2)+'" text-anchor="middle" style="font-size:11px;fill:#fff">'+(i>=14?'n':'+')+'</text>';
    }
    const a=bigBangEvidencePhysics.abundance(mode),heFraction=a.helium;
    const stage=progress<.2?'Varmt: frie protoner og nøytroner':progress<.75?'Avkjøling: lette kjerner bygges':'Kaldere og tynnere: kjernedannelsen stopper';
    scene.innerHTML=bbSvg('Lette kjerner dannes under avkjølingen. En forenklet gruppe med 14 protoner og 2 nøytroner gir 12 hydrogenkjerner og én heliumkjerne.',
      '<text x="24" y="26" class="bb-title">'+stage+'</text>'+
      '<rect x="22" y="43" width="716" height="145" rx="9" fill="#e2ebe6"/>'+
      (done?'<circle cx="611" cy="124" r="23" fill="none" stroke="#a98d4f" stroke-width="1.5"/>':'')+particles+
      '<text x="228" y="212" text-anchor="middle" class="bb-small">'+(done?'12 hydrogenkjerner · ett proton i hver':'Mange flere protoner enn nøytroner')+'</text>'+
      '<text x="611" y="212" text-anchor="middle" class="bb-small">'+(done?'1 heliumkjerne · 2 p + 2 n':'Nøytronene kan bindes i helium')+'</text>'+
      '<text x="24" y="248" class="bb-title">Sluttfordelingen '+(mode==='mass'?'etter masse':'etter antall kjerner')+'</text>'+
      '<rect x="28" y="265" width="'+(704*a.hydrogen)+'" height="32" rx="2" fill="#3a94a6"/><rect x="'+(28+704*a.hydrogen)+'" y="265" width="'+(704*heFraction)+'" height="32" rx="2" fill="#d1ad61"/>'+
      '<text x="'+(28+704*a.hydrogen/2)+'" y="286" text-anchor="middle" style="font-weight:650;fill:#fff">Hydrogen '+bbFmt(a.hydrogen*100,mode==='mass'?0:1)+' %</text>'+
      '<text x="732" y="321" text-anchor="end" class="bb-small">Helium '+bbFmt(heFraction*100,mode==='mass'?0:1)+' %</text>'+
      '<path d="M'+(28+704*a.hydrogen+704*heFraction/2)+' 298v8h'+(704*heFraction/2)+'" fill="none" stroke="#a98d4f"/>'+
      '<text x="28" y="350" class="bb-small">En heliumkjerne er omtrent fire ganger så tung som en hydrogenkjerne.</text>'+
      '<text x="28" y="376" class="bb-small">Tyngre grunnstoffer kommer i hovedsak senere, fra stjerner og stjerneprosesser.</text>',394);
  };
  const update=()=>{
    progress=+input.value/100;massButton.setAttribute('aria-pressed',String(mode==='mass'));countButton.setAttribute('aria-pressed',String(mode==='count'));
    const phase=progress<.2?'Før kjernedannelsen':progress<.75?'I løpet av de første minuttene':'Etter de første minuttene';
    find('bb-abundance-readout').innerHTML=bbRow('Stopp i utviklingen',phase)+
      bbRow('Hvorfor blir det mye hydrogen?','Det er langt flere protoner enn nøytroner. Mange protoner blir igjen som hydrogenkjerner.')+
      bbRow('Hvorfor blir det mye helium?','Nesten alle nøytronene bindes i stabile helium-4-kjerner.')+
      bbRow(mode==='mass'?'Av massen i de opprinnelige atomkjernene':'Fordeling etter antall kjerner',mode==='mass'?'Omtrent 75 % H og 25 % He':'Omtrent 92 % H og 8 % He');
    api.repaint(scene);
  };
  const mass=()=>{mode='mass';update();},count=()=>{mode='count';update();};
  input.addEventListener('input',update);massButton.addEventListener('click',mass);countButton.addEventListener('click',count);
  const remove=api.onFrame(draw,scene);update();
  return ()=>{disposed=true;remove?.();input.removeEventListener('input',update);massButton.removeEventListener('click',mass);countButton.removeEventListener('click',count);};
}
export function mountBigBangEvidence(root,api){
  const cleanups=[mountRedshift(root,api),mountCmb(root,api),mountAbundance(root,api)];
  return ()=>cleanups.forEach(cleanup=>cleanup?.());
}
