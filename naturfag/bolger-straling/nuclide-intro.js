import {mapDecays} from './decay-lesson.js?v=20261213-kjerne';

const steps = [
  {
    id:'axes',
    title:'Én rute = én isotop',
    text:'Les av <strong>antall protoner</strong> på y-aksen og <strong>antall nøytroner</strong> på x-aksen. Trykk på C-12 og C-14 på karbonraden. Begge har seks protoner. Hvilken har flest nøytroner?'
  },
  {
    id:'stable',
    title:'Båndet av stabile kjerner',
    text:'De <strong>mørkeblå rutene</strong> viser stabile kjerner og danner et bånd. Tyngre stabile kjerner har som regel flere nøytroner enn protoner. På samme rad har kjernene til høyre for de stabile som regel for mange nøytroner, og de til venstre for få.'
  },
  {
    id:'neutron-rich',
    title:'For mange nøytroner',
    text:'Grønne C-14 har flere nøytroner enn de stabile karbonisotopene C-12 og C-13. Derfor ligger C-14 til høyre for dem på karbonraden. Hvilken vei peker pila fra C-14? Hvilken farge har ruta den ender i?'
  },
  {
    id:'moves',
    title:'Hvordan flytter kjernen seg?',
    text:'Start i den grå ruta. Velg en rute for å se hvordan du finner datterkjernen.'
  },
  {
    id:'neutron-poor',
    title:'For få nøytroner',
    text:'Sammenlign rutene på fluorraden. Lyseblå F-18 ligger til venstre for stabile F-19 og har ett nøytron mindre. Hvilken vei går pila fra F-18? Sammenlign retningen og fargen på enderuta med det du så for C-14.'
  },
  {
    id:'explore',
    title:'Utforsk kartet',
    text:'Søk etter O-15, O-16 og O-19. Hvilken av de tre er stabil? Når en ustabil kjerne omdannes, kan den sende ut stråling og få et forhold mellom protoner og nøytroner som ligger nærmere det stabile båndet. Neste del viser hvordan.'
  }
].map(step=>({...step,text:step.text.replace(/\b[A-Z]-\d+\b/g,'<span class="isotope">$&</span>')}));

// The horizontal axis counts neutrons. SVG coordinates increase downwards.
const directions = mapDecays.map(({id,symbol,label,dn,dp,direction,reaction,description})=>{
  const x=50+dn*20,y=50-dp*20;
  const signX=Math.sign(dn),signY=-Math.sign(dp);
  const tag=`data-move="${id}" aria-pressed="false"`;
  return {
    path:dn?`<path data-path="${id}" d="M${50+4*signX} ${50+4*signY} L${x-5*signX} ${y-5*signY}" marker-end="url(#ra-move-tip)"/>`:'',
    cell:`<button type="button" ${tag} aria-label="${label}, ${direction.toLowerCase()}" style="left:${x-10}%;top:${y-10}%"><span style="transform:translate(${8*signX}%,${8*signY}%)">${symbol}</span></button>`,
    example:`<button type="button" ${tag}>
      <span class="ra-move-name"><b>${symbol}</b>${label}</span>
      <span class="ra-move-direction">${direction}</span>
      ${reaction}
      <span class="ra-move-description">${description}</span>
    </button>`
  };
});
const directionGrid=`<div class="ra-move-figure" role="group" aria-label="Velg henfall i rutenettet">
  <span class="ra-move-y">Antall protoner →</span>
  <div class="ra-move-grid">
    ${directions.map(item=>item.cell).join('')}
    <svg aria-hidden="true" viewBox="0 0 100 100">
      <defs><marker id="ra-move-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
      <g stroke="currentColor" stroke-width="1.18">${directions.map(item=>item.path).join('')}</g>
    </svg>
  </div>
  <span class="ra-move-x">Antall nøytroner →</span>
</div>`;

const styles = `<style>
#wave-anchor-nuklidekart{text-wrap:balance}
.ra-nuclide-guide-copy .isotope{white-space:nowrap}
.topic-page .model.ra-nuclide-guide{display:grid;grid-template-columns:minmax(230px,.84fr) minmax(0,1.9fr);align-items:start;gap:12px 20px;max-width:none;--guide-h:clamp(342px,55svh,445px);container:ra-guide / inline-size}
.ra-nuclide-guide-panel{display:grid;min-width:0;gap:11px}
.ra-nuclide-guide-copy h3{text-wrap:balance;margin:0 0 5px;font-size:17px;line-height:1.3}
.ra-nuclide-guide-copy p{margin:0;font-size:13px;line-height:1.55}
.ra-nuclide-guide-nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;max-width:340px}
.ra-nuclide-guide-nav button{padding:5px 9px;min-height:36px;font-size:13px}
.ra-nuclide-guide-progress{color:var(--muted);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
.ra-nuclide-guide-frame{display:block;width:100%;height:var(--guide-h);min-width:0;border:1px solid var(--line);border-radius:9px;background:var(--surface)}
@media(min-width:610px) and (max-width:754px){
  .topic-page .model.ra-nuclide-guide{grid-template-columns:202px minmax(0,1fr);gap:12px}
  .ra-nuclide-guide-nav{gap:6px}
}
@media(max-width:609px){
  .topic-page .model.ra-nuclide-guide{grid-template-columns:minmax(0,1fr);gap:10px}
  .ra-nuclide-guide-panel{gap:8px}
  .ra-nuclide-guide-nav{max-width:none}
  .ra-nuclide-guide-frame{height:clamp(300px,52svh,365px)}
}
.ra-move-figure,.ra-move-examples,.ra-nuclide-guide[data-guide-step=moves] .ra-nuclide-guide-frame{display:none}
.ra-nuclide-guide[data-guide-step=moves] :is(.ra-move-figure,.ra-move-examples){display:grid}
.ra-move-figure{grid-template-columns:auto minmax(0,1fr);justify-self:center;gap:5px 7px;width:min(100%,clamp(212px,36svh,295px));font-size:13px;color:var(--ink);font-weight:700;text-align:center;align-items:center;line-height:1.3}
.ra-move-y{writing-mode:vertical-rl;text-orientation:sideways;transform:rotate(180deg)}
.ra-move-x{grid-column:2}
.ra-move-grid{position:relative;aspect-ratio:1;color:var(--ink);background:linear-gradient(to right,var(--line) 1px,transparent 1px),linear-gradient(var(--line) 1px,transparent 1px),var(--surface-2);background-size:20% 20%;box-shadow:inset -1px -1px var(--line);border-radius:5px}
.ra-move-grid button,.ra-move-name b{background:var(--move-color);color:#152437;display:grid;place-items:center;border-radius:5px;font-weight:750;line-height:1}
.ra-move-grid button{position:absolute;width:20%;height:20%;padding:0;border:1px solid var(--surface);font-size:clamp(17px,2.5svh,23px)}
.topic-page .ra-move-grid svg{position:absolute;inset:0;width:100%;height:100%;max-height:none;pointer-events:none;color:#20354b}
.dark .ra-move-grid svg{color:#f3f6fe;filter:drop-shadow(0 1px 1px #172637)}
.ra-move-grid [aria-pressed=true]{outline:2px solid var(--ink);outline-offset:1px}
.ra-move-grid button:focus-visible{outline:3px solid var(--blue);outline-offset:3px}
.ra-move-examples{align-self:stretch;min-height:var(--guide-h);grid-template-rows:repeat(4,1fr);gap:5px}
.ra-move-examples button{display:grid;grid-template-columns:1fr auto;align-content:center;align-items:center;gap:4px 10px;padding:8px 14px;color:var(--ink);font-size:13px;text-align:left;font-weight:400;line-height:1.4;background:var(--surface);border-color:var(--line)}
.ra-move-examples :is(button:hover,button[aria-pressed=true]){filter:none;background:color-mix(in srgb,var(--move-color) 9%,var(--surface));border-color:color-mix(in srgb,var(--move-color) 65%,var(--ink))}
.ra-move-name{display:flex;gap:8px;align-items:center;font-size:14px;font-weight:700}
.ra-move-name b{width:30px;height:28px;font-size:17px}
.ra-move-direction{color:var(--green);font-weight:650;grid-row:2}
.ra-move-examples .rd-reaction{grid-column:2;grid-row:1/3;justify-self:end;font-size:clamp(16px,2.3cqi,21px);gap:.24em}
.ra-move-description{grid-column:1/-1}
@container ra-guide (max-width:795px){
 .ra-move-examples button{padding:7px 9px;gap:3px 6px}
 .ra-move-direction{font-size:12px}
}
@container ra-guide (max-width:660px){
 .ra-move-figure{width:min(100%,clamp(205px,26svh,240px))}
 .ra-move-examples{min-height:0;grid-template-rows:auto;align-content:center}
 .ra-move-examples button[aria-pressed=false] :is(.ra-move-description,.ra-move-direction){display:none}
 .ra-move-examples .rd-reaction{grid-row:1}
 .ra-move-direction{grid-column:1/-1}
}
@container ra-guide (max-width:390px){
 .ra-move-examples button{grid-template-columns:auto 1fr}
 .ra-move-name{font-size:13px}
 .ra-move-name b{width:25px;height:25px;font-size:15px}
 .ra-move-examples .rd-reaction{font-size:15px;}
}
@container ra-guide (max-width:290px){
 .ra-move-examples button{padding:6px}
 .ra-move-name{gap:4px;font-size:12px}
 .ra-move-examples .rd-reaction{font-size:14px}
}
</style>`;

export const nuclideIntroHtml = `${styles}
<p>Hver rute viser en bestemt kombinasjon av protoner og nøytroner. Isotoper av samme grunnstoff har like mange protoner og ligger derfor på samme rad.</p>
<div class="model ra-nuclide-guide" data-model-layout="custom" data-guide-step="${steps[0].id}">
  <div class="ra-nuclide-guide-panel">
    <nav class="ra-nuclide-guide-nav" aria-label="Veiledning i nuklidekartet">
      <button type="button" id="ra-nuclide-guide-previous" class="secondary" disabled>Forrige</button>
      <span class="ra-nuclide-guide-progress" id="ra-nuclide-guide-progress">1 av ${steps.length}</span>
      <button type="button" id="ra-nuclide-guide-next">Neste</button>
    </nav>
    <div class="ra-nuclide-guide-copy" aria-live="polite">
      <h3 id="ra-nuclide-guide-title">${steps[0].title}</h3>
      <p id="ra-nuclide-guide-text">${steps[0].text}</p>
    </div>
    ${directionGrid}
  </div>
  <div class="ra-move-examples" role="group" aria-label="Henfall med eksempler">${directions.map(item=>item.example).join('')}</div>
  <iframe class="ra-nuclide-guide-frame" title="Interaktivt nuklidekart med veiledning" src="/data/fysikk2/nuklidekart.html?view=exercise&amp;guide=1&amp;v=20261213-akser" width="620" height="400" loading="lazy"></iframe>
</div>`;

export function mountNuclideIntro(root) {
  const guide = root.querySelector('.ra-nuclide-guide');
  if (!guide) return;
  const title = guide.querySelector('#ra-nuclide-guide-title');
  const text = guide.querySelector('#ra-nuclide-guide-text');
  const progress = guide.querySelector('#ra-nuclide-guide-progress');
  const previous = guide.querySelector('#ra-nuclide-guide-previous');
  const next = guide.querySelector('#ra-nuclide-guide-next');
  const frame = guide.querySelector('.ra-nuclide-guide-frame');
  const origin = guide.ownerDocument?.defaultView?.location.origin;
  let index = 0;

  const buttons = [...guide.querySelectorAll('[data-move]')];
  function highlightMove(id) {
    for(const other of buttons)other.setAttribute('aria-pressed',String(other.dataset.move===id));
    for(const arrow of guide.querySelectorAll('[data-path]'))arrow.setAttribute('opacity',arrow.dataset.path===id?'1':'.46');
  }
  for (const button of buttons) button.addEventListener('click',()=>highlightMove(button.dataset.move));

  function syncChart() {
    if (!origin || steps[index].id==='moves') return;
    frame.contentWindow?.postMessage({type:'onlyfag:nuclide-guide:step',step:steps[index].id},origin);
  }

  function showStep(position) {
    const goingBack = position < index;
    index = position;
    const {id,title:heading,text:body} = steps[index];
    guide.setAttribute('data-guide-step',id);
    if (id==='moves')highlightMove(goingBack ? 'beta+' : 'beta-');
    title.textContent = heading;
    text.innerHTML = body;
    progress.textContent = `${index+1} av ${steps.length}`;
    previous.disabled = index===0;
    next.disabled = index===steps.length-1;
    syncChart();
  }

  previous.addEventListener('click',()=>{if(index>0)showStep(index-1)});
  next.addEventListener('click',()=>{if(index<steps.length-1)showStep(index+1)});
  frame.addEventListener('load',syncChart);
  syncChart();
}
