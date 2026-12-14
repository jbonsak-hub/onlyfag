import {mapDecays, guideReaction} from './decay-lesson.js?v=20261214-nuklideguide';

const steps = [
  {
    id:'axes',
    title:'Én rute = én isotop',
    points:['Oppover øker <strong>antall protoner</strong>.','Mot høyre øker <strong>antall nøytroner</strong>.'],
    paragraphs:['Finn C-12 og C-14 på karbonraden. Begge har seks protoner.'],
    question:'Hvilken isotop har flest nøytroner?',
    choices:['C-12','C-14','Begge har like mange'],
    correct:1,
    explanation:'C-14 ligger to ruter til høyre for C-12 og har to flere nøytroner.',
    hint:'Sammenlign plasseringen langs den vannrette aksen.'
  },
  {
    id:'stable',
    title:'Båndet av stabile kjerner',
    paragraphs:['De <strong>mørkeblå rutene</strong> er stabile kjerner. Sammen danner de et bånd gjennom kartet.'],
    points:['Lette stabile kjerner har ofte omtrent like mange protoner og nøytroner.','Tunge stabile kjerner har flere nøytroner enn protoner.']
  },
  {
    id:'neutron-rich',
    title:'For mange nøytroner',
    paragraphs:['Kjernene i de <strong>grønne rutene</strong> sender vanligvis ut beta minus (β⁻). Datterkjernen ligger én rute opp og én til venstre.','Her blir C-14 til den stabile isotopen N-14.'],
    ...betaQuestion(false)
  },
  {
    id:'neutron-poor',
    title:'For få nøytroner',
    paragraphs:['Kjernene i de <strong>lyseblå rutene</strong> kan sende ut beta pluss (β⁺). Datterkjernen ligger da én rute ned og én til høyre.','Her blir F-18 til den stabile isotopen O-18.'],
    ...betaQuestion(true)
  },
  {
    id:'moves',
    title:'Hvordan flytter kjernen seg?',
    paragraphs:['Start i den grå ruta. Velg en av de merkede rutene for å se hva som endres.']
  },
  {
    id:'decay-explore',
    title:'Se henfall i kartet',
    paragraphs:['Klikk på en isotop i kartet, eller velg en strålingstype. Se kjernereaksjonen under kartet.']
  },
  {
    id:'oxygen-quiz',
    title:'Hva skjer med oksygenisotopene?',
    paragraphs:['Velg en oksygenisotop for å finne den i kartet.']
  }
];

function betaQuestion(plus) {
  return {
    question:'Hva skjer med antallet protoner og nøytroner?',
    choices:['Ett proton mer, ett nøytron mindre','Ett proton mindre, ett nøytron mer','Like mange av begge som før'],
    correct:plus ? 1 : 0,
    explanation:plus
      ? 'Ved beta pluss blir ett proton til et nøytron. Kjernen har fortsatt 18 nukleoner.'
      : 'Ved beta minus blir ett nøytron til et proton. Kjernen har fortsatt 14 nukleoner.',
    hint:'Bruk aksene til å se hva som øker, og hva som minker.'
  };
}

const oxygenTasks = {
  15:{symbol:'N',a:15,correct:'Riktig. O-15 kan sende ut beta pluss og bli til N-15.',
    hint:'O-15 ligger til venstre for det stabile båndet. Ved beta pluss flytter kjernen seg én rute ned og én til høyre.'},
  16:{symbol:'O',a:16,correct:'Riktig. O-16 er stabil og blir værende i samme rute.',
    hint:'Se på fargen til O-16. Hva betyr mørkeblått?'},
  19:{symbol:'F',a:19,correct:'Riktig. O-19 sender ut beta minus og blir til F-19.',
    hint:'O-19 er grønn. Ved beta minus flytter kjernen seg én rute opp og én til venstre.'}
};

const stepMessage = 'onlyfag:nuclide-guide:step';
const exampleMessage = 'onlyfag:nuclide-guide:example';
const pickMessage = 'onlyfag:nuclide-guide:pick';
const markIsotopes = text => text.replace(/\b[A-Z][a-z]?-\d+\b/g,'<span class="isotope">$&</span>');
function stepCopy({paragraphs, points}) {
  return (points ? `<ul>${points.map(point=>`<li>${point}</li>`).join('')}</ul>` : '') +
    (paragraphs ?? []).map(paragraph=>`<p>${markIsotopes(paragraph)}</p>`).join('');
}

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
.topic-page .model.ra-nuclide-guide{display:grid;grid-template-columns:minmax(240px,1fr) minmax(0,1.95fr);align-items:start;gap:14px clamp(16px,2.35cqi,32px);max-width:none;--guide-h:clamp(342px,55svh,445px);container:ra-guide / inline-size}
.ra-nuclide-guide-panel{display:grid;min-width:0;gap:15px}
.ra-nuclide-guide-copy h3{text-wrap:pretty;margin:0 0 9px;font-size:17px;line-height:1.3}
.ra-nuclide-guide-copy :is(p,ul){margin:0;font-size:14px;line-height:1.55}
.ra-nuclide-guide-copy ul{padding-inline-start:1.25em;margin-bottom:8px}
.ra-nuclide-guide-copy li+li,.ra-nuclide-guide-copy p+p{margin-top:5px}
.ra-guide-question[hidden],.ra-guide-oxygen[hidden],.ra-guide-reaction[hidden],.ra-guide-feedback[hidden]{display:none}
.ra-guide-question h4{margin:0 0 7px;font-size:14px;line-height:1.4}
.ra-guide-options{display:grid;gap:5px}
.ra-guide-options button,.ra-guide-isotopes button{
  min-height:36px;padding:6px 10px;border-radius:7px;color:var(--ink);
  background:var(--bg);font-size:13px;line-height:1.3;font-weight:600
}
.ra-guide-options button{text-align:left}
.ra-guide-options button:hover,.ra-guide-isotopes button:hover{border-color:var(--green);background:var(--green-soft)}
.ra-guide-options button[data-result="correct"],.ra-guide-isotopes button[data-solved=true]{border-color:var(--green);color:var(--green);background:var(--green-soft)}
.ra-guide-options button[data-result="wrong"]{border-color:var(--red)}
.ra-guide-isotopes{display:flex;flex-wrap:wrap;gap:6px}
.ra-guide-isotopes button{min-width:64px}
.ra-guide-isotopes button[aria-pressed=true]{background:var(--green);color:var(--surface);border-color:var(--green)}
.ra-guide-isotopes [data-solved=true]::after{content:" ✓"}
.ra-guide-prompt{margin:10px 0 0;font-size:13px;line-height:1.45}
.ra-guide-feedback{margin:8px 0 0;padding:8px 10px;border-radius:7px;background:var(--bg);color:var(--ink);font-size:13px;line-height:1.45}
.ra-guide-feedback[data-result=correct]{background:var(--green-soft);border-left:3px solid var(--green)}
.ra-guide-feedback[data-result=wrong]{border-left:3px solid var(--red)}
.ra-guide-map{min-width:0}
.ra-nuclide-guide[data-guide-step=moves] .ra-guide-map{display:none}
.ra-guide-reaction{min-height:70px;display:grid;align-content:center;justify-items:start;gap:6px;margin-top:8px;padding:9px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg);font-size:13px;line-height:1.4}
.ra-guide-reaction .rd-reaction{font-size:clamp(18px,2.15cqi,25px);padding:1px 0}
.ra-guide-reaction p{margin:0}
.ra-nuclide-guide[data-guide-step=decay-explore]{--guide-h:clamp(280px,48svh,385px)}
.ra-nuclide-guide[data-guide-step=decay-explore] .ra-move-figure{width:min(100%,clamp(182px,29svh,248px))}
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
  .ra-nuclide-guide-panel{gap:11px}
  .ra-nuclide-guide-copy :is(p,ul){font-size:13px}
  .ra-nuclide-guide-nav{max-width:none}
  .ra-nuclide-guide-frame{height:clamp(300px,52svh,365px)}
  .ra-nuclide-guide[data-guide-step=decay-explore] .ra-nuclide-guide-panel{grid-template-columns:minmax(0,1fr) minmax(134px,1.05fr);align-items:start}
  .ra-nuclide-guide[data-guide-step=decay-explore] .ra-nuclide-guide-nav{grid-column:1/-1}
  .ra-nuclide-guide[data-guide-step=decay-explore] .ra-nuclide-guide-frame{height:290px}
}
.ra-move-figure,.ra-move-examples,.ra-nuclide-guide[data-guide-step=moves] .ra-nuclide-guide-frame{display:none}
.ra-nuclide-guide[data-guide-step=moves] :is(.ra-move-figure,.ra-move-examples),.ra-nuclide-guide[data-guide-step=decay-explore] .ra-move-figure{display:grid}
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
 .ra-nuclide-guide[data-guide-step=decay-explore] .ra-move-figure{font-size:11px;gap:3px 4px}
 .ra-nuclide-guide[data-guide-step=decay-explore] .ra-move-grid button{font-size:15px}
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
    <div class="ra-nuclide-guide-copy">
      <h3 id="ra-nuclide-guide-title" tabindex="-1">${steps[0].title}</h3>
      <div id="ra-nuclide-guide-text">${stepCopy(steps[0])}</div>
    </div>
    <div class="ra-guide-question">
      <h4 id="ra-guide-question-prompt">${steps[0].question}</h4>
      <div class="ra-guide-options" role="group" aria-labelledby="ra-guide-question-prompt"></div>
      <p class="ra-guide-feedback" id="ra-guide-option-feedback" role="status" hidden></p>
    </div>
    ${directionGrid}
    <div class="ra-guide-oxygen" hidden>
      <div class="ra-guide-isotopes" role="group" aria-label="Velg en oksygenisotop">
        ${Object.keys(oxygenTasks).map(mass=>`<button type="button" data-oxygen-mass="${mass}" aria-pressed="false">O-${mass}</button>`).join('')}
      </div>
      <p class="ra-guide-prompt" id="ra-guide-oxygen-prompt" aria-live="polite" hidden></p>
      <p class="ra-guide-feedback" id="ra-guide-oxygen-feedback" role="status" hidden></p>
    </div>
  </div>
  <div class="ra-move-examples" role="group" aria-label="Henfall med eksempler">${directions.map(item=>item.example).join('')}</div>
  <div class="ra-guide-map">
    <iframe class="ra-nuclide-guide-frame" title="Interaktivt nuklidekart med veiledning" src="/data/fysikk2/nuklidekart.html?view=exercise&amp;guide=1&amp;v=20261214-nuklideguide" width="620" height="400" loading="lazy"></iframe>
    <div class="ra-guide-reaction" role="status" hidden></div>
  </div>
</div>`;

export function mountNuclideIntro(root) {
  const guide = root.querySelector('.ra-nuclide-guide');
  if (!guide) return ()=>{};
  const find = selector=>guide.querySelector(selector);
  const title = find('#ra-nuclide-guide-title');
  const text = find('#ra-nuclide-guide-text');
  const progress = find('#ra-nuclide-guide-progress');
  const previous = find('#ra-nuclide-guide-previous');
  const next = find('#ra-nuclide-guide-next');
  const frame = find('.ra-nuclide-guide-frame');
  const question = find('.ra-guide-question');
  const prompt = find('#ra-guide-question-prompt');
  const options = find('.ra-guide-options');
  const answerFeedback = find('#ra-guide-option-feedback');
  const oxygen = find('.ra-guide-oxygen');
  const oxygenPrompt = find('#ra-guide-oxygen-prompt');
  const oxygenFeedback = find('#ra-guide-oxygen-feedback');
  const reaction = find('.ra-guide-reaction');
  const view = guide.ownerDocument?.defaultView;
  const origin = view?.location.origin;
  const moveButtons = [...guide.querySelectorAll('[data-move]')];
  const oxygenButtons = [...oxygen.querySelectorAll('button')];
  const answered = new Map();
  let index = 0;
  let mass;
  let example;
  let explorationRequest = 0;

  function highlightMove(id) {
    for (const button of moveButtons) button.setAttribute('aria-pressed',String(button.dataset.move===id));
    for (const arrow of guide.querySelectorAll('[data-path]')) {
      arrow.setAttribute('opacity',!id||arrow.dataset.path===id?'1':'.46');
    }
  }

  function send(message) {
    if (origin) frame.contentWindow?.postMessage(message,origin);
  }

  function syncChart() {
    const step = steps[index].id;
    if (step==='moves') return;
    send({type:stepMessage,step,mass});
    if (step==='decay-explore' && example) {
      send({type:exampleMessage,mode:example,request:explorationRequest});
    }
  }

  function feedback(node, kind, message) {
    node.hidden = !message;
    node.setAttribute('data-result',kind);
    node.textContent = message;
  }

  function renderQuestion(step) {
    question.hidden = !step.question;
    if (!step.question) return;
    const choice = answered.get(step.id);
    prompt.textContent = step.question;
    options.innerHTML = step.choices.map((label,i)=>`<button type="button" data-guide-choice="${i}" aria-pressed="${i===choice}">${label}</button>`).join('');
    feedback(answerFeedback,'','');
    if (choice!==undefined) checkChoice(choice);
  }

  function checkChoice(choice) {
    const step = steps[index];
    answered.set(step.id,choice);
    const correct = choice===step.correct;
    for (const button of options.querySelectorAll('button')) {
      const chosen = Number(button.dataset.guideChoice)===choice;
      button.setAttribute('aria-pressed',String(chosen));
      button.setAttribute('data-result', chosen ? (correct?'correct':'wrong') : '');
    }
    feedback(answerFeedback,correct?'correct':'wrong',correct?'Riktig. '+step.explanation:'Prøv igjen. '+step.hint);
  }

  function chooseOxygen(value) {
    mass = value;
    for (const button of oxygenButtons) button.setAttribute('aria-pressed',String(Number(button.dataset.oxygenMass)===mass));
    oxygenPrompt.hidden = false;
    oxygenPrompt.innerHTML = `<strong>O-${mass}</strong><br>Klikk på kjernen den omdannes til. Velg samme rute hvis du mener den er stabil.`;
    feedback(oxygenFeedback,'','');
    syncChart();
  }

  function showStep(position, focusTitle=false) {
    index = position;
    const step = steps[index];
    guide.setAttribute('data-guide-step',step.id);
    title.textContent = step.title;
    text.innerHTML = stepCopy(step);
    progress.textContent = `${index+1} av ${steps.length}`;
    previous.disabled = index===0;
    next.disabled = index===steps.length-1;
    renderQuestion(step);
    oxygen.hidden = step.id!=='oxygen-quiz';
    reaction.hidden = step.id!=='decay-explore';
    if (step.id==='moves') highlightMove('beta-');
    if (step.id==='decay-explore') {
      example = undefined;
      highlightMove(null);
      reaction.textContent = 'Velg en isotop for å se kjernereaksjonen.';
    }
    if (step.id==='oxygen-quiz' && mass) chooseOxygen(mass);
    else syncChart();
    if (focusTitle) title.focus({preventScroll:true});
  }

  function receive(event) {
    if (event.origin!==origin || event.source!==frame.contentWindow) return;
    const pick = event.data;
    if (pick?.type!==pickMessage || pick.step!==steps[index].id) return;
    if (pick.step==='oxygen-quiz' && mass && pick.mass===mass) {
      const task = oxygenTasks[mass];
      const correct = pick.nuclide?.a===task.a && pick.nuclide?.symbol===task.symbol;
      if (correct) {
        oxygenButtons.find(button=>Number(button.dataset.oxygenMass)===mass)?.setAttribute('data-solved','true');
      }
      feedback(oxygenFeedback,correct?'correct':'wrong',correct?task.correct:'Prøv igjen. '+task.hint);
    }
    if (pick.step==='decay-explore') {
      if (pick.request!==undefined && pick.request!==explorationRequest) return;
      const rendered = guideReaction(pick);
      if (!rendered) return;
      example = undefined;
      highlightMove(pick.mode);
      reaction.innerHTML = rendered;
    }
  }

  options.addEventListener('click',event=>{
    const button = event.target.closest('[data-guide-choice]');
    if (button) checkChoice(Number(button.dataset.guideChoice));
  });
  for (const button of moveButtons) button.addEventListener('click',()=>{
    const mode = button.dataset.move;
    highlightMove(mode);
    if (steps[index].id==='decay-explore') {
      example = mode;
      explorationRequest++;
      send({type:exampleMessage,mode,request:explorationRequest});
    }
  });
  for (const button of oxygenButtons) button.addEventListener('click',()=>chooseOxygen(Number(button.dataset.oxygenMass)));
  previous.addEventListener('click',()=>{if (index>0) showStep(index-1,true);});
  next.addEventListener('click',()=>{if (index<steps.length-1) showStep(index+1,true);});
  frame.addEventListener('load',syncChart);
  view?.addEventListener('message',receive);
  showStep(0);
  return ()=>view?.removeEventListener('message',receive);
}
