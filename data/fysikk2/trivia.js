import {sequence, triviaCategoryLabels, triviaQuestionCounts} from './trivia-v1.js';
const get=id=>document.getElementById(id);
let challenge=null, lastRun=null;
const triviaState = {
  selected:[], score:0, startedAt:0, endedAt:0, timerId:null, nextId:null,
  question:null, seed:0, next:null, answers:"", active:false, locked:false, chosen:null
};

function formatTriviaTime(seconds){
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const remainder = total % 60;
  return String(minutes).padStart(2,'0') + ':' + String(remainder).padStart(2,'0');
}

function triviaElapsed(){
  if(!triviaState.startedAt) return 0;
  const end = triviaState.endedAt || performance.now();
  return (end - triviaState.startedAt) / 1000;
}

function updateTriviaTimer(){
  const timer = document.getElementById('trivia-timer');
  if(timer) timer.textContent = formatTriviaTime(triviaElapsed());
}

function showTriviaScreen(screenId){
  const inLibrary=['trivia-chooser','trivia-start-screen','trivia-periodic-chooser'].includes(screenId);
  document.getElementById('trivia-library').hidden=!inLibrary;
  document.querySelectorAll('#trivia-chooser [aria-controls]').forEach(link=>{
    link.setAttribute('aria-expanded',String(link.getAttribute('aria-controls')===screenId));
  });
  document.querySelectorAll('#trivia-quiz .trivia-screen').forEach(screen => screen.hidden = screen.id !== screenId);
  if(screenId!=='trivia-linked-screen')closeLinkedTrivia();
}

let linkedFrame=null;
function closeLinkedTrivia(){
  if(linkedFrame)linkedFrame.remove();
  linkedFrame=null;
  document.body.classList.remove('trivia-tool-view');
}
function openLinkedTrivia(link){
  stopTriviaRuntime();
  if(linkedFrame?.getAttribute('src')===link.dataset.quizSrc)return;
  closeLinkedTrivia();
  document.body.classList.add('trivia-tool-view');
  showTriviaScreen('trivia-linked-screen');
  linkedFrame=document.createElement('iframe');
  linkedFrame.title=document.getElementById(link.getAttribute('aria-labelledby')).textContent;
  linkedFrame.src=link.dataset.quizSrc;
  document.getElementById('trivia-frame-mount').append(linkedFrame);
}
function stopTriviaRuntime(){
  if(triviaState.timerId) clearInterval(triviaState.timerId);
  if(triviaState.nextId) clearTimeout(triviaState.nextId);
  triviaState.timerId = null;
  triviaState.nextId = null;
  triviaState.active = false;
  triviaState.locked = false;
}

function updateTriviaSelection(){
  const checked = Array.from(document.querySelectorAll('#trivia-start-screen input[type="checkbox"]:checked'));
  const status = document.getElementById('trivia-selection-status');
  const startButton = document.getElementById('trivia-start-button');
  const questionCount = checked.reduce((sum,input) => sum + triviaQuestionCounts[input.value],0);
  const categoryCount = Object.keys(triviaQuestionCounts).length;
  if(status) status.textContent = checked.length
    ? checked.length + ' av ' + categoryCount + ' kategorier valgt · ' + questionCount + ' spørsmål'
    : 'Velg minst én kategori.';
  if(startButton) startButton.disabled = checked.length === 0;
}

function setAllTriviaCategories(checked){
  document.querySelectorAll('#trivia-start-screen input[type="checkbox"]').forEach(input => input.checked = checked);
  updateTriviaSelection();
}

function showTriviaStart(){
  if(window.physicsChallenge())history.replaceState(history.state,'','#trivia-quiz/fysikktrivia');
  challenge=null;
  stopTriviaRuntime();
  triviaState.question = null;
  triviaState.startedAt = 0;
  triviaState.endedAt = 0;
  showTriviaScreen('trivia-start-screen');
  updateTriviaSelection();
}

function openTriviaQuiz(){
  if(location.hash!=='#trivia-quiz')location.hash='trivia-quiz';
  else showPhysicsRoute();
}

function startTriviaQuiz(){
  const selected = challenge?.selected || Array.from(document.querySelectorAll('#trivia-start-screen input[type="checkbox"]:checked')).map(input => input.value);
  if(!selected.length){
    updateTriviaSelection();
    return;
  }
  stopTriviaRuntime();
  triviaState.selected = selected;
  triviaState.score = 0;
  triviaState.startedAt = performance.now();
  triviaState.endedAt = 0;
  triviaState.question = null;
  lastRun=null;
  triviaState.seed=challenge?.seed ?? crypto.getRandomValues(new Uint32Array(1))[0];
  triviaState.next=sequence(selected,triviaState.seed);
  triviaState.answers='';
  triviaState.active = true;
  triviaState.locked = false;
  triviaState.chosen = null;
  showTriviaScreen('trivia-play-screen');
  updateTriviaTimer();
  triviaState.timerId = setInterval(updateTriviaTimer, 250);
  renderTriviaQuestion();
}

function renderTriviaQuestion(){
  if(!triviaState.active) return;
  const question = triviaState.next();
  triviaState.question = question;
  triviaState.chosen = null;
  triviaState.locked = false;
  document.getElementById('trivia-streak').textContent = triviaState.score + (triviaState.score === 1 ? ' riktig' : ' riktige');
  document.getElementById('trivia-question-type').textContent = triviaCategoryLabels[question.category];
  document.getElementById('trivia-prompt').innerHTML = question.prompt;
  const options = document.getElementById('trivia-options');
  options.replaceChildren();
  question.options.forEach((option, index) => {
    const button = document.createElement('button');
    button.className = 'trivia-option';
    if(question.category === 'greek' && /^[\u0370-\u03FF\s]+$/u.test(option)) button.classList.add('greek-symbol');
    button.type = 'button';
    button.dataset.index = String(index);
    button.innerHTML = option;
    button.addEventListener('click', () => submitTriviaAnswer(index));
    options.appendChild(button);
  });
  const first = options.querySelector('button');
  if(first) first.focus({preventScroll:true});
  if(window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([document.getElementById('trivia-play-screen')]).catch(() => {});
}

function submitTriviaAnswer(index){
  if(!triviaState.active || triviaState.locked || !triviaState.question) return;
  const question = triviaState.question;
  const chosen = question.options[index];
  triviaState.locked = true;
  triviaState.chosen = chosen;
  triviaState.answers+=String(index);
  const buttons = Array.from(document.querySelectorAll('#trivia-options .trivia-option'));
  buttons.forEach(button => button.disabled = true);
  const correctIndex = question.options.indexOf(question.answer);

  if(chosen === question.answer){
    triviaState.score += 1;
    if(buttons[index]) buttons[index].classList.add('correct');
    document.getElementById('trivia-streak').textContent = triviaState.score + (triviaState.score === 1 ? ' riktig' : ' riktige');
    triviaState.nextId = setTimeout(renderTriviaQuestion, 420);
    return;
  }

  triviaState.endedAt = performance.now();
  if(buttons[index]) buttons[index].classList.add('wrong');
  if(buttons[correctIndex]) buttons[correctIndex].classList.add('correct');
  triviaState.nextId = setTimeout(() => finishTriviaQuiz('wrong'), 850);
}

function abortTriviaQuiz(){
  if(triviaState.locked && triviaState.chosen!==triviaState.question?.answer)return;
  if(!triviaState.active){
    showTriviaStart();
    return;
  }
  triviaState.endedAt = performance.now();
  finishTriviaQuiz('aborted');
}

function finishTriviaQuiz(reason){
  const question = triviaState.question;
  const chosen = triviaState.chosen;
  const elapsed = triviaElapsed();
  stopTriviaRuntime();
  document.getElementById('trivia-result-reason').textContent = reason === 'wrong' ? 'Feil svar.' : 'Quizen ble avbrutt.';
  document.getElementById('trivia-final-score').textContent = triviaState.score.toLocaleString('nb-NO');
  document.getElementById('trivia-final-time').textContent = formatTriviaTime(elapsed);

  const summary = document.getElementById('trivia-answer-summary');
  if(reason === 'wrong' && question){
    summary.hidden = false;
    summary.innerHTML = '<strong>Spørsmål:</strong> ' + question.prompt + '<br><strong>Ditt svar:</strong> ' + chosen + '<br><strong>Riktig svar:</strong> ' + question.answer;
  } else {
    summary.hidden = true;
    summary.replaceChildren();
  }
  showComparison();
  showTriviaScreen('trivia-result-screen');
  if(window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([document.getElementById('trivia-result-screen')]).catch(() => {});
}

function restartTriviaQuiz(){
  startTriviaQuiz();
}

document.querySelectorAll('#trivia-start-screen input[type="checkbox"]').forEach(input => {
  const count = triviaQuestionCounts[input.value];
  const labelCount = document.createElement('span');
  labelCount.className = 'trivia-category-count';
  labelCount.textContent = count;
  labelCount.setAttribute('aria-hidden','true');
  input.setAttribute('aria-description',count + ' spørsmål');
  input.closest('label').append(labelCount);
  input.addEventListener('change', updateTriviaSelection);
});
document.addEventListener('keydown', event => {
  if(!document.getElementById('trivia-quiz').classList.contains('active') || document.getElementById('trivia-play-screen').hidden || event.altKey || event.ctrlKey || event.metaKey) return;
  if(['1','2','3','4'].includes(event.key)) submitTriviaAnswer(Number(event.key) - 1);
});
updateTriviaSelection();

const endpoint=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'/physics-trivia':'https://onlyfag-geography-scores.jack-bonsak.workers.dev/physics-trivia';
const challengeCode=code=>/^F[23456789A-HJ-NP-Z]{5}$/.test(code);
const score=n=>n+' '+(n===1?'riktig':'riktige')+' på rad';
async function loadChallenge(path,body){
  const response=await fetch(endpoint+'/'+path,{
    method:body?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(16000),
    ...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
  });
  if(!response.ok)throw Object.assign(Error('challenge'),{status:response.status});
  const data=await response.json();
  if(!challengeCode(data.code)||data.version!==1||!Array.isArray(data.selected)||!data.selected.length||
     !data.selected.every(k=>Object.hasOwn(triviaCategoryLabels,k))||!Number.isInteger(data.seed)||
     !Number.isInteger(data.target)||!Number.isInteger(data.original))throw Error('challenge');
  return data;
}

async function showTriviaChallenge(code){
  stopTriviaRuntime();
  challenge=null;
  const panel=get('trivia-challenge-screen');
  panel.innerHTML='<p class="match-tag">Fysikktrivia · Utfordring</p><h2>Henter utfordringen …</h2>';
  showTriviaScreen(panel.id);
  const current=()=>window.physicsChallenge()===code && !panel.hidden;
  try{
    const data=await loadChallenge(code);
    if(!current())return;
    challenge=data;
    panel.innerHTML='<p class="match-tag">Fysikktrivia · '+code+'</p>'+
      '<h2>Klarer du flere?</h2><div class="match-record"><strong>'+data.target+'</strong><span>'+(data.target===1?'riktig svar på rad':'riktige svar på rad')+'</span></div>'+
      '<p>Du får de samme spørsmålene og svaralternativene i samme rekkefølge. Første feil avslutter runden.</p>'+
      '<div class="match-categories"></div>'+
      '<button type="button" class="trivia-primary">Start utfordringen →</button>';
    panel.querySelector('.match-categories').textContent=data.selected.length===Object.keys(triviaCategoryLabels).length?
      'Alle kategorier':data.selected.map(k=>triviaCategoryLabels[k]).join(' · ');
    panel.querySelector('button').onclick=startTriviaQuiz;
  }catch(error){
    if(!current())return;
    panel.querySelector('h2').textContent=error.status===404?'Fant ikke utfordringen':'Fikk ikke hentet utfordringen';
    const retry=document.createElement('button');
    retry.className='trivia-primary';
    retry.textContent='Prøv igjen';
    retry.onclick=()=>showTriviaChallenge(code);
    panel.append(retry);
  }
  const change=document.createElement('button');
  change.type='button';
  change.className='trivia-text-button match-reset';
  change.textContent='Velg kategorier selv';
  change.onclick=showTriviaStart;
  panel.append(change);
}

const invite=get('trivia-invite'),share=get('trivia-share'),card=get('trivia-share-card');
const info=get('trivia-share-info'),retry=get('trivia-resend'),copy=get('trivia-copy');
function showComparison(){
  get('trivia-result-screen').querySelector('.trivia-result-label').textContent=triviaState.score===1?'riktig svar på rad':'riktige svar på rad';
  const result=get('trivia-comparison'),{answers,seed,selected,score:points}=triviaState;
  const beat=challenge && points>challenge.target;
  result.hidden=!challenge;
  if(challenge){
    const delta=points-challenge.target;
    result.innerHTML='<strong>'+(beat?'Ny rekord!':delta===0?'Uavgjort!':'Du var '+(-delta)+' unna å tangere rekorden.')+'</strong>'+
      '<span>Spilleren som utfordret deg, fikk '+score(challenge.target)+'.</span>'+
      (challenge.original!==challenge.target?'<span>Den første spilleren fikk '+score(challenge.original)+'.</span>':'');
  }
  invite.hidden=!answers.length||!!(challenge&&!beat);
  invite.querySelector('span').textContent=challenge?'Send utfordringen videre':'Utfordre noen';
  lastRun=invite.hidden?null:{
    points, link:null,
    body:{version:1,answers,...(challenge?{parent:challenge.code}:{selected,seed})}
  };
}

async function drawQR(link){
  const {default:QR}=await import('../../geokampen/qr.js');
  const qr=new QR(0,0);
  qr.addData(link);
  qr.make();
  const n=qr.getModuleCount();
  let path='';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))path+='M'+x+' '+y+'h1v1h-1z';
  return '<svg role="img" aria-label="QR-kode til utfordringen" viewBox="-4 -4 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><path fill="#172e2f" d="'+path+'"/></svg>';
}
async function shareRun(){
  const run=lastRun;
  if(!run)return;
  if(!share.open)share.showModal();
  get('trivia-share-prompt').textContent='Del lenken eller QR-koden. Den som spiller, får akkurat samme quiz med spørsmål og svaralternativer i samme rekkefølge. Målet er å slå '+score(run.points)+'.';
  card.hidden=true;
  retry.hidden=true;
  info.textContent='Lager lenke …';
  copy.textContent='Kopier lenke';
  let markup='';
  try{
    if(!run.link){
      const saved=await (run.pending??=loadChallenge('create',run.body));
      if(saved.target!==run.points)throw Error('score');
      run.link='https://onlyfag.no/'+saved.code;
    }
    try{markup=await drawQR(run.link)}catch{} // A working URL remains usable if QR loading fails.
    if(run!==lastRun || !share.open)return;
    const link=get('trivia-link');
    link.textContent=run.link.slice(8);
    link.href=run.link;
    get('trivia-qr').innerHTML=markup;
    card.hidden=false;
    info.textContent=markup?'':'Kunne ikke vise QR-koden. Du kan dele lenken.';
  }catch(error){
    run.pending=null;
    if(run!==lastRun)return;
    info.textContent=error.status===429?'Mange lager utfordringer nå. Vent litt og prøv igjen.':'Fikk ikke opprettet lenken.';
    retry.hidden=false;
  }
}
invite.onclick=retry.onclick=shareRun;
copy.onclick=async()=>{
  const link=get('trivia-link');
  try{
    await navigator.clipboard.writeText(link.href);
    copy.textContent='Lenken er kopiert';
  }catch{
    const selection=window.getSelection();
    const range=document.createRange();
    range.selectNodeContents(link);
    selection.removeAllRanges();
    selection.addRange(range);
    info.textContent='Kopier den markerte lenken.';
  }
};

Object.assign(window,{openTriviaQuiz,stopTriviaRuntime,closeLinkedTrivia,openLinkedTrivia,showTriviaScreen,
  showTriviaStart,showTriviaChallenge,startTriviaQuiz,setAllTriviaCategories,abortTriviaQuiz,restartTriviaQuiz});
