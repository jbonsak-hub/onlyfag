const steps = [
  {
    id:'axes',
    title:'Én rute, én kjerne',
    text:'Les antall protoner <strong>Z</strong> oppover og antall nøytroner <strong>N</strong> mot høyre. Trykk på C-12 og C-14. Begge har seks protoner. Hvilken rute har flest nøytroner?'
  },
  {
    id:'stable',
    title:'Båndet av stabile kjerner',
    text:'De <strong>mørkeblå rutene</strong> er stabile. Blant de lette kjernene ligger de nær linja der N = Z. Når du følger båndet oppover, ser du at tyngre stabile kjerner gjerne har flere nøytroner enn protoner.'
  },
  {
    id:'beta-minus',
    title:'Nøytronrik kjerne og β⁻',
    text:'Den grønne C-14-ruta ligger til høyre for de stabile karbonisotopene. Ved <strong>beta minus</strong> blir et nøytron til et proton. Følg pila én rute opp og én til venstre til N-14. Summen av protoner og nøytroner er fortsatt 14.'
  },
  {
    id:'beta-plus',
    title:'Nøytronfattig kjerne og β⁺',
    text:'F-18 ligger til venstre for stabile F-19 og har ett nøytron mindre. Lyseblått brukes både for <strong>beta pluss</strong> og <strong>elektroninnfangning</strong>. Kjernen sender ut et positron eller fanger et elektron fra atomet. I begge tilfeller blir ett proton til ett nøytron. Følg pila én rute ned og én til høyre til O-18.'
  },
  {
    id:'explore',
    title:'Utforsk kartet',
    text:'Søk etter Ra-226 og se på den gule ruta. <strong>Gult betyr alfahenfall.</strong> Ra-226 sender ut en alfapartikkel og blir til Rn-222. Åpne <strong>Henfallstype</strong> for de andre fargene, eller zoom med <strong>+</strong> og <strong>−</strong> for å se nærmere.'
  }
];

const styles = `<style>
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
  <iframe class="ra-nuclide-guide-frame" title="Interaktivt nuklidekart med veiledning" src="/data/fysikk2/nuklidekart.html?view=exercise&amp;guide=1&amp;v=20261211-nuklideveiledning" width="620" height="400" loading="lazy"></iframe>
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
