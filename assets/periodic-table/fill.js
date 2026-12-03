import {elements, matchElementName, hasLongerElementName} from './elements.js';

const byId = id => document.getElementById(id);
const compact = matchMedia('(max-width:740px), (max-height:480px)');
const embedded = window.parent !== window;
const storeKey = 'onlyfag-periodic-fill-round-v1';
const scoreKey = 'onlyfag-periodic-fill-top5-v1';
const input = byId('answer'), board = byId('board'), scroller = byId('board-scroll');
const feedback = byId('feedback'), tooltip = byId('cell-label');
const clock = byId('round-time'), leaderboardDialog = byId('leaderboard-dialog');
const measure = document.createElement('canvas').getContext('2d');
if (measure) measure.font='500 100px Arial, sans-serif';
const cells = new Map(), byNumber = new Map(elements.map(e => [e.z,e]));
let found = new Set(), selected = null, tipTimer, large = false;
let startedAt = 0, endedAt = 0, clockInterval, legacyProgress = false;
let scores = [];

function gridItem(text, cls, row, col, span=1) {
  const item=document.createElement('div');
  item.className=cls; item.textContent=text;
  item.style.gridRow=String(row);
  item.style.gridColumn=(col+1)+' / span '+span;
  board.append(item);
  return item;
}

for (let group=1; group<=18; group++) gridItem(String(group),'axis',1,group);
for (let period=1; period<=7; period++) gridItem(String(period),'axis',period+1,0);
for (const [first,last,row] of [[57,71,7],[89,103,8]]) {
  const range=gridItem('','range-cell',row,3);
  const start=document.createElement('span'),end=document.createElement('span');
  start.textContent=first+'–';end.textContent=last;range.append(start,end);
}
for (const element of elements) {
  const cell=gridItem('','tile',element.row,element.col);
  cell.dataset.z=element.z; cell.dataset.family=element.category;
  const number=document.createElement('span'); number.className='z';number.textContent=element.z;
  cell.append(number);
  cells.set(element.z,cell);
}

function paintCell(element,solved) {
  const cell=cells.get(element.z),name=element.name;
  cell.classList.toggle('found',solved);
  if (!solved) {
    cell.querySelector('.symbol')?.remove();
    cell.querySelector('.element-name')?.remove();
    cell.removeAttribute('tabindex'); cell.removeAttribute('title');
    cell.setAttribute('role','img');
    cell.setAttribute('aria-label','Atomnummer '+element.z);
    return;
  }
  let symbol=cell.querySelector('.symbol'), title=cell.querySelector('.element-name');
  if (!symbol) {
    symbol=document.createElement('strong');symbol.className='symbol';
    title=document.createElement('span');title.className='element-name';
    cell.append(symbol,title);
  }
  symbol.textContent=element.symbol; title.textContent=name;
  if (measure) title.style.setProperty('--word-em',(measure.measureText(name).width/100+.06).toFixed(3));
  const full=element.z+' · '+element.symbol+' · '+name;
  cell.title=full; cell.setAttribute('role','button');cell.setAttribute('aria-label',full);
  cell.tabIndex=-1;
}

function readRound(value) {
  const round=JSON.parse(value||'null');
  const numbers=Array.isArray(round)?round:round?.found;
  found=new Set(Array.isArray(numbers)?numbers.filter(z=>byNumber.has(z)):[]);
  startedAt=Number.isFinite(round?.startedAt)&&round.startedAt>0?round.startedAt:0;
  endedAt=startedAt&&Number.isFinite(round?.endedAt)&&round.endedAt>=startedAt?round.endedAt:0;
  legacyProgress=Boolean(round?.legacyProgress)||Boolean(found.size&&!startedAt);
}
function restore() {
  try {readRound(sessionStorage.getItem(storeKey));} catch {}
}
function save() {
  try {sessionStorage.setItem(storeKey,JSON.stringify({found:[...found],startedAt,endedAt,legacyProgress}));} catch {}
}
function elapsedTime() {
  return startedAt?Math.max(0,(endedAt||Date.now())-startedAt):0;
}
function formatTime(milliseconds) {
  const seconds=Math.floor(milliseconds/1000);
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function updateClock() {
  const elapsed=elapsedTime();
  clock.textContent=formatTime(elapsed);
  clock.dateTime='PT'+Math.floor(elapsed/1000)+'S';
}
function syncClock() {
  clearInterval(clockInterval);
  updateClock();
  if(startedAt&&!endedAt) clockInterval=setInterval(updateClock,250);
}
function startClock() {
  if(startedAt||input.disabled||!input.value.trim()) return;
  startedAt=Date.now();
  save();
  syncClock();
}
function topFive(entries) {
  if(!Array.isArray(entries)) return [];
  return entries.filter(entry=>Number.isInteger(entry?.count)&&entry.count>0&&entry.count<=elements.length&&
    Number.isFinite(entry.time)&&entry.time>=0)
    .sort((a,b)=>b.count-a.count||a.time-b.time).slice(0,5);
}
function restoreScores() {
  try {scores=topFive(JSON.parse(localStorage.getItem(scoreKey)));} catch {}
}
function finishRound() {
  if(!startedAt||endedAt) return;
  endedAt=Math.max(startedAt,Date.now());
  syncClock();
  if(legacyProgress||!found.size) return;
  restoreScores();
  scores=topFive([...scores,{count:found.size,time:elapsedTime()}]);
  try {localStorage.setItem(scoreKey,JSON.stringify(scores));} catch {}
}
function renderScores() {
  byId('leaderboard-empty').hidden=scores.length>0;
  byId('leaderboard-table').hidden=scores.length===0;
  const rows=scores.map(({count,time},index)=>{
    const row=document.createElement('tr');
    for(const text of [index+1,count+' / '+elements.length,formatTime(time)]) row.insertCell().textContent=text;
    return row;
  });
  byId('leaderboard-results').replaceChildren(...rows);
}
function message(text,tone='') {
  feedback.textContent=text;feedback.dataset.tone=tone;
}
function refreshProgress() {
  byId('found-count').textContent=found.size;
  byId('progress').value=found.size;
  const done=found.size===elements.length;
  input.disabled=done;byId('submit').disabled=done;byId('restart').disabled=!found.size;
  if (done) message('Alle 118 grunnstoffene er på plass!','correct');
}
function hideTip() {
  clearTimeout(tipTimer); tooltip.hidden=true;
}
function showTip(element) {
  hideTip();
  const cell=cells.get(element.z), anchor=cell.getBoundingClientRect(), shell=tooltip.parentElement.getBoundingClientRect();
  tooltip.textContent=element.symbol+' · '+element.name; tooltip.hidden=false;
  const width=tooltip.offsetWidth, height=tooltip.offsetHeight;
  const x=Math.max(3,Math.min(shell.width-width-3,anchor.x-shell.x+(anchor.width-width)/2));
  const y=anchor.top-shell.top>height+4?anchor.top-shell.top-height-3:anchor.bottom-shell.top+3;
  tooltip.style.left=x+'px';tooltip.style.top=y+'px';
  tipTimer=setTimeout(hideTip,3300);
}
function selectCell(element,{tip=false,scroll=false}={}) {
  hideTip();
  if (selected) {
    const prior=cells.get(selected.z);prior.classList.remove('current');
    if (found.has(selected.z)) prior.tabIndex=-1;
  }
  selected=element;
  if (!element) return;
  const cell=cells.get(element.z);
  cell.classList.add('current');cell.tabIndex=0;
  if (scroll && scroller.scrollWidth>scroller.clientWidth) {
    const r=cell.getBoundingClientRect(),v=scroller.getBoundingClientRect();
    if (r.left<v.left+5 || r.right>v.right-5)
      scroller.scrollLeft+=r.left-v.left+(r.width-v.width)/2;
  }
  if (tip && compact.matches && !large) showTip(element);
}
function drawRound() {
  selectCell(null);
  for (const element of elements) paintCell(element,found.has(element.z));
  if (found.size) selectCell(byNumber.get([...found].at(-1)),{scroll:true});
  refreshProgress();
}
function submit(value,explicit) {
  if (!value.trim()||input.disabled) return;
  const element=matchElementName(value);
  if (!explicit && (!element||hasLongerElementName(value))) return;
  if (!element) {
    message('Ukjent navn. Prøv igjen.','error');
    input.select(); return;
  }
  input.value='';
  const full=element.symbol+' · '+element.name;
  const repeat=found.has(element.z);
  if (!repeat) {
    found.add(element.z);
    paintCell(element,true);
    if(found.size===elements.length) finishRound();
    save();
  }
  selectCell(element,{tip:true,scroll:true});
  message(repeat ? full+' er allerede funnet.' : full,repeat?'':'correct');
  refreshProgress();
  if (input.disabled) byId('restart').focus({preventScroll:true});
}

input.addEventListener('input',event=>{
  startClock();
  if(!event.isComposing) submit(input.value,false);
});
input.addEventListener('compositionend',()=>{startClock();submit(input.value,false);});
byId('answer-form').addEventListener('submit',event=>{
  event.preventDefault();startClock();submit(input.value,true);
  if(!input.disabled) input.focus({preventScroll:true});
});
function restart() {
  finishRound();
  found.clear();startedAt=0;endedAt=0;legacyProgress=false;
  save();drawRound();syncClock();input.value='';
  message('Skriv et grunnstoff på norsk eller engelsk.');
  input.focus({preventScroll:true});
}
byId('restart').addEventListener('click',()=>{
  if(found.size===elements.length) {restart(); return;}
  const dialog=byId('restart-dialog');dialog.returnValue='';dialog.showModal();
});
byId('restart-dialog').addEventListener('close',()=>{
  if(byId('restart-dialog').returnValue==='restart') restart();
});
byId('leaderboard-toggle').addEventListener('click',()=>{renderScores();leaderboardDialog.showModal();});
board.addEventListener('click',event=>{
  const cell=event.target.closest('.tile.found');
  if(!cell) return;
  const element=byNumber.get(Number(cell.dataset.z));
  selectCell(element,{tip:true}); cell.focus({preventScroll:true});
});
board.addEventListener('keydown',event=>{
  const cell=event.target.closest('.tile.found');
  if(!cell) return;
  const origin=byNumber.get(Number(cell.dataset.z));
  if (event.key==='Enter'||event.key===' ') {
    event.preventDefault();selectCell(origin,{tip:true});return;
  }
  const vector={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[event.key];
  if (!vector) return;
  event.preventDefault();
  let best=null, distance=Infinity;
  for (const z of found) {
    const e=byNumber.get(z),r=e.row-origin.row,c=e.col-origin.col;
    const along=r*vector[0]+c*vector[1], across=Math.abs(r*vector[1]-c*vector[0]);
    const rank=across*40+along;
    if(along>0&&rank<distance){best=e;distance=rank;}
  }
  if(best){selectCell(best,{tip:true,scroll:true});cells.get(best.z).focus({preventScroll:true});}
});

function applyView() {
  const narrow=compact.matches;
  scroller.dataset.view=narrow&&large?'readable':'overview';
  document.querySelector('.view-options').hidden=!narrow;
  byId('overview').setAttribute('aria-pressed',String(!large));
  byId('readable').setAttribute('aria-pressed',String(large));
  scroller.tabIndex=narrow&&large?0:-1;
  hideTip();
  if (selected) selectCell(selected,{scroll:true});
}
byId('overview').addEventListener('click',()=>{large=false;applyView();});
byId('readable').addEventListener('click',()=>{large=true;applyView();});
compact.addEventListener('change',applyView);
scroller.addEventListener('scroll',hideTip,{passive:true});
window.addEventListener('resize',hideTip);
window.addEventListener('storage',event=>{
  if(event.key===scoreKey) {
    restoreScores();
    if(leaderboardDialog.open) renderScores();
  }
  if(event.key!==storeKey) return;
  try {readRound(event.newValue);} catch {return;}
  message('');drawRound();syncClock();
});

function syncTheme() {
  if (!embedded) {
    document.documentElement.dataset.theme=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';
    return;
  }
  try {
    const doc=parent.document, root=doc.documentElement;
    const dark=root.dataset.theme==='dark'||root.classList.contains('dark')||doc.body.classList.contains('dark')||doc.body.classList.contains('dark-mode');
    document.documentElement.dataset.theme=dark?'dark':'light';
  } catch {}
}
if (embedded) {
  try {
    const observer=new MutationObserver(syncTheme);
    observer.observe(parent.document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
    observer.observe(parent.document.body,{attributes:true,attributeFilter:['class']});
  } catch {}
  window.addEventListener('message',event=>{
    if (event.source!==parent||event.origin!==location.origin) return;
    const data=event.data;
    if (data?.type==='periodic-fill-theme'&&typeof data.dark==='boolean')
      document.documentElement.dataset.theme=data.dark?'dark':'light';
  });
} else {
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',syncTheme);
}
syncTheme();
restore();restoreScores();drawRound();applyView();syncClock();
