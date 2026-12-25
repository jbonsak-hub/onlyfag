/* Immediate feedback, ordered background verification, shared top ten. */
(() => {
 const base=window.GEO_SCORE_API,mode=document.body.dataset.quiz,shapeQuiz=game=>['statle','fylker','kart','kommuner','bydeler'].includes(game);
 if(!base||!['flags','capitals','flagcapital','places','countries','geoguessr','statle','fylker','kart','kommuner','bydeler'].includes(mode))return;
 let active=null,starting=false,sequence=0;
 const language=()=>window.QuizLanguage?.language||'no',esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const legacyShapeConfig=()=>mode==='bydeler'?{game:mode,variant:'oslo-areas-v5',language:language()}:mode==='kommuner'?{game:mode,county:document.body.dataset.county,...(document.body.dataset.municipalityVariant?{variant:document.body.dataset.municipalityVariant}:{}),...(document.body.dataset.municipalityQuestionMode==='centres'?{questionMode:'centres'}:{}),language:language()}:mode==='kart'?(document.body.dataset.region==='fylker'?{game:'fylker',language:language()}:{game:'kart',region:document.body.dataset.region,...(document.body.dataset.kartVariant==='capitals'?{variant:'capitals'}:{}),...(document.body.dataset.region==='rivers'&&document.body.dataset.riverVariant?{variant:document.body.dataset.riverVariant}:{}),...(document.body.dataset.region==='seas'?{categories:(document.body.dataset.waterCategories||'seas,gulfsStraits').split(',').filter(Boolean)}:{}),language:language()}):{game:mode,...(mode==='statle'&&['largest-city','capitals'].includes(document.body.dataset.statleVariant)?{variant:document.body.dataset.statleVariant}:{}),language:language()};
 const shapeConfig=()=>({...legacyShapeConfig(),scoring:'attempts-v1'});
 const time=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
 async function api(path,body,run){const payload=body?{...body,requestId:crypto.randomUUID()}:null;for(let attempt=0;attempt<2;attempt++)try{const r=await fetch(base+path,{method:payload?'POST':'GET',credentials:'omit',cache:'no-store',headers:{...(payload?{'Content-Type':'application/json'}:{}),...(run?{Authorization:'Bearer '+run.token}:{})},...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(6000)}),data=await r.json();if(!r.ok)throw Object.assign(Error(data.error||'unavailable'),{http:r.status});return data;}catch(e){if(attempt||e.http)throw e;}}
 function notice(text){let el=document.getElementById('geo-online-notice');if(!el){el=document.createElement('div');el.id='geo-online-notice';el.setAttribute('role','status');document.body.append(el);}el.textContent=text;}
 function enqueue(run,path,input,received){run.pending=run.pending.then(async()=>{if(run.failed)return;const reply=await api(path,input,run);run.reply=reply;received?.(reply);}).catch(()=>{run.failed=true;if(active===run)notice('Nettlisten er utilgjengelig. Runden fortsetter uten nettrangering.');});return run.pending;}
 // The v5 questions and the two services can arrive independently.
 async function openMapSession(config){
  try{return await api('/session',config);}
  catch(error){
   if(error.http!==400||error.message!=='invalid_config')throw error;
   const result=await api('/session',{...config,contentVersion:4});
   MapWizPrototype.reference.contentVersion=4;
   return result;
  }
 }
 async function start(config,begin,fallback){if(starting)return;document.querySelectorAll('.quiz-layout-footer .geo-online-result').forEach(el=>el.remove());starting=true;const id=++sequence;try{const reply=await (config.game==='mapwiz'&&config.contentVersion===5?openMapSession(config):api('/session',config));if(id!==sequence)return;active={config:reply.config,token:reply.token,reply,plan:reply.questions||[],localIndex:0,pending:Promise.resolve()};document.getElementById('geo-online-notice')?.remove();begin(reply);}catch(_){if(id===sequence){active=null;notice('Nettlisten er utilgjengelig. Runden fortsetter uten nettrangering.');fallback();}}finally{if(id===sequence)starting=false;}}
 function reset(){document.querySelectorAll('.quiz-layout-footer .geo-online-result').forEach(el=>el.remove());sequence++;starting=false;active=null;document.getElementById('geo-online-save')?.close();document.getElementById('geo-online-board')?.close();document.getElementById('geo-online-notice')?.remove();}
 function qualifies(run,rows){if(!run?.reply.complete||Number(run.reply.total)<=0||run.saved||run.failed)return false;if(rows.length<10)return true;const last=rows[9],score=Math.round(run.reply.total*10)/10;return score>Number(last.score)||(score===Number(last.score)&&run.reply.timeMs<Number(last.time_ms));}
 // MapWiz shares the same leaderboard across content versions.
 const getRows=config=>api('/scores?config='+encodeURIComponent(JSON.stringify(
  config.game==='mapwiz'&&config.contentVersion===5?{...config,contentVersion:4}:config)));
 function dialog(id,title){for(const previous of document.querySelectorAll('.geo-score-dialog')){previous.close();previous.remove();}const el=document.createElement('dialog');el.id=id;el.className='geo-score-dialog';el.setAttribute('aria-labelledby',id+'-title');el.innerHTML=`<div class="mapwiz-top-ten-heading"><h3 id="${id}-title">${title}</h3><button class="mapwiz-top-ten-close" type="button" aria-label="Lukk">×</button></div>`;el.querySelector('button').onclick=()=>el.close();el.addEventListener('close',()=>el.remove());document.body.append(el);el.showModal();return el;}
 function table(rows){return rows.length?`<table><thead><tr><th>#</th><th>Navn</th><th>Poeng</th><th>Tid</th></tr></thead><tbody>${rows.slice(0,10).map((r,i)=>`<tr><td>${i+1}</td><td data-no-translate>${esc(r.nickname)}</td><td>${Number(r.score).toFixed(1)}</td><td>${time(r.time_ms)}</td></tr>`).join('')}</tbody></table>`:'<p>Ingen resultater ennå.</p>';}
 function showBoard(config,run=active){const el=dialog('geo-online-board',config.game==='kommuner'&&config.questionMode==='centres'?'Topp 10 · Kommunesentre':config.game==='statle'&&config.variant==='largest-city'?'Topp 10 · Avansert':config.game==='kart'&&config.variant==='capitals'?'Topp 10 · Hovedsteder':'Topp 10'),content=document.createElement('div');content.id='geo-online-content';content.setAttribute('aria-live','polite');el.append(content);let timer,inFlight=false,last='';
  async function refresh(){clearTimeout(timer);if(!el.isConnected||!el.open)return;if(!document.hidden&&!inFlight){inFlight=true;try{const result=await getRows(config);if(!el.isConnected)return;const signature=JSON.stringify(result.rows);if(last!==signature){content.innerHTML=table(result.rows);last=signature;}}catch(_){if(!last)content.textContent='Nettlisten er utilgjengelig akkurat nå. Prøv igjen senere.';}finally{inFlight=false;}}if(el.isConnected&&el.open){clearTimeout(timer);timer=setTimeout(refresh,5000);}}
  const focus=()=>refresh();addEventListener('focus',focus);document.addEventListener('visibilitychange',focus);el.addEventListener('close',()=>{clearTimeout(timer);removeEventListener('focus',focus);document.removeEventListener('visibilitychange',focus);});refresh();return el;
 }
 function showSave(run){if(run.saved||run.prompted||active!==run)return;run.prompted=true;const el=dialog('geo-online-save','Du er på topp 10!');el.insertAdjacentHTML('beforeend','<form class="mapwiz-score-form"><div><input id="geo-online-name" aria-label="Kallenavn" placeholder="Kallenavn" maxlength="24" required autocomplete="off"><button type="submit">Lagre</button></div><p class="mapwiz-score-status" role="status"></p></form>');const input=el.querySelector('input');input.focus({preventScroll:true});el.querySelector('form').onsubmit=async event=>{event.preventDefault();const button=el.querySelector('form button');button.disabled=true;try{await api('/publish',{nickname:input.value.trim()},run);run.saved=true;el.close();document.getElementById('geo-online-board')?.close();showBoard(run.config,run);}catch(e){el.querySelector('[role=status]').textContent=e.message==='invalid_nickname'?'Bruk et kallenavn på maks 24 tegn uten e-post eller lenker.':'Kunne ikke lagre på nett. Prøv igjen.';button.disabled=false;}};}
 async function finish(run=active){if(!run||run.finalizing||run.failed)return;run.finalizing=true;const target=document.querySelector('.prototype-summary,.world-end,#country-map-complete')||(shapeQuiz(mode)?document.querySelector('.game-panel'):null),status=document.createElement('span');status.className='geo-online-checking';status.setAttribute('role','status');status.textContent='Kontrollerer resultat …';target?.append(status);await run.pending;status.remove();if(active!==run||run.failed||!run.reply.complete){run.finalizing=false;return;}
  if(run.config.game==='mapwiz'&&typeof geoGuessrState!=='undefined'){geoGuessrState.total=run.reply.total;geoGuessrState.baseTotal=run.reply.baseTotal;geoGuessrState.bonusTotal=run.reply.bonusTotal;const title=document.querySelector('.prototype-summary h3');if(title)title.textContent=run.reply.total.toFixed(1)+' / 1100 poeng';document.querySelectorAll('.prototype-results tbody tr').forEach((row,i)=>{const result=geoGuessrState.results[i];if(result){row.cells[1].textContent=result.base.toFixed(1);row.cells[2].textContent=result.bonus.toFixed(1);}});}
  if(run.config.game==='countries'){worldTrainerState.finalScore=run.reply.total;const score=document.querySelector('.country-map-result-stats span');if(score)score.textContent='Poeng: '+run.reply.total;}
  if(shapeQuiz(run.config.game)){const score=document.getElementById('statle-score');if(score){score.hidden=false;score.textContent=run.reply.total+' / '+(run.plan.length*100)+' poeng';}}
  for(let attempt=0;attempt<3;attempt++)try{const result=await getRows(run.config);if(active===run&&qualifies(run,result.rows)&&!document.querySelector('#geo-online-board[open]'))showSave(run);return;}catch(_){await new Promise(r=>setTimeout(r,500*(attempt+1)));}run.finalizing=false;
 }
 function resultButton(target){
  if(!target||!active||active.config.game==='mapwiz'||document.querySelector('.quiz-in-game-top-ten,#statle-top-ten,.geo-online-result'))return;
  const box=document.createElement('div');box.className='geo-online-result';
  const button=document.createElement('button');button.type='button';button.className='world-button';button.textContent='Topp 10';
  const run=active;button.onclick=()=>showBoard(run.config,run);box.append(button);
  const footer=document.querySelector('.quiz-layout-footer');
  if(footer)footer.insertBefore(box,footer.querySelector('.quiz-page-back'));else target.append(box);
 }

 window.GeoOnline={enabled:true,
  showSetup(game,button){
   const setup=button?.closest('.world-setup');if(!setup||!['flags','capitals'].includes(game))return false;
   const region=setup.querySelector('.world-region')?.value||'world',variant=setup.querySelector('.world-submode')?.value;
   showBoard({game,region,variant,...(game==='capitals'?{countryDisplay:capitalCountryDisplay(setup.querySelector('.world-country-display')?.value)}:{}),language:language()},null);return true;
  },
  showWorld(game){
   if(!['flags','capitals','flagcapital','countries'].includes(game))return false;
   const state=typeof worldTrainerState!=='undefined'&&worldTrainerState?.mode===game?worldTrainerState:null;
   if(!state)return false;
   showBoard(active?.config||{game,region:state.regionId||'world',variant:state.submode,...(game==='capitals'?{countryDisplay:capitalCountryDisplay(state.countryDisplay)}:{}),language:language()});return true;
  },
  showMapWiz(difficulties){showBoard(active?.config||{game:'mapwiz',difficulties:[...difficulties].sort(),map:'world',language:language()});return true;},
  showLegacy(key){const [kind,region]=key.split('|'),game=kind==='countries2'?'countries':kind;if(!['flags','capitals','flagcapital','places','countries'].includes(game))return false;showBoard(active?.config||{game,region:region==='streak'?'world':region||'world',variant:document.querySelector('.world-submode')?.value,language:language()});return true;},
  finishLocal(result,target){if(active){resultButton(target);finish();}return true;},
  startStatle(begin){return start(shapeConfig(),reply=>begin(reply.questions.map(q=>q.target)),()=>begin());},
  resetStatle(){reset();},
  statleAnswer(choice,skip=false){const run=active;if(!run||!shapeQuiz(run.config.game))return;const q=run.plan[run.localIndex];enqueue(run,'/answer',{question:q.id,choice,skip});if(skip||choice===q.target)run.localIndex++;},
  statleNext(){const run=active;if(run&&shapeQuiz(run.config.game)&&run.localIndex<run.plan.length)enqueue(run,'/next',{});},
  finishStatle(){return finish();},showStatle(){showBoard(active?.config||shapeConfig());}
 };
 let scheduled=false;new MutationObserver(()=>{if(scheduled||!active||active.finalizing)return;scheduled=true;queueMicrotask(()=>{scheduled=false;if(!active||(active.config.game==='countries'&&!worldTrainerState?.ended))return;const target=document.querySelector('.prototype-summary,.world-end,#country-map-complete');if(target){if(active.config.game!=='mapwiz')resultButton(target);finish();}});}).observe(document.body,{childList:true,subtree:true});
 if(shapeQuiz(mode)){document.getElementById('statle-top-ten')?.addEventListener('click',()=>GeoOnline.showStatle());return;}
 const nativeInit=initWorldTrainer;window.initWorldTrainer=function(){reset();return nativeInit.apply(this,arguments);};
 const nativeStart=startWorldTrainer,nativeBuild=buildWorldQuestion,nativeChoose=chooseWorldOption;
 window.startWorldTrainer=function(game,saved){const settings=worldTrainerSettings(game,saved),region=settings.regionId,pace=settings.pace;if(!['flags','capitals','flagcapital','places'].includes(game)||pace!=='sudden'){reset();return nativeStart(game,settings);}return start({game,region,variant:settings.submode,...(game==='capitals'?{countryDisplay:settings.countryDisplay}:{}),language:language()},()=>nativeStart(game,settings),()=>nativeStart(game,settings));};
 window.buildWorldQuestion=function(game,variant){
  if(!active||active.config.game!==game)return nativeBuild.apply(this,arguments);if(active.plan.length&&active.localIndex>=active.plan.length){endWorldTrainer('',true);return null;}const q=active.plan[active.localIndex]||active.reply.question;if(!q)return null;
  const places=game==='places',source=places?GEO_QUIZ_DATA.places:GEO_QUIZ_DATA.countries,id=t=>places?t.category+'|'+t.place:t.country,find=key=>source.find(t=>id(t)===key),target=find(q.target),options=q.options.map(find);
  const state=worldTrainerState,asked=places?state.askedPlaces:state.askedCountries,name=places?target.place:target.country;if(!asked.includes(name))asked.push(name);
  const result={kind:'mc',options,isCorrect:o=>id(o)===q.target,optionHtml:o=>o.country,answerText:target.country};
  if(game==='capitals'){const display=capitalCountryDisplay(active.config.countryDisplay||state.countryDisplay);result.prompt=variant==='capital-country-mc'?capitalReversePrompt(target,display):capitalQuestionPrompt(target,display);result.optionHtml=o=>variant==='capital-country-mc'?capitalCountryAnswer(o,display):quizCapitalName(o.capital,o.country);result.answerText=variant==='capital-country-mc'?target.country:quizCapitalName(target.capital,target.country);}
  else if(game==='flags'||game==='flagcapital'){
   const reverse=variant.endsWith('flag-mc'),capital=game==='flagcapital';result.prompt=reverse?(capital?`Hvilket flagg hører til landet med hovedstaden ${quizCapitalName(target.capital,target.country)}?`:`Hvilket flagg tilhører ${target.country}?`):(capital?'Hvilken hovedstad hører til dette flagget?':'Hvilket land har dette flagget?')+'<br>'+flagHtml(target,135);result.optionHtml=reverse?o=>flagHtml(o,120):capital?o=>quizCapitalName(o.capital,o.country):o=>o.country;result.answerText=reverse?target.country:capital?quizCapitalName(target.capital,target.country):target.country;
  }else{const reverse=variant==='place-desc-mc';result.heading=reverse?'Hvilken beskrivelse passer til stedet?':'Hvilket sted passer til beskrivelsen?';result.prompt=`<span class="${reverse?'world-place-question-name':'world-place-question-desc'}">${esc(reverse?target.place:target.explanation)}</span>`;result.promptClass='world-place-question';result.gridClass=reverse?'places-six places-descriptions':'places-six places-names';result.optionHtml=reverse?o=>`<span class="world-place-desc">${esc(o.explanation)}</span>`:o=>esc(o.place);result.answerText=reverse?target.explanation:target.place;}
  return result;
 };

 window.chooseWorldOption=function(index,button){const run=active;if(!run||!run.plan.length)return nativeChoose.apply(this,arguments);if(worldTrainerState.answerLocked||worldTrainerState.ended)return;const q=run.plan[run.localIndex],choice=q.options[index];enqueue(run,'/answer',{question:q.id,choice});if(choice===q.target)run.localIndex++;nativeChoose(index,button);return run.pending;};
 const nativeCountryStart=startCountryMapQuiz,nativeCountryGuess=checkCountryGuess,nativeCountryHint=countryMapHint,nativeCountryFinish=finishCountryMapQuiz;
 window.startCountryMapQuiz=region=>start({game:'countries',region,language:language()},()=>nativeCountryStart(region),()=>nativeCountryStart(region));
 window.checkCountryGuess=function(){const run=active,value=document.getElementById('country-guess')?.value;if(!run||!value?.trim()||worldTrainerState.ended)return nativeCountryGuess();enqueue(run,'/answer',{country:value});return nativeCountryGuess();};
 window.countryMapHint=function(){if(active)enqueue(active,'/hint',{});return nativeCountryHint();};
 window.finishCountryMapQuiz=function(manual){if(active&&!active.reply.complete)enqueue(active,'/finish',{});return nativeCountryFinish(manual);};
 if(window.MapWizPrototype){
  const nativeMapStart=startGeoGuessr,nativeClick=geoMapClick,nativeNext=nextGeoGuessrRound,nativeMapInit=initGeoGuessr,nativeSummary=renderGeoGuessrSummary;
  window.initGeoGuessr=function(){reset();return nativeMapInit();};
  window.startGeoGuessr=function(){const difficulties=MapWizPrototype.selected().sort();return start({game:'mapwiz',difficulties,map:'world',contentVersion:MapWizPrototype.reference.contentVersion,language:language()},reply=>{const targets=reply.targets.map(id=>{const [cat,name,lat,lon]=JSON.parse(id);return MapWizPrototype.pools.get(cat).find(t=>t.name===name&&t.lat===lat&&t.lon===lon);});if(targets.some(t=>!t))throw Error('reference_changed');MapWizPrototype.begin(targets);},nativeMapStart);};
  window.geoMapClick=function(event){const run=active,s=geoGuessrState;if(!run||run.config.game!=='mapwiz')return nativeClick(event);if(s.answered)return;const frame=document.getElementById('geo-map-stage').querySelector('.geo-world-content'),r=frame.getBoundingClientRect(),x=(event.clientX-r.left)/r.width,y=(event.clientY-r.top)/r.height;if(x<0||x>1||y<0||y>1)return;const point=geoPercentToLatLon(x*100,y*100);const index=s.index,q=run.plan[index]||run.reply.question;enqueue(run,'/answer',{question:q.id,...point},reply=>{const result=s.results[index];if(result){const {base,bonus,points,km}=reply.feedback;Object.assign(result,{base,bonus,points,km});}});nativeClick(event);return run.pending;};
  window.nextGeoGuessrRound=function(){if(!geoGuessrState.answered)return;const run=active;if(run&&geoGuessrState.index<9)enqueue(run,'/next',{});const result=nativeNext();return run?run.pending:result;};
  window.renderGeoGuessrSummary=function(){const result=nativeSummary.apply(this,arguments);finish();return result;};
  // The menu shows instructions first; its Start button invokes this wrapped start.
 }
})();
