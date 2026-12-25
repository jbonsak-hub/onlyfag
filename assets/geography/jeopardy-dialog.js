// Standalone Jeopardy only. The quiz engine still owns questions, scores and timer.
(() => {
  'use strict';
  const el=id=>document.getElementById(id);
  const board=el('jeopardy-board'), card=el('jeopardy-card');
  const question=el('jeopardy-question'), answer=el('jeopardy-answer');
  const progress=el('j-progress'), actions=el('score-actions');
  const en=()=>QuizLanguage.language==='en';
  Object.assign(GEO_QUIZ_EN.texts,{'Til brettet':'Back to board','Start på nytt':'Restart'});
  const start=window.startJeopardyGame, open=window.openJeopardyQuestion;
  const reveal=window.revealJeopardyAnswer, close=window.closeJeopardyCard;
  const adjust=window.adjustScore;

  function updateProgress(){
    const total=board.querySelectorAll('.jeopardy-value').length;
    if(!total)return;
    const count=board.querySelectorAll('.jeopardy-value.done').length;
    progress.max=total;
    progress.value=count;
    el('j-count').textContent=en()?count+' of '+total+' clues':count+' av '+total+' spørsmål';
  }
  function position(){
    const r=board.getBoundingClientRect();
    card.style.setProperty('--board-start',r.width>=640?r.left+'px':'0px');
    card.style.setProperty('--board-end',r.width>=640?Math.max(0,innerWidth-r.right)+'px':'0px');
  }
  function fit() {
    if(!card.open)return;
    card.classList.remove('compact','dense');
    if(card.scrollHeight>card.clientHeight+1)card.classList.add('compact');
    if(card.scrollHeight>card.clientHeight+1)card.classList.add('dense');
  }
  window.startJeopardyGame=async function(...args) {
    await start.apply(this,args);
    updateProgress();
  };
  window.openJeopardyQuestion=function(id,index,button){
    if(card.open||button.getAttribute('aria-disabled')==='true')return;
    open(id,index,button);
    if(!card.classList.contains('open'))return;
    position();
    card.showModal();
    updateProgress();
    fit();
    card.scrollTop=0;
    question.focus({preventScroll:true});
  };
  window.closeJeopardyCard=function(){
    if(card.open)card.close();
    close();
    updateProgress();
  };
  window.revealJeopardyAnswer=function(){
    if(!card.open||answer.classList.contains('open'))return;
    reveal();
    fit();
    actions.querySelector('.jeopardy-unified-close')?.focus({preventScroll:true});
  };
  window.adjustScore=function(team,delta){
    const selector=delta>0?'.score-button:not(.minus)':'.minus';
    adjust(team,delta);
    actions.querySelectorAll('.score-team-row')[team]?.querySelector(selector)?.focus({preventScroll:true});
  };
  card.addEventListener('cancel',event=>{
    event.preventDefault();
    closeJeopardyCard();
  });
  card.addEventListener('keydown',event=>{
    if(event.target===question&&(event.key==='Enter'||event.key===' ')){
      event.preventDefault();
      if(!event.repeat)revealJeopardyAnswer();
    }
  });
  // Text can change size after the language adapter translates it.
  new MutationObserver(fit).observe(answer,{subtree:true,childList:true,characterData:true});
  new ResizeObserver(()=>{if(card.open){position();fit();}}).observe(board);
})();
