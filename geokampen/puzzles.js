// Reuse the three Kartlaboratorium games. The special quiz parameter
// suppresses standalone random rounds, mobile streaks and remote trade lookup.
// Each frame has isolated listeners; only the original static assets are cached.
const labels = {globle:'Globle',tradle:'Tradle',travle:'Travle'};
const css = new URL('./puzzles.css',import.meta.url);
function ready(node, signal) {
  return new Promise((resolve,reject)=>{
    let timer;
    function finish(event) {
      clearTimeout(timer);
      node.onload = node.onerror = null;
      signal?.removeEventListener('abort',finish);
      if (event?.type==='load' || signal?.aborted) resolve();
      else reject(Error('Kunne ikke hente kartet. Prøv igjen.'));
    }
    signal?.addEventListener('abort',finish,{once:true});
    timer=setTimeout(finish,15000);
    node.onload=node.onerror=finish;
  });
}
// Load a single upcoming game in its final DOM position. Moving an iframe
// between parents reloads the document and discards the warmed assets.
const prepared=new WeakMap();
async function loadFrame(root,signal){
  const frame=document.createElement('iframe');
  frame.title='Kartspill';
  frame.className='monster-puzzle';
  frame.style.cssText='display:block;width:100%;border:0;visibility:hidden;height:clamp(424px,calc(100svh - 245px),610px)';
  const loaded=ready(frame,signal);
  frame.src='/assets/geography/maplab.html?quiz=monsterquiz';
  root.append(frame);
  await loaded;
  if(signal?.aborted) return;
  const w=frame.contentWindow, d=frame.contentDocument;
  if(!w?.state) throw Error('Kunne ikke åpne kartspillet.');
  const link=d.createElement('link');
  link.rel='stylesheet';
  link.href=css.href;
  const styled=ready(link,signal);
  d.head.append(link);
  await styled;
  if(signal?.aborted) return;
  return {frame,w,d};
}
export function warmPuzzle(root){
  prepared.set(root,loadFrame(root).catch(()=>{root.replaceChildren();return null}));
}
export async function render(ctx) {
  const {root,mode,signal,question:q} = ctx;
  const loading=document.createElement('div');
  loading.textContent='Henter '+labels[mode]+' …';
  loading.style.cssText='text-align:center;padding:1rem;color:var(--muted)';
  root.prepend(loading);
  const warm=await prepared.get(root);
  if(signal.aborted)return;
  const loaded=warm || await loadFrame(root,signal);
  if(signal.aborted)return;
  const {frame,w,d}=loaded;
  frame.title=labels[mode]+' · Geokampen';
  if(!d.getElementById(mode))throw Error('Kunne ikke åpne '+labels[mode]+'.');
  // Land names are Norwegian for everyone.
  // A saved language setting for the standalone games remains untouched.
  if(w.QuizLanguage?.language==='en') w.QuizLanguage.setLanguage('no',false);
  const el=id=>d.getElementById(id);
  const section=el(mode);
  const input=el(mode+'Guess');
  const current=w.state[mode];
  d.body.classList.remove('dark');
  d.body.classList.add('competition');
  d.querySelectorAll('.module').forEach(node=>node.classList.toggle('active',node===section));
  d.querySelectorAll('.sidebar, .footer-note, #globleStartRandom, #globleNew, #globleReveal, #travleNew, .travle-hints-section, #tradleNew').forEach(node=>{
    node.inert=true;
    node.hidden=true;
  });
  input.setAttribute('enterkeyhint','go');
  input.setAttribute('spellcheck','false');
  input.setAttribute('autocorrect','off');
  input.setAttribute('aria-label','Land');
  input.placeholder='Skriv et land …';
  const description = section.querySelector('aside p');
  const history=[];
  let sent=false;
  const answer=()=> {
    if(sent || signal?.aborted) return;
    sent=true;
    section.inert=true;
    ctx.submit(history.slice());
  };
  const record=(value,done,replay)=>{
    history.push(value);
    if (!replay) ctx.save(history.slice());
    if (done && !replay) answer();
  };

  function wireCountryGame() {
    const isGlobe=mode==='globle', isTrade=mode==='tradle';
    const fn='submit'+labels[mode]+'Guess', original=w[fn];
    if (isGlobe) {
      current.started=true;
      current.target=w.worldFeatures[q.index];
      el('globlePlayControls').hidden=false;
      description.textContent='Startlandet er gitt. Følg pilene og avstanden. Du har åtte forsøk og mister 12 poeng per feil.';
      input.value=w.NO_COUNTRY[q.first];
      original();
      w.drawGloble();
    } else if (isTrade) {
      current.target=w.TRADLE_DATA[q.index];
      description.textContent='Finn landet ut fra vareeksporten. Du har seks forsøk og mister 15 poeng per feil.';
      // Some slices are too small to label on touchscreens.
      const list=d.createElement('details');
      list.className='trade-list';
      const heading=d.createElement('summary');
      heading.textContent='Vis alle varegrupper';
      list.append(heading);
      for (const item of w.tradleItems(current.target).items) {
        const row=d.createElement('div'), value=d.createElement('strong');
        value.textContent=item.share.toFixed(1).replace('.',',')+' %';
        row.append(item.name,value);
        list.append(row);
      }
      description.after(list);
      w.drawTradle();
      w.renderTradleHistory();
    } else {
      Object.assign(current,{start:q.start,end:q.end,max:q.max,optimal:q.optimal});
      description.textContent='Finn landene mellom start og mål i valgfri rekkefølge. Hvert ekstra forsøk koster 12 poeng.';
      w.renderTravle();
      w.drawTravle();
    }
    function counter() {
      if (isGlobe) el('globleCount').textContent=history.length+' / '+q.max+' forsøk';
    }
    function guess(replay) {
      if (sent || current.solved || signal?.aborted) return;
      if (!input.value.trim()) {
        el(mode+'Feedback').textContent='Velg et land i lista.';
        input.focus();
        return;
      }
      const before=current.guesses.length;
      original();
      if(current.guesses.length===before) return;
      const move=isGlobe ? current.guesses[0].feature.properties.name :
        isTrade ? current.guesses[0].profile.country : current.guesses.at(-1).name;
      if(isGlobe && current.solved) el('globleFeedback').textContent='Riktig! '+w.NO_COUNTRY[move]+' på '+(history.length+1)+' forsøk.';
      if(isGlobe && history.length+1===q.max && !current.solved) {
        current.solved=true;
        el('globleFeedback').textContent='Ingen flere forsøk.';
      }
      record(move,current.solved,replay);
      counter();
    }
    // Existing Enter handlers look up these functions on the frame's window.
    w[fn]=el(mode+'Submit').onclick=()=>guess(false);
    counter();
    for (const n of Array.isArray(ctx.draft)?ctx.draft:[]) {
      input.value=isTrade?n:w.NO_COUNTRY[n];
      guess(true);
    }
    if (current.solved) answer();
  }

  const narrow=w.matchMedia('(max-width:700px)');
  const resize=()=>{
    if(signal?.aborted || !frame.isConnected) return;
    const size=narrow.matches?Math.ceil(section.getBoundingClientRect().height)+'px':'clamp(424px,calc(100svh - 245px),610px)';
    if (frame.style.height!==size) frame.style.height=size;
  };
  loading.remove();
  wireCountryGame();
  const observer=new w.ResizeObserver(()=>requestAnimationFrame(resize));
  observer.observe(section);
  signal?.addEventListener('abort',()=>observer.disconnect(),{once:true});
  resize();
  frame.style.visibility='visible';
  if(!narrow.matches && !sent) input.focus({preventScroll:true});
  return result=>{
    section.inert=true;
    if(mode==='globle' && !result.points) {
      current.solved=true;
      w.closeGlobleCountryMenu();
      w.rotateGlobleToFeature(current.target,450);
    } else if(mode==='tradle') {
      w.closeTradleHelpGlobe();
      current.solved=true;
      w.drawTradle();
    } else if(mode==='travle' && !result.points) {
      w.closeTravleCountryMenu();
      current.hintNames=w.travleShortestPath(q.start,q.end).slice(1,-1);
      current.pan=[0,0];
      current.zoom=1;
      w.drawTravle();
    }
  };
}
