/* Shared Naturfag navigation. Chemistry keeps its original exercise engine. */
(function(){
 'use strict';
 const topicEntries=[['carbs','Karbohydrater'],['protein','Proteiner'],['fat','Fett'],['micro','Vitaminer, mineraler og vann'],['digestion','Fordøyelsen'],['energy','Energi og blodsukker'],['all','Blandet øving'],['flashcards','Begreper flashcards']];
 const validTopics=new Set([...topicEntries.map(([key])=>key),'review']);
 const waveEntries=[
  ['bolger','Bølger og svingninger'],['fenomener','Bølgefenomener'],['em','Det elektromagnetiske spekteret'],
  ['atomer','Stråling fra atomet'],['universet','Stjerner og universet'],['kommunikasjon','Trådløs kommunikasjon'],
  ['radioaktivitet','Radioaktivitet'],['stralevern','Ioniserende stråling']
 ];
 const waveViews=[['kom-i-gang','Kom i gang'],['fagstoff','Fagstoff'],['oppgaver','Oppgavebank'],['begreper','Begreper']];
 // Topics that begin with a guided introduction.
 const guidedWaves=['bolger','fenomener','em','atomer','universet','kommunikasjon','radioaktivitet'];
 const hasWaveView=(topic,view)=>waveViews.some(([key])=>key===view)&&(view!=='kom-i-gang'||guidedWaves.includes(topic));
 const firstWaveView=topic=>guidedWaves.includes(topic)?'kom-i-gang':'fagstoff';
 const validWaveTopics=new Set(waveEntries.map(([key])=>key));
 const $=selector=>document.querySelector(selector);
 const sidebar=$('[data-subject-nav]'),panel=$('#sidebar'),main=$('main.main'),content=main?.querySelector(':scope > .content');
 if(!sidebar||!panel||!content||typeof openPage!=='function')return;
 const originalOpenPage=openPage;
 const quizMount=$('#page-shared-quiz'), periodicGroup=$('#nf-periodic-quizzes');
 const quizModes=new Map([...periodicGroup.querySelectorAll('[data-quiz-src]')].map(button=>[button.dataset.page,button]));
 const isQuizEmbed=document.documentElement.hasAttribute('data-element-quiz-embed');
 for(const [mode,button] of quizModes){
  const link=document.createElement('a');
  link.href='#chemistry/'+mode;
  link.textContent=button.textContent;
  $('#periodic-quiz-options').append(link);
 }
 const chemistryPages=new Set([...content.querySelectorAll('.page[id]:not(#page-subjects)')].map(page=>page.id.slice(5)));
 chemistryPages.delete('shared-quiz');
 for(const mode of quizModes.keys())chemistryPages.add(mode);
 const chemistryGroup=$('#nf-chemistry-group');
 const nutritionGroup=$('#nf-nutrition-group');
 const wavesGroup=$('#nf-waves-group');
 nutritionGroup.querySelector('.nf-module-submenu').innerHTML=topicEntries.map(([topic,label])=>'<button class="nf-nutrition-topic" type="button" data-nutrition-topic="'+topic+'" aria-pressed="false"><span>'+label+'</span>'+(topic==='flashcards'?'':'<span class="nf-topic-score" data-topic-score="'+topic+'" aria-label="Ingen besvarte oppgaver ennå">—</span>')+'</button>').join('')+'<div class="nf-module-secondary"><button class="nf-nutrition-action" type="button" data-nutrition-view="bank">Oppgavebank</button><button class="nf-nutrition-action" type="button" data-nutrition-view="concepts">Begreper</button></div>';
 wavesGroup.querySelector('.nf-module-submenu').innerHTML=waveEntries.map(([topic,label])=>'<div class="nf-waves-topic-group"><button class="nf-waves-topic" type="button" data-waves-toggle="'+topic+'" aria-expanded="false" aria-controls="nf-waves-views-'+topic+'">'+label+'</button><div class="nf-waves-views" id="nf-waves-views-'+topic+'" hidden>'+waveViews.filter(([view])=>hasWaveView(topic,view)).map(([view,title])=>'<button class="nf-waves-view" type="button" data-waves-topic="'+topic+'" data-waves-view="'+view+'" aria-pressed="false">'+title+'</button>').join('')+'</div></div>').join('');
 const subjectsHome=$('#nfSubjectsHome');
 for(const summary of [chemistryGroup.querySelector('summary'),nutritionGroup.querySelector('summary'),wavesGroup.querySelector('summary')]){summary.title=summary.textContent;summary.setAttribute('aria-label',summary.textContent);}
 nutritionGroup.querySelectorAll('.nf-nutrition-topic,.nf-nutrition-action').forEach(button=>{const label=button.querySelector('span')?.textContent||button.textContent;button.title=label;button.setAttribute('aria-label',label);});
 const subtitle=sidebar.querySelector('.nf-sidebar-sub');if(subtitle)subtitle.remove();
 const subjectsPage=$('#page-subjects');
 const page=document.createElement('section');page.id='page-nutrition';page.className='page';page.setAttribute('aria-label','Næringsstoffer og fordøyelsen');
 const frame=document.createElement('iframe');frame.id='nutrition-module-frame';frame.title='Næringsstoffer og fordøyelsen – oppgavetrening';frame.allow='fullscreen';page.append(frame);content.append(page);
 const wavesPage=document.createElement('section');wavesPage.id='page-waves';wavesPage.className='page';wavesPage.setAttribute('aria-label','Bølger og stråling');
 const wavesFrame=document.createElement('iframe');wavesFrame.id='waves-module-frame';wavesFrame.title='Bølger og stråling – fagstoff og oppgaver';wavesFrame.allow='fullscreen';wavesPage.append(wavesFrame);content.append(wavesPage);
 const mobileMenu=$('#nfModulesMenu');
 const backdrop=document.createElement('button');backdrop.id='nfModulesBackdrop';backdrop.type='button';backdrop.hidden=true;backdrop.tabIndex=-1;backdrop.setAttribute('aria-label','Lukk temamenyen');document.body.append(backdrop);
 const mobile=matchMedia('(max-width:860px)');
 let desired={topic:'all',view:'practice'},frameReady=false,frameStarted=false,reported=null,routing=false;
 let wavesDesired={topic:'bolger',view:'fagstoff'},wavesReady=false,wavesStarted=false,wavesReported=null,wavesAwaitingState=false;
 function setGroup(group){chemistryGroup.open=group==='chemistry';nutritionGroup.open=group==='nutrition';wavesGroup.open=group==='waves';}
 function updateGroupState(){const nutrition=document.body.classList.contains('nf-nutrition-active'),waves=document.body.classList.contains('nf-waves-active'),subjects=document.body.classList.contains('nf-subjects-active');chemistryGroup.querySelector('summary').dataset.active=String(!subjects&&!nutrition&&!waves);nutritionGroup.querySelector('summary').dataset.active=String(!subjects&&nutrition);wavesGroup.querySelector('summary').dataset.active=String(!subjects&&waves);subjectsHome.setAttribute('aria-current',subjects?'page':'false');}
 function syncSidebarAccessibility(){panel.inert=mobile.matches&&!document.body.classList.contains('mobile-open');}
 function sendTheme(){const dark=document.body.classList.contains('dark');if(frameReady)frame.contentWindow.postMessage({type:'onlyfag:nutrition:theme',dark},location.origin);if(wavesReady)wavesFrame.contentWindow.postMessage({type:'onlyfag:waves:theme',dark},location.origin);}
 function sendDesired(){if(frameReady)frame.contentWindow.postMessage({type:'onlyfag:nutrition:topic',topic:desired.topic,view:desired.view,focus:desired.topic==='flashcards'&&desired.view==='practice'&&document.body.classList.contains('nf-nutrition-active')},location.origin);}
 function ensureFrame(){
  if(frameStarted){sendDesired();return;}
  frameStarted=true;
  frame.src='naturfag/ernaering.html?embedded=1&topic='+encodeURIComponent(desired.topic)+'&view='+encodeURIComponent(desired.view)+'&v=20261202-temastart';
 }
 frame.addEventListener('load',()=>{if(!frameStarted)return;frameReady=true;sendTheme();sendDesired();});
 const waveAnchors={
  universet:['universets-historie','big-bang'],
  fenomener:['interferens','to-spalter'],
  kommunikasjon:['digital-koding','signalrekkevidde'],
  radioaktivitet:['bygg-en-isotop','nuklidekart','ladning','halveringstid'],
  stralevern:['bakgrunnsstraling','straledoser','kjerneenergi']
 };
 const guidedAnchors={
  bolger:['tauet','maal','havet','lyd','tone','gitar','regn'],
  fenomener:['ekko','speil','mynten','hjulene','regnbue','bassen','motes','boble','skjelv','forbi','havna'],
  em:['kamera','storrelse','lysfart','fotoner','farger','sjokolade'],
  universet:['orion','kurve','lysar','livet','fart','utvidelse','eldste-lys'],
  kommunikasjon:['benken','biter','bolgen','antenna','stoy','hus'],
  atomer:['stjernelys','nivaer','foton','treff','nordlys','linjer','usynlig','fingeravtrykk','skygge','stjerna'],
  radioaktivitet:['kjernen','isotoper','stabil','nuklidekart','henfall','likninger','veien','ladning','halveringstid','karbonklokka']
};
 function waveAnchor(topic,view,section){return (view==='kom-i-gang'?guidedAnchors[topic]:view==='fagstoff'?waveAnchors[topic]:undefined)?.includes(section)?section:undefined;}
 function sendWavesDesired(){if(wavesReady){wavesAwaitingState=true;wavesFrame.contentWindow.postMessage({type:'onlyfag:waves:topic',...wavesDesired},location.origin);}}
 function sendWavesVisibility(){if(wavesReady)wavesFrame.contentWindow.postMessage({type:'onlyfag:waves:visibility',visible:document.body.classList.contains('nf-waves-active')&&!document.hidden},location.origin);}
 function ensureWavesFrame(){
  if(wavesStarted){sendWavesDesired();sendWavesVisibility();return;}
  wavesStarted=true;
  wavesFrame.src='naturfag/bolger-straling.html?embedded=1&topic='+encodeURIComponent(wavesDesired.topic)+'&view='+encodeURIComponent(wavesDesired.view)+(wavesDesired.section?'&section='+encodeURIComponent(wavesDesired.section):'')+'&v=20261230-bf1';
 }
 wavesFrame.addEventListener('load',()=>{
  if(!wavesStarted)return;
  wavesReady=true;
  sendTheme();
  // The embedded lesson mounts before load. Reopening it would reset early interactions.
  if(wavesFrame.contentDocument?.location.hash!=='#'+wavesRoutePath())sendWavesDesired();
  sendWavesVisibility();
 });
 document.addEventListener('visibilitychange',sendWavesVisibility);
 function closeMenu({focus=false}={}){
  const wasOpen=document.body.classList.contains('mobile-open');document.body.classList.remove('mobile-open');mobileMenu.setAttribute('aria-expanded','false');backdrop.hidden=true;main.inert=false;syncSidebarAccessibility();sidebar.removeAttribute('aria-modal');sidebar.removeAttribute('role');if(focus&&wasOpen&&mobile.matches)mobileMenu.focus();
 }
 function openMenu(){
  if(!mobile.matches)return;document.body.classList.add('mobile-open');mobileMenu.setAttribute('aria-expanded','true');syncSidebarAccessibility();main.inert=true;backdrop.hidden=false;sidebar.setAttribute('aria-modal','true');sidebar.setAttribute('role','dialog');(document.body.classList.contains('nf-subjects-active')?subjectsHome:(document.body.classList.contains('nf-waves-active')?wavesGroup:document.body.classList.contains('nf-nutrition-active')?nutritionGroup:chemistryGroup).querySelector('summary')).focus();
 }
 mobileMenu.addEventListener('click',()=>document.body.classList.contains('mobile-open')?closeMenu({focus:true}):openMenu());backdrop.addEventListener('click',()=>closeMenu({focus:true}));mobile.addEventListener('change',()=>closeMenu());
 document.addEventListener('keydown',event=>{
  if(!mobile.matches||!document.body.classList.contains('mobile-open')||document.querySelector('dialog[open]'))return;
  if(event.key==='Escape'){event.preventDefault();closeMenu({focus:true});return;}
  if(event.key!=='Tab')return;
  const controls=[...sidebar.querySelectorAll('summary,button,a,input')].filter(el=>!el.disabled&&el.getClientRects().length);const first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
 });
 function routeHash(topic=desired.topic,view=desired.view){return '#nutrition/'+topic+(view==='bank'?'/bank':view==='concepts'?'/concepts':'');}
 function writeRoute(hash,replace=false){if(routing||location.hash===hash)return;history[replace?'replaceState':'pushState'](null,'',hash);}
 function updateNutritionButtons(){
  nutritionGroup.querySelectorAll('[data-nutrition-topic]').forEach(button=>{const active=button.dataset.nutritionTopic===desired.topic&&desired.view==='practice';button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
  for(const view of ['bank','concepts']){const button=nutritionGroup.querySelector('[data-nutrition-view="'+view+'"]');button.classList.toggle('active',desired.view===view);button.setAttribute('aria-pressed',String(desired.view===view));}
 }
 function wavesRoutePath(){return wavesDesired.topic+'/'+wavesDesired.view+(wavesDesired.section?'/'+wavesDesired.section:'');}
 function wavesRouteHash(){return '#waves/'+wavesRoutePath();}
 function updateWavesButtons(){
  wavesGroup.querySelectorAll('[data-waves-toggle]').forEach(button=>{const active=document.body.classList.contains('nf-waves-active')&&button.dataset.wavesToggle===wavesDesired.topic;button.classList.toggle('active',active);button.setAttribute('aria-expanded',String(active));document.getElementById(button.getAttribute('aria-controls')).hidden=!active;});
  wavesGroup.querySelectorAll('[data-waves-view]').forEach(button=>{const active=document.body.classList.contains('nf-waves-active')&&button.dataset.wavesTopic===wavesDesired.topic&&button.dataset.wavesView===wavesDesired.view;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
 }
 function showSubjects({route=true,replace=false}={}){
  quizMount.replaceChildren();
  document.body.classList.remove('nf-nutrition-active','nf-waves-active');document.body.classList.add('nf-subjects-active');sendWavesVisibility();updateWavesButtons();
  document.querySelectorAll('.page').forEach(item=>item.classList.toggle('active',item===subjectsPage));
  document.querySelectorAll('.nav-btn,.nf-nutrition-topic,.nf-nutrition-action').forEach(button=>{button.classList.remove('active');if(button.hasAttribute('aria-pressed'))button.setAttribute('aria-pressed','false');});
  chemistryGroup.open=false;nutritionGroup.open=false;wavesGroup.open=false;
  $('#floatingPt')?.classList.remove('show');$('#floatingPtBtn')?.classList.remove('active');
  updateGroupState();closeMenu();if(route)writeRoute('#subjects',replace);window.scrollTo({top:0,behavior:'instant'});
 }
 subjectsHome.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();showSubjects();});
 function showNutrition(topic='all',view='practice',{route=true,replace=false}={}){
  quizMount.replaceChildren();
  document.body.classList.remove('nf-subjects-active','nf-waves-active');sendWavesVisibility();updateWavesButtons();
  desired={topic:validTopics.has(topic)?topic:'all',view:view==='concepts'?'concepts':view==='bank'&&topic!=='flashcards'?'bank':'practice'};
  if(!document.body.classList.contains('nf-nutrition-active')){
   // Restore moved chemistry toolbars and stop running page-specific reference controls.
   const active=$('.page.active');if(active&&active.id==='page-elementnames')originalOpenPage('home');
  }
  document.body.classList.add('nf-nutrition-active');document.querySelectorAll('.page').forEach(item=>item.classList.toggle('active',item===page));document.querySelectorAll('.nav-btn').forEach(button=>button.classList.remove('active'));
  $('#floatingPt')?.classList.remove('show');$('#floatingPtBtn')?.classList.remove('active');
  setGroup('nutrition');updateGroupState();updateNutritionButtons();closeMenu();ensureFrame();if(route)writeRoute(routeHash(),replace);window.scrollTo({top:0,behavior:'instant'});
 }
 function showWaves(topic='bolger',view,{route=true,replace=false,section}={}){
  quizMount.replaceChildren();
  if(!validWaveTopics.has(topic))topic='bolger';
  if(!hasWaveView(topic,view))view=firstWaveView(topic);
  const anchor=waveAnchor(topic,view,section);
  wavesDesired={topic,view,...(anchor&&{section:anchor})};
  const active=$('.page.active');if(active?.id==='page-elementnames')originalOpenPage('home');
  document.body.classList.remove('nf-nutrition-active','nf-subjects-active');document.body.classList.add('nf-waves-active');
  document.querySelectorAll('.page').forEach(item=>item.classList.toggle('active',item===wavesPage));document.querySelectorAll('.nav-btn,.nf-nutrition-topic,.nf-nutrition-action').forEach(button=>{button.classList.remove('active');if(button.hasAttribute('aria-pressed'))button.setAttribute('aria-pressed','false');});
  $('#floatingPt')?.classList.remove('show');$('#floatingPtBtn')?.classList.remove('active');
  setGroup('waves');updateGroupState();updateWavesButtons();closeMenu();ensureWavesFrame();if(route)writeRoute(wavesRouteHash(),replace);window.scrollTo({top:0,behavior:'instant'});
 }
 openPage=function(name){
  if(name==='nutrition'){showNutrition(desired.topic,desired.view);return;}
  if(name==='waves'){showWaves(wavesDesired.topic,wavesDesired.view);return;}
  const quiz=!isQuizEmbed&&quizModes.get(name);
  if(!quiz)quizMount.replaceChildren();
  if(quiz){
   originalOpenPage('shared-quiz');
   periodicGroup.open=true;
   quiz.classList.add('active');
   if(quizMount.firstElementChild?.getAttribute('src')!==quiz.dataset.quizSrc){
    const game=document.createElement('iframe');
    game.title=quiz.textContent;
    game.src=quiz.dataset.quizSrc;
    quizMount.replaceChildren(game);
   }
  }
  document.body.classList.remove('nf-nutrition-active','nf-subjects-active','nf-waves-active');sendWavesVisibility();updateWavesButtons();setGroup('chemistry');if(!quiz)originalOpenPage(name);updateGroupState();closeMenu();writeRoute('#chemistry/'+name);
 };
 nutritionGroup.addEventListener('click',event=>{
  const topic=event.target.closest('[data-nutrition-topic]');if(topic){showNutrition(topic.dataset.nutritionTopic);return;}
  if(event.target.closest('[data-nutrition-view="bank"]'))showNutrition(['review','flashcards'].includes(desired.topic)?'all':desired.topic,'bank');
  if(event.target.closest('[data-nutrition-view="concepts"]'))showNutrition('all','concepts');
 });
 wavesGroup.addEventListener('click',event=>{const view=event.target.closest('[data-waves-view]');if(view){showWaves(view.dataset.wavesTopic,view.dataset.wavesView);return;}const topic=event.target.closest('[data-waves-toggle]');if(topic)showWaves(topic.dataset.wavesToggle);});
 chemistryGroup.addEventListener('toggle',()=>{if(chemistryGroup.open){nutritionGroup.open=false;wavesGroup.open=false;}});
 nutritionGroup.addEventListener('toggle',()=>{if(nutritionGroup.open){chemistryGroup.open=false;wavesGroup.open=false;ensureFrame();}});
 wavesGroup.addEventListener('toggle',()=>{if(wavesGroup.open){chemistryGroup.open=false;nutritionGroup.open=false;}});
 function updateScores(stats){
  if(!stats||typeof stats!=='object')return;
  nutritionGroup.querySelectorAll('[data-topic-score]').forEach(badge=>{
   const score=stats[badge.dataset.topicScore],count=Math.min(20,Math.max(0,Number(score?.count)||0)),percent=Number(score?.percent);
   if(count&&Number.isFinite(percent)){const rounded=Math.max(0,Math.min(100,Math.round(percent)));badge.textContent=rounded+' %';badge.setAttribute('aria-label',rounded+' prosent riktig på de siste '+count+' besvarte oppgavene');badge.title=rounded+' % riktig · siste '+count+' besvarte oppgaver';badge.closest('button').setAttribute('aria-label',badge.closest('button').querySelector('span').textContent+', '+badge.getAttribute('aria-label'));}
   else{badge.textContent='—';badge.setAttribute('aria-label','Ingen besvarte oppgaver ennå');badge.title='Ingen besvarte oppgaver ennå';badge.closest('button').setAttribute('aria-label',badge.closest('button').querySelector('span').textContent+', Ingen besvarte oppgaver ennå');}
  });
 }
 window.addEventListener('message',event=>{
  if(event.origin!==location.origin||event.source!==frame.contentWindow||event.data?.type!=='onlyfag:nutrition:state')return;
  updateScores(event.data.stats);reported=event.data;
  if(!frameReady||!document.body.classList.contains('nf-nutrition-active'))return;
  if(validTopics.has(event.data.topic)){desired={topic:event.data.topic,view:event.data.view==='concepts'?'concepts':event.data.view==='bank'?'bank':'practice'};updateNutritionButtons();writeRoute(routeHash(),true);}
 });
 window.addEventListener('message',event=>{
  if(event.origin!==location.origin||event.source!==wavesFrame.contentWindow||!event.data||typeof event.data!=='object')return;
  if(event.data.type==='onlyfag:waves:open-menu'){if(document.body.classList.contains('nf-waves-active'))openMenu();return;}
  if(event.data.type!=='onlyfag:waves:state'||!validWaveTopics.has(event.data.topic)||!hasWaveView(event.data.topic,event.data.view))return;
  const section=waveAnchor(event.data.topic,event.data.view,event.data.section);
  if(wavesAwaitingState&&(event.data.topic!==wavesDesired.topic||event.data.view!==wavesDesired.view||section!==wavesDesired.section))return;
  wavesAwaitingState=false;
  wavesReported={topic:event.data.topic,view:event.data.view,...(section&&{section})};
  if(!wavesReady||!document.body.classList.contains('nf-waves-active'))return;
  wavesDesired={...wavesReported};updateWavesButtons();writeRoute(wavesRouteHash(),true);
 });
 let lastDark=document.body.classList.contains('dark');
 new MutationObserver(()=>{
  const dark=document.body.classList.contains('dark');if(lastDark===dark)return;
  lastDark=dark;sendTheme();
 }).observe(document.body,{attributes:true,attributeFilter:['class']});
 function readRoute(){
  const parts=location.hash.slice(1).split('/');routing=true;
  try{
   if(document.documentElement.hasAttribute('data-element-quiz-embed')){
    const root=document.documentElement;
    if(parts[0]==='chemistry'&&parts.length===2&&['elementnames','elementquiz'].includes(parts[1])) root.dataset.elementQuizEmbed=parts[1];
    else history.replaceState(null,'','#chemistry/'+root.dataset.elementQuizEmbed);
    openPage(root.dataset.elementQuizEmbed);return;
   }
   if(!parts[0]||parts[0]==='subjects'){showSubjects({route:false});return;}
   if(parts[0]==='nutrition'){showNutrition(parts[1]||'all',parts[2]||'practice',{route:false});return;}
   if(parts[0]==='waves'){
    const [,topic,view,section]=parts;
    // Addresses from before the introduction and the two fission sections were combined.
    const moved=topic==='radioaktivitet2'?['radioaktivitet','kom-i-gang',section]:section==='kjerneenergi2'?[topic,view,'kjerneenergi']:null;
    if(moved){
     showWaves(moved[0],moved[1],{route:false,section:moved[2]});
     history.replaceState(history.state,'',wavesRouteHash());
    }else if(view==='fagstoff'&&section==='radon'&&['radioaktivitet','stralevern'].includes(topic)){
     showWaves('stralevern','fagstoff',{route:false,section:'bakgrunnsstraling'});
     history.replaceState(history.state,'',wavesRouteHash());
    }else showWaves(topic,view,{route:false,section});
    return;
   }
   if(parts[0]==='chemistry'&&chemistryPages.has(parts[1])){openPage(parts[1]);return;}
   if(parts.length===1&&chemistryPages.has(parts[0])){openPage(parts[0]);return;}
   showSubjects({route:false});
  }finally{routing=false;}
 }
 window.addEventListener('popstate',readRoute);window.addEventListener('hashchange',readRoute);
 closeMenu();updateGroupState();readRoute();delete document.documentElement.dataset.nfLoading;
 if(document.documentElement.hasAttribute('data-element-quiz-embed')){
  const root=document.documentElement;
  const syncHostTheme=()=>{
   const dark=parent.document.documentElement.dataset.theme==='dark'||parent.document.body.classList.contains('dark');
   root.classList.toggle('dark',dark);
   document.body.classList.toggle('dark',dark);
  };
  syncHostTheme();
  new MutationObserver(syncHostTheme).observe(parent.document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  new MutationObserver(syncHostTheme).observe(parent.document.body,{attributes:true,attributeFilter:['class']});
 }
 // A stable host hook is useful for direct links and keyboard/assistive navigation.
 window.onlyfagNaturfag={openSubjects:showSubjects,openNutrition:showNutrition,openWaves:showWaves,openChemistry:name=>openPage(name),getNutritionState:()=>reported,getWavesState:()=>wavesReported};
})();

