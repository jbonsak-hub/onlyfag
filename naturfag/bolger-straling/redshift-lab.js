// All three views share the same ratio of the scale factors at reception and emission.
export function redshift(scale,emittedNm=486.13){
  return {scale,wavelength:emittedNm*scale,z:scale-1};
}

const lines=[434.05,486.13,656.28];
const position=nm=>(nm-350)/1450*100;
const formats=[0,1,2].map(d=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:d,minimumFractionDigits:d}));
const fmt=(x,d=0)=>formats[d].format(x);
const tau=2*Math.PI;
const spacing=74;
const styles=`<style>
.topic-page #bb-redshift-model{container-type:inline-size;padding:0;margin:0;max-width:none}
#bb-redshift-comparison{display:grid;grid-template-columns:1.32fr 1fr;gap:1px;background:#556372}
#bb-redshift-comparison figure{position:relative;isolation:isolate;margin:0;min-width:0;overflow:hidden;height:clamp(165px,min(25cqw,clamp(170px,53svh - 172px,31svh)),285px)}
#bb-redshift-comparison figcaption{position:absolute;inset:0 0 auto;padding:9px 12px 16px;z-index:1;color:#f7fbff;background:linear-gradient(#06111fba,transparent);font-size:13px;line-height:1.25;font-weight:650;text-shadow:0 1px 3px #102139bf}
#bb-redshift-scene{background:#061526}
#bb-redshift-scene canvas,#bb-redshift-scene svg{position:absolute;display:block;inset:0;width:100%;height:100%;border-radius:0;max-height:none;margin:0;background:none}
#bb-redshift-photon{stroke:currentColor;filter:drop-shadow(0 0 3px currentColor)}
#bb-redshift-scene .bb-location{position:absolute;top:75%;left:50%;transform:translateX(-50%);font-size:12px;color:#ffe3a5;text-shadow:0 1px 4px #061526}
#bb-dough-art{position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse at 40% 66%,#d4a46f,#844627 76%,#372323)}
#bb-dough-art .bb-bench{position:absolute;width:100%;height:100%}
#bb-dough-art .bb-dough-body,#bb-dough-art .bb-dough-shadow{position:absolute;left:50%;bottom:9%;width:35.5%;transform:translateX(-50%) scale(var(--bb-dough-scale,1.6));transform-origin:center bottom}
#bb-dough-art .bb-dough-shadow{height:17%;bottom:7%;border-radius:50%;background:radial-gradient(ellipse,#28111bf2 14%,#3519169c 49%,transparent 72%);filter:blur(3px)}
#bb-dough-art .bb-dough-body{height:30%}
#bb-dough-art .bb-raisin{position:absolute;left:calc(50% + var(--x)*var(--bb-dough-scale,1.6)*1%);bottom:calc(9% + var(--y)*var(--bb-dough-scale,1.6)*1%);width:4.3%;aspect-ratio:1.36;transform:translate(-50%,50%) rotate(var(--angle));border-radius:54% 41% 55% 47%/46% 56% 48% 57%;box-shadow:0 -2px 2px #7b461a99,1px 2px 1px #ffe7b8bf,inset 2px 1px 2px #2f181d6b;background:repeating-radial-gradient(ellipse at 40% 40%,transparent 0 15%,#26132355 22% 27%,transparent 33%),radial-gradient(ellipse at 32% 30%,#ac6953,#512c35 49%,#301b1b)}
#bb-dough-art .bb-raisin:nth-last-child(odd){aspect-ratio:1.25;filter:brightness(.76)}
#bb-dough-art .bb-mark{position:absolute;width:calc(21% * var(--bb-dough-scale,1.6));height:1px;bottom:calc(9% + 12% * var(--bb-dough-scale,1.6));left:50%;transform:translateX(-50%);border-top:2px dashed #693420a6}
#bb-redshift-model .bb-redshift-answer{background:#061526;color:#e2eff9;margin:0;text-align:center;text-wrap:balance;font-size:13px;padding:8px 10px 5px;line-height:1.4}
#bb-redshift-transport{background:#061526;color:#ebf8ff;padding:4px 14px 10px;display:flex;gap:12px;align-items:center;font-size:13px}
#bb-redshift-play{display:grid;place-items:center;width:34px;height:34px;flex:none;border:none;border-radius:50%;background:#b2efd8;color:#073c33;cursor:pointer;padding:0}
#bb-redshift-play:hover{background:#e0fff6}
#bb-redshift-play svg{width:19px;height:19px;background:none;margin:0;border-radius:0}
#bb-redshift-transport :focus-visible{outline:2px solid #dafff8;outline-offset:3px}
#bb-redshift-scale{display:block;width:100%;min-width:0;flex:1;height:28px;margin:0;padding:0;appearance:none;background:linear-gradient(90deg,#a7eed8 var(--rs),#526b80 var(--rs)) center/100% 5px no-repeat;cursor:pointer;touch-action:pan-y}
#bb-redshift-scale::-webkit-slider-thumb{appearance:none;width:16px;height:16px;background:#fff;border-radius:50%;box-shadow:0 0 9px #91ffde80}
#bb-redshift-scale::-moz-range-thumb{width:16px;height:16px;background:#fff;border:none;border-radius:50%}
#bb-redshift-scale-value{min-width:7ch;text-align:right;font-variant-numeric:tabular-nums;color:#b2efd8;font-weight:700;font-size:15px}
#bb-redshift-spectrum{display:grid;grid-template-columns:1fr 1.35fr;gap:18px;padding:12px 15px 6px;align-items:center}
#bb-redshift-spectrum figure{margin:0;min-width:0}
#bb-redshift-spectrum figcaption{font-size:13px;line-height:1.35;font-weight:650;margin:0 0 5px}
#bb-redshift-spectrum svg{display:block;background:#0a1e32;height:69px;max-height:none;border-radius:6px;width:100%;margin:0}
#bb-redshift-readout{color:var(--green);font-size:12px;display:flex;justify-content:space-between;gap:6px;padding-top:5px;font-variant-numeric:tabular-nums}
.bb-rs-plot{display:grid;grid-template-columns:max-content minmax(0,1fr);align-items:center;gap:4px 9px;font-size:12px}
.bb-rs-track,.bb-rs-axis{position:relative}
.bb-rs-track{height:25px;border-radius:4px;background:#071524;overflow:hidden}
.bb-rs-track::before{content:"";position:absolute;inset:0 auto 0 ${position(380)}%;width:${position(780)-position(380)}%;background:linear-gradient(90deg,#7c56ee 9%,#177ae5 22%,#3dd895 37%,#fff27a 49%,#ff623d 60%,#b42215 84%);opacity:.23}
.bb-rs-track span{position:absolute;top:2px;bottom:2px;width:3px;transform:translateX(-50%);background:currentColor;box-shadow:0 0 8px currentColor}
.bb-rs-track span[data-infrared]{background:repeating-linear-gradient(to bottom,currentColor 0 4px,transparent 4px 6px)}
.bb-rs-track span:nth-child(2){inset-block:0;width:4px}
.bb-rs-axis{height:36px;color:var(--muted);font-size:11px;line-height:1.3}
.bb-rs-axis span{position:absolute;transform:translateX(-50%);white-space:nowrap}
.bb-rs-axis .bb-rs-region{top:17px}
.bb-rs-axis .bb-rs-tick::before{content:"";display:block;width:1px;height:3px;margin:0 auto 1px;background:var(--muted)}
#bb-redshift-model .bb-model-details{font-size:12px;margin:0 15px 9px;color:var(--muted);line-height:1.45}
#bb-redshift-model .bb-model-details summary{cursor:pointer;width:fit-content;color:var(--green)}
#bb-redshift-model .bb-model-details p{margin:5px 0}
@container(max-width:590px){
  #bb-redshift-comparison,#bb-redshift-spectrum{grid-template-columns:minmax(0,1fr)}
  #bb-redshift-comparison figure{height:clamp(124px,42cqw,198px)}
  #bb-redshift-comparison #bb-raisin-dough{height:clamp(116px,37cqw,170px)}
  #bb-redshift-comparison figcaption{font-size:12px;padding:6px 8px 12px}
  #bb-redshift-spectrum{padding:9px 10px;gap:10px}
  #bb-redshift-transport{gap:7px;padding:5px 9px 8px}
  #bb-redshift-scale-value{font-size:13px}
  #bb-redshift-model .bb-redshift-answer{font-size:12px}
  #bb-redshift-spectrum svg{height:48px}
  #bb-redshift-model .bb-model-details{margin-inline:10px}
  .bb-rs-plot{font-size:11px}
}
</style>`;

const raisins=[[-10.5,12,-20],[-6.2,20,26],[-4.8,5,-10],[0,12,8],[2.6,23,-18],[6.3,5,-12],[10.5,12,24]];
const ticks=[400,800,1200,1600];
const row=(id,name)=>`<span>${name}</span><div class="bb-rs-track" id="bb-spectrum-${id}" role="img">${lines.map(()=>'<span data-bb-wavelength></span>').join('')}</div>`;

export const redshiftHtml=`${styles}
<div class="model bb-widget" id="bb-redshift-model" data-model-layout="custom" data-no-animation-controls>
  <div id="bb-redshift-comparison">
    <figure id="bb-redshift-scene" data-model-visual>
      <figcaption id="bb-galaxy-caption">Galaksene kommer lenger fra hverandre</figcaption>
      <canvas id="bb-galaxy-sky" aria-hidden="true"></canvas>
      <svg viewBox="0 0 480 200" preserveAspectRatio="none" role="img" aria-label="Bølgepakken fra en fjern galakse strekkes på vei mot oss.">
        <g stroke="#c0e6ff" stroke-width="1.1" stroke-dasharray="3 4" opacity=".7">
          <line data-bb-distance="left" x1="240" y1="113" y2="113"/>
          <line data-bb-distance="right" x1="240" y1="113" y2="113"/>
        </g>
        <g data-bb-reference-galaxy><circle cx="240" cy="113" r="33" fill="none" stroke="#ffdf91" stroke-width="1.2" opacity=".74"/></g>
        <clipPath id="bb-photon-window"><rect id="bb-photon-aperture" x="276" y="93" height="40"/></clipPath>
        <g clip-path="url(#bb-photon-window)"><path id="bb-redshift-photon" fill="none" stroke-width="2.65" vector-effect="non-scaling-stroke"/></g>
      </svg>
      <span class="bb-location">Melkeveien</span>
    </figure>
    <figure id="bb-raisin-dough" data-model-visual>
      <figcaption>Rosinene følger deigen når den hever</figcaption>
      <div id="bb-dough-art" aria-hidden="true">
        <canvas class="bb-bench" width="760" height="400"></canvas>
        <div class="bb-dough-shadow"></div><canvas class="bb-dough-body" width="620" height="254"></canvas>
        <div class="bb-mark"></div>
        ${raisins.map(([x,y,angle],i)=>`<span class="bb-raisin" data-bb-raisin="${i+1}" style="--x:${x};--y:${y};--angle:${angle}deg"></span>`).join('')}
      </div>
    </figure>
  </div>
  <p class="bb-redshift-answer">Rosinene er som galaksene. Fra hver rosin ser de andre ut til å bevege seg bort. Big Bang skjedde overalt i rommet.</p>
  <div id="bb-redshift-transport">
    <button id="bb-redshift-play" type="button" aria-label="Spill av"><svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M5 3v14l12-7z"/></svg></button>
    <label for="bb-redshift-scale">Utvidelse</label>
    <input type="range" id="bb-redshift-scale" min="1" max="2.6" step=".01" value="1.6">
    <output for="bb-redshift-scale" id="bb-redshift-scale-value" aria-live="off">1,60 ×</output>
  </div>
  <div id="bb-redshift-spectrum">
    <figure>
      <figcaption>Lyset strekkes med rommet</figcaption>
      <svg viewBox="0 0 450 75" preserveAspectRatio="none" aria-hidden="true">
        <path id="bb-redshift-wave" fill="none" stroke-width="2.5"/>
        <path id="bb-redshift-wavelength" fill="none" stroke="#e6f7fb" stroke-width="1.4"/>
      </svg>
      <div id="bb-redshift-readout"><span>Sendt <b>486 nm</b></span><span>Mottatt <b id="bb-redshift-shifted"></b></span></div>
    </figure>
    <figure>
      <figcaption>Tre hydrogenlinjer i spekteret</figcaption>
      <div class="bb-rs-plot">
        ${row('reference','Laboratoriet')}
        ${row('observed','Galaksen')}
        <span>Bølgelengde<br>(nm)</span><div class="bb-rs-axis" aria-hidden="true">
          ${ticks.map(nm=>`<span class="bb-rs-tick" style="left:${position(nm)}%">${nm}</span>`).join('')}
          <span class="bb-rs-region" style="left:${position(580)}%">Synlig</span>
          <span class="bb-rs-region" style="left:${position(1290)}%">Infrarødt</span>
        </div>
      </div>
    </figure>
  </div>
  <details class="bb-model-details"><summary>Om utvidelsen og spektrallinjene</summary>
    <p>Når avstanden mellom to galaksegrupper dobles mens lyset er på vei, dobles også bølgelengden. Galaksene selv holdes sammen av tyngdekraften og utvider seg ikke med rommet.</p>
    <p>Hydrogen sender blant annet ut lys ved 434, 486 og 656 nm. Vi følger den midterste linjen. Stiplede linjer ligger i infrarødt og er tegnet med kunstig farge. Lokal bevegelse mellom galakser kan også gi rød- eller blåforskyvning.</p>
  </details>
</div>`;

// Seeded textures keep the same galaxies and the same dough when scrubbing backwards.
function randomSequence(seed){
  return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
}

function paintDough(bench,body){
  const rand=randomSequence(37),c=bench.getContext('2d');
  const w=bench.width,h=bench.height;
  const wood=c.createRadialGradient(w*.48,h*.68,w*.12,w*.58,h*.24,w*.71);
  wood.addColorStop(0,'#b28151');wood.addColorStop(.64,'#744530');wood.addColorStop(1,'#301c21');
  c.fillStyle=wood;c.fillRect(0,0,w,h);
  // Grain, ambient shadow and scattered flour.
  for(let i=0;i<1350;i++){
    const y=h*rand();
    c.beginPath();c.moveTo(0,y);
    c.bezierCurveTo(w*.5,y+rand()*25,w*.69,y-20,w,y-h*.11);
    c.lineWidth=rand()**4*3+.3;
    c.strokeStyle=rand()>.5?'#f5a25e10':'#330c1517';
    c.stroke();
  }
  c.fillStyle='#ffeacc';
  for(let i=0;i<7200;i++){
    const angle=rand()*tau,r=(rand()+rand()+rand())*.21;
    c.globalAlpha=rand()*.54;
    c.fillRect(w*(.51+Math.cos(angle)*r),h*(.83+Math.sin(angle)*r*.35),1+rand()**7*5,1+rand()**10*1.8);
  }
  const ctx=body.getContext('2d'),width=body.width,height=body.height;
  const img=ctx.createImageData(width,height),v=img.data;
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const x=(i/width-.5)*2.04;
    const y=(j/height-.714+.009*Math.sin(x*8)+.004*Math.cos(x*18))*(j/height<.714?1.457:3.65);
    const rr=1-x*x-y*y;
    if(rr<=0)continue;
    const z=Math.sqrt(rr),diffuse=z*.62-y*.68-x*.37;
    const speckle=(rand()-.5)*13-rand()**79*28+Math.sin(51*x-3*Math.sin(24*y))*1.9;
    const shine=Math.max(0,z*.76-x*.38-y*.52)**13;
    const k=4*(i+width*j);
    v[k]=197+diffuse*54+shine*25+speckle;
    v[k+1]=142+diffuse*76+shine*29+speckle;
    v[k+2]=87+diffuse*83+shine*38+speckle;
    v[k+3]=255*Math.min(1,rr*66);
  }
  ctx.putImageData(img,0,0);
  ctx.globalCompositeOperation='source-atop';
  for(let i=0;i<270;i++){
    const x=rand()*width,y=rand()*height,r=1+rand()**5*3.8;
    ctx.beginPath();ctx.ellipse(x,y,r,r*.7,rand()*.7-.3,0,tau);
    ctx.fillStyle='#a5602b32';ctx.fill();
    ctx.beginPath();ctx.ellipse(x,y+1,r,r*.7,0,.2,3.1);
    ctx.strokeStyle='#fff5d985';ctx.stroke();
  }
}

function halo(c,x,y,r,color){
  const paint=c.createRadialGradient(x,y,0,x,y,r);
  paint.addColorStop(0,color);paint.addColorStop(.37,color.slice(0,7)+'38');paint.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=paint;c.fillRect(x-r,y-r,2*r,2*r);
}
function galaxy(seed){
  const rand=randomSequence(seed);
  const disc=document.createElement('canvas');
  disc.width=disc.height=240;
  const c=disc.getContext('2d');
  c.translate(120,120);c.globalCompositeOperation='lighter';
  halo(c,0,0,104,'#244979');halo(c,0,0,46,'#ff995e');
  const arms=seed%2?3:2;
  const colors=['#94bdff','#ffd8a6','#80bfff','#a38eea','#fac6c9','#a1dcff'];
  for(let i=0;i<9500;i++){
    const r=(rand()**1.3)*97;
    const a=Math.log(r+15)*3.7+(i%arms)*tau/arms+2.1*(rand()-.5)**3+(rand()-.5)*.18;
    const jitter=5+rand()**5*34;
    const x=r*Math.cos(a)+(rand()-.5)*jitter,y=r*Math.sin(a)+(rand()-.5)*jitter;
    const s=.5+rand()**5*1.7;
    c.fillStyle=r<30?'#ffc881':colors[i%colors.length];c.globalAlpha=(1-(r/97)**2)*.72;
    c.fillRect(x,y,s,s);
    if(i%21===0)halo(c,x,y,rand()*11+1,r<32?'#ff9c5e70':i%5?'#2382ff7c':'#ec428e66');
  }
  c.globalAlpha=.76;halo(c,0,0,31,'#ffb18b');halo(c,0,0,12,'#fff4d9');
  return disc;
}
function galaxyField(canvas){
  const c=canvas.getContext('2d');
  const rand=randomSequence(16),sprites=[galaxy(1),galaxy(4),galaxy(8)];
  const stars=Array.from({length:460},()=>[rand()*480,rand()*200,rand()**5]);
  const field=[];
  for(let i=0;i<38;i++){
    const x=rand()*520-260,y=rand()*225-113;
    if((Math.abs(y)<34&&Math.abs(x)<135)||(Math.abs(x)<40&&y>0))continue;
    field.push([x,y,rand()*22+4,rand()*tau,rand()*.64+.18]);
  }
  return (scale,phase)=>{
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const width=Math.round(canvas.clientWidth*dpr),height=Math.round(canvas.clientHeight*dpr);
    if(!width||!height)return;
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    c.setTransform(width/480,0,0,height/200,0,0);
    c.fillStyle='#040d20';c.fillRect(0,0,480,200);
    c.save();c.globalCompositeOperation='lighter';
    halo(c,127,163,155,'#281652');halo(c,335,64,178,'#0a304f');
    c.fillStyle='#bee1ff';
    for(const [x,y,r] of stars){
      const px=x+(x-240)*phase*.1,py=y+(y-113)*phase*.1;
      c.globalAlpha=.3+.52*r;
      c.fillRect(px,py,.58+r,.58+r);
      if(r>.84)halo(c,px,py,3+r*4,'#4185e2');
      c.fillStyle='#bee1ff';
    }
    function spiral(i,x,y,r,rotation,tilt,alpha){
      c.save();c.translate(240+scale*x,113+scale*y);
      c.rotate(rotation);c.scale(1,tilt);c.rotate(phase*.16);
      c.globalAlpha=alpha;c.drawImage(sprites[i],-r,-r,r*2,r*2);c.restore();
    }
    field.forEach(([x,y,r,tilt,depth],i)=>spiral(i%3,x,y,r,tilt,depth,.74));
    spiral(0,-spacing,0,42,-.58,.5,1);
    spiral(1,spacing,0,39,.45,.63,1);
    spiral(2,0,0,39,-.34,.84,1);
    c.restore();
  };
}

function spectralColor(nm){
  if(nm>780)return '#ff987e';
  if(nm<450)return '#bc90ff';
  if(nm<510)return '#55dcff';
  if(nm<575)return '#80f2b2';
  if(nm<618)return '#ffcc63';
  return '#ff6e5f';
}
function updateLines(track,factor,label){
  const wavelengths=lines.map(nm=>redshift(factor,nm).wavelength);
  track.setAttribute('aria-label',label+'. Linjer ved '+wavelengths.map(nm=>fmt(nm,1)+' nm').join(', ')+'.');
  track.querySelectorAll('[data-bb-wavelength]').forEach((line,i)=>{
    const nm=wavelengths[i];
    line.setAttribute('data-bb-wavelength',nm);
    if(nm>780)line.setAttribute('data-infrared','');
    else line.removeAttribute('data-infrared');
    line.style.left=position(nm)+'%';line.style.color=spectralColor(nm);
    line.title=fmt(nm,1)+' nm';
  });
}
function wavePath(width,period,center,height,phase=0){
  let d='';
  for(let x=0;x<=width;x+=1.5)d+=(x===0?'M':'L')+x+' '+(center-height*Math.cos(tau*((x-width/2)/period+phase))).toFixed(2);
  return d;
}
export function mountRedshift(root,api){
  const find=id=>root.querySelector('#'+id);
  const model=find('bb-redshift-model');
  if(!model)return ()=>{};
  const slider=find('bb-redshift-scale'),play=find('bb-redshift-play'),scene=find('bb-redshift-scene');
  const buttonIcon=play.querySelector('path'),dough=find('bb-raisin-dough'),sky=find('bb-galaxy-sky');
  const wave=find('bb-redshift-wave'),mark=find('bb-redshift-wavelength'),photon=find('bb-redshift-photon');
  const aperture=find('bb-photon-aperture');
  const [left,right]=scene.querySelectorAll('[data-bb-distance]');
  const observed=find('bb-spectrum-observed'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  const value=find('bb-redshift-scale-value'),measured=find('bb-redshift-shifted');
  const min=+slider.min,max=+slider.max,duration=13;
  let scale=motion.matches?+slider.value:min,field,visible=false,playing=!motion.matches,stopFrame;
  function paint(){
    if(!sky.clientWidth)return;
    if(!field){
      paintDough(dough.querySelector('.bb-bench'),dough.querySelector('.bb-dough-body'));
      field=galaxyField(sky);
    }
    field(scale,(scale-min)/(max-min));
  }
  function draw(factor){
    scale=factor;
    const phase=(scale-min)/(max-min),nm=redshift(scale).wavelength,ink=spectralColor(nm);
    const distance=spacing*scale,period=54*scale;
    slider.value=scale;
    slider.style.setProperty('--rs',100*phase+'%');
    value.textContent=fmt(scale,2)+' ×';
    dough.style.setProperty('--bb-dough-scale',scale);
    dough.setAttribute('data-bb-dough-scale',scale);
    left.setAttribute('x2',240-distance);right.setAttribute('x2',240+distance);
    aperture.setAttribute('width',distance-60);
    photon.setAttribute('transform',`translate(240 113) scale(${scale} 1)`);
    photon.setAttribute('d',wavePath(spacing,12,0,6,phase*13));
    photon.style.color=ink;
    wave.setAttribute('d',wavePath(450,period,28,19));
    wave.setAttribute('stroke',ink);
    mark.setAttribute('d',`M225 54v12m0-6h${period}m0-6v12`);
    measured.textContent=fmt(nm)+' nm';
    updateLines(observed,scale,'Hydrogenlinjer fra galaksen');
    paint();
  }
  function run(on){
    playing=on;
    stopFrame?.();stopFrame=null;
    const label=on?'Pause':'Spill av';
    play.setAttribute('aria-label',label);play.title=label;
    buttonIcon.setAttribute('d',on?'M5 3h3v14H5zM12 3h3v14h-3z':'M5 3v14l12-7z');
    if(!playing||!visible)return;
    const start=api.now(model),initial=scale;
    stopFrame=api.onFrame(now=>{
      const next=Math.min(max,initial+(now-start)*(max-min)/duration);
      draw(next);
      if(next===max)run(false);
    },model);
    api.play(model);
  }
  function pause(){if(playing)run(false);}
  function seek(){pause();draw(+slider.value);}
  function toggle(){
    if(scale>=max)draw(min);
    run(!playing);
  }
  updateLines(find('bb-spectrum-reference'),1,'Hydrogenlinjer i laboratoriet');
  slider.addEventListener('pointerdown',pause);
  slider.addEventListener('input',seek);
  play.addEventListener('click',toggle);
  motion.addEventListener('change',pause);
  const resize=new ResizeObserver(paint);
  resize.observe(sky);
  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRatio>=.3;
    run(playing);
  },{threshold:.3}):null;
  observer?.observe(model);
  visible=!observer;
  draw(scale);
  if(visible)run(playing);
  return ()=>{
    stopFrame?.();observer?.disconnect();resize.disconnect();
    slider.removeEventListener('pointerdown',pause);
    slider.removeEventListener('input',seek);
    play.removeEventListener('click',toggle);
    motion.removeEventListener('change',pause);
  };
}
