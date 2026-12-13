const steps = [
  {
    id:'axes',
    title:'Én rute = én isotop',
    text:'Antall protoner øker oppover, og antall nøytroner øker mot høyre. Trykk på C-12 og C-14 på karbonraden. Begge har seks protoner. Hvilken har flest nøytroner?'
  },
  {
    id:'stable',
    title:'Båndet av stabile kjerner',
    text:'De <strong>mørkeblå rutene</strong> viser stabile kjerner og danner et bånd. Tyngre stabile kjerner har som regel flere nøytroner enn protoner. På samme rad har kjernene til høyre for de stabile som regel for mange nøytroner, og de til venstre for få.'
  },
  {
    id:'neutron-rich',
    title:'For mange nøytroner',
    text:'Sammenlign rutene på karbonraden. Grønne C-14 ligger til høyre for stabile C-12 og C-13. Den har flere nøytroner enn de stabile karbonkjernene. C-14 er ustabil og kan omdannes til en annen kjerne. Hvilken vei peker pila fra C-14? Hvilken farge har ruta den ender i?'
  },
  {
    id:'neutron-poor',
    title:'For få nøytroner',
    text:'Sammenlign rutene på fluorraden. Lyseblå F-18 ligger til venstre for stabile F-19 og har ett nøytron mindre. Hvilken vei går pila fra F-18? Sammenlign retningen og fargen på enderuta med det du så i forrige steg.'
  },
  {
    id:'explore',
    title:'Utforsk kartet',
    text:'Søk etter O-15, O-16 og O-19. Hvilken av de tre er stabil? Når en ustabil kjerne omdannes, kan den sende ut stråling og få et forhold mellom protoner og nøytroner som ligger nærmere det stabile båndet. Neste del viser hvordan.'
  }
].map(step=>({...step,text:step.text.replace(/\b[A-Z]-\d+\b/g,'<span class="isotope">$&</span>')}));

const styles = `<style>
#wave-anchor-nuklidekart{text-wrap:balance}
.ra-nuclide-guide-copy .isotope{white-space:nowrap}
.topic-page .model.ra-nuclide-guide{display:grid;grid-template-columns:minmax(210px,.75fr) minmax(0,1.9fr);align-items:start;gap:12px 20px;max-width:none}
.ra-nuclide-guide-panel{display:grid;min-width:0;gap:11px}
.ra-nuclide-guide-copy h3{margin:0 0 5px;font-size:17px;line-height:1.3}
.ra-nuclide-guide-copy p{margin:0;font-size:13px;line-height:1.55}
.ra-nuclide-guide-nav{display:flex;align-items:center;flex-wrap:wrap;gap:5px 7px}
.ra-nuclide-guide-nav button{padding:5px 9px;min-height:34px;font-size:12px}
.ra-nuclide-guide-progress{color:var(--muted);font-size:11px;font-variant-numeric:tabular-nums;white-space:nowrap}
.ra-nuclide-guide-frame{display:block;width:100%;height:clamp(345px,56svh,445px);min-width:0;border:1px solid var(--line);border-radius:9px;background:var(--surface)}
@media(max-width:840px){
  .topic-page .model.ra-nuclide-guide{grid-template-columns:minmax(0,1fr);gap:10px}
  .ra-nuclide-guide-panel{gap:8px}
  .ra-nuclide-guide-frame{height:clamp(300px,52svh,365px)}
}
</style>`;

export const nuclideIntroHtml = `${styles}
<p>Hver rute viser en bestemt kombinasjon av protoner og nøytroner. Isotoper av samme grunnstoff har like mange protoner og ligger derfor på samme rad.</p>
<div class="model ra-nuclide-guide" data-model-layout="custom" data-guide-step="${steps[0].id}">
  <div class="ra-nuclide-guide-panel">
    <div class="ra-nuclide-guide-copy" aria-live="polite">
      <h3 id="ra-nuclide-guide-title">${steps[0].title}</h3>
      <p id="ra-nuclide-guide-text">${steps[0].text}</p>
    </div>
    <nav class="ra-nuclide-guide-nav" aria-label="Veiledning i nuklidekartet">
      <button type="button" id="ra-nuclide-guide-previous" class="secondary" disabled>Forrige</button>
      <button type="button" id="ra-nuclide-guide-next">Neste</button>
      <span class="ra-nuclide-guide-progress" id="ra-nuclide-guide-progress">1 av ${steps.length}</span>
    </nav>
  </div>
  <iframe class="ra-nuclide-guide-frame" title="Interaktivt nuklidekart med veiledning" src="/data/fysikk2/nuklidekart.html?view=exercise&amp;guide=1&amp;v=20261213-nuklidekart" width="620" height="400" loading="lazy"></iframe>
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

  function syncChart() {
    if (!origin) return;
    frame.contentWindow?.postMessage({type:'onlyfag:nuclide-guide:step',step:steps[index].id},origin);
  }

  function showStep(position) {
    index = position;
    const {id,title:heading,text:body} = steps[index];
    guide.setAttribute('data-guide-step',id);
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
