// The online streak adapter captures this builder for local rounds.
(() => {
 const {prepare,draw}=window.OnlyFagPlaces;
 const bank=prepare(GEO_QUIZ_DATA.places);
 const native=window.buildWorldQuestion;
 let game,deck;
 // Keep the original keys for the online scoreboard and the full reference list.
 const byId=new Map(bank.items.map(t=>[t.id,t]));
 for(const t of GEO_QUIZ_DATA.places){
  const entry=byId.get(t.category+'|'+t.place);
  if(entry)t.explanation=entry.explanation;
 }
 window.buildWorldQuestion=function(mode,variant){
  if(mode!=='places')return native.apply(this,arguments);
  if(game!==worldTrainerState){
   game=worldTrainerState;
   deck=draw(bank,shuffleArray);
  }
  const t=deck[game.askedPlaces.length];
  if(!t){endWorldTrainer('',true);return null}
  game.askedPlaces.push(t.place);
  const reverse=variant==='place-desc-mc';
  const label=entry=>reverse?entry.explanation:entry.place;
  const prompt=reverse?'<span class="world-place-question-name">'+t.place+'</span>':'<span class="world-place-question-desc">'+t.explanation+'</span>';
  const q=mcQuestion(prompt,t,bank.groups.get(t.group),label,
   reverse?entry=>'<span class="world-place-desc">'+entry.explanation+'</span>':label,label,6);
  q.heading=reverse?'Hvilken beskrivelse passer til stedet?':'Hvilket sted passer til beskrivelsen?';
  q.promptClass='world-place-question';
  q.gridClass='places-six '+(reverse?'places-descriptions':'places-names');
  q.correctFeedback=reverse?'Riktig.':'Riktig: '+t.place+'.';
  q.wrongFeedback=reverse?'Feil. Riktig beskrivelse er markert.':'Feil. Riktig sted er '+t.place+'.';
  return q;
 };
})();
