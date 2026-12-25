// The online streak adapter captures this builder for local rounds.
(() => {
 const native=window.buildWorldQuestion;
 const setup=window.renderPlacesSetup;
 const catalog='/geografi/mapwiz-steder.html';
 window.renderPlacesSetup=function(){
  return setup().replace(catalog,catalog+'?quiz=steder');
 };
 const link=document.querySelector('.places-catalog-link');
 if(link)link.href=catalog+'?quiz=steder';
 let game,deck;
 window.buildWorldQuestion=function(mode,variant){
  if(mode!=='places')return native.apply(this,arguments);
  const {bank,values}=window.JBDirectory;
  if(game!==worldTrainerState){
   game=worldTrainerState;
   deck=JBPlaces.draw(bank.items,values,shuffleArray);
  }
  const t=deck[game.askedPlaces.length];
  if(!t){endWorldTrainer('',true);return null}
  game.askedPlaces.push(t.place);
  const reverse=variant==='place-desc-mc';
  const label=entry=>reverse?entry.explanation:entry.place;
  const prompt=reverse?'<span class="world-place-question-name">'+t.place+'</span>':'<span class="world-place-question-desc">'+t.explanation+'</span>';
  const q=mcQuestion(prompt,t,bank.groups.get(t.group).filter(o=>o.place!==t.place),label,
   reverse?entry=>'<span class="world-place-desc">'+entry.explanation+'</span>':label,label,6);
  q.heading=reverse?'Hvilken beskrivelse passer til stedet?':'Hvilket sted passer til beskrivelsen?';
  q.promptClass='world-place-question';
  q.gridClass='places-six '+(reverse?'places-descriptions':'places-names');
  q.correctFeedback=reverse?'Riktig.':'Riktig: '+t.place+'.';
  q.wrongFeedback=reverse?'Feil. Riktig beskrivelse er markert.':'Feil. Riktig sted er '+t.place+'.';
  return q;
 };

 // The shared dictionary loads after this adapter. Supply the complete set
 // of counter labels before the first round, including the 0 and 20 states.
 document.addEventListener('DOMContentLoaded',()=>{
  const texts=window.GEO_QUIZ_EN?.texts;
  if(!texts)return;
  texts['← Stedsquiz']='← Places quiz';
  for(let n=0;n<=20;n++){
   texts['Riktige: '+n]='Correct: '+n;
   texts['Feil: '+n]='Incorrect: '+n;
   texts['Besvart: '+n+'/20']='Answered: '+n+'/20';
  }
 });

 // The same scroll container survives card changes. Restore a hidden prompt
 // only when a fresh question has rendered, leaving answer feedback in place.
 const next=window.nextWorldQuestion;
 window.nextWorldQuestion=function(){
  const result=next.apply(this,arguments);
  const card=document.querySelector('#world-play .world-card');
  if(card)requestAnimationFrame(()=>{
   if(card.isConnected&&!worldTrainerState?.answerLocked&&card.getBoundingClientRect().top<0){
    card.scrollIntoView({block:'start'});
   }
  });
  return result;
 };

 // The layout moves the result above the card on mobile after this call.
 const end=window.endWorldTrainer;
 window.endWorldTrainer=function(){
  const result=end.apply(this,arguments);
  const summary=document.querySelector('.world-game .world-end');
  if(summary)requestAnimationFrame(()=>{
   if(summary.isConnected&&summary.getBoundingClientRect().top<0)summary.scrollIntoView({block:'nearest'});
  });
  return result;
 };
})();
