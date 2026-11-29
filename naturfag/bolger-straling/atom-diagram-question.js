import {atomDrawing,customTransitions,mixGasColor,moveCustomLevel} from './atom-lab.js?v=20261129-hydrogenintro';
import {wavelengthColor} from './element-spectra.js?v=20261129-gassfarge';
import {readWhiteLightBest,saveWhiteLightBest,whiteLightScore} from './atom-whiteness.js?v=20261129-atomovinger';

const {arrow,line,wavePacket,fmt,ease}=atomDrawing;
const svgWidth=360,svgHeight=263;
const bottomLevel=154,topLevel=52;
const graphLeft=41,graphRight=274;
const bandTop=205,bandBottom=238;
const visibleStart=72,visibleEnd=290;
const maxLevel=85,minGap=5,ticksPerAJ=100;
const threeLineLevels=[0,15,30,45];
const whiteLightLevels=[0,8,15,22,38];
const transitionGroups=[['UV','UV'],['Synlig','Synlig lys'],['IR','Infrarødt']];
const groupWidth=(graphRight-graphLeft)/transitionGroups.length;
const transitionDuration=940;
const muted='var(--muted,#52685f)';
const ink='var(--ink,#20352e)';
const grid='var(--line,#cddbd1)';
const green='var(--green,#236448)';
const blue='var(--blue,#2677a0)';

const style=`<style>
.atom-diagram-question{min-width:0;padding:2px}
.atom-diagram-question svg{border-radius:8px;background:var(--surface,#fff);font:14px system-ui,sans-serif;fill:var(--ink,#20352e)}
.atom-diagram-question .adq-handle{cursor:ns-resize;touch-action:none}
.atom-diagram-question .adq-sliders{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:10px}
.atom-diagram-question[data-adq-mode="white"] .adq-sliders{grid-template-columns:repeat(4,minmax(0,1fr))}
.atom-diagram-question .adq-sliders label{display:grid;gap:2px;min-width:0;font-size:.79rem;font-weight:650}
.atom-diagram-question input[type="range"]{display:block;width:100%;min-width:0;min-height:25px;margin:0;accent-color:var(--green,#236448)}
.atom-diagram-question .adq-check{min-height:36px;padding:6px 10px;margin-top:7px;font-size:.84rem}
.atom-diagram-question [data-adq-status]{min-height:2.7em;margin:6px 0 0;font-size:.82rem;line-height:1.4}
.atom-diagram-question[data-adq-state="correct"] [data-adq-status]{font-weight:650;color:var(--green,#236448)}
.atom-diagram-question .adq-color-results{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:9px;margin-top:10px;align-items:center;font-size:.82rem}
.atom-diagram-question .adq-swatch{min-height:56px;border:1px solid var(--muted,#52685f);border-radius:7px;background:#000}
.atom-diagram-question .adq-scores{display:grid;gap:3px;line-height:1.3}
.atom-diagram-question .adq-scores output{font-weight:700;font-variant-numeric:tabular-nums}
</style>`;

function diagramMarkup(id,initialLevels,white=false){
  return `${style}<div class="atom-diagram-question" data-atom-diagram-question data-adq-mode="${white?'white':'lines'}" data-adq-state="idle">
    <svg viewBox="0 0 ${svgWidth} ${svgHeight}" role="img" aria-label="Energinivåer og emisjonsspekter i modellatomet" data-atom-figure="${id}" data-adq-svg></svg>
    <div class="adq-sliders">${initialLevels.slice(1).map((value,i)=>`<label>Nivå ${i+2}<input type="range" min="${minGap}" max="${maxLevel}" step="1" value="${value}" data-adq-slider="${i+1}"></label>`).join('')}</div>
    ${white?`<div class="adq-color-results">
      <div class="adq-swatch" role="img" data-adq-swatch></div>
      <div class="adq-scores">
        <span>Hvithet <output data-adq-score>–</output></span>
        <span>Beste verdi <output data-adq-best>0</output></span>
      </div>
    </div>`:''}
    <button type="button" class="adq-check" data-adq-check>${white?'Sjekk fargen':'Sjekk diagrammet'}</button>
    ${white?'':'<p role="status" data-adq-status></p>'}
  </div>`;
}

const label=(x,y,text,attrs='')=>`<text x="${x}" y="${y}" ${attrs}>${text}</text>`;
const centered='text-anchor="middle"';
const bold='font-weight="700"';
const levelY=tick=>bottomLevel-(bottomLevel-topLevel)*tick/maxLevel;
const transitionColor=transition=>transition.region==='Synlig'
  ?wavelengthColor(transition.wavelengthNM):transition.region==='UV'?'#9a6bd5':'#cd8348';
const spectralX=nm=>{
  if(nm<380)return 18+(visibleStart-18)*(nm-200)/180;
  if(nm<=780)return visibleStart+(visibleEnd-visibleStart)*(nm-380)/400;
  return visibleEnd+(342-visibleEnd)*Math.log(nm/780)/Math.log(4000/780);
};

function diagramTransitions(levels){
  const transitions=customTransitions(levels.map(tick=>tick/ticksPerAJ)).sort((a,b)=>a.from-b.from||a.to-b.to);
  return transitionGroups.flatMap(([region],groupIndex)=>{
    const group=transitions.filter(t=>t.region===region);
    return group.map((transition,index)=>({
      ...transition,gap:levels[transition.from]-levels[transition.to],
      x:graphLeft+groupWidth*(groupIndex+(index+1)/(group.length+1))
    }));
  });
}

function distinctLines(transitions){
  // Equal energy differences on the slider grid produce the same wavelength.
  return [...new Map(transitions.map(transition=>[transition.gap,transition])).values()];
}

function handlePositions(levels){
  const positions=[];
  let next=topLevel;
  for(let index=levels.length-1;index>0;index--){
    positions[index]=Math.max(next,levelY(levels[index]));
    next=positions[index]+19;
  }
  const shift=Math.max(0,positions[1]-(bottomLevel-19));
  return positions.map(y=>y-shift);
}

function diagramGraphic(levels,transitions,active,progress,lit){
  const positions=handlePositions(levels);
  const rows=levels.map((tick,index)=>{
    const y=levelY(tick),namedY=index===0?y:positions[index];
    const name=label(315,namedY+4,`Nivå ${index+1}`,'font-size="11"');
    const handle=index===0?'':`<g class="adq-handle" data-adq-drag="${index}" aria-hidden="true">
      <rect x="287" y="${namedY-9}" width="26" height="18" fill="transparent"/>
      <circle cx="299" cy="${namedY}" r="7.3" fill="${green}"/>
      ${label(299,namedY+3,'↕',`${centered} fill="white" font-size="9"`)}
    </g>`;
    return line(graphLeft,y,graphRight,y,muted,'stroke-width="1.4"')+
      (index===0?'':line(graphRight,y,291,namedY,muted,'opacity=".55"'))+handle+name;
  }).join('');
  const arrows=transitionGroups.map(([region,title],index)=>`<g data-adq-group="${region}">
    ${label(graphLeft+groupWidth*(index+.5),39,title,`${centered} font-size="11" fill="${muted}"`)}
    ${transitions.filter(t=>t.region===region).map(t=>{
      const from=levelY(levels[t.from]),to=levelY(levels[t.to]);
      const highlighted=t===active;
      return arrow(t.x,from+1,t.x,to-1,transitionColor(t),highlighted?4:2,
        `opacity="${highlighted?1:.68}" data-adq-arrow="${t.from}-${t.to}"`);
    }).join('')}
  </g>`).join('');
  const spectralLines=distinctLines(transitions);
  const spectrum=spectralLines.map(t=>{
    const x=spectralX(t.wavelengthNM),color=transitionColor(t),highlighted=lit.has(t.gap);
    return `<g data-adq-line="${t.gap}" data-region="${t.region}"${highlighted?' data-adq-lit=""':''}>
      <title>${fmt(t.wavelengthNM,1)} nm</title>
      ${highlighted?line(x,bandTop+3,x,bandBottom-3,color,'stroke-width="8" opacity=".33"'):''}
      ${line(x,bandTop+3,x,bandBottom-3,color,`stroke-width="${highlighted?3.5:2.6}" stroke-linecap="round"`)}
    </g>`;
  }).join('');
  const description=spectralLines.filter(t=>t.region==='Synlig').map(t=>`${fmt(t.wavelengthNM,1)} nm`).join(', ');
  let motion='';
  if(active){
    const color=transitionColor(active),from=levelY(levels[active.from]),to=levelY(levels[active.to]);
    if(progress<.48){
      const y=from+(to-from)*ease(progress/.48);
      motion=`<circle cx="${active.x}" cy="${y}" r="5" fill="${blue}" stroke="white" stroke-width="1.5" data-adq-electron/>`;
    }else{
      const time=(progress-.48)/.52,eased=ease(time);
      const dx=spectralX(active.wavelengthNM)-active.x,dy=(bandTop+bandBottom)/2-to;
      motion=`<g data-adq-photon>${wavePacket(active.x+dx*eased,to+dy*eased,Math.atan2(dy,dx),time*15,color,28)}</g>`;
    }
  }
  return `<title>Energinivåer og emisjonsspekter i modellatomet</title>
    <desc>${description?`Synlige spektrallinjer: ${description}.`:'Spekteret har ingen synlige linjer.'}</desc>
    ${label(17,19,'Energinivåer',bold)}
    ${arrow(23,bottomLevel,23,topLevel-2,muted,1.5)}
    ${rows}${arrows}
    ${label(17,177,'Emisjonsspekter',bold)}
    ${label(45,198,'UV',`${centered} font-size="12"`)}
    ${label((visibleStart+visibleEnd)/2,198,'Synlig lys',`${centered} font-size="12"`)}
    ${label(316,198,'Infrarødt',`${centered} font-size="12"`)}
    <rect x="18" y="${bandTop}" width="324" height="${bandBottom-bandTop}" rx="5" fill="#101a28"/>
    ${line(visibleStart,bandTop,visibleStart,bandBottom,'#647486')}
    ${line(visibleEnd,bandTop,visibleEnd,bandBottom,'#647486')}
    ${spectrum}
    ${label(visibleStart,255,'380 nm',`${centered} font-size="11"`)}
    ${label(visibleEnd,255,'780 nm',`${centered} font-size="11"`)}
    ${motion}`;
}

function mountFigure(figure,{onCheck},initialLevels,white=false){
  const root=figure.querySelector('[data-atom-diagram-question]');
  const svg=root.querySelector('[data-adq-svg]');
  const status=root.querySelector('[data-adq-status]');
  const check=root.querySelector('[data-adq-check]');
  const swatch=root.querySelector('[data-adq-swatch]');
  const scoreOutput=root.querySelector('[data-adq-score]');
  const bestOutput=root.querySelector('[data-adq-best]');
  const sliders=[...root.querySelectorAll('[data-adq-slider]')];
  const doc=figure.ownerDocument,win=doc.defaultView;
  const motionPreference=win.matchMedia('(prefers-reduced-motion: reduce)');
  const listeners=[];
  const listen=(target,type,listener,options)=>{
    target.addEventListener(type,listener,options);
    listeners.push(()=>target.removeEventListener(type,listener,options));
  };
  let levels=[...initialLevels],transitions=diagramTransitions(levels),animation=null,drag=null;
  let frameId=null;
  const state=(value,message='')=>{
    root.setAttribute('data-adq-state',value);
    if(status)status.textContent=message;
  };
  const visible=()=>transitions.filter(t=>t.region==='Synlig');
  function render(active=null,progress=0,lit=new Set()){
    svg.innerHTML=diagramGraphic(levels,transitions,active,progress,lit);
  }
  function syncLevels(){
    sliders.forEach((slider,offset)=>{
      const index=offset+1;
      slider.min=String(levels[index-1]+minGap);
      slider.max=String(index===levels.length-1?maxLevel:levels[index+1]-minGap);
      slider.value=String(levels[index]);
      slider.setAttribute('aria-valuetext',`${Math.round(levels[index]/maxLevel*100)} prosent opp i diagrammet`);
    });
    root.setAttribute('data-adq-visible',String(distinctLines(visible()).length));
    if(white){
      const {rgb,visibleCount}=mixGasColor(transitions);
      swatch.style.backgroundColor=`rgb(${rgb.join(',')})`;
      swatch.setAttribute('data-rgb',rgb.join(','));
      swatch.setAttribute('aria-label',visibleCount?`Samlet farge. RGB ${rgb.join(', ')}.`:'Mørkt felt. Ingen synlige linjer.');
    }
    render();
  }
  function cancelAnimation(){
    if(frameId!==null)win.cancelAnimationFrame(frameId);
    frameId=null;
    animation=null;
  }
  function complete(selected){
    if(!root.isConnected){
      cancelAnimation();
      return;
    }
    const lines=distinctLines(selected);
    const count=lines.length,correct=count===3;
    const feedback=correct?'Riktig! Atomet sender ut tre forskjellige synlige bølgelengder.':
      count===0?'Ingen synlige bølgelengder. Flytt nivåene og prøv igjen.':
        `Atomet sender ut ${count} ${count===1?'synlig bølgelengde':'forskjellige synlige bølgelengder'}. Prøv igjen.`;
    cancelAnimation();
    render(null,0,new Set(lines.map(t=>t.gap)));
    state(correct?'correct':'wrong',feedback);
    onCheck?.(correct);
  }
  function animate(now){
    frameId=null;
    if(!animation||!root.isConnected) return;
    const {selected,start}=animation;
    const elapsed=Math.max(0,now-start);
    const index=Math.floor(elapsed/transitionDuration);
    if(index>=selected.length){
      complete(selected);
      return;
    }
    const previous=new Set(selected.slice(0,index).map(t=>t.gap));
    render(selected[index],(elapsed%transitionDuration)/transitionDuration,previous);
    frameId=win.requestAnimationFrame(animate);
  }
  function beginCheck(){
    cancelAnimation();
    const selected=visible();
    if(motionPreference.matches||!selected.length){
      complete(selected);
      return;
    }
    state('checking','Elektroner går ned i energi og sender ut synlig lys.');
    animation={selected,start:win.performance.now()};
    animate(animation.start);
  }
  function checkWhiteLight(){
    const {rgb}=mixGasColor(transitions);
    const score=whiteLightScore(rgb);
    scoreOutput.textContent=String(score);
    bestOutput.textContent=String(saveWhiteLightBest(score));
    state('scored');
  }
  function moveLevel(index,value){
    const next=moveCustomLevel(levels,index,Math.round(value),minGap,maxLevel);
    if(next[index]===levels[index]) return;
    cancelAnimation();
    levels=next;
    transitions=diagramTransitions(levels);
    state('idle');
    if(white)scoreOutput.textContent='–';
    syncLevels();
  }
  function releaseDrag(event){
    if(!drag||(event&&event.pointerId!==drag.pointerId)) return;
    const {pointerId}=drag;
    drag=null;
    if(svg.hasPointerCapture?.(pointerId))svg.releasePointerCapture(pointerId);
  }

  listen(check,'click',white?checkWhiteLight:beginCheck);
  for(const slider of sliders)listen(slider,'input',()=>moveLevel(Number(slider.dataset.adqSlider),Number(slider.value)));
  listen(svg,'pointerdown',event=>{
    const handle=event.target.closest('[data-adq-drag]');
    if(!handle||drag||event.button!==0) return;
    event.preventDefault();
    const index=Number(handle.dataset.adqDrag);
    drag={index,pointerId:event.pointerId,y:event.clientY,level:levels[index],height:svg.getBoundingClientRect().height};
    try{ svg.setPointerCapture?.(event.pointerId); } catch {}
  });
  listen(doc,'pointermove',event=>{
    if(!drag||event.pointerId!==drag.pointerId||!drag.height) return;
    const ticks=(drag.y-event.clientY)*svgHeight/drag.height*maxLevel/(bottomLevel-topLevel);
    moveLevel(drag.index,drag.level+ticks);
  });
  listen(doc,'pointerup',releaseDrag);
  listen(doc,'pointercancel',releaseDrag);
  listen(svg,'lostpointercapture',releaseDrag);
  if(!white)listen(motionPreference,'change',event=>{
    if(event.matches&&animation)complete(animation.selected);
  });
  if(white)bestOutput.textContent=String(readWhiteLightBest());
  syncLevels();
  return ()=>{
    cancelAnimation();
    releaseDrag();
    for(const dispose of listeners)dispose();
  };
}

export const atomDiagramQuestion={
  id:'atom-21',type:'diagram',hideExplanation:true,level:'Utfordring',
  prompt:'Endre nivåene slik at modellatomet sender ut lys ved tre forskjellige synlige bølgelengder. Dra håndtakene i diagrammet eller bruk glidebryterne. To like energisprang gir samme spektrallinje.',
  figure:diagramMarkup('atom-21',threeLineLevels),
  mountFigure:(figure,options)=>mountFigure(figure,options,threeLineLevels),
  answer:'Tre ulike energiforskjeller må gi tre forskjellige bølgelengder i det synlige området.'
};

export const atomWhiteLightQuestion={
  id:'atom-22',type:'diagram',hideExplanation:true,level:'Utfordring',
  prompt:'Juster energinivåene slik at det samlede lyset blir så hvitt som mulig. Sjekk fargen for å få en verdi fra 0 til 100. Jo likere bidragene fra rødt, grønt og blått er, desto høyere blir verdien. Uten synlig lys blir verdien 0.',
  figure:diagramMarkup('atom-22',whiteLightLevels,true),
  mountFigure:(figure,options)=>mountFigure(figure,options,whiteLightLevels,true),
  answer:'Tre like sterke bidrag fra rødt, grønt og blått gir hvitt i modellen.'
};
