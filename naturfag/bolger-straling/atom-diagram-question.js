import {atomDrawing,customTransitions,mixGasColor,moveCustomLevel} from './atom-lab.js?v=20261129-hydrogenintro';
import {wavelengthColor} from './element-spectra.js?v=20261129-gassfarge';
import {readWhiteLightBest,saveWhiteLightBest,whiteLightScore} from './atom-whiteness.js?v=20261129-atomovinger';

const {arrow,line,wavePacket,fmt,ease}=atomDrawing;
const svgWidth=360;
const bottomLevel=192,topLevel=56;
const graphLeft=41,graphRight=274;
const handleX=293;
const visibleStart=72,visibleEnd=290;
const maxLevel=85,minGap=5,ticksPerAJ=100;
const lineStartLevels=[0,15,30,45];
const targetVisibleLines=4;
const whiteLightLevels=[0,22,40,59,78];
const transitionGroups=[['UV','UV'],['Synlig','Synlig lys'],['IR','Infrarødt']];
const groupWidth=(graphRight-graphLeft)/transitionGroups.length;
const transitionDuration=940;
const muted='var(--muted,#52685f)';
const ink='var(--ink,#20352e)';
const grid='var(--line,#cddbd1)';
const neutralRay='#edf1f5';
const neutralPhoton='#8593a1';
const diagramHeight=white=>white?302:326;
const bandY=white=>white?239:225;

const style=`<style>
.atom-diagram-question{min-width:0;padding:2px}
.atom-diagram-question svg{border-radius:8px;background:var(--surface,#fff);font:14px system-ui,sans-serif;fill:var(--ink,#20352e)}
.atom-diagram-question .adq-stage{position:relative}
.atom-diagram-question .adq-handle{position:absolute;left:${handleX/svgWidth*100}%;top:var(--adq-level-y);display:grid;place-items:center;inline-size:24px;block-size:24px;min-height:0;transform:translate(-50%,-50%);padding:0;border:2px solid var(--surface,#fff);border-radius:50%;background:var(--green,#236448);color:white;font-size:13px;line-height:1;cursor:ns-resize;touch-action:none;user-select:none}
.atom-diagram-question .adq-check{min-height:36px;padding:6px 10px;margin-top:7px;font-size:.84rem}
.atom-diagram-question [data-adq-arrow][data-adq-colored]{filter:drop-shadow(0 0 .8px var(--muted,#52685f))}
.atom-diagram-question [data-adq-status]{min-height:2.7em;margin:6px 0 0;font-size:.82rem;line-height:1.4}
.atom-diagram-question[data-adq-state="correct"] [data-adq-status]{font-weight:650;color:var(--green,#236448)}
.atom-diagram-question .adq-color-results{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:9px;min-height:56px;margin-top:10px;align-items:center;font-size:.82rem}
.atom-diagram-question .adq-swatch{min-height:56px;border:1px solid var(--muted,#52685f);border-radius:7px;background:#000}
.atom-diagram-question .adq-scores{display:grid;grid-column:2;gap:3px;line-height:1.3}
.atom-diagram-question .adq-scores output{font-weight:700;font-variant-numeric:tabular-nums}
</style>`;

function diagramMarkup(id,initialLevels,white=false){
  return `${style}<div class="atom-diagram-question" data-atom-diagram-question data-adq-mode="${white?'white':'lines'}" data-adq-state="idle">
    <div class="adq-stage" data-adq-stage>
      <svg viewBox="0 0 ${svgWidth} ${diagramHeight(white)}" role="img" aria-label="Energinivåer og emisjonsspekter i modellatomet" data-atom-figure="${id}" data-adq-svg></svg>
      ${initialLevels.slice(1).map((_,i)=>`<button type="button" class="adq-handle" role="slider" aria-label="Flytt nivå ${i+2}" aria-orientation="vertical" data-adq-drag="${i+1}"><span aria-hidden="true">↕</span></button>`).join('')}
    </div>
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
function revealedWavelengthColor(transition){
  const channels=wavelengthColor(transition.wavelengthNM).slice(4,-1).split(',').map(Number);
  // Lighten the spectrum colors uniformly so the darkest violet lines remain visible on the band.
  return `rgb(${channels.map(channel=>Math.round(.68*channel+.32*255)).join(',')})`;
}
const spectralX=(nm,white)=>{
  if(!white)return 18+324*Math.log(nm/200)/Math.log(4000/200);
  if(nm<380)return 18+(visibleStart-18)*(nm-200)/180;
  if(nm<=780)return visibleStart+(visibleEnd-visibleStart)*(nm-380)/400;
  return visibleEnd+(342-visibleEnd)*Math.log(nm/780)/Math.log(4000/780);
};

function diagramTransitions(levels,white){
  const transitions=customTransitions(levels.map(tick=>tick/ticksPerAJ)).sort((a,b)=>a.from-b.from||a.to-b.to);
  const atX=(transition,x)=>({...transition,gap:levels[transition.from]-levels[transition.to],x});
  if(!white)return transitions.map((transition,index)=>atX(transition,graphLeft+(graphRight-graphLeft)*(index+1)/(transitions.length+1)));
  return transitionGroups.flatMap(([region],groupIndex)=>{
    const group=transitions.filter(t=>t.region===region);
    return group.map((transition,index)=>atX(transition,graphLeft+groupWidth*(groupIndex+(index+1)/(group.length+1))));
  });
}

function distinctLines(transitions){
  // Equal energy differences on the slider grid produce the same wavelength.
  return [...new Map(transitions.map(transition=>[transition.gap,transition])).values()];
}

function handlePositions(levels,width){
  const positions=[];
  let next=topLevel;
  const spacing=Math.max(19,Math.min(39,25*svgWidth/width));
  for(let index=levels.length-1;index>0;index--){
    positions[index]=Math.max(next,levelY(levels[index]));
    next=positions[index]+spacing;
  }
  let end=bottomLevel-19;
  for(let index=1;index<levels.length;index++){
    positions[index]=Math.min(positions[index],end);
    end=positions[index]-spacing;
  }
  return positions;
}

function wavelengthLabels(spectralLines,bandBottom){
  const ordered=[...spectralLines].sort((a,b)=>a.wavelengthNM-b.wavelengthNM);
  const spacing=51,right=311,fanY=bandBottom+17;
  let next=49;
  return ordered.map((t,index)=>{
    const marker=spectralX(t.wavelengthNM,false);
    const x=Math.max(next,Math.min(marker,right-spacing*(ordered.length-index-1)));
    const y=bandBottom+37+24*(index%2);
    next=x+spacing;
    return `<path data-adq-wavelength-leader="${t.gap}" d="M${marker} ${bandBottom}L${x} ${fanY}V${y-17}" fill="none" stroke="${muted}" stroke-width="1.15"/>
      ${label(x,y,`${fmt(t.wavelengthNM,1)} nm`,`${centered} font-size="16" data-adq-wavelength-label="${t.gap}"`)}`;
  }).join('');
}

function diagramGraphic(levels,positions,transitions,active,progress,lit,white){
  const bandTop=bandY(white),bandBottom=bandTop+32;
  const rows=levels.map((tick,index)=>{
    const y=levelY(tick),namedY=index===0?y:positions[index];
    const name=label(316,namedY+4,`Nivå ${index+1}`,'font-size="11"');
    return line(graphLeft,y,graphRight,y,muted,'stroke-width="1.4"')+
      (index===0?'':line(graphRight,y,handleX,namedY,muted,'opacity=".55"'))+name;
  }).join('');
  const transitionArrow=t=>{
    const from=levelY(levels[t.from]),to=levelY(levels[t.to]);
    const highlighted=t===active;
    const colored=!white&&t.region==='Synlig'&&(highlighted||lit.has(t.gap));
    const color=white?transitionColor(t):colored?revealedWavelengthColor(t):muted;
    return arrow(t.x,from+1,t.x,to-1,color,highlighted?4:2,
      `opacity="${highlighted||colored?1:.72}" data-adq-arrow="${t.from}-${t.to}"${colored?' data-adq-colored=""':''}`);
  };
  const arrows=white?transitionGroups.map(([region,title],index)=>`<g data-adq-group="${region}">
    ${label(graphLeft+groupWidth*(index+.5),39,title,`${centered} font-size="11" fill="${muted}"`)}
    ${transitions.filter(t=>t.region===region).map(transitionArrow).join('')}
  </g>`).join(''):transitions.map(transitionArrow).join('');
  const spectralLines=distinctLines(transitions);
  const markerXs=spectralLines.map(t=>spectralX(t.wavelengthNM,white));
  const spectrum=spectralLines.map((t,index)=>{
    const x=markerXs[index],highlighted=lit.has(t.gap);
    const colored=!white&&highlighted&&t.region==='Synlig';
    const color=white?transitionColor(t):colored?revealedWavelengthColor(t):neutralRay;
    // Preserve the true positions without merging close lines into a bright patch.
    const neighborGap=white?Infinity:Math.min(...markerXs.filter((_,i)=>i!==index).map(other=>Math.abs(x-other)));
    const strokeWidth=Math.min(highlighted?3.5:2.6,neighborGap*.44);
    const haloWidth=highlighted&&neighborGap>=7?Math.min(8,neighborGap*.72):0;
    return `<g data-adq-line="${t.gap}" data-region="${t.region}"${highlighted?' data-adq-lit=""':''}${colored?' data-adq-colored=""':''}>
      <title>${fmt(t.wavelengthNM,1)} nm</title>
      ${haloWidth?line(x,bandTop+3,x,bandBottom-3,color,`stroke-width="${haloWidth}" opacity=".33"`):''}
      ${line(x,bandTop+3,x,bandBottom-3,color,`stroke-width="${strokeWidth}" stroke-linecap="round"`)}
    </g>`;
  }).join('');
  const description=(white?spectralLines.filter(t=>t.region==='Synlig'):spectralLines)
    .sort((a,b)=>a.wavelengthNM-b.wavelengthNM).map(t=>`${fmt(t.wavelengthNM,1)} nm`).join(', ');
  let motion='';
  if(active){
    const color=white?transitionColor(active):revealedWavelengthColor(active),from=levelY(levels[active.from]),to=levelY(levels[active.to]);
    if(progress<.48){
      const y=from+(to-from)*ease(progress/.48);
      motion=`<circle cx="${active.x}" cy="${y}" r="5" fill="${neutralPhoton}" stroke="white" stroke-width="1.5" data-adq-electron/>`;
    }else{
      const time=(progress-.48)/.52,eased=ease(time);
      const dx=spectralX(active.wavelengthNM,white)-active.x,dy=(bandTop+bandBottom)/2-to;
      motion=`<g data-adq-photon>${wavePacket(active.x+dx*eased,to+dy*eased,Math.atan2(dy,dx),time*15,color,28)}</g>`;
    }
  }
  return `<title>Energinivåer og emisjonsspekter i modellatomet</title>
    <desc>${description?`${white?'Synlige spektrallinjer':'Bølgelengder i spekteret'}. ${description}.`:'Spekteret har ingen synlige linjer.'}</desc>
    ${label(17,19,'Energinivåer',bold)}
    ${arrow(23,bottomLevel,23,topLevel-2,muted,1.5)}
    ${rows}${arrows}
    ${label(17,214,'Emisjonsspekter',bold)}
    ${white?label(45,232,'UV',`${centered} font-size="12"`)
      +label((visibleStart+visibleEnd)/2,232,'Synlig lys',`${centered} font-size="12"`)
      +label(316,232,'Infrarødt',`${centered} font-size="12"`):''}
    <rect x="18" y="${bandTop}" width="324" height="${bandBottom-bandTop}" rx="5" fill="#101a28"/>
    ${white?line(visibleStart,bandTop,visibleStart,bandBottom,'#647486')+line(visibleEnd,bandTop,visibleEnd,bandBottom,'#647486'):''}
    ${spectrum}
    ${white?label(visibleStart,289,'380 nm',`${centered} font-size="11"`)
      +label(visibleEnd,289,'780 nm',`${centered} font-size="11"`):wavelengthLabels(spectralLines,bandBottom)}
    ${motion}`;
}

function mountFigure(figure,{onCheck},initialLevels,white=false){
  const root=figure.querySelector('[data-atom-diagram-question]');
  const stage=root.querySelector('[data-adq-stage]');
  const svg=root.querySelector('[data-adq-svg]');
  const status=root.querySelector('[data-adq-status]');
  const check=root.querySelector('[data-adq-check]');
  const swatch=root.querySelector('[data-adq-swatch]');
  const scoreOutput=root.querySelector('[data-adq-score]');
  const bestOutput=root.querySelector('[data-adq-best]');
  const handles=[...root.querySelectorAll('[data-adq-drag]')];
  const doc=figure.ownerDocument,win=doc.defaultView;
  const motionPreference=win.matchMedia('(prefers-reduced-motion: reduce)');
  const listeners=[];
  const listen=(target,type,listener,options)=>{
    target.addEventListener(type,listener,options);
    listeners.push(()=>target.removeEventListener(type,listener,options));
  };
  let levels=[...initialLevels],transitions=diagramTransitions(levels,white),animation=null,drag=null;
  let frameId=null;
  let width=0,positions=[];
  let image={active:null,progress:0,lit:new Set()};
  const height=diagramHeight(white);
  const state=(value,message='')=>{
    root.setAttribute('data-adq-state',value);
    if(status)status.textContent=message;
  };
  const visible=()=>transitions.filter(t=>t.region==='Synlig');
  const lowerBound=index=>levels[index-1]+minGap;
  const upperBound=index=>index===levels.length-1?maxLevel:levels[index+1]-minGap;
  function draw(){
    svg.innerHTML=diagramGraphic(levels,positions,transitions,image.active,image.progress,image.lit,white);
  }
  function render(active=null,progress=0,lit=new Set()){
    image={active,progress,lit};
    draw();
  }
  function syncHandles(){
    positions=handlePositions(levels,width);
    handles.forEach((handle,offset)=>{
      const index=offset+1;
      handle.style.setProperty('--adq-level-y',`${positions[index]/height*100}%`);
      handle.setAttribute('aria-valuemin',String(lowerBound(index)));
      handle.setAttribute('aria-valuemax',String(upperBound(index)));
      handle.setAttribute('aria-valuenow',String(levels[index]));
      handle.setAttribute('aria-valuetext',`${Math.round(levels[index]/maxLevel*100)} prosent opp i diagrammet`);
    });
  }
  function syncLevels(){
    syncHandles();
    root.setAttribute('data-adq-visible',String(distinctLines(visible()).length));
    render();
  }
  function revealColor({rgb,visibleCount}){
    swatch.style.backgroundColor=`rgb(${rgb.join(',')})`;
    swatch.setAttribute('data-rgb',rgb.join(','));
    swatch.setAttribute('aria-label',visibleCount?`Samlet farge. RGB ${rgb.join(', ')}.`:'Mørkt felt. Ingen synlige linjer.');
    swatch.hidden=false;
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
    const count=lines.length,correct=count===targetVisibleLines;
    const feedback=correct?'Riktig! Atomet sender ut fire forskjellige synlige bølgelengder.':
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
    const {selected,start,litAtStart}=animation;
    const elapsed=Math.max(0,now-start);
    const index=Math.floor(elapsed/transitionDuration);
    if(index>=selected.length){
      complete(selected);
      return;
    }
    const previous=new Set([...litAtStart,...selected.slice(0,index).map(t=>t.gap)]);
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
    animation={selected,start:win.performance.now(),litAtStart:image.lit};
    animate(animation.start);
  }
  function checkWhiteLight(){
    const color=mixGasColor(transitions);
    const score=whiteLightScore(color.rgb);
    revealColor(color);
    scoreOutput.textContent=String(score);
    bestOutput.textContent=String(saveWhiteLightBest(score));
    state('scored');
  }
  function moveLevel(index,value){
    const next=moveCustomLevel(levels,index,Math.round(value),minGap,maxLevel);
    if(next[index]===levels[index]) return;
    cancelAnimation();
    levels=next;
    transitions=diagramTransitions(levels,white);
    state('idle');
    if(white){
      swatch.hidden=true;
      scoreOutput.textContent='–';
    }
    syncLevels();
  }
  function releaseDrag(event){
    if(!drag||(event&&event.pointerId!==drag.pointerId)) return;
    const {pointerId}=drag;
    drag=null;
    if(stage.hasPointerCapture?.(pointerId))stage.releasePointerCapture(pointerId);
  }
  function fitHandles(){
    const next=stage.getBoundingClientRect().width||svgWidth;
    if(next===width)return;
    width=next;
    syncHandles();
    draw();
  }

  listen(check,'click',white?checkWhiteLight:beginCheck);
  listen(stage,'keydown',event=>{
    const handle=event.target.closest('[data-adq-drag]');
    if(!handle||!['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','PageUp','PageDown','Home','End'].includes(event.key))return;
    event.preventDefault();
    const index=Number(handle.dataset.adqDrag);
    const steps={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:5,PageDown:-5};
    const value=event.key==='Home'?lowerBound(index):event.key==='End'?upperBound(index):levels[index]+steps[event.key];
    moveLevel(index,value);
  });
  listen(stage,'pointerdown',event=>{
    const handle=event.target.closest('[data-adq-drag]');
    if(!handle||drag||event.button!==0) return;
    event.preventDefault();
    handle.focus({preventScroll:true});
    const index=Number(handle.dataset.adqDrag);
    drag={index,pointerId:event.pointerId,y:event.clientY,level:levels[index],height:svg.getBoundingClientRect().height};
    try{ stage.setPointerCapture?.(event.pointerId); } catch {}
  });
  listen(doc,'pointermove',event=>{
    if(!drag||event.pointerId!==drag.pointerId||!drag.height) return;
    const ticks=(drag.y-event.clientY)*height/drag.height*maxLevel/(bottomLevel-topLevel);
    moveLevel(drag.index,drag.level+ticks);
  });
  listen(doc,'pointerup',releaseDrag);
  listen(doc,'pointercancel',releaseDrag);
  listen(stage,'lostpointercapture',releaseDrag);
  if(!white)listen(motionPreference,'change',event=>{
    if(event.matches&&animation)complete(animation.selected);
  });
  if(white){
    revealColor(mixGasColor(transitions));
    bestOutput.textContent=String(readWhiteLightBest());
  }
  width=stage.getBoundingClientRect().width||svgWidth;
  syncLevels();
  const resizeObserver=typeof win.ResizeObserver==='function'?new win.ResizeObserver(fitHandles):null;
  resizeObserver?.observe(stage);
  return ()=>{
    cancelAnimation();
    releaseDrag();
    resizeObserver?.disconnect();
    for(const dispose of listeners)dispose();
  };
}

export const atomDiagramQuestion={
  id:'atom-21',type:'diagram',hideExplanation:true,level:'Utfordring',answerRevision:2,
  prompt:'Endre nivåene slik at modellatomet sender ut lys ved fire forskjellige synlige bølgelengder. Dra håndtakene i diagrammet eller bruk piltastene. To like energisprang gir samme spektrallinje.',
  figure:diagramMarkup('atom-21',lineStartLevels),
  mountFigure:(figure,options)=>mountFigure(figure,options,lineStartLevels),
  answer:'Fire ulike energiforskjeller må gi fire forskjellige bølgelengder i det synlige området.'
};

export const atomWhiteLightQuestion={
  id:'atom-22',type:'diagram',hideExplanation:true,level:'Utfordring',
  prompt:'Flytt nivåhåndtakene slik at det samlede lyset blir så hvitt som mulig. Husk at bare linjene i den synlige delen av spekteret bidrar til fargen vi ser. Sjekk fargen for å få en verdi mellom 0 og 100 (helt hvitt lys).',
  hint:'Prøv å fordele linjene så jevnt som mulig i den synlige delen av spekteret for å få hvitest mulig lys.',
  figure:diagramMarkup('atom-22',whiteLightLevels,true),
  mountFigure:(figure,options)=>mountFigure(figure,options,whiteLightLevels,true),
  answer:'Tre like sterke bidrag fra rødt, grønt og blått gir hvitt i modellen.'
};
