const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
let pw;if(!process.argv.includes('--data-only')){for(const candidate of [process.env.PLAYWRIGHT_MODULE,'playwright',path.resolve(path.dirname(process.execPath),'../node_modules/playwright')].filter(Boolean)){try{pw=require(candidate);break;}catch{}}if(!pw)throw Error('Set PLAYWRIGHT_MODULE to an installed Playwright module.');}
const root=path.resolve(__dirname,'..'),shots=path.resolve(root,'../research/bolger-straling-qa');
const ids=['bolger','fenomener','em','atomer','universet','kommunikasjon','radioaktivitet','stralevern','atmosfaeren'];
const moduleNames=['wave-basics','waves','em-spectrum','atom-topic','universe-topic','communication','radioactivity','cosmos-environment'];
const {publishedIds,menuIds,radiationIds,radiationModules,modulePath,moduleUrl,browserModuleUrl,rendererPath}=require('./bolger-straling-paths.cjs');
const prototypeIds=ids.filter(id=>!publishedIds.includes(id));
const questionTypes=['mcq','number','open','sort','matrix','diagram','reaction'];
const temperatureSliderPosition=kelvin=>String(Math.round(1000*Math.log(kelvin/250)/Math.log(100)));
const physicsOneQuestions=['atom-05','atom-12','atom-13'];
const matrixQuestions=[
 ['bolger','wv-b17',[0,1,0,0]],
 ['atomer','atom-17',[2,1,2,2,1,0,3,4]],
 ['atomer','atom-18',[3,0,2,1]],
 ['atomer','atom-20',[0,1,0]],
 ['universet','ce-u-17',[1,2,0]],
 ['universet','ce-u-08',[0,1]],
 ['universet','ce-u-18',[0,0,0,1]],
 ['kommunikasjon','com-09',[1,2,0]],
 ['radioaktivitet','ra-q27',[2,1]],
 ['radioaktivitet','ra-q4',[2,0]],
 ['radioaktivitet','ra-q1',[0,0,0,2]],
 ['radioaktivitet','ra-q21',[1,0,1,0]],
];
const radioactivityOrder=[19,18,2,25,27,4,8,7,23,24,1,6,21,11,5,28,9,10,13,15,26,12,14,16].map(id=>'ra-q'+id);
const reactionIds=['ra-q23','ra-q24','ra-q5','ra-q14'];
const errors=[],failures=[],warnings=[],coverage=[];
let fixtureClockFactory;
// A limited DOM fixture for running the actual model controllers and examining
// generated SVG geometry. It does not claim browser/layout verification.
function modelFixture(topic,{reducedMotion=true}={}){
 const elements=[],idMap=new Map(),callbacks=[];let time=0;
 const decode=s=>String(s).replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
 const attrMap=s=>{const a={};for(const m of s.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))a[m[1]]=decode(m[2]??m[3]??m[4]??'');return a;};
 function matches(el,selector){
  if(selector.trim().endsWith(':checked')&&!el.checked)return false;
  const chain=selector.trim().split(/\s+/);const last=chain.pop();if(!last)return false;
  const direct=(e,s)=>{const tag=s.match(/^[a-z][\w-]*/i);if(tag&&e.tagName.toLowerCase()!==tag[0].toLowerCase())return false;for(const m of s.matchAll(/#([\w-]+)/g))if(e.id!==m[1])return false;for(const m of s.matchAll(/\.([\w-]+)/g))if(!e.classList.contains(m[1]))return false;for(const m of s.matchAll(/\[([^\]=]+)(?:=["']?([^\]"']*)["']?)?\]/g))if(!(m[1]in e.attributes)||(m[2]!==undefined&&e.attributes[m[1]]!==m[2]))return false;return true;};
  if(!direct(el,last))return false;let ancestor=el.parent;for(let i=chain.length-1;i>=0;i--){while(ancestor&&!direct(ancestor,chain[i]))ancestor=ancestor.parent;if(!ancestor)return false;ancestor=ancestor.parent;}return true;
 }
 class Element{
  constructor(tag='div',attrs={}){this.tagName=tag.toUpperCase();this.attributes={...attrs};this.id=attrs.id||'';this.parent=null;this.children=[];this.events={};this.style={setProperty(k,v){this[k]=String(v);},removeProperty(k){delete this[k];}};this._text='';this._html='';this._value=attrs.value??'';this.checked='checked'in attrs;this.disabled='disabled'in attrs;this.hidden='hidden'in attrs;this.min=attrs.min||'';this.max=attrs.max||'';this.step=attrs.step||'';this.type=attrs.type||(tag==='select'?'select-one':'');this.dataset={};for(const[k,v]of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;elements.push(this);if(this.id)idMap.set(this.id,this);const self=this;this.classList={contains:c=>(self.attributes.class||'').split(/\s+/).includes(c),toggle(c,force){const a=new Set((self.attributes.class||'').split(/\s+/).filter(Boolean));const on=force===undefined?!a.has(c):force;on?a.add(c):a.delete(c);self.attributes.class=[...a].join(' ');return on;},add(...c){c.forEach(x=>this.toggle(x,true));},remove(...c){c.forEach(x=>this.toggle(x,false));}};}
  get value(){if(this.tagName==='SELECT'&&this._value===''){const option=this.children.find(e=>e.tagName==='OPTION'&&'selected'in e.attributes)||this.children.find(e=>e.tagName==='OPTION');return option?.value||'';}return String(this._value);}
  set value(v){this._value=String(v);}
  set textContent(v){this._text=String(v);this.children.forEach(e=>e.parent=null);this.children=[];this._html='';}
  get textContent(){return this._text+this.children.map(e=>e.textContent).join('');}
  set innerHTML(v){this.children.forEach(e=>e.parent=null);this.children=[];this._text='';this._html=String(v);parse(this._html,this);}
  get innerHTML(){return this._html||this.children.map(e=>e.serialize()).join('');}
  get options(){return this.children.filter(e=>e.tagName==='OPTION');}
  get ownerDocument(){return global.document;}
  get parentElement(){return this.parent;}
  get lastElementChild(){return this.children.at(-1)??null;}
  get className(){return this.attributes.class||'';}
  set className(value){this.attributes.class=String(value);}
  hasAttribute(key){return key in this.attributes;}
  matches(selector){return selector.split(',').some(s=>matches(this,s));}
  closest(selector){for(let node=this;node;node=node.parent)if(node.matches(selector))return node;return null;}
  showModal(){this.open=true;this.setAttribute('open','');}
  close(){this.open=false;this.removeAttribute('open');this.dispatch('close');}
  focus(){global.document.activeElement=this;}
  setAttribute(k,v){this.attributes[k]=String(v);if(k==='id'){this.id=String(v);idMap.set(this.id,this);}}
  getAttribute(k){return this.attributes[k]??null;}
  removeAttribute(k){delete this.attributes[k];}
  addEventListener(k,fn){(this.events[k]??=[]).push(fn);}
  removeEventListener(k,fn){this.events[k]=(this.events[k]||[]).filter(f=>f!==fn);}
  dispatch(k,init={}){for(const fn of this.events[k]||[])fn({target:this,currentTarget:this,preventDefault(){},...init});}
  getBoundingClientRect(){const box=(this.attributes.viewBox||'0 0 760 320').split(/\s+/).map(Number);return {left:0,top:0,right:box[2],bottom:box[3],width:box[2],height:box[3]};}
  setPointerCapture(){}
  releasePointerCapture(){}
  append(...nodes){for(const e of nodes){if(e.parent){const at=e.parent.children.indexOf(e);if(at>=0)e.parent.children.splice(at,1);}e.parent=this;this.children.push(e);}this._html='';}
  before(node){const parent=this.parent;if(!parent)return;if(node.parent){const at=node.parent.children.indexOf(node);if(at>=0)node.parent.children.splice(at,1);}node.parent=parent;parent.children.splice(parent.children.indexOf(this),0,node);parent._html='';}
  appendChild(e){this.append(e);return e;}
  remove(){
   if(!this.parent)return;
   this.parent.children.splice(this.parent.children.indexOf(this),1);
   this.parent._html='';
   this.parent=null;
  }
  contains(e){for(;e;e=e.parent)if(e===this)return true;return false;}
  querySelectorAll(s){return elements.filter(e=>e!==this&&this.contains(e)&&s.split(',').some(sel=>matches(e,sel)));}
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
  getContext(){if(!this.context){this.width=+(this.attributes.width||this.width||760);this.height=+(this.attributes.height||this.height||340);this.context=new Proxy({canvas:this,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),measureText:t=>({width:String(t).length*7})},{get(o,k){if(k in o)return o[k];if(typeof k==='symbol')return undefined;return(...args)=>{for(const value of args)if(typeof value==='number')assert.ok(Number.isFinite(value),'Canvas '+String(k)+' uses finite coordinates');};},set(o,k,v){if(typeof v==='number')assert.ok(Number.isFinite(v),'Canvas '+String(k)+' is finite');o[k]=v;return true;}});}return this.context;}
  serialize(){const at=Object.entries(this.attributes).map(([k,v])=>`${k}="${v}"`).join(' ');return `<${this.tagName.toLowerCase()}${at?' '+at:''}>${this._text}${this.children.map(e=>e.serialize()).join('')}</${this.tagName.toLowerCase()}>`;}
 }
 function parse(html,parent){const stack=[parent],voids=new Set(['input','br','hr','img','meta','link','source']);let last=0;for(const m of html.matchAll(/<!--[^]*?-->|<\/?[a-z][^>]*>/gi)){const current=stack.at(-1);current._text+=decode(html.slice(last,m.index).replace(/<[^>]*>/g,''));last=m.index+m[0].length;if(m[0].startsWith('<!--'))continue;const closing=/^<\//.test(m[0]),tag=m[0].match(/^<\/?([\w-]+)/)[1].toLowerCase();if(closing){if(stack.length>1)stack.pop();continue;}const a=attrMap(m[0].slice(tag.length+1).replace(/\/?\s*>$/,'')),e=new Element(tag,a);current.append(e);if(!voids.has(tag)&&!m[0].endsWith('/>'))stack.push(e);}stack.at(-1)._text+=decode(html.slice(last));}
 const root=new Element('main');parse(topic.sections.map(s=>s.body).join(''),root);
 const previous={document:global.document,matchMedia:global.matchMedia,window:global.window,ResizeObserver:global.ResizeObserver};
 const restore=()=>Object.assign(global,previous);
 const documentEvents={};
 global.document={hidden:false,addEventListener(k,fn){(documentEvents[k]??=[]).push(fn);},removeEventListener(k,fn){documentEvents[k]=(documentEvents[k]||[]).filter(f=>f!==fn);},createElementNS:(_,tag)=>new Element(tag),createElement:tag=>new Element(tag),querySelector:s=>root.querySelector(s),getElementById:id=>idMap.get(id)};
 global.matchMedia=()=>({matches:reducedMotion,addEventListener(){},removeEventListener(){}});global.window={matchMedia:global.matchMedia};
 global.ResizeObserver=class{observe(){}disconnect(){}};
 const clock=fixtureClockFactory?.();
 const scope=target=>{const node=typeof target==='string'?root.querySelector(target):target;return node?.closest('.model')||node||root;};
 const api={onFrame(fn,target){if(clock)return clock.onFrame(fn,scope(target));callbacks.push(fn);fn(time);return()=>callbacks.splice(callbacks.indexOf(fn),1);},repaint(target){if(clock){if(arguments.length)clock.repaint(scope(target));else clock.repaint();}else callbacks.forEach(fn=>fn(time));},now:target=>clock?clock.now(scope(target)):time,isPaused:target=>clock?clock.isPaused(scope(target)):false,play(target){clock?.setPaused(scope(target),false);}};
 let cleanup;try{cleanup=topic.mount(root,api);}catch(e){restore();throw e;}
 return{root,get:id=>idMap.get(id),dispatchDocument(k,init={}){for(const fn of documentEvents[k]||[])fn({target:global.document,preventDefault(){},...init});},tick(t){if(clock)clock.advance(t-time);time=t;if(!clock)api.repaint();},pause(target,value=true){assert.ok(clock,'Scoped fixture clock is configured');clock.setPaused(scope(target),value);},now:target=>api.now(target),change(id,value,event='input'){const el=idMap.get(id);assert.ok(el,'Missing control '+id);el.value=value;el.dispatch(event);},click(id){const el=idMap.get(id);assert.ok(el,'Missing button '+id);el.dispatch('click');},html:()=>root.serialize(),destroy(){try{if(cleanup)cleanup();if(clock)clock.clear();}finally{restore();}}};
}
const server=http.createServer((req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let file=path.join(root,pathname);
  // GitHub Pages serves /naturfag from naturfag.html alongside the naturfag directory.
  if(!pathname.endsWith('/')&&!path.extname(file)&&fs.existsSync(file+'.html'))file+='.html';
  if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  const contentTypes={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp'};
  res.setHeader('Content-Type',contentTypes[path.extname(file)]||'application/octet-stream');
  res.end(fs.readFileSync(file));
 }catch{res.writeHead(404);res.end('missing');}
});
// WAVES_SHARD=2/4 runs the second quarter of the browser checks, so the parts can run side by side.
const [shard,shards]=(process.env.WAVES_SHARD||'1/1').split('/').map(Number);
let attempts=0;
async function attempt(label,fn){if(attempts++%shards!==shard-1)return;try{await fn();coverage.push(label);}catch(e){failures.push(label+': '+e.message);console.error('FAIL '+label+': '+e.message);}}
function assertNumericQuestion(q){
 if(q.fields)assert.ok(q.fields.length>1&&q.fields.every(field=>field.label&&typeof field.unit==='string'),q.id);
 for(const field of q.fields??[q])assert.ok(Number.isFinite(field.value)&&(field.tolerance===undefined||field.tolerance>=0),q.id);
}
function assertMatrixQuestion(q,correct){
 assert.equal(q.type,'matrix');
 assert.deepEqual(q.rows.map(row=>row.correct),correct);
 for(const row of q.rows){
  const choices=row.choices??q.columns;
  assert.equal(new Set(choices).size,choices.length);
  assert.ok(row.correct>=0&&row.correct<choices.length);
 }
}
(async()=>{
 const source=[],sourceModules={};for(const file of moduleNames){sourceModules[file]=await import(moduleUrl(file));const m=sourceModules[file];source.push(...(m.topics??[m.emTopic??m.atomTopic??m.universeTopic]));}
 assert.deepEqual(source.map(t=>t.id).sort(),ids.slice().sort());
 const unique=new Set(),numeric=new Map();
 for(const t of source){assert.ok(t.sections.length&&t.terms.length&&t.questions.length>=10,t.id);for(const q of t.questions){assert.ok(!unique.has(q.id)&&q.prompt&&q.answer,q.id);unique.add(q.id);assert.ok(questionTypes.includes(q.type),q.id);if(q.type==='mcq')assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.choices.length,q.id);if(q.type==='number'){assertNumericQuestion(q);numeric.set(q.id,q);}}}
 const expected={'wv-b3':5/2,'wv-b4':1/2.5,'wv-b5':345/440,'wv-b6':4/2,'wv-b9':340*3,'wv-f1':35,'wv-f6':3+3,'em-03':3e8/1e8,'em-04':3e8/(500e-9)/1e14,'em-17':500,'atom-05':-.24-(-.54),'atom-12':6.63e-34*5e14/1e-19,'com-04':5*8,'ra-q9':Math.log2(40/5)*5730,'ra-q10':3000*2**(-12/4),'sv-q7':250*20,'sv-q8':2.5*1000,'ce-a-08':340*(1-.3),'ce-a-09':238-230};
 for(const [id,value]of Object.entries(expected)){const q=numeric.get(id);assert.ok(q,id);assert.ok(Math.abs(q.value-value)<1e-8*Math.max(1,Math.abs(value)),id+' incorrect answer');}
 assert.deepEqual(numeric.get('wv-b13').fields.map(field=>field.value),[10/15,1.5]);
 assert.deepEqual(numeric.get('wv-b14').fields.map(field=>field.value),[2,3,4,.25,.5]);
 assert.deepEqual(numeric.get('ra-q2').fields.map(({label,value})=>[label,value]),[['Protoner',26],['Nøytroner',30],['Nukleoner',56],['Protoner',53],['Nøytroner',78],['Nukleoner',131]]);
 const originalIds=[...Array.from({length:12},(_,i)=>'wv-b'+(i+1)),...Array.from({length:14},(_,i)=>'wv-f'+(i+1)),...['em','atom','com'].flatMap(p=>Array.from({length:12},(_,i)=>p+'-'+String(i+1).padStart(2,'0'))),...Array.from({length:16},(_,i)=>'ra-q'+(i+1)),...Array.from({length:17},(_,i)=>'sv-q'+(i+1)),...['ce-u','ce-a'].flatMap(p=>Array.from({length:14},(_,i)=>p+'-'+String(i+1).padStart(2,'0')))];
 const newRadioactivityIds=['ra-q18','ra-q19','ra-q21','ra-q23','ra-q24','ra-q25','ra-q26','ra-q27','ra-q28'];
 assert.deepEqual([...unique].sort(),[...originalIds.filter(id=>!['atom-09','atom-11','ce-u-06','ce-u-09','ra-q3'].includes(id)),'wv-b13','wv-b14','wv-b17','atom-13','atom-15','atom-16','atom-17','atom-18','atom-19','atom-20','atom-21','atom-22','em-15','em-16','em-17','em-19','ce-u-15','ce-u-16','ce-u-17','ce-u-18',...newRadioactivityIds].sort());
 assert.equal(unique.size,147);
 const publicTopics=source.filter(t=>publishedIds.includes(t.id));
 assert.deepEqual(publicTopics.map(t=>t.id),publishedIds);
 assert.deepEqual(publicTopics.map(t=>t.questions.length),[14,12,18,19,17,12,24,17]);
 assert.deepEqual(source.flatMap(topic=>topic.questions).filter(question=>question.type==='sort').map(question=>question.id),['em-15','atom-19','ra-q18']);
 assert.deepEqual(source.flatMap(topic=>topic.questions).filter(question=>question.type==='diagram').map(question=>question.id),['em-19','atom-10','atom-21','atom-22']);
 assert.deepEqual(source.flatMap(topic=>topic.questions).filter(question=>question.type==='reaction').map(question=>question.id),reactionIds);
 assert.deepEqual(source.flatMap(topic=>topic.questions).filter(question=>question.type==='matrix').map(question=>question.id),matrixQuestions.map(([,id])=>id));
 for(const [topicId,id,correct] of matrixQuestions)assertMatrixQuestion(source.find(topic=>topic.id===topicId).questions.find(q=>q.id===id),correct);
 assert.equal(publicTopics.find(topic=>topic.id==='bolger').questions.at(-1).id,'wv-b17');
 const {emTopic}=sourceModules['em-spectrum'];
 assert.equal(emTopic.sections[2].title,'Hvitt lys');
 assert.equal(emTopic.questions.find(question=>question.id==='em-16').type,'mcq');
 const colorQuestions=emTopic.questions.findIndex(question=>question.id==='em-06')+1;
 assert.deepEqual([emTopic.questions[colorQuestions].id,emTopic.questions[colorQuestions].type],['em-19','diagram']);
 assert.equal(emTopic.questions.at(-1).id,'em-17');
 assert.equal(numeric.get('em-17').unit,'s');
 assert.equal(numeric.get('em-17').level,'Utfordring*');
 const mnemonic=emTopic.questions.find(question=>question.id==='em-02');
 assert.match(mnemonic.prompt,/GRUS I MIKRO-RADIO/);
 assert.match(mnemonic.answer,/gamma.*høyest energi per foton/is);
 assert.match(emTopic.questions.find(question=>question.id==='em-10').prompt,/«Mobilen bruker mikrobølger, så å bruke den er som å ha en mikrobølgeovn rett ved hodet\.»/);
 assert.match(numeric.get('wv-b14').prompt,/<svg class="q-wave-figure"/);
 for(const topic of publicTopics)assert.ok(!topic.terms.some(t=>/knut|\bbuk/i.test(t.term)),'Buk and knute are excluded from the published concept lists.');
 for(const [questionId,topicId] of [['wv-b8','em'],['wv-f3','em'],['wv-f13','universet']])assert.equal(source.find(t=>t.questions.some(q=>q.id===questionId))?.id,topicId,'Moved question belongs to its current teaching topic: '+questionId);
 const standingTask=publicTopics[0].questions.find(q=>q.id==='wv-b11');assert.ok(standingTask&&!/knut|\bbuk/i.test(standingTask.prompt+' '+standingTask.answer),'Standing-wave reasoning does not require the excluded glossary terms.');
 const publicEntry=fs.readFileSync(path.join(root,'naturfag/bolger-straling/entry.js'),'utf8');
 assert.deepEqual([...publicEntry.matchAll(/import \{(?:topics as \w+|emTopic|atomTopic|universeTopic)\} from ['"]([^'"]+)['"]/g)].map(m=>m[1].split('?')[0]).sort(),['./atom-topic.js','./communication.js','./em-spectrum.js','./radioactivity.js','./radioaktivitet2/topic.js','./universe-topic.js','./wave-basics.js','./waves.js'],'The published entry imports all released topic modules.');
 const {atomTopic}=sourceModules['atom-topic'];
 assert.equal(atomTopic.id,'atomer');
 assert.equal(atomTopic.sections[0].title,'Spekteret til hydrogen');
 assert.equal(atomTopic.sections.length,5);
 assert.ok(atomTopic.sections.every(section=>!/Nordlyset forteller|Kan ett foton ionisere/.test(section.title)));
 assert.equal(atomTopic.resources.filter(resource=>new URL(resource.url).hostname==='ndla.no').length,3);
 for(const [term,area,level] of [['Lymanlinjer',/ultrafiolette/,/n = 1/],['Balmerlinjer',/synlige/,/nivå 2/],['Paschenlinjer',/infrarøde/,/nivå 3/]]){
  const definition=atomTopic.terms.find(entry=>entry.term===term)?.definition;
  assert.match(definition,area);
  assert.match(definition,level);
 }
 assert.equal(atomTopic.questions[atomTopic.questions.findIndex(question=>question.id==='atom-08')+1].id,'atom-17');
 assert.deepEqual(atomTopic.questions.slice(-8).map(question=>question.id),['atom-18','atom-21','atom-22','atom-19','atom-20',...physicsOneQuestions]);
 assert.deepEqual(atomTopic.questions.filter(question=>question.course==='Fysikk 1').map(question=>question.id),physicsOneQuestions);
 for(const question of atomTopic.questions.filter(question=>question.id!=='atom-20')){
  assert.match(question.figure,new RegExp('<svg[^>]*data-atom-figure="'+question.id+'"'));
  assert.match(question.figure,/<desc\b[^>]*>[^<]+<\/desc>|aria-label="[^"]+"/);
 }
 const discharge=atomTopic.questions.find(question=>question.id==='atom-08');
 assert.equal(discharge.type,'open');
 assert.match(discharge.prompt,/gass(?:en)? i røret|gassrør/i);
 const starSpectrum=atomTopic.questions.find(question=>question.id==='atom-07');
 assert.match(starSpectrum.prompt,/målt lyset fra en ukjent stjerne/);
 assert.equal(starSpectrum.choices[starSpectrum.correct],'Hydrogen og helium');
 assert.deepEqual(sourceModules.communication.topics.map(t=>t.id),['kommunikasjon']);
 assert.deepEqual(sourceModules.radioactivity.topics.map(t=>t.id),radiationIds);
 assert.deepEqual(sourceModules['cosmos-environment'].topics.map(t=>t.id),['atmosfaeren']);
 const prototypeEntry=fs.readFileSync(path.join(root,'prototyper/bolger-straling/app.js'),'utf8');
 assert.doesNotMatch(prototypeEntry,/(?:wave-basics|waves|communication|radioactivity)\.js/);
 for(const name of radiationModules)assert.ok(fs.existsSync(modulePath(name)),'The radiation module is published: '+name);
 for(const file of ['wave-basics.js','waves.js','em-spectrum.js','absorption.js','em-atoms.js','atom-lab.js','element-spectra.js','element-spectra-data.js','universe-topic.js','blackbody-lab.js','cosmology-timeline.js','bigbang-evidence.js','stellar-lifecycle.js','stellar-spectra.js','green-star-question.js','planck-cmb.webp','sollys-og-syn.webp','stellar-art',...radiationModules.map(name=>name+'.js')])assert.ok(!fs.existsSync(path.join(root,'prototyper/bolger-straling',file)),'Published modules and assets have one canonical source: '+file);
 const appSource=fs.readFileSync(rendererPath,'utf8');
 assert.ok(!appSource.includes('animation-speed'),'The global animation-speed control was removed.');
 assert.ok(!appSource.includes('id="pause-button"'),'The global pause control was removed.');
 assert.ok(!appSource.includes('class="filterbar"'),'Exercise banks omit the filters.');
 assert.ok(!appSource.includes('Begrepene du trenger for å forklare sammenhengene.'),'Concept lists start directly with the terms.');
 const topicRender=appSource.match(/function renderTopic\(\)\{([\s\S]*?)\nfunction resourceHtml/)[1];
 assert.ok(!/t\.(kicker|summary)/.test(topicRender),'Topic content should not repeat its overview kicker or summary.');
 const helperModules={};for(const name of ['atom-lab','waves-rainbow','isotope-data','math-presentation','animation-clock'])helperModules[name]=await import(moduleUrl(name));
 fixtureClockFactory=helperModules['animation-clock'].createAnimationClock;
 const {solutionHtml}=helperModules['math-presentation'];
 assert.equal(numeric.size,22,'All numeric questions receive the shared solution format.');
 for(const q of numeric.values()){const html=solutionHtml(q);assert.ok(html.includes('calc-lines')&&html.includes('calc-row')&&html.includes('calc-rhs'),q.id+' has aligned calculation rows');assert.notEqual(html,q.answer,q.id+' has the shared mathematical presentation');}
 const fallback={id:'not-a-worked-example',answer:'Keep this explanation.'};assert.equal(solutionHtml(fallback),fallback.answer);
 const streamQuestion=sourceModules.communication.topics[0].questions.find(question=>question.id==='com-10');
 assert.equal(streamQuestion.choices[streamQuestion.correct],'340 m');
 assert.match(solutionHtml(streamQuestion),/340 m[\s\S]*fram samtidig/);
 assert.ok(!topicRender.includes('class="section-links"')&&!topicRender.includes('nextHtml('),'Topic chip navigation and next-topic panels are removed.');
 const pageSource=fs.readFileSync(path.join(root,'prototyper/bolger-straling.html'),'utf8');assert.ok(!pageSource.includes('Utforsk sammenhenger. Bruk fagbegrepene.'),'The footer slogan is removed.');
 const wf=sourceModules['wave-basics'].waveFrequency;assert.equal(wf(6,2),3);assert.equal(wf(.5,8),.0625);
 const sum=sourceModules.waves.interferenceDisplacement;
 for(const t of [0,.13,.7,2])for(let i=0;i<40;i++){const x=i/10;assert.ok(Math.abs(sum(x,t,2,2,180,2))<1e-10,'Matched opposite-phase waves cancel everywhere.');assert.ok(Math.abs(sum(x,t,2,2,0,2)-2*Math.sin(2*Math.PI*(x/2-t)))<1e-10,'In-phase sum doubles the component.');}
 const rainbow=helperModules['waves-rainbow'];const normal=rainbow.refractRay([.5,Math.sqrt(.75)],[0,-1],1,1.5);assert.ok(Math.abs(normal[0]-1/3)<1e-10,'Snell law sets the transmitted direction.');
 const red=rainbow.rainbowAngles(1.331),violet=rainbow.rainbowAngles(1.343);assert.ok(red.rainbowDeg>41&&red.rainbowDeg<43&&violet.rainbowDeg>39&&violet.rainbowDeg<42&&red.rainbowDeg>violet.rainbowDeg);
 for(const n of [1.331,1.343]){const ray=rainbow.traceRainbow(n);assert.ok(Math.abs(ray.angleDeg-rainbow.rainbowAngles(n).rainbowDeg)<1e-8);for(const p of [ray.entry,ray.reflection,ray.exit])assert.ok(Math.abs(Math.hypot(...p)-1)<1e-9);}
 for(const order of [1,2])for(const n of [1.331,1.343]){const ray=rainbow.traceRainbow(n,null,order);assert.equal(ray.reflectionPoints.length,order);assert.ok(Math.abs(ray.angleDeg-rainbow.rainbowAngles(n,order).rainbowDeg)<1e-8);for(const p of [ray.entry,...ray.reflectionPoints,ray.exit])assert.ok(Math.abs(Math.hypot(...p)-1)<1e-9);}assert.ok(rainbow.rainbowAngles(1.343,2).rainbowDeg>rainbow.rainbowAngles(1.331,2).rainbowDeg,'Secondary rainbow reverses the primary color order.');
 assert.ok(rainbow.tracePrism(1.53,18).deviationDeg>rainbow.tracePrism(1.50,18).deviationDeg,'Violet is deflected more than red by the prism.');
 const H=6.62607015e-34,C=299792458;
 const iso=helperModules['isotope-data'];
 const chartSource=fs.readFileSync(path.join(root,'data/fysikk2/nuklidekart.html'),'utf8');
 const embeddedNuclides=JSON.parse(chartSource.match(/<script id="embedded-data"[^>]*>(.*?)<\/script>/s)[1]);
 const lightNuclides=embeddedNuclides.filter(({z})=>z>=1&&z<=20);
 assert.deepEqual(iso.verifiedIsotopes.map(({z,n})=>[z,n]),lightNuclides.map(({z,n})=>[z,n]));
 for(const item of iso.verifiedIsotopes){
  assert.equal(item.a,item.z+item.n);
  const decay=iso.getPreferredDecay(item.z,item.n);
  if(item.stable!==false||!item.decay){assert.equal(decay,null);continue;}
  assert.ok(decay,item.symbol+'-'+item.a+' has a modelled daughter');
  for(const property of ['a','z']){
   const count=particles=>particles.reduce((sum,particle)=>sum+particle[property],0);
   assert.equal(count([decay.parent,...decay.incoming]),count([decay.daughter,...decay.outgoing]),item.symbol+'-'+item.a+' conserves '+property);
  }
 }
 assert.equal(iso.getIsotope(1,99),null,'An unlisted nucleus has unknown status.');
 assert.equal(iso.getPreferredDecay(1,99),null);
 assert.equal(iso.getIsotope(6,6).stable,true);
 assert.equal(iso.getIsotope(6,8).stable,false);
 assert.equal(iso.getIsotope(11,6).stable,null);
 const carbonDecay=iso.getPreferredDecay(6,8);
 assert.deepEqual([carbonDecay.mode,carbonDecay.daughter.z,carbonDecay.daughter.n],['beta-',7,7]);
 const radioactivity=source.find(topic=>topic.id==='radioaktivitet');
 const protection=source.find(topic=>topic.id==='stralevern');
 assert.deepEqual(radioactivity.sections.flatMap(section=>section.anchor?[section.anchor]:[]),['bygg-en-isotop','nuklidekart','ladning','halveringstid']);
 const introSection=radioactivity.sections[0];
 assert.deepEqual([introSection.title,introSection.anchorInBody],['Atomkjerner og isotoper',true]);
 assert.match(introSection.body,/class="[^"]*\bra-isotope-intro\b/);
 assert.match(introSection.body,/<h3\b[^>]*id="wave-anchor-bygg-en-isotop"/);
 assert.match(introSection.body,/id="ra-isotope-preset"/);
 assert.doesNotMatch(introSection.body,/<button\b[^>]*ra-concepts-toggle|class="rb-life-axis"/);
 assert.equal(radioactivity.sections[1].anchor,'nuklidekart');
 assert.equal(radioactivity.sections[1].title,'Nuklidekartet gir oss oversikten over alle kjente isotoper');
 assert.match(radioactivity.sections[1].body,/Én rute = én isotop/);
 assert.doesNotMatch(JSON.stringify(radioactivity),/[Ee]lektroninnfang|\bEC\b|\b[ZN]\s*=\s*\d|\([ZN]\)/);
 assert.match(radioactivity.sections[2].body,/id="rd-decay-model"/);
 assert.ok(radioactivity.sections.every(section=>!section.body.includes('data-radon-from')));
 assert.match(radioactivity.sections.find(section=>section.anchor==='nuklidekart').body,/guide=1/);
 const [backgroundRadiation,doses]=protection.sections.slice(2,4);
 assert.deepEqual([backgroundRadiation.title,backgroundRadiation.anchor],['Bakgrunnsstråling','bakgrunnsstraling']);
 assert.match(backgroundRadiation.body,/data-radon-from="Ra-226" data-radon-to="Rn-222"/);
 assert.doesNotMatch(backgroundRadiation.body,/id="ri-internal"/);
 assert.deepEqual([doses.title,doses.anchor],['Stråledoser','straledoser']);
 assert.match(doses.body,/id="ri-internal"/);
 assert.doesNotMatch(protection.sections[1].body,/id="ri-shield-run"/);
 const fieldSection=radioactivity.sections[3];
 assert.match(fieldSection.body,/id="sv-alpha-dot"/);
 assert.doesNotMatch(fieldSection.body,/id="sv-(?:field-strength|field-out|reverse-field)"/);
 assert.ok(protection.sections.every(section=>!section.body.includes('sv-alpha-dot')));
 assert.match(radioactivity.sections[4].body,/Datering med karbon-14/);
 const energySection=protection.sections.find(section=>section.anchor==='kjerneenergi');
 assert.deepEqual([...energySection.body.matchAll(/<button\b[^>]*data-ne-mode="([^"]+)"/g)].map(([,mode])=>mode),['fission','runaway','fusion']);
 assert.equal((energySection.body.match(/<canvas\b/g)||[]).length,1);
 assert.match(energySection.body,/<input\b[^>]*id="ne-time"/);
 const usesNuclideChart=q=>q.figure?.includes('class="q-nuclide-chart"');
 assert.deepEqual(radioactivity.questions.map(q=>q.id),radioactivityOrder);
 // Exercise the whole isotope decks, including the rollover to the next shuffle.
 const practiceById=id=>radioactivity.questions.find(q=>q.id===id).practice;
 const byIsotope=new Map(embeddedNuclides.map(d=>[d.symbol+'-'+d.a,d]));
 const byNumbers=new Map(embeddedNuclides.map(d=>[d.z+'-'+d.a,d]));
 for(let round=0;round<40;round++){
  const count=practiceById('ra-q2').next();
  for(const {label,start} of count.fieldParts){
   const {z,a}=byIsotope.get(label.match(/\(([^)]+)\)/)[1]);
   assert.deepEqual(count.fields.slice(start,start+3).map(f=>f.value),[z,a-z,a]);
   assert.ok(solutionHtml(count).includes(a+' − '+z));
  }
  const [symbol,alpha]=practiceById('ra-q27').next().rows;
  const [,element,mass,protons]=symbol.choices[symbol.correct].match(/aria-label="(\w+), nukleontall (\d+), protontall (\d+)"/);
  assert.equal(byIsotope.get(element+'-'+mass).z,Number(protons));
  assert.equal(new Set(symbol.choices).size,4);
  const product=byIsotope.get(alpha.choices[alpha.correct]);
  const parent=byNumbers.get((product.z+2)+'-'+(product.a+4));
  assert.equal(parent.decay1,'A');
  assert.ok(alpha.label.includes('-'+parent.a+'-kjerne'));
  const trio=practiceById('ra-q1').next();
  const [stable,...radiation]=trio.rows;
  const selected=stable.choices[stable.correct];
  const labels=trio.prompt.match(/[A-Z][a-z]?-\d+/g);
  assert.equal(new Set(stable.choices).size,4);
  assert.ok(trio.figure.includes('region='+labels[1]));
  for(const [index,label] of labels.entries()){
   const d=byIsotope.get(label),isStable=d.halfLife==='STABLE';
   assert.equal(selected==='Alle tre'||selected.includes(label),isStable,label);
   assert.equal(radiation[index].correct,isStable?0:{'B-':2,'B+':3,'EC+B+':3}[d.decay1],label);
  }
 }
 const massChallenge=radioactivity.questions.find(q=>q.id==='ra-q28');
 assert.equal(massChallenge.type,'open');
 assert.equal(massChallenge.level,'Utfordring');
 const massElements=[...massChallenge.figure.matchAll(/\sdata-element="([A-Z][a-z]?)"/g)].map(match=>match[1]);
 assert.equal(new Set(massElements).size,118);
 const chlorine=massChallenge.figure.split(' data-element=').find(cell=>cell.startsWith('"Cl"'));
 assert.match(chlorine,/35,45/);
 for(const label of ['Cl-35','Cl-37','35,45'])assert.ok(massChallenge.answer.includes(label),label+' in chlorine calculation');
 const halfLifeGraph=numeric.get('ra-q9').figure;
 assert.match(halfLifeGraph,/Antall halveringstider/);
 assert.match(halfLifeGraph,/C-14 igjen \(g\)/);
 assert.doesNotMatch(halfLifeGraph,/søyle|stroke-dasharray/i);
 assert.match(halfLifeGraph,/<polyline\b|<path\b[^>]*\bd="M[^"]*(?:[QC]|L[^"]*L)/i);
 const symbolReaction=radioactivity.questions.find(q=>q.id==='ra-q27');
 assert.equal(symbolReaction.layout,'choices');
 const [radonSymbol,radiumReaction]=symbolReaction.rows;
 assert.equal(radonSymbol.choices.length,4);
 assert.ok(radonSymbol.choices.every(choice=>choice.includes('<mmultiscripts>')));
 assert.match(radonSymbol.choices[radonSymbol.correct],/aria-label="Rn, nukleontall 220, protontall 86"/);
 assert.equal(radiumReaction.choices[radiumReaction.correct],'Rn-222');
 assert.doesNotMatch([radiumReaction.label,...radiumReaction.choices].join(' '),/\d+ protoner/);
 const alphaReaction=radioactivity.questions.find(q=>q.id==='ra-q4');
 assert.equal(alphaReaction.layout,'choices');
 const [particleModel,radiationType]=alphaReaction.rows;
 assert.equal(particleModel.choices[particleModel.correct],'Modell 3');
 assert.deepEqual(radiationType.choices,['Alfa (α)','Beta pluss (β⁺)','Beta minus (β⁻)','Gamma (γ)']);
 for(const id of reactionIds){
  const q=radioactivity.questions.find(q=>q.id===id);
  assert.ok(q.figure&&typeof q.mountFigure==='function',id+' renders and grades an interactive exercise.');
 }
 for(const [id,fields] of [['ra-q23',5],['ra-q24',7]]){
  const q=radioactivity.questions.find(q=>q.id===id);
  assert.equal([...(q.reaction||q.figure).matchAll(/\bdata-rp-field\b/g)].length,fields);
  assert.match(q.figure,/class="q-periodic-table"/);
  if(id==='ra-q23')assert.doesNotMatch(q.figure,/<details\b/);
  else assert.match(q.figure,/Vis periodesystemet/);
  assert.equal(usesNuclideChart(q),false);
 }
 const mapQuestions=radioactivity.questions.filter(usesNuclideChart);
 assert.deepEqual(mapQuestions.map(q=>q.id),['ra-q1','ra-q6','ra-q21','ra-q11','ra-q14','ra-q16']);
 assert.ok(radioactivityOrder.indexOf('ra-q24')<radioactivityOrder.indexOf(mapQuestions[0].id),'Reaction practice precedes the first map exercise.');
 for(const id of ['ra-q1','ra-q21'])assert.match(mapQuestions.find(q=>q.id===id).figure,/legend=0/);
 assert.deepEqual(mapQuestions.filter(q=>q.figure.includes('data-details')).map(q=>q.id),['ra-q16']);
 assert.match(radioactivity.questions.find(q=>q.id==='ra-q26').figure,/data-smoke-toggle/);
 assert.ok(radioactivity.questions.filter(q=>q.figure).length>=12);
 const {blackbodyPhysics:bb}=await import(moduleUrl('blackbody-viewport'));
 assert.ok(bb);
 const universe=source.find(topic=>topic.id==='universet');
 const universeIntro=universe.sections[0],question=id=>universe.questions.find(item=>item.id===id);
 const {solarAbsorptionAt}=await import(moduleUrl('solar-spectrum-data'));
 for(const wavelength of [588.995,589.592]){
  assert.ok(solarAbsorptionAt(wavelength)>.85,'Both laboratory sodium lines resolve in the measured spectrum.');
 }
 assert.ok(solarAbsorptionAt(589.294)<.55,'The spectrum resolves the space between the sodium lines.');
 assert.equal(question('ce-u-05').type,'mcq');
 assert.match(question('ce-u-05').choices[question('ce-u-05').correct],/A\s*,\s*B\s*,\s*C/);
 assert.match(question('ce-u-05').figure,/data-star-temperature/);
 assert.equal(universe.questions[universe.questions.findIndex(task=>task.id==='ce-u-05')+1].id,'ce-u-17');
 assert.equal(question('ce-u-07').type,'open');
 assert.match(question('ce-u-07').figure,/data-stellar-spectrum/);
 assert.match(question('ce-u-07').answer,/stjerne B/i);
 assert.deepEqual(question('ce-u-08').columns,['Mot oss','Bort fra oss']);
 assert.match(question('ce-u-08').figure,/data-star-doppler-figure/);
 assert.equal(question('ce-u-15').type,'open');
 assert.match(question('ce-u-15').figure,/data-ce-green-star/);
 assert.equal(universe.questions[universe.questions.findIndex(task=>task.id==='ce-u-11')+1].id,'ce-u-16');
 assert.equal(question('ce-u-16').type,'mcq');
 assert.equal(question('ce-u-16').orderedChoices,true);
 assert.match(question('ce-u-16').choices[question('ce-u-16').correct],/2\s*700\s*°C/);
 assert.equal(universe.questions.at(-1).id,'ce-u-14');
 assert.match(question('ce-u-14').prompt,/fjerne galakser har kommet lenger fra hverandre.*Blir jorda også større\?/);
 assert.doesNotMatch(question('ce-u-14').prompt,/skalafaktor/);
 assert.equal(universeIntro.title,'Hvorfor ser vi akkurat de bølgelengdene vi gjør?');
 assert.match(universeIntro.body,/Øynene våre er tilpasset sollyset/);
 assert.match(universeIntro.body,/380–780 nanometer/);
 assert.match(universeIntro.body,/<img\b[^>]+src="[^"]*sollys-og-syn\.webp"[^>]+alt="[^"]+"/);
 for(const T of [300,2500,5800,12000]){assert.ok(Math.abs(bb.totalExitance(T)/(5.670374419e-8*T**4)-1)<1e-8);const peak=bb.peakWavelength(T);assert.ok(Math.abs(peak*T-2897.771955)<1);for(const um of [.5,1,10]){const metres=um*1e-6,expected=2*Math.PI*H*C*C/(metres**5*Math.expm1(H*C/(metres*1.380649e-23*T)))*1e-6;const actual=bb.spectralExitance(um,T);assert.ok(Math.abs(actual-expected)<=Math.max(1e-200,expected*1e-8),'Absolute spectral exitance including pi and micrometre conversion');}assert.ok(bb.visibleExitance(T)>=0&&bb.visibleExitance(T)<bb.totalExitance(T));}
 assert.ok(bb.spectralExitance(.5,12000)>bb.spectralExitance(.5,5800),'The curves retain their actual temperature-dependent height.');
 for(const [a,b]of [[1,100],[100,1]]){const v=bb.easing(a,b,.1);assert.ok(v>Math.min(a,b)&&v<Math.max(a,b),'Autoscale easing must remain bounded and positive.');}
 const basicFixture=modelFixture(source.find(t=>t.id==='bolger'));
 try{
  assert.equal(source.find(t=>t.id==='bolger').sections.length,3);assert.equal(basicFixture.root.querySelectorAll('[data-wb-mode]').length,2);assert.equal(basicFixture.get('wv-frequency'),undefined,'Frequency is calculated, not independently adjustable.');
  basicFixture.change('wv-wavelength',2);basicFixture.change('wv-speed',6);assert.match(basicFixture.get('wv-travel-readout').textContent,/3 Hz/);
  const wavePath=()=>basicFixture.get('wv-travel').querySelectorAll('path').find(e=>e.getAttribute('stroke-width')==='3.5').getAttribute('d');
  basicFixture.tick(1);const before=wavePath();basicFixture.change('wv-speed',9);assert.equal(basicFixture.get('wv-wavelength').value,'2');assert.equal(wavePath(),before,'Changing speed keeps the current phase and wavelength continuous.');
  for(const button of ['wv-transverse','wv-longitudinal']){basicFixture.click(button);assert.equal(basicFixture.get(button).getAttribute('aria-pressed'),'true');}
  const wave2d=basicFixture.get('wv-particles'),wave3d=basicFixture.get('wv-spatial');
  assert.strictEqual(wave2d.closest('.model'),wave3d.closest('.model'));
  assert.strictEqual(basicFixture.get('wv-show-2d').closest('.wb-wave-stage'),wave2d.closest('.wb-wave-stage'));
  assert.equal(wave2d.hasAttribute('hidden'),false);
  assert.equal(wave3d.hasAttribute('hidden'),true);
  basicFixture.click('wv-show-3d');
  assert.equal(basicFixture.get('wv-show-3d').getAttribute('aria-pressed'),'true');
  assert.equal(wave2d.hasAttribute('hidden'),true);
  assert.equal(wave3d.hasAttribute('hidden'),false);
  assert.equal(basicFixture.get('wv-longitudinal').getAttribute('aria-pressed'),'true','The selected wave type survives switching views.');
  assert.equal(basicFixture.now(wave2d),basicFixture.now(wave3d),'Both views use the same clock.');
  basicFixture.click('wv-show-2d');
  assert.equal(basicFixture.get('wv-show-2d').getAttribute('aria-pressed'),'true');
  assert.equal(wave2d.hasAttribute('hidden'),false);
  assert.equal(wave3d.hasAttribute('hidden'),true);
  assert.equal(basicFixture.get('wv-sound').tagName,'CANVAS');
  basicFixture.change('wv-harmonic',3);assert.match(basicFixture.get('wb-standing-readout').textContent,/3 buker/);assert.match(basicFixture.get('wb-standing-readout').textContent,/4 knuter/);
  basicFixture.click('wb-examples-open');basicFixture.click('wb-example-water-tab');basicFixture.change('wb-water-depth',.1);const orbit=()=>basicFixture.get('wv-water').querySelectorAll('circle').find(e=>e.getAttribute('stroke-dasharray')==='3 3');const shallow=+orbit().getAttribute('r');basicFixture.change('wb-water-depth',1.3);assert.ok(+orbit().getAttribute('r')<shallow);
  const travel=basicFixture.get('wv-travel'),particles=basicFixture.get('wv-particles');basicFixture.pause(travel);const travelBefore=travel.serialize(),particlesBefore=particles.serialize(),frozenTime=basicFixture.now(travel);basicFixture.tick(1.1);assert.equal(travel.serialize(),travelBefore,'Pausing the travel model freezes only that figure.');assert.notEqual(particles.serialize(),particlesBefore,'Other model clocks keep running.');basicFixture.change('wv-amplitude',1);assert.equal(basicFixture.now(travel),frozenTime);assert.notEqual(travel.serialize(),travelBefore,'Paused controls repaint the same simulation time.');basicFixture.pause(travel,false);basicFixture.tick(1.2);assert.ok(Math.abs(basicFixture.now(travel)-frozenTime-.1)<1e-10);
  for(const t of [2,20]){basicFixture.tick(t);assert.ok(!/NaN|Infinity|undefined/.test(basicFixture.html()));}
 }finally{basicFixture.destroy();}
 const radioFixture=modelFixture(radioactivity,{reducedMotion:false});
 try{
  const radioCount=()=>['ra-proton-out','ra-neutron-out'].map(id=>Number(radioFixture.get(id).textContent));
  const presetValues=radioFixture.get('ra-isotope-preset').querySelectorAll('option').map(option=>option.value).filter(Boolean);
  const expectedPresets=embeddedNuclides.filter(({z,n})=>z>=1&&z<=10&&n>=0&&n<=12).map(({z,n})=>`${z},${n}`);
  assert.deepEqual(presetValues.slice().sort(),expectedPresets.slice().sort());
  assert.deepEqual(radioCount(),[6,8],'The builder opens on C-14.');
  assert.equal(radioFixture.get('ra-protons'),undefined);
  assert.equal(radioFixture.get('ra-neutrons'),undefined);
  radioFixture.change('ra-isotope-preset','1,0','change');
  assert.equal(radioFixture.get('ra-proton-minus').disabled,true);
  assert.equal(radioFixture.get('ra-proton-plus').disabled,true,'Adding a proton to H-1 must not silently add a neutron to make He-3.');
  assert.equal(radioFixture.get('ra-neutron-minus').disabled,true);
  radioFixture.click('ra-neutron-plus');
  assert.deepEqual(radioCount(),[1,1]);
  assert.equal(radioFixture.get('ra-isotope-preset').value,'1,1');
  radioFixture.click('ra-proton-plus');
  assert.deepEqual(radioCount(),[2,1]);
  radioFixture.change('ra-isotope-preset','10,12','change');
  assert.deepEqual(radioCount(),[10,12]);
  assert.equal(radioFixture.get('ra-proton-plus').disabled,true);
  assert.equal(radioFixture.get('ra-neutron-plus').disabled,true);
  radioFixture.click('ra-proton-minus');
  assert.deepEqual(radioCount(),[9,12]);
  radioFixture.change('ra-isotope-preset','7,8','change');
  assert.equal(radioFixture.get('ra-nuclide-status').getAttribute('data-stability'),'stable');
  assert.equal(radioFixture.get('ra-builder-total').textContent,'15');
  radioFixture.change('ra-isotope-preset','1,3','change');
  assert.equal(radioFixture.get('ra-nuclide-status').getAttribute('data-stability'),'radioactive','H-4 has a documented decay even though its half-life is unavailable.');
  radioFixture.change('ra-isotope-preset','6,8','change');
  assert.equal(radioFixture.get('ra-nuclide-status').getAttribute('data-stability'),'radioactive');

  const drawing=radioFixture.get('ra-builder-drawing');
  const nucleus=radioFixture.get('ra-built-nucleus');
  radioFixture.pause('#rd-decay-model');
  const frozenEmission=radioFixture.get('rd-particles').serialize(), movingNucleus=nucleus.serialize();
  radioFixture.get('ra-half-run').checked=true;
  radioFixture.get('ra-half-run').dispatch('change');
  const halfBefore=+radioFixture.get('ra-half-time').value;
  radioFixture.tick(.1);
  assert.equal(radioFixture.get('rd-particles').serialize(),frozenEmission,'Decay lesson pauses independently of the isotope builder.');
  assert.notEqual(nucleus.serialize(),movingNucleus);
  assert.ok(+radioFixture.get('ra-half-time').value>halfBefore,'Half-life keeps its own running clock.');

  radioFixture.click('ra-builder-decay');
  assert.equal(drawing.getAttribute('data-decay-phase'),'start');
  assert.match(radioFixture.get('ra-builder-reaction').textContent,/elektron/);
  assert.doesNotMatch(radioFixture.get('ra-builder-reaction').textContent,/nøytrino|ν/);
  radioFixture.tick(.2);radioFixture.tick(.3);
  assert.equal(drawing.getAttribute('data-decay-phase'),'emission');
  assert.equal(radioFixture.get('ra-builder-outgoing').getAttribute('visibility'),'visible');
  assert.equal(radioFixture.get('ra-proton-out').textContent,'7');
  assert.equal(radioFixture.get('ra-neutron-out').textContent,'7');
  for(let i=4;i<=15;i++)radioFixture.tick(i/10);
  assert.equal(drawing.getAttribute('data-decay-phase'),'complete');
  assert.equal(radioFixture.get('ra-nuclide-status').getAttribute('data-stability'),'stable');
  assert.equal(radioFixture.get('ra-builder-decay').disabled,true);

  radioFixture.root.querySelector('[data-rd-mode="beta+"]').dispatch('click');
  assert.equal(radioFixture.get('rd-decay-model').getAttribute('data-rd-active'),'beta+');
  assert.match(radioFixture.get('rd-current-equation').textContent,/F[\s\S]*→[\s\S]*O[\s\S]*e/);
  assert.doesNotMatch(radioFixture.get('rd-current-equation').textContent,/nøytrino|ν/);
  const positronHelp=radioFixture.root.querySelector('[data-rd-detail="beta+"]');
  const positronEmission=positronHelp.closest('.rd-emission');
  assert.equal(positronEmission.querySelector('.rd-emitted').textContent.trim(),'Positron');
  assert.equal(positronHelp.parentElement,positronEmission);
  positronHelp.dispatch('click');
  assert.equal(radioFixture.get('rd-decay-dialog').open,true);
  assert.match(radioFixture.get('rd-dialog-body').textContent,/positron/i);
 }finally{radioFixture.destroy();}
 const {spectrumReadouts}=sourceModules['em-spectrum'];for(const region of [2,3,4])assert.match(spectrumReadouts(5e14,region).wavelength,/nm/);assert.match(spectrumReadouts(5e14,3).energy,/J$/);assert.ok(!/eV/.test(spectrumReadouts(5e14,3).energy));
 const {skyScatteringState}=await import('../naturfag/bolger-straling/sky-scattering.js');
 let previous=skyScatteringState(90).direct;
 for(const elevation of [60,30,10,5,0]){
  const {direct}=skyScatteringState(elevation);
  assert.ok(direct.every((amount,i)=>amount>0&&amount<previous[i]),'Less direct light reaches the observer when the sun is lower.');
  assert.ok(direct[2]<direct[1]&&direct[1]<direct[0],'Molecular scattering removes more blue than red light from the direct beam.');
  previous=direct;
 }
 const spectrumFixture=modelFixture(source.find(t=>t.id==='em'),{reducedMotion:false});
 try{
  const slider=spectrumFixture.get('ema-wavelength');
  const graph=spectrumFixture.get('ema-spectrum-plot');
  const ionizing=spectrumFixture.get('ema-ionizing-toggle');
  const note=spectrumFixture.get('ema-ionizing-note');
  assert.equal(slider.getAttribute('dir'),null);
  assert.match(slider.getAttribute('aria-valuetext'),/nm$/);
  const markerX=()=>Number(graph.innerHTML.match(/class="ema-wavelength-marker" d="M([\d.]+)/)[1]);
  const energy=()=>{
   const value=spectrumFixture.get('ema-energy-output');
   return Number(value._text.match(/^[\d,]+/)[0].replace(',','.'))*10**Number(value.children[0].textContent);
  };
  spectrumFixture.change('ema-wavelength','-8');
  const shortX=markerX(),highEnergy=energy();
  spectrumFixture.change('ema-wavelength','-5');
  assert.ok(markerX()>shortX,'Longer wavelengths move the marker right.');
  assert.ok(energy()<highEnergy,'Longer wavelengths carry less energy per photon.');
  assert.ok(note.hidden);
  assert.equal(graph.querySelector('.ema-ionizing-range'),null);
  spectrumFixture.click('ema-ionizing-toggle');
  assert.equal(ionizing.getAttribute('aria-pressed'),'true');
  assert.ok(!note.hidden);
  const band=graph.querySelector('.ema-ionizing-range');
  assert.match(band.textContent,/124 nm/);
  assert.ok(Number(band.querySelector('rect').getAttribute('width'))>shortX-14);
  spectrumFixture.click('ema-ionizing-toggle');
  assert.ok(note.hidden);
  assert.equal(graph.querySelector('.ema-ionizing-range'),null);
  const experiments=spectrumFixture.root.querySelector('details.ld-more');
  assert.ok(!experiments.hasAttribute('open'));
  experiments.open=true;
  experiments.setAttribute('open','');
  experiments.dispatch('toggle');
  const wavelength=spectrumFixture.get('ld-pe-wavelength');
  const intensity=spectrumFixture.get('ld-pe-intensity');
  function sliderSettings(slider){
   return [slider.type,Number(slider.min||0),Number(slider.max||100),Number(slider.step||1),Number(slider.value)];
  }
  assert.deepEqual(sliderSettings(wavelength),['range',320,700,1,440]);
  assert.deepEqual(sliderSettings(intensity),['range',0,100,1,45]);
  const count=()=>Number(spectrumFixture.get('ld-pe-count').textContent);
  const photons=spectrumFixture.get('ld-pe-photons'),electrons=spectrumFixture.get('ld-pe-electrons');
  const feedback=spectrumFixture.get('ld-pe-result');
  const energyShown=()=>Number(feedback.textContent.match(/([\d,]+) eV/)[1].replace(',','.'));
  let photoTime=0;
  function advance(seconds){spectrumFixture.tick(photoTime+=seconds);}
  function shineForThreeSeconds(){
   for(let step=0;step<30;step++)advance(.1);
   return count();
  }
  function electronSpeed(){
   // Measure travel between arrivals so both samples describe the same electron.
   const position=electron=>electron.getAttribute('transform').match(/[-\d.]+/g).map(Number);
   for(let step=0;step<4;step++){
    const electron=electrons.children[0];
    assert.ok(electron,'A released electron is visible.');
    const before=position(electron),beforeCount=count();
    advance(.02);
    if(beforeCount!==count())continue;
    const after=position(electron);
    return Math.hypot(after[0]-before[0],after[1]-before[1])/.02;
   }
   assert.fail('Could not track an electron between arrivals.');
  }
  assert.ok(shineForThreeSeconds()>0,'The lamp starts shining at the default settings.');
  function expose(nm,percent){
   spectrumFixture.change('ld-pe-wavelength',nm);
   spectrumFixture.change('ld-pe-intensity',percent);
   assert.equal(count(),0,'A new setting starts a fresh measurement.');
   return shineForThreeSeconds();
  }
  assert.equal(expose(501,100),0,'Even full intensity cannot release electrons above the threshold wavelength.');
  assert.ok(photons.children.length>0 && electrons.children.length===0);
  assert.ok(expose(500,100)>0,'Photons at the threshold can just release electrons.');
  assert.equal(electronSpeed(),0,'Threshold electrons remain at the surface.');
  assert.ok(expose(499,100)>0);
  assert.ok(energyShown()>0 && electronSpeed()>0,'Just below the threshold wavelength electrons leave with positive energy.');
  assert.equal(expose(440,0),0,'An extinguished lamp releases no electrons.');
  assert.equal(photons.children.length+electrons.children.length,0);
  const dim=expose(440,25);
  const dimEnergy=energyShown();
  const dimSpeed=electronSpeed();
  const bright=expose(440,100);
  assert.ok(dim>0 && bright>dim,'Increasing intensity produces more electrons in the same time at fixed wavelength.');
  assert.equal(energyShown(),dimEnergy,'Intensity does not change the energy of an emitted electron.');
  const brightSpeed=electronSpeed();
  assert.ok(Math.abs(dimSpeed-brightSpeed)<brightSpeed*.02,'Intensity does not change how fast electrons move.');
  assert.ok(shineForThreeSeconds()>bright,'The lamp keeps shining without another button press.');
  expose(320,100);
  assert.ok(energyShown()>dimEnergy && electronSpeed()>brightSpeed,'Shorter wavelengths produce faster electrons.');
  const sky=spectrumFixture.get('sky-dialog'),launcher=spectrumFixture.get('sky-open');
  spectrumFixture.click('sky-open');
  assert.equal(sky.open,true);
  assert.equal(launcher.getAttribute('aria-expanded'),'true');
  const sun=spectrumFixture.get('sky-sun'),disc=spectrumFixture.get('sky-disc'),path=spectrumFixture.get('sky-beam-direct');
  const before=[sun.getAttribute('transform'),disc.getAttribute('fill'),path.getAttribute('x1')];
  spectrumFixture.change('sky-elevation','0');
  assert.match(spectrumFixture.get('sky-angle').textContent,/0°/);
  assert.ok([sun.getAttribute('transform'),disc.getAttribute('fill'),path.getAttribute('x1')].every((value,i)=>value!==before[i]));
  spectrumFixture.click('sky-close');
  assert.equal(sky.open,false);
  assert.equal(launcher.getAttribute('aria-expanded'),'false');
 }finally{spectrumFixture.destroy();}
 const comm=modelFixture(source.find(t=>t.id==='kommunikasjon'));
 try{
  for(const stage of ['auto','0','1','2','3','4','5'])comm.change('ema-flow-stage',stage,'change');
  assert.equal(comm.get('ema-network-direction'),undefined);
  assert.equal(comm.get('ema-network-path'),undefined);
  assert.equal(comm.get('ema-network-plot').querySelectorAll('.ema-network-link').length,3);
  assert.deepEqual(comm.get('ema-message-bytes').querySelectorAll('code').map(node=>node.textContent),['01001000','01000101','01001001']);
  const wholeWave=comm.get('ema-signal-plot');
  assert.equal(wholeWave.querySelectorAll('[data-ema-wave-character]').length,3);
  assert.equal(wholeWave.querySelectorAll('.ema-coded-wave').length,24);
  assert.equal(comm.get('ema-byte'),undefined);
  const originalWave=comm.get('ema-signal-plot').querySelector('.ema-coded-wave').getAttribute('d');
  comm.root.querySelector('[data-ema-mode=fsk]').dispatch('click');
  assert.match(comm.get('ema-mode-explanation').textContent,/frekvens/);
  assert.notEqual(comm.get('ema-signal-plot').querySelector('.ema-coded-wave').getAttribute('d'),originalWave);
  comm.change('ema-message','Å');
  assert.deepEqual(comm.get('ema-message-bytes').querySelectorAll('code').map(node=>node.textContent),['11000011','10000101']);
  comm.tick(.8);
  assert.ok(!/NaN|Infinity|undefined/.test(comm.html()));
  const signalTime=comm.now('#ema-signal-plot');assert.ok(signalTime>0);comm.pause('#ema-signal-plot');const signalBefore=comm.get('ema-signal-plot').serialize(),networkBefore=comm.get('ema-network-plot').serialize();comm.tick(.9);assert.equal(comm.get('ema-signal-plot').serialize(),signalBefore);assert.equal(comm.now('#ema-signal-plot'),signalTime);assert.ok(comm.now('#ema-network-plot')>signalTime);assert.notEqual(comm.get('ema-network-plot').serialize(),networkBefore,'Pausing the encoding waveform does not pause the radio network.');
  const carrierStage=comm.get('ema-flow-plot').querySelector('[data-ema-flow-stage="2"]');
  carrierStage.dispatch('click');
  comm.tick(5.1);
  assert.equal(carrierStage.getAttribute('aria-pressed'),'true','Manual stage selection stops the flow animation.');
 }finally{comm.destroy();}
 const revisionGroups=await require('./bolger-straling-revision.cjs').runRevisionChecks({modelFixture,topics:source});
 assert.ok(revisionGroups.length>=8);
 console.log(`Source/model checks passed: ${source.length} distinct topics, ${unique.size} questions; ${publicTopics.length} published topics, ${publicTopics.flatMap(topic=>topic.questions).length} questions; ${numeric.size} numeric exercises and ${matrixQuestions.length} classification tables; independent model pause/repaint, Snell constraints, retarded Doppler, swing modes and outcomes, primary/secondary rainbow, atom cascades, isotope decay and absolute Planck units.`);
 if(process.argv.includes('--data-only'))return;
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port, url=base+'/prototyper/bolger-straling.html';
 fs.mkdirSync(path.join(shots,'browser-temp'),{recursive:true});
 if(process.platform==='win32'){process.env.TEMP=path.join(shots,'browser-temp');process.env.TMP=process.env.TEMP;}
 const edge=process.platform==='win32'?path.join(process.env['ProgramFiles(x86)']||'C:/Program Files (x86)','Microsoft/Edge/Application/msedge.exe'):undefined;
 const browser=await pw.chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||(edge&&fs.existsSync(edge)?edge:undefined),args:['--disable-crash-reporter','--noerrdialogs']});
 try{
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 await context.route('**/*',r=>r.request().url().startsWith(base)||/^(data|blob):/.test(r.request().url())?r.continue():r.abort());
 const page=await context.newPage();page.setDefaultTimeout(7000);
 page.on('pageerror',e=>errors.push(e.stack||e.message));
 await page.goto(url);await page.locator('.topic-card').first().waitFor();
 const data=await page.evaluate(async urls=>{const modules=await Promise.all(urls.map(url=>import(url)));return modules.flatMap(m=>m.topics??[m.emTopic??m.atomTopic??m.universeTopic]).map(t=>({id:t.id,title:t.title,sections:t.sections.length,questions:t.questions,terms:t.terms.length}));},moduleNames.map(browserModuleUrl));
 await attempt('Complete, distinct, well-formed question data',async()=>{
 assert.equal(data.length,9);const seen=new Set();for(const t of data){assert.ok(t.sections>0&&t.terms>0);assert.ok(t.questions.length>=10,t.id);for(const q of t.questions){assert.ok(!seen.has(q.id),'duplicate '+q.id);seen.add(q.id);assert.ok(q.prompt&&q.answer,q.id);assert.ok(questionTypes.includes(q.type),q.id);if(q.type==='mcq')assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.choices.length,q.id);if(q.type==='number')assertNumericQuestion(q);}}assert.equal(seen.size,147);});
 async function route(id,view='fagstoff',section){
  const isPublished=publishedIds.includes(id);
  await page.goto((isPublished?base+'/naturfag.html#waves/':url+'#')+id+'/'+view+(section?'/'+section:''));
  const scope=isPublished?page.frameLocator('#waves-module-frame'):page;
  await scope.locator('#topic-content').waitFor();
  if(section)await scope.locator(`#wave-anchor-${section}:focus`).waitFor();
  await page.waitForTimeout(70);
  return scope;
 }
 async function inDarkWaves(content,check){
  const toggle=page.locator('#themeBtn');
  const menu=page.locator('#nfModulesMenu');
  async function toggleTheme(){
   const openMenu=await menu.isVisible()&&await menu.getAttribute('aria-expanded')==='false';
   if(openMenu)await menu.click();
   await toggle.click();
   if(openMenu)await menu.click();
  }
  const wasDark=await page.locator('body.dark').count()===1;
  if(!wasDark)await toggleTheme();
  try{
   await content.locator('body.dark').waitFor();
   await check();
  }finally{if(!wasDark)await toggleTheme();}
 }
 const besideHydrogenModes=panel=>panel.evaluate(el=>{
  const bounds=el.getBoundingClientRect();
  const modes=el.closest('#hs-model').querySelector('.hs-modes').getBoundingClientRect();
  return bounds.left>=modes.right-1&&bounds.top<modes.bottom&&bounds.bottom>modes.top;
 });
 const drawingBounds=(origin,selectors)=>origin.evaluate((el,ids)=>{
  const base=el.getBoundingClientRect();
  return ids.map(selector=>{
   const box=el.querySelector(selector).getBoundingClientRect();
   return [box.x-base.x,box.y-base.y,box.width,box.height].map(Math.round);
  });
 },selectors);
 async function hydrogenSeries(mode,{difficulty}={}){
  await page.goto(base+'/naturfag.html?hydrogen='+mode+'#waves/atomer/fagstoff');
  const topic=page.frameLocator('#waves-module-frame');
  const model=topic.locator('#hs-model');
  await model.locator('[data-series-mode="all"]').waitFor();
  const board=model.locator('#hs-board'),spectrum=model.locator('#hs-spectrum');
  const chooser=topic.locator('#hs-quiz-options[open]');
  const selectMode=value=>model.locator('[data-series-mode="'+value+'"]').click();
  const selectDifficulty=value=>chooser.locator('[data-series-difficulty="'+value+'"]').click();
  const targets=part=>model.locator('[data-series-action="transition"][data-series-part="'+part+'"]');
  const target=(part,key)=>targets(part).and(model.locator('[data-series-key="'+key+'"]'));
  const lineKeys=()=>spectrum.locator('[data-series-line]').evaluateAll(lines=>lines.map(line=>line.dataset.seriesLine).sort());
  const phase=value=>topic.locator('#hs-model[data-phase="'+value+'"]').waitFor();
  if(mode!=='all')await selectMode(mode);
  if(difficulty)await selectDifficulty(difficulty);
  return {topic,model,board,spectrum,chooser,selectMode,selectDifficulty,targets,target,lineKeys,phase};
 }
 const promotedAndPrototypeIds=[...radiationIds,...prototypeIds];
 for(const id of promotedAndPrototypeIds)for(const view of ['fagstoff','oppgaver','begreper'])await attempt('Desktop render '+id+'/'+view,async()=>{
  const content=await route(id,view);
  const topic=data.find(t=>t.id===id);
  const [selector,count]=view==='fagstoff'?['.content-section',topic.sections]:view==='oppgaver'?['.q-card',topic.questions.length]:['.term',topic.terms];
  await content.locator(selector).first().waitFor();
  assert.equal(await content.locator(selector).count(),count);
  assert.ok((await content.locator('h1').innerText()).trim());
  assert.equal(await content.locator('#main').evaluate(e=>e.scrollWidth>e.clientWidth+1),false,'main content overflow');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'document overflow');
  assert.equal(await content.locator('#animation-speed,#pause-button,.viewbar,.page-head .eyebrow,.page-head .intro,.head-icon').count(),0,'No repeated topic introduction or global animation toolbar');
  if(publishedIds.includes(id))assert.equal(await page.locator(`[data-waves-topic="${id}"][data-waves-view="${view}"]`).getAttribute('aria-current'),'page');
 });
 // Exercise controls with reduced-motion enabled, so changes cannot be attributed to animation alone.
 for(const id of promotedAndPrototypeIds)await attempt('Working controls '+id,async()=>{
 const content=await route(id);const controls=content.locator('#topic-content input,#topic-content select');const count=await controls.count();let changed=0;
 for(let i=0;i<count;i++){
 const c=controls.nth(i);if(!(await c.isVisible())||!(await c.isEnabled()))continue;
 const info=await c.evaluate(e=>({tag:e.tagName,type:e.type,id:e.id,value:e.value,min:e.min,max:e.max,options:e.tagName==='SELECT'?[...e.options].filter(option=>!option.matches(':disabled')).map(option=>option.value):[]}));
 const before=await content.locator('#topic-content').evaluate(e=>e.innerHTML);
 if(info.tag==='SELECT'){const alt=info.options.find(v=>v!==info.value&&v!=='egen');if(alt===undefined)continue;await c.selectOption(alt);}
 else if(info.type==='range'){const next=info.value!==info.max?info.max:info.min;await c.fill(next);await c.dispatchEvent('input');}
 else if(info.type==='checkbox')await c.setChecked(!(await c.isChecked()));
 else if(info.type==='text'){await c.fill('B');await c.dispatchEvent('input');}
 else continue;
 await page.waitForTimeout(20);const after=await content.locator('#topic-content').evaluate(e=>e.innerHTML);if(after!==before)changed++;else warnings.push('No immediate model markup change for '+id+':'+info.id+' (may require animation to run).');
 }
 if(count)assert.ok(changed>0,'No control updated model');
 });
 await attempt('Illustrated topic introductions appear before the lesson sections',async()=>{
  for(const [id,imageName] of [['bolger','intro-havbolger.webp'],['fenomener','intro-bolgefenomener.webp'],['em','intro-em-spekter.webp'],['atomer','intro-atomstraaling.webp']]){
   await page.setViewportSize({width:1366,height:850});
   const content=await route(id),introduction=content.locator(`#topic-content > [data-wave-intro="${id}"]`);
   const image=introduction.locator('.wti-visual img');
   assert.match(await introduction.locator('h2').innerText(),/\?$/);
   assert.ok((await image.getAttribute('src')).endsWith('/'+imageName));
   assert.ok((await image.getAttribute('alt')).length>10);
   assert.ok(await image.evaluate(img=>img.decode().then(()=>img.naturalWidth>0)));
   assert.equal(await introduction.evaluate(intro=>intro.nextElementSibling?.classList.contains('content-section')),true);
   if(id==='atomer'){
    assert.equal(await introduction.locator('h2').innerText(),'Hvorfor gir ulike gasser ulike spektrallinjer?');
    const lines=introduction.locator('[data-wti-hydrogen-spectrum] [data-wti-wavelength]');
    const wavelengths=await lines.evaluateAll(nodes=>nodes.map(line=>Number(line.dataset.wtiWavelength)).sort((a,b)=>a-b));
    assert.deepEqual(wavelengths,[410.174,434.0462,486.13615,656.28518]);
   }
   await page.setViewportSize({width:390,height:844});
   assert.equal(await introduction.evaluate(intro=>intro.scrollWidth<=intro.clientWidth+1),true);
   await route(id,'oppgaver');
   await content.locator('.q-card').first().waitFor();
   assert.equal(await introduction.count(),0);
  }
 });
 await attempt('Wave relations remain consistent',async()=>{
  const content=await route('bolger');
  const diagram=content.locator('#wv-travel');
  const equilibrium=diagram.locator('#wv-equilibrium-label'),line=diagram.locator('#wv-equilibrium-line');
  assert.match(await equilibrium.textContent(),/^Likevektslinje$/);
  assert.ok(Number(await equilibrium.getAttribute('x'))>690);
  assert.ok(Number(await line.getAttribute('x2'))>=Number(await equilibrium.getAttribute('x'))-8);
  assert.equal(await line.getAttribute('y1'),'165');
  assert.equal(await line.getAttribute('y2'),'165');
  await content.locator('#wv-wavelength').fill('2');
  await content.locator('#wv-speed').fill('6');
  await content.locator('.wb-travel-calculation summary').click();
  await content.locator('.wb-travel-calculation details[open]').waitFor();
  assert.match(await content.locator('#wv-travel-readout').innerText(),/3 Hz/);
  assert.equal(await content.locator('#wv-frequency').count(),0);
 });
 await attempt('Refraction, interference and Doppler numerical outputs',async()=>{
 const content=await route('fenomener');await content.locator('#wv-angle').fill('35');await content.locator('#wv-angle').dispatchEvent('input');assert.match(await content.locator('#wv-reflection-readout').innerText(),/35/);
 await content.locator('#wv-interference-antiphase').click();assert.match(await content.locator('#wv-interference-readout').innerText(),/utslokking|kanseller|destruktiv/i);assert.equal(await content.locator('#wv-lambda1,#wv-lambda2').count(),0);await content.locator('#wv-interference-inphase').click();assert.match(await content.locator('#wv-interference-readout').innerText(),/forsterkning|konstruktiv/i);
 await content.locator('#fd-mach').fill('1');await content.locator('#fd-mach').dispatchEvent('input');assert.ok((await content.locator('#fd-status').innerText()).length>10);await content.locator('#rf-medium-top').selectOption('water');await content.locator('#rf-medium-bottom').selectOption('air');await content.locator('#rf-angle').fill('65');await content.locator('#rf-angle').dispatchEvent('input');assert.match(await content.locator('#rf-status').innerText(),/totalrefleksjon/i);
 });
 await attempt('Resonance and Doppler comparisons share their section tabs',async()=>{
  const content=await route('fenomener');
  await content.locator('#resonance-tab-swing').press('ArrowRight');
  await content.locator('.tf-stage #tf-source').waitFor();
  await content.locator('.tf-stage #tf-receiver').selectOption('523');
  assert.equal(await content.locator('#resonance-tab-forks').getAttribute('aria-selected'),'true');
  assert.equal(await content.locator('#wv-resonance').isVisible(),false);
  await content.locator('#resonance-tab-forks').press('Home');
  assert.equal(await content.locator('#wv-resonance').isVisible(),true);
  await content.locator('#doppler-tab-light').click();
  await content.locator('#ld-scene').waitFor();
  assert.equal(await content.locator('#fd-scene').isVisible(),false);
  assert.equal(await content.locator('#ld-wavelength-A').getAttribute('data-shift'),'blue');
  assert.equal(await content.locator('#ld-wavelength-B').getAttribute('data-shift'),'red');
  assert.equal(await content.locator('#ld-direction-A,#ld-direction-B,#ld-speed').count(),0);
  assert.match(await content.locator('#ld-wavelength-A').innerText(),/544,5 nm/);
  assert.match(await content.locator('#ld-wavelength-B').innerText(),/555,5 nm/);
  await content.locator('#doppler-tab-sound').click();
  assert.equal(await content.locator('#fd-scene').isVisible(),true);
 });
 await attempt('Half-life expectation',async()=>{
  const content=await route('radioaktivitet','fagstoff','halveringstid');
  const time=content.locator('#ra-half-time'),population=content.locator('#ra-population');
  const remaining=content.locator('#ra-half-count'),axis=content.locator('#ra-half-years-unit');
  await time.fill('3');
  assert.match(await content.locator('#ra-half-expected').innerText(),/12,5\s*%/);
  assert.match(await remaining.innerText(),/16 av 128 igjen/);
  assert.equal(await population.locator('i').count(),128);
  assert.equal(await population.locator('i.ra-decayed').count(),112);
  const preset=content.locator('#ra-half-preset');
  const equation=content.locator('#ra-half-kind');
  for(const [isotope,parent,daughter,particle,timeUnit,axisUnit] of [
   ['carbon',['14','6','C'],['14','7','N'],['0','−1','e'],'år','år'],
   ['radon',['222','86','Rn'],['218','84','Po'],['4','2','He'],'døgn','år'],
   ['uranium',['238','92','U'],['234','90','Th'],['4','2','He'],'mrd. år','mrd. år']
  ]){
   await preset.selectOption(isotope);
   for(const [selector,[mass,,symbol]] of [['i:not(.ra-decayed)',parent],['i.ra-decayed',daughter]]){
    const tiles=population.locator(selector);
    assert.equal(await tiles.evaluateAll((els,[mass,symbol])=>els.length>0&&els.every(el=>
     el.dataset.isotope===symbol+'-'+mass&&el.textContent===symbol),[mass,symbol]),true);
   }
   const parts=equation.locator('.ra-half-nuclide');
   assert.deepEqual(await parts.evaluateAll(els=>els.map(el=>Array.from(el.children,c=>c.textContent))),[parent,daughter,particle]);
   assert.match(await equation.textContent(),/→.*\+/);
   assert.equal(await parts.evaluateAll(els=>els.every(el=>{
    const [mass,protons,symbol]=[...el.children].map(part=>part.getBoundingClientRect());
    return mass.top<protons.top&&mass.right<=symbol.left+1&&protons.right<=symbol.left+1;
   })),true,'Numbers belong to the equation, with mass above proton number.');
   assert.ok((await content.locator('#ra-half-clock').innerText()).endsWith(timeUnit));
   assert.equal(await axis.textContent(),`Tid (${axisUnit})`);
  }
  await content.locator('#ra-half-next').click();
  assert.match(await remaining.innerText(),/8 av 128 igjen/);
  assert.match(await content.locator('#ra-half-expected').innerText(),/6,25\s*%/);
  await content.locator('#ra-half-reset').click();
  assert.match(await remaining.innerText(),/128 av 128 igjen/);
 });
 await attempt('Isotope builder keeps an early chart selection through iframe load',async()=>{
  const early=await context.newPage();
  try{
   await early.addInitScript(()=>{
    if(!location.pathname.endsWith('/bolger-straling.html'))return;
    document.addEventListener('DOMContentLoaded',()=>{
     document.querySelector('#rb-nuclide-map-title').click();
     document.querySelector('[data-rb-map-nuclide="8,8"]').click();
    });
    addEventListener('message',event=>{
     if(event.data?.type==='onlyfag:waves:visibility')document.body.dataset.hostReady='true';
    });
   });
   await early.goto(base+'/naturfag.html#waves/radioaktivitet/fagstoff/bygg-en-isotop');
   const frame=early.frameLocator('#waves-module-frame');
   await frame.locator('body[data-host-ready]').waitFor({timeout:7000});
   assert.equal(await frame.locator('.rb-nuclide-grid').isVisible(),true);
   assert.equal(await frame.locator('#ra-isotope-preset').inputValue(),'8,8');
  }finally{await early.close();}
 });
 await attempt('Isotope builder step controls, chart and periodic table stay in sync',async()=>{
  const desktopWidth=1137,shortHeight=645,tallHeight=900;
  await page.setViewportSize({width:desktopWidth,height:shortHeight});
  const content=await route('radioaktivitet','fagstoff','bygg-en-isotop');
  const anchor=content.locator('#wave-anchor-bygg-en-isotop');
  const intro=content.locator('#section-radioaktivitet-0');
  assert.equal(await intro.locator('.ra-isotope-intro .concept:visible').count(),3);
  assert.equal(await intro.getByRole('button',{name:'Begreper',exact:true}).count(),0);
  const heading=intro.getByRole('heading',{name:'Bygg en isotop',level:3,exact:true});
  assert.equal(await heading.getAttribute('id'),'wave-anchor-bygg-en-isotop');
  assert.equal(await intro.locator('#ra-isotope-concepts + h3#wave-anchor-bygg-en-isotop').count(),1);
  const builder=intro.locator('.ra-builder');
  const preset=builder.getByRole('combobox',{name:'Velg en isotop',exact:true});
  const toggle=builder.getByRole('button',{name:'Nuklidekartet',exact:true});
  const builderMap=builder.locator('.rb-nuclide-grid');
  assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  assert.equal(await builderMap.isVisible(),false);
  assert.equal(await builder.locator('.rb-periodic-grid').isVisible(),true);
  await builder.locator('#ra-notation-protons').hover();
  const protonHelp=builder.locator('#ra-protons-help');
  assert.equal(await protonHelp.isVisible(),true);
  assert.equal(await protonHelp.innerText(),'Protontallet nederst til venstre viser antallet protoner og bestemmer grunnstoffet. Viser også kjernens ladning.');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'),'true');
  assert.equal(await builderMap.isVisible(),true);
  assert.equal(await builder.locator('#ra-map-help').isVisible(),false);
  const layout=()=>builder.evaluate(el=>{
   const bounds=(node=el)=>{
    const {top,right,bottom,left,width,height}=node.getBoundingClientRect();
    return {top,right,bottom,left,width,height};
   };
   const child=selector=>bounds(el.querySelector(selector));
   return {
    model:bounds(),workbench:child('.rb-workbench'),maps:child('.rb-maps'),
    periodic:child('.rb-periodic-grid'),nuclide:child('.rb-nuclide-grid'),
    lastNuclide:child('[data-rb-map-nuclide="1,0"]'),
    notation:child('#ra-notation'),preset:child('#ra-isotope-preset'),nucleus:child('#ra-builder-drawing'),
    counts:child('.rb-counts'),total:child('.rb-total'),controls:child('.rb-panel'),reaction:child('.rb-reaction-slot')
   };
  });
  const short=await layout();
  await page.setViewportSize({width:desktopWidth,height:tallHeight});
  await anchor.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
  const tall=await layout();
  for(const [desktop,height] of [[short,shortHeight],[tall,tallHeight]]){
   assert.ok(desktop.workbench.right<=desktop.maps.left,'The references sit beside the workbench on desktop.');
   assert.ok(desktop.periodic.bottom<=desktop.nuclide.top,'The maps stack vertically on desktop.');
   const visibleHeight=Math.min(height,desktop.model.bottom)-Math.max(0,desktop.model.top);
   assert.ok(visibleHeight>=height*.75,`The model fills most of the ${height}px view.`);
   const bottomGap=desktop.model.bottom-desktop.lastNuclide.bottom;
   assert.ok(bottomGap>=0&&bottomGap<=54,`The last nuclide row sits near the bottom of the model at ${height}px.`);
   assert.ok(desktop.notation.right<=desktop.preset.left&&desktop.preset.top<desktop.notation.bottom,'The isotope chooser sits beside the symbol.');
   assert.ok(desktop.nucleus.top>=desktop.notation.bottom,'The nucleus goes below the symbol.');
   assert.ok(desktop.counts.right<=desktop.total.left&&desktop.total.top<desktop.counts.bottom,'The total is beside the proton and neutron controls.');
   assert.ok(desktop.controls.bottom<=desktop.reaction.top,'The reaction row goes below the count controls.');
  }
  assert.ok(tall.nuclide.height-short.nuclide.height>=(tallHeight-shortHeight)/3,'The nuclide chart grows as the desktop viewport gains height.');
  assert.ok(tall.lastNuclide.height-short.lastNuclide.height>=6,'The additional chart height enlarges the cells.');
  assert.equal(await preset.inputValue(),'6,8');
  await builder.locator('#ra-builder-decay').press('Enter');
  const reaction=builder.locator('#ra-builder-reaction');
  assert.match(await reaction.innerText(),/elektron/);
  const reactionLabel=builder.locator('.rb-decay-label');
  assert.equal(await reactionLabel.innerText(),'Henfall');
  assert.ok(await reaction.evaluate(el=>{
   const label=el.parentElement.querySelector('.rb-decay-label').getBoundingClientRect();
   const equation=el.getBoundingClientRect();
   return label.width>0&&label.right<=equation.left&&label.top<equation.bottom;
  }),'The reaction equation stays beside its label.');
  assert.equal(await preset.inputValue(),'7,7');
  await preset.selectOption('6,8');
  await page.setViewportSize({width:320,height:664});
  const mobile=await layout();
  assert.ok(mobile.workbench.bottom<=mobile.maps.top,'The references follow the workbench on a narrow phone.');
  assert.ok(mobile.periodic.bottom<=mobile.nuclide.top,'The maps stack vertically on a narrow phone.');
  for(const map of [mobile.periodic,mobile.nuclide]){
   assert.ok(map.width>=mobile.maps.width*.9,'Both maps use the available mobile width.');
  }
  assert.equal(await builder.locator('.rb-reference-expand,.rb-life-axis,#ra-nuclide-halflife').count(),0);
  const count=async id=>Number(await builder.locator(`#ra-${id}-out`).textContent());
  const chartTile=(z,n)=>builder.locator(`[data-rb-map-nuclide="${z},${n}"]`);
  assert.equal(await preset.inputValue(),'6,8');
  assert.equal(await chartTile(6,8).getAttribute('aria-pressed'),'true');
  assert.equal(await chartTile(6,8).locator('.rb-nuclide-mass').isVisible(),true);
  await builder.locator('#ra-neutron-plus').press('Enter');
  assert.equal(await count('neutron'),9);
  assert.equal(await chartTile(6,9).getAttribute('aria-pressed'),'true');
  await chartTile(7,7).click();
  assert.equal(await preset.inputValue(),'7,7');
  await builder.locator('button[data-rb-element="1"]').click();
  assert.equal(await count('proton'),1);
  await preset.selectOption('10,12');
  assert.equal(await builder.locator('#ra-proton-plus').isDisabled(),true);
  assert.equal(await builder.locator('#ra-neutron-plus').isDisabled(),true);
  const current=chartTile(10,12);
  assert.equal(await current.getAttribute('aria-pressed'),'true');
  await toggle.press('Enter');
  assert.equal(await builderMap.isVisible(),false);
  await preset.selectOption('8,8');
  await toggle.press('Space');
  assert.equal(await builderMap.isVisible(),true);
  assert.equal(await chartTile(8,8).getAttribute('aria-pressed'),'true');
  assert.equal(await current.getAttribute('aria-pressed'),'false');
  assert.equal(await content.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
 });
 await attempt('Radioactivity guide balances short steps and keeps answers still on a laptop',async()=>{
  await page.setViewportSize({width:1366,height:768});
  const content=await route('radioaktivitet','fagstoff','nuklidekart');
  const guide=content.locator('.ra-nuclide-guide');
  const next=guide.locator('#ra-nuclide-guide-next');
  const bounds=selector=>guide.locator(selector).evaluate(el=>{
   const r=el.getBoundingClientRect(),outer=el.closest('.ra-nuclide-guide').getBoundingClientRect();
   return {top:r.top-outer.top,left:r.left-outer.left,width:r.width,height:r.height};
  });
  await next.click();
  const stable=await bounds('.ra-nuclide-guide-copy'),panel=await bounds('.ra-nuclide-guide-panel');
  assert.ok(stable.top>panel.top+panel.height*.18,'The short explanation has breathing room below navigation.');
  await next.click();
  const choices=await bounds('.ra-guide-options');
  assert.ok(choices.left>panel.left+10 && choices.width<panel.width*.9);
  await guide.locator('[data-guide-choice="1"]').click();
  assert.deepEqual(await bounds('.ra-guide-options'),choices,'Feedback leaves the answer buttons in place.');
  await next.click();
  await next.click();
  const move=await bounds('.ra-move-grid');
  await next.click();
  assert.equal((await bounds('.ra-move-grid')).width,move.width);
  await next.click();
  const oxygen=await bounds('[data-oxygen-mass="16"]');
  assert.ok(Math.abs(oxygen.left+oxygen.width/2-panel.left-panel.width/2)<2);
  assert.ok(Math.abs(oxygen.top+oxygen.height/2-panel.top-panel.height/2)<panel.height*.12);
 });
 await attempt('Radioactivity and nuclear energy deep links open their lesson sections',async()=>{
  await page.setViewportSize({width:390,height:844});
  const content=await route('radioaktivitet','fagstoff','nuklidekart');
  const guide=content.locator('.ra-nuclide-guide');
  const chart=guide.frameLocator('iframe');
  await chart.locator('html[data-guide-step="axes"]').waitFor();
  assert.equal(await chart.locator('#axis-z').textContent(),'Antall protoner');
  assert.equal(await chart.locator('#axis-n').textContent(),'Antall nøytroner');
  const next=guide.getByRole('button',{name:'Neste',exact:true});
  const gridSize=()=>guide.locator('.ra-move-grid').evaluate(el=>[el.clientWidth,el.clientHeight]);
  let moveSize;
  const checkOption=async (wrong,correct)=>{
   const options=guide.locator('.ra-guide-options');
   const feedback=guide.locator('#ra-guide-option-feedback');
   assert.ok(await options.evaluate(el=>{
    const question=el.parentElement.getBoundingClientRect();
    const choice=el.querySelector('button').getBoundingClientRect();
    return choice.left>=question.left+10 && choice.right<=question.right+1;
   }),'Answer choices are indented and fit the question column.');
   await options.locator(`[data-guide-choice="${wrong}"]`).click();
   assert.match(await feedback.innerText(),/^Prøv igjen/);
   await options.locator(`[data-guide-choice="${correct}"]`).press('Enter');
   assert.match(await feedback.innerText(),/^Riktig/);
  };
  await checkOption(0,1);
  for(const step of ['stable','neutron-rich','neutron-poor','moves','decay-explore','oxygen-quiz']){
   await next.click();
   assert.equal(await guide.getAttribute('data-guide-step'),step);
   if(step==='moves'){
    moveSize=await gridSize();
    assert.equal(await guide.locator('.ra-nuclide-guide-progress').innerText(),'5 av 7');
    assert.equal(await guide.locator('h3').innerText(),'Hvordan flytter kjernen seg?');
    assert.equal(await guide.locator('iframe').isVisible(),false);
    for(const [id,x,y,product] of [['alpha',-2,-2,'Po'],['beta-',-1,1,'N'],['beta+',1,-1,'O'],['gamma',0,0,'Ba']]){
     const tile=guide.locator(`.ra-move-grid [data-move="${id}"]`),row=guide.locator(`.ra-move-examples [data-move="${id}"]`);
     const offset=await tile.evaluate(el=>{
      const grid=el.parentElement.getBoundingClientRect(),cell=el.getBoundingClientRect();
      return [Math.round(5*(cell.left-grid.left)/grid.width)-2,2-Math.round(5*(cell.top-grid.top)/grid.height)];
     });
     assert.deepEqual(offset,[x,y]);
     await tile.press('Enter');
     assert.equal(await row.getAttribute('aria-pressed'),'true');
     assert.equal(await row.locator('.rd-nuclide-symbol').nth(1).textContent(),product);
    }
    await guide.locator('.ra-move-examples [data-move="beta+"]').click();
    assert.equal(await guide.locator('.ra-move-grid [data-move="beta+"]').getAttribute('aria-pressed'),'true');
    await guide.getByRole('button',{name:'Forrige'}).click();
    await chart.locator('html[data-guide-step="neutron-poor"]').waitFor();
    await next.click();
    continue;
   }
   await chart.locator(`html[data-guide-step="${step}"]`).waitFor();
   if(step==='neutron-rich')await checkOption(1,0);
   if(step==='neutron-poor')await checkOption(0,1);
   if(step==='decay-explore'){
    assert.deepEqual(await gridSize(),moveSize,'The decay diagram has the same size in both steps.');
    const reaction=guide.locator('.ra-guide-reaction');
    for(const [mode,label,symbols] of [
     ['alpha','Alfahenfall',['Sm','Nd','He']],
     ['beta-','Beta minus',['Pm','Sm']],
     ['beta+','Beta pluss',['Eu','Sm']],
     ['gamma','Gammaovergang',['Sm*','Sm']]
    ]){
     await guide.locator(`.ra-move-grid [data-move="${mode}"]`).press('Enter');
     await reaction.getByText(label,{exact:true}).waitFor();
     assert.deepEqual(await reaction.locator('.rd-nuclide-symbol').allTextContents(),symbols);
    }
    assert.equal(await chart.locator('#search-input').isVisible(),false);
   }
  }
  assert.equal(await next.isDisabled(),true);
  assert.equal(await chart.locator('#chart-mini').isVisible(),false);
  assert.equal(await chart.locator('#chain-toggle').isVisible(),false);
  assert.equal(await chart.locator('#search-input').isVisible(),false);
  const oxygenMap=chart.locator('#chart');
  const oxygenFeedback=guide.locator('#ra-guide-oxygen-feedback');
  for(const [mass,keys,expected] of [
   [15,['ArrowDown','ArrowRight'],'N-15'],
   [16,[],'O-16'],
   [19,['ArrowUp','ArrowLeft'],'F-19']
  ]){
   await guide.locator(`[data-oxygen-mass="${mass}"]`).click();
   await chart.locator(`html[data-oxygen-mass="${mass}"]`).waitFor();
   if(mass===15){
    await oxygenMap.press('Enter');
    await oxygenFeedback.getByText(/^Prøv igjen/).waitFor();
   }
   for(const key of keys)await oxygenMap.press(key);
   await oxygenMap.press('Enter');
   await oxygenFeedback.getByText(/^Riktig/).waitFor();
   assert.ok((await oxygenFeedback.innerText()).includes(expected));
  }
  const background=/\/naturfag(?:\.html)?#waves\/stralevern\/fagstoff\/bakgrunnsstraling$/;
  for(const topic of radiationIds)for(const oldRoute of [`${url}#${topic}/fagstoff/radon`,`${base}/naturfag/bolger-straling.html?topic=${topic}&view=fagstoff&section=radon`]){
   await page.goto(oldRoute);
   await page.waitForURL(background);
   const backgroundSection=content.locator('.content-section').filter({has:content.locator('#wave-anchor-bakgrunnsstraling')});
   await backgroundSection.locator('h2#wave-anchor-bakgrunnsstraling:focus').waitFor();
   assert.equal(await backgroundSection.locator('.ra-radon-figure [data-radon-from="Ra-226"][data-radon-to="Rn-222"]').count(),1);
   assert.deepEqual(await backgroundSection.locator('.ra-radon-figure svg .ra-radon-legend text').allTextContents(),['Alfa (α)','Beta minus (β⁻)']);
   assert.equal(await backgroundSection.locator('#ri-internal').count(),0);
  }
  await route('stralevern','fagstoff','straledoser');
  const doseSection=content.locator('.content-section').filter({has:content.locator('#wave-anchor-straledoser')});
  const tissue=doseSection.locator('#ri-internal');
  // Reduced motion shows a finished still picture for each position of the source.
  const doseStatus=tissue.locator('#dm-status');
  assert.match(await doseStatus.innerText(),/Alfa avsetter alt i noen få celler/);
  await tissue.getByRole('button',{name:'utenfor kroppen'}).press('Enter');
  assert.equal(await tissue.locator('[data-place="outside"]').getAttribute('aria-pressed'),'true');
  assert.match(await doseStatus.innerText(),/Alfa stanses i det ytterste, døde hudlaget/);
  assert.match(await tissue.locator('canvas').getAttribute('aria-label'),/utenfor kroppen/);
  await route('stralevern','fagstoff','kjerneenergi');
  await content.locator('.ne-energy canvas').waitFor();
 });
 await attempt('Nuclear energy modes share a scrubber and one responsive scene',async()=>{
  await page.setViewportSize({width:1366,height:768});
  const content=await route('stralevern','fagstoff','kjerneenergi');
  const model=content.locator('.ne-energy');
  const scene=model.locator('canvas#ne-scene'),time=model.locator('#ne-time'),play=model.locator('#ne-play');
  const current=()=>model.locator('[data-ne-step][aria-current="step"]').getAttribute('data-ne-step');
  const snapshot=()=>scene.evaluate(async canvas=>{
   // Compare the drawing itself, independent of the labels and controls.
   await new Promise(requestAnimationFrame);
   const sample=document.createElement('canvas');
   sample.width=64;sample.height=32;
   sample.getContext('2d').drawImage(canvas,0,0,64,32);
   return sample.toDataURL();
  });
  assert.deepEqual(await time.evaluate(el=>[el.type,el.min,el.max,el.step]),['range','0','1000','1']);
  const outcomes=new Set();
  for(const mode of ['fission','runaway','fusion']){
   await model.locator(`[data-ne-mode="${mode}"]`).press('Enter');
   assert.equal(await model.locator('[data-ne-mode][aria-pressed="true"]').getAttribute('data-ne-mode'),mode);
   assert.equal(await time.inputValue(),'0');
   assert.equal(await play.getAttribute('aria-label'),'Spill av');
   assert.equal(await current(),'0');
   const descriptions=new Set();
   assert.equal(await model.locator('button[data-ne-step]').count(),4);
   for(const step of [0,2,1,3]){
    await model.locator(`button[data-ne-step="${step}"]`).click();
    assert.equal(await current(),String(step));
    assert.equal(Math.min(3,Math.floor(Number(await time.inputValue())/250)),step);
    const caption=(await model.locator('#ne-description').innerText()).trim();
    assert.ok(caption);
    descriptions.add(caption);
   }
   assert.equal(descriptions.size,4);
   await time.fill('125');
   const start=await snapshot();
   await time.fill('875');
   const late=await snapshot();
   assert.ok(start!==late,mode+' redraws the scene when seeking');
   outcomes.add(late);
  }
  assert.equal(outcomes.size,3,'Each process has its own visual outcome');
  await time.fill('249');
  assert.equal(await current(),'0');
  await time.press('ArrowRight');
  assert.equal(await time.inputValue(),'250');
  assert.equal(await current(),'1');
  await time.press('Home');
  await play.press('Enter');
  await page.waitForFunction(()=>document.getElementById('waves-module-frame').contentDocument.getElementById('ne-time').valueAsNumber>0);
  assert.equal(await play.getAttribute('aria-label'),'Pause');
  await time.fill('620');
  assert.equal(await play.getAttribute('aria-label'),'Spill av');
  assert.equal(await current(),'2');
  for(const [width,height] of [[1366,768],[1137,650],[390,844],[320,700]]){
   await page.setViewportSize({width,height});
   const layout=await model.evaluate(el=>{
    const scene=el.querySelector('canvas').getBoundingClientRect();
    const controls=[...el.querySelectorAll('button,input')].map(control=>control.getBoundingClientRect());
    return {overflow:el.scrollWidth-el.clientWidth,sceneWidth:scene.width,sceneHeight:scene.height,
     controlsFit:controls.every(box=>box.left>=-1&&box.right<=innerWidth+1&&box.width>0&&box.height>0),
     height:Math.max(scene.bottom,...controls.map(box=>box.bottom))-Math.min(scene.top,...controls.map(box=>box.top))};
   });
   assert.ok(layout.overflow<=1&&layout.controlsFit&&layout.sceneWidth>210&&layout.sceneHeight>120&&layout.height<=height,JSON.stringify({width,layout}));
   assert.equal(await time.inputValue(),'620','Resizing preserves the paused frame');
  }
 });
 await attempt('Decay comparison and animation fit the same screen',async()=>{
  for(const [width,height] of [[1366,768],[1137,650],[1024,720],[390,844]]){
   await page.setViewportSize({width,height});
   const content=await route('radioaktivitet');
   const section=content.locator('#section-radioaktivitet-2');
   await section.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
   const fit=await section.evaluate(el=>{
    const table=el.querySelector('.rd-table').getBoundingClientRect();
    const plot=el.querySelector('.rd-plot').getBoundingClientRect();
    return {height:el.offsetHeight,overflow:el.scrollWidth-el.clientWidth,beside:table.right<=plot.left};
   });
   assert.ok(fit.height<=height-48&&fit.overflow<=1,JSON.stringify({width,fit}));
   assert.equal(fit.beside,width>=1024);
   for(const key of ['alpha','beta-','beta+','gamma']){
    const tab=section.locator(`[data-rd-mode="${key}"]`);
    await tab.press('Enter');
    const row=section.locator('tr[data-current=true]');
    assert.equal(await row.getAttribute('data-move'),key);
    assert.equal(await section.locator('#rd-current-equation').textContent(),await row.locator('.rd-example').textContent());
    assert.equal(await row.locator('.rd-help').isVisible(),true);
    await row.locator('.rd-help').click();
    await section.locator('#rd-decay-dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await section.locator('#rd-decay-dialog').waitFor({state:'hidden'});
   }
   if(fit.beside){
    await section.locator('[data-rd-choice="beta-"]').click();
    assert.equal(await section.locator('[data-rd-mode="beta-"]').getAttribute('aria-pressed'),'true');
   }
  }
 });
 await attempt('Ionising radiation diagrams use a fixed field and continuous shielding flux',async()=>{
  await page.setViewportSize({width:390,height:844});
  const content=await route('stralevern');
  const shielding=content.locator('#ri-shielding'),status=shielding.locator('#sh-status');
  const plate=name=>shielding.locator(`[data-shield="${name}"]`);
  const reached=goal=>shielding.locator(`[data-goal="${goal}"]`).evaluate(el=>el.hasAttribute('data-done'));
  const picture=()=>shielding.locator('canvas').evaluate(async canvas=>{await new Promise(done=>setTimeout(done,60));return canvas.toDataURL();});
  const thickness=shielding.locator('#sh-thickness');
  assert.equal(await shielding.locator('.animation-toggle').count(),0);
  assert.match(await status.innerText(),/Alfa stanses helt ytterst i huden/);
  assert.deepEqual([await reached('paper'),await reached('beta'),await reached('gamma')],[false,false,false]);
  const open=await picture();
  await plate('paper').press('Enter');
  assert.match(await status.innerText(),/Papiret stanser alfa/);
  assert.equal(await reached('paper'),true);
  assert.notEqual(await picture(),open,'Reduced motion redraws the still picture with the new shield.');
  await plate('aluminium').click();
  assert.equal(await reached('beta'),true);
  assert.equal(await thickness.isVisible(),false);
  await plate('lead').click();
  assert.equal(await thickness.isVisible(),true);
  assert.equal(await reached('gamma'),false,'One centimetre of lead lets too much gamma through.');
  const share=async()=>Number((await status.innerText()).match(/(\d+)\s*%/)[1]);
  const thin=await share();
  await thickness.fill('6');
  assert.ok(await share()<thin/10,'Thicker lead stops more of the gamma radiation.');
  assert.equal(await reached('gamma'),true);

  await page.emulateMedia({reducedMotion:'no-preference'});
  try{
   await page.reload();
   await shielding.locator('canvas').scrollIntoViewIfNeeded();
   const moving=await picture();
   assert.notEqual(await picture(),moving,'The radiation moves without a start button.');
   await shielding.getByRole('button',{name:'Pause'}).click();
   const stopped=await picture();
   assert.equal(await picture(),stopped,'The pause button stops the picture.');

   await route('radioaktivitet','fagstoff','ladning');
   const field=content.locator('.content-section').filter({has:content.locator('#wave-anchor-ladning')});
   assert.equal(await field.locator('input:not(#sv-show-beta-plus),select,#sv-reverse-field').count(),0);
   assert.equal(await field.locator('.animation-toggle').count(),1);
   await field.scrollIntoViewIfNeeded();
   const showPlus=field.getByRole('checkbox',{name:/Vis beta pluss/});
   const plusPath=field.locator('#sv-beta-plus-path');
   assert.equal(await showPlus.isChecked(),false);
   assert.equal(await plusPath.isVisible(),false);
   assert.equal(await field.locator('#sv-beta-plus-note').isVisible(),false);
   await showPlus.press('Space');
   assert.equal(await plusPath.isVisible(),true);
   assert.equal(await field.locator('#sv-beta-plus-note').isVisible(),true);
   await page.waitForFunction(()=>{
    const doc=document.getElementById('waves-module-frame')?.contentDocument;
    const [alpha,beta,plus,gamma]=['alpha','beta','beta-plus','gamma'].map(type=>Number(doc?.getElementById(`sv-${type}-dot`)?.getAttribute('cy')));
    return alpha>gamma+2&&gamma-beta>3*(alpha-gamma)&&Math.abs((plus-gamma)-(gamma-beta))<.01;
   });
   const gamma=field.locator('#sv-gamma-dot');
   const [gammaX,gammaY]=await Promise.all([gamma.getAttribute('cx'),gamma.getAttribute('cy')]);
   await page.waitForFunction(x=>document.getElementById('waves-module-frame')?.contentDocument.getElementById('sv-gamma-dot')?.getAttribute('cx')!==x,gammaX);
   assert.equal(await gamma.getAttribute('cy'),gammaY,'Gamma follows a straight path through the field.');
   await field.locator('.animation-toggle').click();
   const frozen=await gamma.getAttribute('cx');
   await showPlus.uncheck();
   assert.equal(await plusPath.isVisible(),false);
   await showPlus.check();
   assert.equal(await field.locator('#sv-beta-plus-dot').getAttribute('cx'),frozen,'Showing the positron preserves the paused position.');
  }finally{
   await page.emulateMedia({reducedMotion:'reduce'});
  }
 });
 await attempt('Published universe topic opens all three views in the shared Naturfag navigation',async()=>{
  await page.setViewportSize({width:1366,height:900});
  const content=await route('atomer'),universe=data.find(topic=>topic.id==='universet');
  const topics=page.locator('[data-waves-toggle]');
  assert.deepEqual(await topics.evaluateAll(buttons=>buttons.map(button=>button.dataset.wavesToggle)),menuIds);
  const nav=page.locator('[data-waves-toggle="universet"]');
  assert.equal(await nav.innerText(),'Stjerner og universet');
  await nav.click();
  await content.locator('#section-universet-0').waitFor();
  for(const [view,selector,count] of [['fagstoff','.content-section',universe.sections],['oppgaver','.q-card',universe.questions.length],['begreper','.term',universe.terms]]){
   const tab=page.locator(`[data-waves-topic="universet"][data-waves-view="${view}"]`);
   if(view!=='fagstoff')await tab.click();
   await page.waitForURL(new RegExp('#waves/universet/'+view+'$'));
   await content.locator(selector).first().waitFor();
   assert.equal(await content.locator(selector).count(),count);
   assert.equal(await tab.getAttribute('aria-current'),'page');
   assert.equal(await content.locator('html').evaluate(html=>html.scrollWidth<=html.clientWidth+1),true);
  }
  await page.goBack();
  await content.locator('[data-question="ce-u-15"]').waitFor();
  assert.match(page.url(),/#waves\/universet\/oppgaver$/);
  await page.goForward();
  await content.locator('.term').first().waitFor();
  assert.match(page.url(),/#waves\/universet\/begreper$/);
 });
 await attempt('Atoms link to the solar spectrum, the HR chart opens, and stellar Doppler updates',async()=>{
  await page.setViewportSize({width:1366,height:900});
  const content=await route('atomer');
  const sourceNotes=content.locator('#sl-model').locator('details').filter({hasText:'Spektraldata og glødefarger'});
  await sourceNotes.locator('summary').click();
  const link=sourceNotes.getByRole('link',{name:'Stjerner og universet',exact:true});
  assert.equal(await link.getAttribute('href'),'/naturfag#waves/universet/fagstoff');
  await link.click();
  await page.waitForURL(/\/naturfag(?:\.html)?#waves\/universet\/fagstoff$/);
  await content.locator('#ss-solar').waitFor();
  const starLifecycle=content.locator('#section-universet-1');
  assert.match(await starLifecycle.locator('#ce-stellar-lifecycle + p').innerText(),/HR-diagrammet.*Fysikk 1/);
  const [physicsPage]=await Promise.all([
   page.waitForEvent('popup'),starLifecycle.getByRole('link',{name:'Utforsk HR-diagrammet på OnlyFag'}).click()
  ]);
  try{
   await physicsPage.waitForURL(base+'/fysikk2.html#hr-diagram');
   await physicsPage.locator('#hr-diagram.active').waitFor();
   const chart=physicsPage.frameLocator('#frame-hr-diagram');
   const options=chart.getByRole('button',{name:'Visningsvalg'});
   assert.equal(await options.getAttribute('aria-expanded'),'false');
   const picker=chart.locator('#hr-picker');
   assert.equal(await picker.isVisible(),false);
   await options.press('Enter');
   assert.equal(await options.getAttribute('aria-expanded'),'true');
   const diagram=chart.locator('#hr-svg');
   const logAxes=chart.getByRole('checkbox',{name:'Logaritmiske akser'});
   await logAxes.uncheck();
   assert.equal(await diagram.getAttribute('data-x-scale'),'linear');
   assert.equal(await diagram.getAttribute('data-y-scale'),'linear');
   await logAxes.check();
   assert.equal(await diagram.getAttribute('data-x-scale'),'log');
   assert.equal(await diagram.getAttribute('data-y-scale'),'log');
   const showTrack=chart.getByRole('button',{name:'Vis utvikling'});
   await picker.selectOption('Naos');
   await showTrack.click();
   assert.match(await chart.locator('#hr-stages').innerText(),/Massetap i stjernevinden.*Kjernekollaps/s);
   assert.match(await chart.locator('#hr-track-note').innerText(),/Naos.*stjernevind/);
   assert.match(await chart.locator('#hr-track-detail').innerText(),/rød superkjempe.*usikkert.*supernova/s);
   await picker.selectOption('Solen');
   await showTrack.click();
   assert.equal(await chart.locator('#hr-track-detail').isVisible(),false);
  }finally{await physicsPage.close();}
  const motion=content.locator('#ss-motion'),direction=motion.locator('#ss-doppler-direction');
  const slider=motion.locator('#ce-shift');
  const blue=motion.locator('[data-ss-motion-side="blue"]'),red=motion.locator('[data-ss-motion-side="red"]');
  assert.match(await blue.innerText(),/Mot oss\s+Blåforskyvning/);
  assert.match(await red.innerText(),/Fra oss\s+Rødforskyvning/);
  const lineValues=kind=>{
   const attribute=`data-ss-${kind}-line`;
   return motion.locator(`[${attribute}]`).evaluateAll((lines,key)=>lines.map(line=>Number(line.getAttribute(key))),attribute);
  };
  const reference=await lineValues('ref');
  assert.ok(reference.length>1);
  assert.deepEqual(await lineValues('seen'),reference);
  for(const [speed,shift,sign] of [['-850','blue',-1],['850','red',1]]){
   await slider.fill(speed);
   assert.equal(await direction.getAttribute('data-shift'),shift);
   assert.equal(await motion.getAttribute('data-shift'),shift);
   assert.deepEqual(await lineValues('ref'),reference);
   assert.ok((await lineValues('seen')).every((wavelength,index)=>sign*(wavelength-reference[index])>0));
  }
  await motion.locator('#ss-doppler-reset').click();
  assert.equal(await slider.inputValue(),'0');
  assert.deepEqual(await lineValues('seen'),reference);
 });
 await attempt('Raisin dough and galaxy spectra expand with the same control',async()=>{
  await page.setViewportSize({width:1366,height:768});
  const content=await route('universet');
  const model=content.locator('#bb-redshift-model'),dough=model.locator('#bb-raisin-dough');
  const scale=model.locator('#bb-redshift-scale');
  const galaxy=model.locator('#bb-redshift-scene'),spectrum=model.locator('#bb-redshift-spectrum');
  const photon=galaxy.locator('#bb-redshift-photon');
  const caption=model.locator('#bb-galaxy-caption');
  const introduction=content.locator('#bb-redshift-intro');
  const layout=()=>model.evaluate(el=>{
   const bounds=selector=>el.querySelector(selector).getBoundingClientRect().toJSON();
   return {galaxy:bounds('#bb-redshift-scene'),dough:bounds('#bb-raisin-dough'),answer:bounds('.bb-redshift-answer'),scale:bounds('#bb-redshift-scale'),spectrum:bounds('#bb-redshift-spectrum')};
  });
  const galaxyDistances=()=>galaxy.locator('line[data-bb-distance]').evaluateAll(lines=>lines.map(line=>Math.hypot(
   Number(line.getAttribute('x2'))-Number(line.getAttribute('x1')),
   Number(line.getAttribute('y2'))-Number(line.getAttribute('y1'))
  )));
  const geometry=()=>dough.evaluate(figure=>{
   const stage=figure.querySelector('#bb-dough-art').getBoundingClientRect();
   const box=el=>{
    const {x,y,width,height}=el.getBoundingClientRect();
    return {x:x-stage.x+width/2,y:y-stage.y+height/2,width,height};
   };
   return {body:box(figure.querySelector('.bb-dough-body')),raisins:[...figure.querySelectorAll('[data-bb-raisin]')].map(box)};
  });
  const distance=(first,second)=>Math.hypot(first.x-second.x,first.y-second.y);
  const wavelengths=kind=>spectrum.locator(`#bb-spectrum-${kind} [data-bb-wavelength]`).evaluateAll(lines=>lines.map(line=>Number(line.dataset.bbWavelength)));
  assert.equal(await introduction.isVisible(),true);
  assert.match(await introduction.innerText(),/utvider seg/i);
  assert.equal(await model.locator('select,.animation-toggle').count(),0);
  assert.equal(await galaxy.locator('[data-bb-reference-galaxy]').count(),1);
  assert.match(await caption.innerText(),/galakse|galaksene/i);
  assert.match(await model.locator('.bb-redshift-answer').innerText(),/Big Bang skjedde overalt/i);
  const desktop=await layout();
  assert.ok(desktop.galaxy.right<=desktop.dough.left+1&&desktop.dough.top<desktop.galaxy.bottom,'The galaxy model and raisin dough appear side by side.');
  assert.ok(Math.max(desktop.dough.bottom,desktop.galaxy.bottom)<=desktop.answer.top&&desktop.answer.bottom<=Math.min(desktop.scale.top,desktop.spectrum.top));
  await scale.fill('1');
  const baseline=await geometry(),originalSpectrum=await wavelengths('reference'),originalDistances=await galaxyDistances();
  assert.deepEqual(await wavelengths('observed'),originalSpectrum);
  assert.equal(baseline.raisins.length,7);
  assert.equal(originalDistances.length,2);
  await scale.fill('2.6');
  assert.equal(await dough.getAttribute('data-bb-dough-scale'),'2.6');
  assert.match(await photon.getAttribute('transform'),/scale\(2\.6\s+1\)/);
  const expanded=await geometry();
  assert.ok(Math.abs(expanded.body.width/baseline.body.width-2.6)<.02);
  for(let index=1;index<baseline.raisins.length;index++){
   assert.ok(Math.abs(distance(expanded.raisins[0],expanded.raisins[index])/distance(baseline.raisins[0],baseline.raisins[index])-2.6)<.02);
  }
  assert.ok(expanded.raisins.every((raisin,index)=>['width','height'].every(measure=>Math.abs(raisin[measure]-baseline.raisins[index][measure])<.02)));
  assert.deepEqual(await wavelengths('reference'),originalSpectrum);
  assert.equal(originalSpectrum.length,3);
  assert.ok((await wavelengths('observed')).every((wavelength,index)=>Math.abs(wavelength/originalSpectrum[index]-2.6)<1e-8));
  assert.ok((await galaxyDistances()).every((distance,index)=>Math.abs(distance/originalDistances[index]-2.6)<.02));
  await inDarkWaves(content,async()=>{
   for(const width of [320,390]){
    await page.setViewportSize({width,height:844});
    const mobile=await layout();
    assert.ok(mobile.galaxy.bottom<=mobile.dough.top+1&&mobile.dough.bottom<=mobile.answer.top&&mobile.answer.bottom<=Math.min(mobile.scale.top,mobile.spectrum.top));
    assert.equal(await dough.evaluate(figure=>figure.scrollWidth<=figure.clientWidth+1),true);
    assert.equal(await model.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
   }
  });
 });
 await attempt('Planck diagram follows temperature and supports independent axis gestures',async()=>{
  await page.setViewportSize({width:1366,height:768});
  const content=await route('universet');
  await page.reload({waitUntil:'domcontentloaded'});
  const introduction=content.locator('#section-universet-0');
  const illustration=introduction.locator('.ce-vision-figure img');
  const model=content.locator('#ce-blackbody-model'),plot=model.locator('#ce-blackbody');
  const slider=model.locator('#ce-temperature'),scale=model.locator('#ce-temperature-scale');
  const preset=value=>scale.locator(`[data-ce-temperature-preset="${value}"]`);
  const freeze=model.locator('#ce-bb-freeze'),clear=model.locator('#ce-bb-clear-frozen');
  const frozen=plot.locator('[data-ce-bb-frozen]'),legend=model.locator('#ce-bb-legend');
  const frozenTemperatures=()=>frozen.evaluateAll(paths=>paths.map(path=>Number(path.dataset.ceBbFrozen)).sort((a,b)=>a-b));
  const temperature=model.locator('#ce-temperature-value'),source=model.locator('#ce-source-light');
  const graphTitle=model.locator('#ce-bb-graph-title'),densityUnit=model.locator('#ce-bb-density-unit');
  const wavelength=model.locator('#ce-wavelength-unit'),readout=model.locator('#ce-blackbody-readout');
  const axes=()=>plot.evaluate(svg=>Object.fromEntries(['xMin','xMax','yMin','yMax'].map(key=>[key,Number(svg.dataset[key])])));
  const brightness=async()=>Number(await source.getAttribute('data-brightness'));
  const curve=model.locator('[data-ce-bb-curve]');
  await plot.waitFor();
  assert.equal(await introduction.locator('h2').innerText(),'Hvorfor ser vi akkurat de bølgelengdene vi gjør?');
  assert.match(await introduction.locator('.ce-planck-intro').innerText(),/Øynene våre er tilpasset sollyset/);
  assert.equal(await introduction.locator('.ce-vision-band').isVisible(),true);
  assert.deepEqual(await introduction.locator('.ce-vision-band span').allTextContents(),['380 nm','780 nm']);
  assert.match(await illustration.getAttribute('src'),/sollys-og-syn\.webp$/);
  await illustration.scrollIntoViewIfNeeded();
  assert.ok(await illustration.evaluate(image=>image.decode().then(()=>image.naturalWidth>0)));
  assert.ok((await illustration.boundingBox()).y<(await model.boundingBox()).y);
  assert.equal(await slider.getAttribute('aria-orientation'),'vertical');
  const thermometer=await slider.boundingBox();
  assert.ok(thermometer&&thermometer.height>thermometer.width);
  assert.equal(await model.locator('select,#ce-auto-scale,#ce-bb-fit,#ce-bb-zoom-in,#ce-bb-zoom-out,.animation-toggle').count(),0);
  assert.equal(await slider.getAttribute('max'),'1000');
  assert.equal(await scale.locator('[data-ce-temperature-preset]').count(),9);
  assert.equal(await preset(5800).getAttribute('aria-pressed'),'true');
  assert.match(await preset(3500).innerText(),/Betelgeuse/);
  assert.match(await preset(12100).innerText(),/Rigel/);
  assert.match(await preset(17200).innerText(),/Haedus/);
  assert.match(await preset(21750).innerText(),/Bellatrix/);
  const temperatures=await scale.locator('[data-ce-preset-mark]').evaluateAll(nodes=>nodes.map(node=>{
   const box=node.getBoundingClientRect();
   return [Number(node.dataset.cePresetMark),box.y+box.height/2];
  }).sort((first,second)=>first[0]-second[0]));
  assert.deepEqual(temperatures.map(([kelvin])=>kelvin),[288,310,2800,3500,5800,9900,12100,17200,21750]);
  const [firstTemperature,firstMark]=temperatures[0], [lastTemperature,lastMark]=temperatures.at(-1);
  assert.ok(firstMark>lastMark);
  for(const [kelvin,mark] of temperatures){
   assert.ok(Math.abs((firstMark-mark)/(firstMark-lastMark)-Math.log(kelvin/firstTemperature)/Math.log(lastTemperature/firstTemperature))<.01);
  }
  assert.equal(await slider.inputValue(),temperatureSliderPosition(5800));
  assert.match(await slider.getAttribute('aria-valuetext'),/5\s*800\s*K/);
  assert.match(await graphTitle.innerText(),/^Utstrålingskurve for gjenstand med temperatur 5\s*800\s*K$/);
  assert.match(await densityUnit.innerText(),/m⁻² nm⁻¹/);
  assert.match(await wavelength.textContent(),/\(nm\)/);
  assert.equal(await plot.locator('.ce-bb-spectrum rect').count(),3);
  const visibleBand=plot.locator('[data-ce-bb-visible-band]');
  assert.equal(await visibleBand.count(),1);
  assert.ok(Number(await visibleBand.getAttribute('opacity'))>.14);
  assert.equal(await model.locator('.ce-bb-chart-graphic #ce-source-light').count(),1);
  const glow=await source.boundingBox(),graph=await plot.boundingBox(),area=await plot.locator('[data-ce-bb-plot]').boundingBox();
  assert.ok(glow&&graph&&area&&glow.x>=graph.x&&graph.x+graph.width-(glow.x+glow.width)>=20&&glow.y+glow.height<=area.y+1);
  assert.ok((await source.locator('.ce-bb-disc').boundingBox()).width>=50);
  assert.equal(await source.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
  const sunCurve=await curve.getAttribute('d');
  assert.equal(await readout.isVisible(),false);
  await model.locator('.ce-bb-details summary').click();
  assert.match(await readout.innerText(),/Toppbølgelengde[\s\S]*500 nm/);
  const unit=model.locator('#ce-temperature-unit');
  await unit.click();
  assert.equal(await temperature.inputValue(),'5526,85');
  assert.match(await graphTitle.innerText(),/5\s*526,85\s*°C$/);
  assert.equal(await slider.inputValue(),temperatureSliderPosition(5800));
  assert.match(await slider.getAttribute('aria-valuetext'),/5\s*526,85\s*°C/);
  assert.equal(await curve.getAttribute('d'),sunCurve);
  await unit.click();
  assert.equal(await temperature.inputValue(),'5800');
  await preset(17200).press('Enter');
  assert.equal(await slider.inputValue(),temperatureSliderPosition(17200));
  assert.equal(await plot.locator('.ce-bb-peak').textContent(),'168 nm');
  await page.keyboard.press('Escape');
  await slider.press('Home');
  assert.equal(await temperature.inputValue(),'250');
  await slider.fill('500');
  assert.equal(await temperature.inputValue(),'2500');
  await slider.press('End');
  assert.equal(await temperature.inputValue(),'25000');
  assert.match(await readout.innerText(),/Toppbølgelengde[\s\S]*116 nm/);
  const hotAxes=await axes(),hotPeak=bb.peakWavelength(25000);
  assert.ok(hotPeak>hotAxes.xMin&&hotPeak<hotAxes.xMax);
  await preset(5800).click();
  assert.deepEqual(await frozenTemperatures(),[]);
  await freeze.click();
  assert.deepEqual(await frozenTemperatures(),[5800]);
  assert.equal(await freeze.isDisabled(),true);
  await preset(288).press('Enter');
  const cold=await brightness();
  assert.equal(await slider.inputValue(),temperatureSliderPosition(288));
  assert.equal(await preset(288).getAttribute('aria-pressed'),'true');
  assert.match(await wavelength.textContent(),/\(µm\)/);
  assert.match(await densityUnit.innerText(),/m⁻² µm⁻¹/);
  assert.match(await source.getAttribute('aria-label'),/Ingen synlig glød/);
  assert.notEqual(await curve.getAttribute('d'),sunCurve);
  await preset(12100).press('Enter');
  assert.equal(await preset(12100).getAttribute('aria-pressed'),'true');
  await page.keyboard.press('Escape');
  assert.match(await wavelength.textContent(),/\(nm\)/);
  assert.ok(await brightness()>cold);
  await freeze.click();
  await preset(3500).click();
  assert.equal(await slider.inputValue(),temperatureSliderPosition(3500));
  assert.deepEqual(await frozenTemperatures(),[5800,12100]);
  assert.equal(await legend.locator('[data-ce-bb-frozen-legend]').count(),2);
  const frozenSun=legend.locator('[data-ce-bb-frozen-legend="5800"]');
  assert.match(await frozenSun.innerText(),/5\s*800\s*K/);
  await unit.click();
  assert.match(await frozenSun.innerText(),/5\s*526,85\s*°C/);
  assert.deepEqual(await frozenTemperatures(),[5800,12100]);
  await unit.click();
  const strokes=await plot.locator('[data-ce-bb-frozen],[data-ce-bb-curve]').evaluateAll(paths=>paths.map(path=>getComputedStyle(path).stroke));
  assert.equal(new Set(strokes).size,3,'The active and stored curves have distinct colors.');
  const comparison=await axes();
  for(const kelvin of [3500,5800,12100]){
   const peak=bb.peakWavelength(kelvin),height=bb.spectralExitance(peak,kelvin)/1e6;
   assert.ok(peak>=comparison.xMin&&peak<=comparison.xMax&&height>=comparison.yMin&&height<=comparison.yMax);
  }
  assert.equal(await plot.locator('[data-ce-bb-frozen-peak]').count(),2);

  await plot.scrollIntoViewIfNeeded();
  const rect=await plot.locator('[data-ce-bb-plot]').boundingBox();
  assert.ok(rect);
  const xMiddle=rect.x+rect.width/2,yMiddle=rect.y+rect.height/2;
  async function shiftDrag(zone,x,y,dx,dy){
   await page.mouse.move(x,y);
   await page.keyboard.down('Shift');
   try{
    await page.mouse.down();
    assert.equal(await plot.getAttribute('data-planck-gesture'),zone);
    await page.mouse.move(x+dx,y+dy,{steps:4});
   }finally{
    await page.mouse.up();
    await page.keyboard.up('Shift');
   }
   assert.equal(await plot.getAttribute('data-viewport'),'manual');
  }
  const initial=await axes();
  await shiftDrag('pan',xMiddle,yMiddle,-32,0);
  assert.ok((await axes()).xMin>initial.xMin);
  await plot.press('Home');
  assert.equal(await plot.getAttribute('data-viewport'),'automatic');
  assert.deepEqual(await axes(),initial);
  await shiftDrag('x',xMiddle,rect.y+rect.height+10,45,0);
  const zoomX=await axes();
  assert.ok(zoomX.xMax-zoomX.xMin<initial.xMax-initial.xMin);
  assert.deepEqual([zoomX.yMin,zoomX.yMax],[initial.yMin,initial.yMax]);
  await plot.press('Home');
  await shiftDrag('y',rect.x-10,yMiddle,0,-32);
  const zoomY=await axes();
  assert.ok(zoomY.yMax-zoomY.yMin<initial.yMax-initial.yMin);
  assert.deepEqual([zoomY.xMin,zoomY.xMax],[initial.xMin,initial.xMax]);
  await clear.click();
  assert.deepEqual(await frozenTemperatures(),[]);
  assert.equal(await legend.locator('[data-ce-bb-frozen-legend]').count(),0);
  assert.deepEqual(await axes(),zoomY);
  await preset(5800).click();
  assert.equal(await plot.getAttribute('data-viewport'),'automatic');
  assert.equal(await slider.inputValue(),temperatureSliderPosition(5800));
  const logAxes=model.locator('#ce-bb-log-axes'),showPeaks=model.locator('#ce-bb-show-peaks');
  const showExitance=model.locator('#ce-bb-show-exitance'),exitance=model.locator('#ce-bb-exitance');
  assert.equal(await logAxes.isChecked(),false);
  assert.equal(await showPeaks.isChecked(),true);
  assert.equal(await exitance.isVisible(),false);
  await freeze.click();
  await preset(12100).click();
  const linearHot=await curve.getAttribute('d');
  await logAxes.check();
  assert.equal(await plot.getAttribute('data-planck-scale'),'log');
  assert.notEqual(await curve.getAttribute('d'),linearHot);
  await freeze.click();
  await preset(288).click();
  const logFit=await axes();
  assert.ok(Object.values(logFit).every(limit=>Number.isFinite(limit)&&limit>0));
  assert.deepEqual(await frozenTemperatures(),[5800,12100]);
  for(const kelvin of [288,5800,12100]){
   const peak=bb.peakWavelength(kelvin),height=bb.spectralExitance(peak,kelvin)/1e6;
   assert.ok(peak>=logFit.xMin&&peak<=logFit.xMax&&height>=logFit.yMin&&height<=logFit.yMax);
  }
  await showPeaks.uncheck();
  assert.equal(await plot.locator('.ce-bb-peak:visible,[data-ce-bb-frozen-peak]:visible').count(),0);
  await showPeaks.check();
  assert.equal(await plot.locator('[data-ce-bb-frozen-peak]:visible').count(),2);
  await showExitance.check();
  assert.equal(await exitance.isVisible(),true);
  for(const kelvin of [288,5800,12100]){
   const row=exitance.locator(`[data-ce-bb-exitance-temperature="${kelvin}"]`);
   const [watts,ratio]=await row.evaluate(el=>['watts','ratio'].map(measure=>Number(el.querySelector(`[data-ce-bb-exitance-${measure}]`).getAttribute(`data-ce-bb-exitance-${measure}`))));
   assert.ok(Math.abs(watts/bb.totalExitance(kelvin)-1)<1e-8);
   assert.ok(Math.abs(ratio/(kelvin/5800)**4-1)<1e-8);
  }
  await page.setViewportSize({width:320,height:844});
  assert.equal(await exitance.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  await page.setViewportSize({width:1366,height:768});
  await plot.scrollIntoViewIfNeeded();
  const logRect=await plot.locator('[data-ce-bb-plot]').boundingBox();
  assert.ok(logRect);
  await shiftDrag('x',logRect.x+logRect.width/2,logRect.y+logRect.height+10,45,0);
  const logZoom=await axes();
  assert.ok(logZoom.xMax/logZoom.xMin<logFit.xMax/logFit.xMin);
  assert.deepEqual([logZoom.yMin,logZoom.yMax],[logFit.yMin,logFit.yMax]);
  await plot.press('Home');
  assert.deepEqual(await axes(),logFit);
  await logAxes.uncheck();
  assert.equal(await plot.getAttribute('data-planck-scale'),'linear');
  assert.equal(await plot.getAttribute('data-viewport'),'automatic');
  assert.deepEqual(await frozenTemperatures(),[5800,12100]);
  await showExitance.uncheck();
  assert.equal(await exitance.isVisible(),false);
  await clear.click();
  await preset(5800).click();
  await inDarkWaves(content,async()=>{
   for(const width of [320,390]){
    await page.setViewportSize({width,height:844});
    assert.equal(await model.evaluate(widget=>widget.scrollWidth<=widget.clientWidth+1),true);
    assert.equal(await introduction.evaluate(section=>section.scrollWidth<=section.clientWidth+1),true);
    assert.equal(await introduction.locator('.ce-vision-band').isVisible(),true);
    assert.equal(await plot.locator('[data-ce-bb-visible-band]').count(),1);
   }
  });
 });
 await attempt('Planck accepts precise temperatures and can hide spectrum colors independently',async()=>{
  await page.setViewportSize({width:1280,height:800});
  const content=await route('universet');
  const model=content.locator('#ce-blackbody-model');
  const input=model.locator('#ce-temperature-value'),unit=model.locator('#ce-temperature-unit');
  const spectrum=model.locator('#ce-bb-show-spectrum'),plot=model.locator('#ce-blackbody');
  const curve=plot.locator('[data-ce-bb-curve]'),source=model.locator('#ce-source-light');
  const colors=plot.locator('[fill="url(#ce-bb-colors)"]');
  await input.fill('3500');
  await input.press('Enter');
  assert.equal(await source.getAttribute('data-color'),'255,199,139');
  assert.equal(await plot.locator('.ce-bb-peak').textContent(),'828 nm');
  assert.equal(await spectrum.isChecked(),true);
  assert.equal(await colors.count(),2);
  const original=await curve.getAttribute('d');
  await spectrum.uncheck();
  assert.equal(await colors.count(),0);
  assert.equal(await curve.getAttribute('d'),original);
  assert.equal(await source.getAttribute('data-color'),'255,199,139');
  await unit.click();
  assert.equal(await input.inputValue(),'3226,85');
  await input.fill('3227,25');
  await input.press('Tab');
  await unit.click();
  assert.equal(await input.inputValue(),'3500,4');
  await model.locator('#ce-bb-freeze').click();
  assert.equal(await plot.locator('[data-ce-bb-frozen="3500.4"]').count(),1);
  await input.fill('3501.15');
  await input.press('Enter');
  assert.equal(await input.inputValue(),'3501,15');
  await input.fill('25001');
  await input.press('Tab');
  assert.equal(await input.inputValue(),'3501,15');
  await input.fill('310');
  await input.press('Escape');
  assert.equal(await input.inputValue(),'3501,15');
  await model.locator('#ce-bb-log-axes').check();
  assert.equal(await colors.count(),0);
  await spectrum.check();
  assert.equal(await colors.count(),2);
  assert.equal(await plot.locator('[data-ce-bb-frozen="3500.4"]').count(),1);
 });
 await attempt('Planck explanations can be opened by keyboard and load the Orion maps',async()=>{
  await page.setViewportSize({width:390,height:844});
  const content=await route('universet');
  await page.reload({waitUntil:'domcontentloaded'});
  const model=content.locator('#ce-blackbody-model');
  async function inspect(trigger,selector,description,check){
   const panel=model.locator(selector);
   assert.equal(await trigger.getAttribute('aria-describedby'),selector.slice(1));
   await trigger.press('Enter');
   await panel.waitFor();
   assert.equal(await panel.getAttribute('role'),'tooltip');
   assert.match(await panel.innerText(),description);
   const bounds=await panel.boundingBox();
   assert.ok(bounds&&bounds.x>=0&&bounds.x+bounds.width<=390);
   if(check)await check(panel);
   await page.keyboard.press('Escape');
   await panel.waitFor({state:'hidden'});
   assert.equal(await trigger.evaluate(el=>el.ownerDocument.activeElement===el),true);
  }
  await inspect(model.locator('#ce-source-light'),'#ce-bb-color-info',/blandingen av alle bølgelengdene.*synlige området/i);
  await inspect(model.locator('#ce-temperature-unit'),'#ce-bb-kelvin-info',/0 K = −273,15 °C/);
  for(const [temp,name,asset] of [[3500,'Betelgeuse','betelgeuse'],[12100,'Rigel','rigel'],[21750,'Bellatrix','bellatrix']]){
   const trigger=model.locator(`[data-ce-temperature-preset="${temp}"]`);
   await inspect(trigger,`#ce-bb-${asset}-info`,new RegExp(`${name}.*Orion`,'s'),async panel=>{
    const image=panel.locator('img');
    assert.match(await image.getAttribute('src'),new RegExp(`orion-${asset}\\.svg$`));
    assert.match(await image.getAttribute('alt'),new RegExp(`${name}.*markert`));
    assert.ok(await image.evaluate(img=>img.decode().then(()=>img.naturalWidth>0)));
    assert.equal(await trigger.getAttribute('aria-pressed'),'true');
   });
  }
  await inspect(model.locator('[data-ce-temperature-preset="9900"]'),'#ce-bb-sirius-info',/Sirius A.*klareste stjernen på nattehimmelen/s);
  await inspect(model.locator('[data-ce-temperature-preset="17200"]'),'#ce-bb-haedus-info',/Haedus.*Kusken/s);
 });
 await attempt('Cosmic timeline blends intermediate stages in the same canvas',async()=>{
  await page.setViewportSize({width:1366,height:768});
  const content=await route('universet');
  const model=content.locator('#ct-universe-model');
  const slider=model.locator('#ct-epoch'),scene=model.locator('#ct-scene');
  const original=await scene.elementHandle();
  assert.ok(original);
  assert.equal(await slider.getAttribute('step'),'.01');
  await scene.scrollIntoViewIfNeeded();
  const frame=()=>scene.evaluate(canvas=>canvas.toDataURL('image/jpeg',.5));
  await slider.fill('3.45');
  assert.equal(await model.getAttribute('data-ct-position'),'3.45');
  const earlier=await frame();
  const earlierAge=await model.locator('#ct-age').innerText();
  await slider.fill('3.65');
  assert.equal(await model.getAttribute('data-ct-position'),'3.65');
  assert.ok(await frame()!==earlier,'Matter moves as time passes');
  assert.notEqual(await model.locator('#ct-age').innerText(),earlierAge);
  await slider.fill('3.45');
  assert.ok(await frame()===earlier,'Seeking back restores the same particle positions');
  assert.ok(await scene.evaluate((canvas,node)=>canvas===node,original));
  await original.dispose();
  const wide=model.locator('#ct-wide');
  await wide.click();
  assert.equal(await slider.inputValue(),'3');
  assert.equal(await slider.getAttribute('min'),'3');
  const smooth=await frame();
  await slider.fill('7');
  assert.ok(await frame()!==smooth);
  assert.equal(await model.locator('#ct-temperature').innerText(),'2,725 K');
  assert.equal(await model.locator('[data-ct-milestone]:visible').count(),5);
  await wide.click();
  assert.equal(await slider.inputValue(),'0');
  await page.setViewportSize({width:320,height:844});
  await model.locator('[data-ct-milestone="6"]').press('Enter');
  assert.equal(await slider.inputValue(),'6');
  assert.match(await model.locator('#ct-scene-title').innerText(),/Sola/);
  assert.equal(await model.evaluate(widget=>widget.scrollWidth<=widget.clientWidth+1),true);
  await model.locator('#ct-next').click();
  assert.equal(await slider.inputValue(),'7');
  assert.match(await model.locator('#ct-scene-title').innerText(),/nettverk/);
 });
 await attempt('Background radiation runs from opaque plasma to the present sky map',async()=>{
  await page.setViewportSize({width:1366,height:768});
  const content=await route('universet');
  await page.reload();
  await content.locator('#bb-tab-redshift').press('ArrowRight');
  assert.equal(await content.locator('#bb-tab-cmb').getAttribute('aria-selected'),'true');
  assert.equal(await content.locator('.bb-evidence:visible').count(),1);
  const model=content.locator('#bb-cmb-model');
  const time=model.locator('#bb-cmb-time'),scene=model.locator('#bb-cmb-scene');
  const play=model.locator('#bb-cmb-play'),readout=model.locator('#bb-cmb-readout');
  const wave=model.locator('#bb-cmb-wave-stretched');
  const planck=model.locator('#bb-cmb-planck'),curve=planck.locator('#bb-cmb-planck-curve');
  const peak=planck.locator('#bb-cmb-planck-peak');
  const choice=milestone=>model.locator(`[data-bb-cmb="${milestone}"]`);
  const observation=model.locator('#bb-cmb-observation'),map=observation.locator('img');
  await model.waitFor();
  assert.equal(await model.getAttribute('data-bb-cmb-playing'),'false');
  await choice(0).click();
  assert.equal(await model.getAttribute('data-bb-cmb-stage'),'plasma');
  assert.equal(await time.inputValue(),'0');
  const plasma=await scene.innerHTML(),mapNode=await map.elementHandle();
  assert.ok(mapNode);
  await choice(260).press('Enter');
  assert.equal(await model.getAttribute('data-bb-cmb-stage'),'release');
  assert.equal(await time.inputValue(),'260');
  assert.match(await readout.innerText(),/3\s*000\s*K/);
  assert.equal(await model.locator('#bb-cmb-length').innerText(),'0,97 µm');
  assert.notEqual(await scene.innerHTML(),plasma);
  const releaseWave=await wave.getAttribute('d');
  const releaseCurve=await curve.getAttribute('d'),releasePeak=Number(await peak.getAttribute('cx'));
  assert.match(releaseCurve,/^M.+L/);
  assert.match(await model.locator('#bb-cmb-planck-temperature').innerText(),/3\s*000\s*K/);
  await time.fill('680');
  assert.equal(await model.getAttribute('data-bb-cmb-stage'),'expansion');
  assert.notEqual(await wave.getAttribute('d'),releaseWave);
  assert.notEqual(await curve.getAttribute('d'),releaseCurve);
  const expansionPeak=Number(await peak.getAttribute('cx'));
  assert.ok(expansionPeak>releasePeak,'As the universe expands, the curve peaks at a longer wavelength.');
  await choice(1000).click();
  assert.equal(await model.getAttribute('data-bb-cmb-stage'),'today');
  assert.match(await readout.innerText(),/2,725\s*K/);
  assert.match(await readout.innerText(),/−270,4\s*°C/);
  assert.equal(await model.locator('#bb-cmb-length').innerText(),'1,06 mm');
  assert.ok(Number(await peak.getAttribute('cx'))>expansionPeak);
  assert.match(await model.locator('#bb-cmb-planck-temperature').innerText(),/2,725\s*K/);
  assert.match(await observation.locator('.cmb-observation-value').innerText(),/2,725 K.*−270,4 °C/);
  assert.ok(await map.evaluate((img,original)=>img===original,mapNode));
  await map.scrollIntoViewIfNeeded();
  assert.ok(await map.evaluate(img=>img.decode().then(()=>img.naturalWidth>0)));
  const sceneBox=await scene.boundingBox(),mapBox=await map.boundingBox(),planckBox=await planck.boundingBox();
  assert.ok(sceneBox&&mapBox&&sceneBox.x+sceneBox.width<=mapBox.x+1,'The present-day map remains beside the desktop model.');
  assert.ok(planckBox&&Math.abs(planckBox.x-mapBox.x)<=1&&mapBox.y+mapBox.height<planckBox.y,'The changing Planck curve sits under the fixed sky map.');
  await mapNode.dispose();

  await choice(0).click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  try{
   await play.click();
   await page.waitForFunction(()=>Number(document.getElementById('waves-module-frame').contentDocument.getElementById('bb-cmb-time')?.value)>0);
   await play.click();
   assert.equal(await model.getAttribute('data-bb-cmb-playing'),'false');
   const paused=await time.inputValue();
   await time.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert.equal(await time.inputValue(),paused);
  }finally{await page.emulateMedia({reducedMotion:'reduce'});}
  await choice(1000).click();
  await inDarkWaves(content,async()=>{
   await page.setViewportSize({width:320,height:844});
   const mobileScene=await scene.boundingBox(),mobileMap=await map.boundingBox();
   assert.ok(mobileScene&&mobileMap&&mobileScene.y+mobileScene.height<=mobileMap.y+1);
   assert.equal(await model.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  });
 });
 await attempt('Primordial elements conserve nucleons and compare mass with atom count',async()=>{
  await page.setViewportSize({width:390,height:844});
  const content=await route('universet');
  await page.reload();
  await content.locator('#bb-tab-nuclei').click();
  const model=content.locator('#bb-abundance-model'),scene=model.locator('#bb-abundance-scene');
  const progress=model.locator('#bb-nuclei-progress'),title=model.locator('#bb-pe-stage-title');
  const readout=model.locator('#bb-abundance-readout'),play=model.locator('#bb-pe-play');
  const milestone=value=>model.locator(`[data-bb-pe-jump="${value}"]`);
  const count=model.locator('#bb-by-count'),mass=model.locator('#bb-by-mass');
  await progress.waitFor();
  assert.match(await model.locator('.bb-pe-check').innerText(),/24,7 %[^]*24,5 ± 0,3 %/);
  assert.match(await content.locator('#bb-panel-nuclei .bb-proof').innerText(),/før de første stjernene/);
  assert.equal(await progress.inputValue(),'0');
  for(const [position,stage,cluster] of [[0,'free',null],[32,'deuterium','deuterium'],[64,'intermediate','helium-3'],[100,'finished','helium-4']]){
   await milestone(position).click();
   assert.equal(await model.getAttribute('data-stage'),stage);
   assert.ok((await title.innerText()).trim());
   assert.equal(await scene.locator('[data-bb-pe-particle]').count(),16);
   assert.equal(await scene.locator('[data-bb-pe-nucleon="proton"]').count(),14);
   assert.equal(await scene.locator('[data-bb-pe-nucleon="neutron"]').count(),2);
   if(cluster)assert.equal(await scene.locator(`[data-bb-pe-cluster="${cluster}"]`).count(),cluster==='deuterium'?2:1);
  }
  await mass.click();
  assert.match(await readout.innerText(),/75 % H[\s\S]*25 % He/);
  assert.equal(await model.locator('#bb-pe-units .bb-pe-unit').count(),16);
  await count.press('Enter');
  assert.match(await readout.innerText(),/92 % H[\s\S]*8 % He/);
  assert.equal(await count.getAttribute('aria-pressed'),'true');
  assert.equal(await model.locator('#bb-pe-units .bb-pe-unit').count(),13);
  const helium=model.locator('[data-bb-pe-element="helium"]');
  await helium.click();
  assert.equal(await helium.getAttribute('aria-pressed'),'true');
  assert.equal(await model.getAttribute('data-highlight'),'helium');
  assert.equal(await scene.locator('[data-bb-pe-particle][data-bb-pe-species="helium"]').count(),4);

  await milestone(0).click();
  await play.click();
  assert.equal(await model.getAttribute('data-stage'),'deuterium','Reduced motion advances one stage at a time.');
  await milestone(0).click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  try{
   await play.click();
   await page.waitForFunction(()=>Number(document.getElementById('waves-module-frame').contentDocument.getElementById('bb-nuclei-progress')?.value)>0);
   await play.click();
   assert.equal(await model.getAttribute('data-playing'),'false');
   const paused=await progress.inputValue();
   await progress.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert.equal(await progress.inputValue(),paused);
  }finally{await page.emulateMedia({reducedMotion:'reduce'});}
  await milestone(100).click();
  await inDarkWaves(content,async()=>{
   await page.setViewportSize({width:320,height:844});
   assert.equal(await model.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
   assert.equal(await readout.isVisible(),true);
  });
 });
 const qAll=data.filter(t=>prototypeIds.includes(t.id)).flatMap(t=>t.questions.map(q=>({...q,topic:t.id})));
 const mcq=qAll.find(q=>q.type==='mcq'),num=qAll.find(q=>q.type==='number'&&!q.fields),open=qAll.find(q=>q.type==='open');
 const card=q=>page.locator('[data-question="'+q.id+'"]');
 await attempt('MCQ retains mastery while navigating and clears it on reload',async()=>{
  await route(mcq.topic,'oppgaver');
  const exercise=card(mcq),choice=exercise.locator(`[data-choice="${mcq.correct}"]`);
  await choice.click();
  await exercise.locator('.q-status').waitFor();
  assert.match(await exercise.locator('.feedback').innerText(),/Riktig/);
  await route(mcq.topic,'begreper');
  await route(mcq.topic,'oppgaver');
  await exercise.locator('.q-status').waitFor();
  await page.reload();
  await exercise.waitFor();
  assert.equal(await exercise.locator('.q-status').isVisible(),false);
  assert.equal(await exercise.locator('.q-choice[aria-pressed=true]').count(),0);
  assert.equal(await exercise.locator('.q-answer').isVisible(),false);
 });
 await attempt('Numeric answer handles comma and wrong/empty values and clears on reload',async()=>{
  await route(num.topic,'oppgaver');
  const exercise=card(num),input=exercise.locator('input'),check=exercise.locator('button[type=submit]');
  await input.fill('');
  await check.click();
  assert.match(await exercise.locator('.feedback').innerText(),/tall/);
  await input.fill(String(num.value+1000));
  await check.click();
  assert.equal(await exercise.locator('.q-status').isVisible(),false);
  await input.fill(Number.isInteger(num.value)?`${num.value},0`:String(num.value).replace('.',','));
  await check.click();
  assert.match(await exercise.locator('.feedback').innerText(),/Riktig/);
  await page.reload();
  await exercise.waitFor();
  assert.equal(await exercise.locator('.q-status').isVisible(),false);
  assert.equal(await input.inputValue(),'');
  assert.equal(await exercise.locator('.q-answer').isVisible(),false);
 });
 await attempt('Calculations with multiple fields check each field and clear inputs on reload',async()=>{
  for(const [topic,id,values] of [
   ['bolger','wv-b13',['0,67','1,5']],
   ['bolger','wv-b14',['2','3','4','0,25','0,50']],
   ['radioaktivitet','ra-q2',['26','30','56','53','78','131']]
  ]){
   const content=await route(topic,'oppgaver');
   assert.equal(await content.locator('#question-summary').count(),0);
   const exercise=content.locator(`[data-question="${id}"]`),inputs=exercise.locator('input');
   assert.equal(await inputs.count(),values.length);
   await inputs.first().fill(values[0]);
   await exercise.getByRole('button',{name:'Sjekk',exact:true}).click();
   assert.equal(await exercise.locator('.q-number-result').first().innerText(),'Riktig');
   assert.equal(await exercise.locator('.solution').isVisible(),false);
   for(let i=1;i<values.length;i++)await inputs.nth(i).fill(values[i]);
   await exercise.getByRole('button',{name:'Sjekk',exact:true}).click();
   assert.equal(await exercise.locator('.q-number-result[data-correct=true]').count(),values.length);
   await exercise.locator('.q-status').waitFor();
   await page.reload();
   await exercise.waitFor();
   assert.equal(await exercise.locator('.q-status').isVisible(),false);
   for(let i=0;i<values.length;i++)assert.equal(await inputs.nth(i).inputValue(),'');
   assert.equal(await exercise.locator('.q-number-result[data-correct]').count(),0);
  }
 });
 await attempt('Radioactivity practice unlocks fresh variants and resets answers and attempts',async()=>{
  const bank=await route('radioaktivitet','oppgaver');
  for(const [id,selector,attempts] of [
   ['ra-q2','.q-number-part legend',3],['ra-q27','.q-matrix-choice-set legend > span:first-child',1],
   ['ra-q23','.rp-isotope',3],['ra-q1','.q-prompt',1],['ra-q14','.q-prompt',3]
  ]){
   const card=bank.locator(`[data-question="${id}"]`),next=card.locator('.q-next-variant');
   const check=card.locator('button[type=submit]');
   const task=card.locator(selector),before=await task.allTextContents();
   assert.equal(await next.isVisible(),false,id);
   if(id==='ra-q2'){
    for(const [i,value] of ['26','30','56','53','78','131'].entries())await card.locator('input').nth(i).fill(value);
   }else if(id==='ra-q27'||id==='ra-q1')await card.getByRole('radio').first().check();
   else await card.locator('input[type=text],textarea').first().fill('H-1');
   const unlock=id==='ra-q2'?1:attempts;
   for(let n=1;n<=unlock;n++){
    await check.click();
    assert.equal(await next.isVisible(),n===unlock,id+' check '+n);
   }
   assert.equal(await card.locator('.q-status').isVisible(),id==='ra-q2',id);
   await next.click();
   assert.notDeepEqual(await task.allTextContents(),before,id);
   assert.equal(await card.locator('.q-status:visible,.q-next-variant:visible,.q-answer:visible,input:checked').count(),0,id);
   assert.ok(await card.locator('input:not([type=radio]),select,textarea').evaluateAll(fields=>fields.every(field=>!field.value)),id);
   await check.click();
   assert.equal(await next.isVisible(),attempts===1,id+' after reset');
  }
  await page.reload();
 });
 await attempt('Reaction and nuclide-chart exercises check independent answers',async()=>{
  await page.setViewportSize({width:390,height:844});
  const bank=await route('radioaktivitet','oppgaver');
  const task=id=>bank.locator(`.q-card[data-question="${id}"]`);
  assert.deepEqual(await bank.locator('.q-card').evaluateAll(cards=>cards.map(card=>card.dataset.question)),radioactivityOrder);
  for(const [id,answers] of [
   ['ra-q23',['Po-218','P-32','beta+','Tc-99','beta-']],
   ['ra-q24',['Pa-233','beta-','alpha','gamma','Ra-225','Ac-225','alpha']]
  ]){
   const exercise=task(id),inputs=exercise.locator('[data-rp-field]'),status=exercise.locator('.rp-feedback');
   const check=exercise.getByRole('button',{name:'Sjekk',exact:true});
   assert.equal(await inputs.count(),answers.length);
   if(id==='ra-q23')assert.equal(await exercise.locator('.q-figure .q-periodic-table').isVisible(),true);
   await check.click();
   assert.match(await status.innerText(),/alle feltene/i);
   for(const [index,value] of answers.entries()){
    const field=inputs.nth(index);
    if(await field.evaluate(el=>el.tagName==='SELECT'))await field.selectOption(value);
    else await field.fill(value);
   }
   await inputs.first().fill(id==='ra-q23'?'²¹⁸Po':'H-1');
   await check.click();
   assert.equal(await inputs.first().getAttribute('aria-invalid'),'true');
   assert.equal(await exercise.locator('.q-status').isVisible(),false);
   await inputs.first().fill(answers[0]);
   await check.click();
   assert.match(await status.innerText(),/Riktig/);
   assert.equal(await exercise.locator('.q-status').isVisible(),true);
  }
  const lead=task('ra-q5'),form=lead.locator('[data-chart-practice="lead"]');
  assert.equal(await lead.locator('.q-lead-grid svg:visible').count(),1);
  await form.locator('[name="colors"]').fill('Stabil, alfa, beta minus og beta pluss.');
  for(const [mass,mode,daughter] of [[201,'beta-plus','Tl-201'],[204,'alpha','Hg-200'],[208,'stable',''],[209,'beta-minus','Bi-209']]){
   await form.locator(`[name="mode-${mass}"]`).selectOption(mode);
   if(daughter)await form.locator(`[name="daughter-${mass}"]`).fill(daughter);
  }
  await form.getByRole('button',{name:'Sjekk',exact:true}).click();
  assert.match(await form.getByRole('status').innerText(),/Alle radene stemmer/);
  const uranium=task('ra-q14'),uraniumForm=uranium.locator('[data-chart-practice="uranium"]');
  await uranium.locator('.q-nuclide-chart').scrollIntoViewIfNeeded();
  const chart=uranium.frameLocator('.q-nuclide-chart');
  await chart.locator('#loading').waitFor({state:'detached'});
  const lookup=chart.getByRole('textbox',{name:'Søk etter nuklide'});
  await lookup.fill('U-238');
  await lookup.press('Enter');
  const chain=chart.getByRole('button',{name:'Vis henfallskjede'});
  await chain.click();
  assert.equal(await chain.getAttribute('aria-pressed'),'true');
  const path=await chart.locator('#chart').evaluate(()=>decayPath().map(nuclide=>`${nuclide.symbol}-${nuclide.a}`));
  assert.deepEqual([path[0],path.at(-1),path.length],['U-238','Pb-206',15]);
  for(const [name,value] of [['endpoint','Pb-206'],['alpha','8'],['beta','6']]){
   await uraniumForm.locator(`[name="${name}"]`).fill(value);
  }
  await uraniumForm.getByRole('button',{name:'Sjekk',exact:true}).click();
  assert.match(await uraniumForm.getByRole('status').innerText(),/Riktig/);
  const smoke=task('ra-q26');
  await smoke.locator('[data-smoke-toggle]').check();
  assert.match(await smoke.locator('[data-smoke-status]').innerText(),/Alarm på/);
  const detailed=task('ra-q16').locator('.q-nuclide-chart');
  await detailed.scrollIntoViewIfNeeded();
  const detailChart=detailed.contentFrame();
  const search=detailChart.getByRole('textbox',{name:'Søk etter nuklide'});
  await search.fill('K-40');
  await search.press('Enter');
  await detailChart.locator('#details .nuclide-name').filter({hasText:'kalium-40'}).waitFor();
  assert.deepEqual(await detailChart.locator('.datum span').allTextContents(),['Protontall','Nøytrontall','Massetall']);
  assert.doesNotMatch(await detailChart.locator('#details').innerText(),/elektroninnfang|EC/i);
  assert.match(await detailChart.locator('#legend').textContent(),/β⁺/);
 });
 await attempt('Isotope use tabs keep drafts separate and load one nuclide chart',async()=>{
  const bank=await route('radioaktivitet','oppgaver');
  const card=bank.locator('[data-question="ra-q16"]');
  const tablist=card.getByRole('tablist',{name:'Bruk av isotoper'});
  const tabs=tablist.getByRole('tab');
  const regions=['astatine','F-18','I-123','Cu-64','H-3','C-13','Co-60','Cs-137','O-18','Cl-36','Ir-192','Cu-63'];
  assert.equal(await tabs.count(),regions.length);
  assert.equal(await tabs.first().getAttribute('aria-selected'),'true');
  await card.locator('.q-open').fill('Mitt svar om astat og kalium');
  await tabs.first().focus();
  await tabs.first().press('ArrowRight');
  assert.equal(await tabs.first().getAttribute('aria-selected'),'true');
  await tabs.nth(1).press('Enter');
  assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true');
  assert.equal(await card.locator('.q-open').inputValue(),'');
  await card.locator('.q-open').fill('Mitt svar om PET');
  for(const [index,region] of regions.entries()){
   await tabs.nth(index).click();
   const panel=card.getByRole('tabpanel');
   assert.equal(await card.getByRole('tab',{selected:true}).count(),1);
   assert.equal(await card.locator('iframe').count(),1);
   const src=await panel.locator('iframe').getAttribute('src');
   assert.ok(src.includes('region='+region)&&src.includes('details=1'),region);
   assert.equal(await panel.locator('.q-answer').isVisible(),false);
   assert.ok((await panel.locator('.q-prompt').innerText()).includes('b)'));
  }
  await card.getByRole('button',{name:'Vis veiledende svar'}).click();
  assert.match(await card.locator('.q-answer').innerText(),/69,15 %/);
  await tabs.first().click();
  assert.equal(await card.locator('.q-open').inputValue(),'Mitt svar om astat og kalium');
  await tabs.nth(1).click();
  assert.equal(await card.locator('.q-open').inputValue(),'Mitt svar om PET');
  await page.reload();
 });
 await attempt('Published radioactivity preserves the bookmark from the merged exercise',async()=>{
  const key='onlyfag-bolger-straling-v1';
  const previous=await page.evaluate(key=>{
   const previous=localStorage.getItem(key),saved=JSON.parse(previous||'{}');
   saved.bookmarks={...saved.bookmarks,'ra-q22':true};
   delete saved.bookmarks['ra-q27'];
   localStorage.setItem(key,JSON.stringify(saved));
   return previous;
  },key);
  try{
   const content=await route('radioaktivitet','oppgaver');
   await page.reload();
   const bookmark=content.locator('[data-question="ra-q27"] .q-bookmark');
   await bookmark.waitFor();
   assert.equal(await bookmark.getAttribute('aria-pressed'),'true');
   assert.equal(await content.locator('[data-question="ra-q22"]').count(),0);
   const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).bookmarks,key);
   assert.equal(saved['ra-q27'],true);
   assert.equal(Object.hasOwn(saved,'ra-q22'),false);
  }finally{
   await page.evaluate(({key,previous})=>{
    if(previous===null)localStorage.removeItem(key);else localStorage.setItem(key,previous);
   },{key,previous});
  }
 });
 await attempt('Open drafts and mastery clear on reload while bookmarks remain',async()=>{
  await route(open.topic,'oppgaver');
  const exercise=card(open),input=exercise.locator('textarea'),bookmark=exercise.locator('.q-bookmark');
  await input.fill('Mitt faglige svar.');
  await exercise.locator('.show-answer').click();
  assert.equal(await exercise.locator('.solution').isVisible(),true);
  await exercise.locator('[data-self="again"]').click();
  assert.equal(await bookmark.getAttribute('aria-pressed'),'true');
  await exercise.locator('[data-self="yes"]').click();
  await exercise.locator('.q-status').waitFor();
  await page.reload();
  await exercise.waitFor();
  assert.equal(await exercise.locator('.q-status').isVisible(),false);
  assert.equal(await input.inputValue(),'');
  assert.equal(await exercise.locator('.q-answer').isVisible(),false);
  assert.equal(await bookmark.getAttribute('aria-pressed'),'true');
 });
 await attempt('Stellar questions use absolute Planck curves and matched helium lines',async()=>{
  await page.setViewportSize({width:1366,height:768});
  const content=await route('universet','oppgaver');
  const temperature=content.locator('[data-question="ce-u-05"]');
  const comparison=content.locator('[data-question="ce-u-07"]');
  await temperature.waitFor();
  assert.equal(await content.locator('[data-question="ce-u-09"]').count(),0);
  assert.doesNotMatch(await temperature.locator('.q-prompt').innerText(),/\b\d+\s*nm\b/);
  const plotting=temperature.locator('.q-figure svg');
  assert.equal(await plotting.getAttribute('data-star-exitance-scale'),'sqrt');
  const {peaks,axisHeight,maxExitance}=await plotting.evaluate(svg=>{
   const points=[...svg.querySelectorAll('[data-star-peak]')];
   const xTicks=[...svg.querySelectorAll('[data-star-wavelength-tick]')];
   const yTicks=[...svg.querySelectorAll('[data-star-exitance-tick]')];
   const left=Number(xTicks[0].getAttribute('x')),right=Number(xTicks.at(-1).getAttribute('x'));
   const lastWavelength=Number(xTicks.at(-1).dataset.starWavelengthTick);
   const bottom=Number(yTicks[0].getAttribute('y')),top=Number(yTicks.at(-1).getAttribute('y'));
   const axisHeight=bottom-top,maxExitance=Number(yTicks.at(-1).dataset.starExitanceTick);
   const peaks=points.map(point=>{
    const name=point.dataset.starPeak, top=Number(point.getAttribute('cy'));
    const curve=svg.querySelector(`[data-star-temperature="${name}"]`);
    const bounds=curve.getBBox();
    const nm=(Number(point.getAttribute('cx'))-left)*lastWavelength/(right-left);
    return {name,top,curveTop:bounds.y,baseline:bounds.y+bounds.height,nm,exitance:Number(point.dataset.exitance)};
   }).sort((a,b)=>a.nm-b.nm);
   return {peaks,axisHeight,maxExitance};
  });
  assert.deepEqual(peaks.map(({name})=>name),['A','B','C']);
  assert.ok(peaks[0].top<peaks[1].top&&peaks[1].top<peaks[2].top);
  const baseline=peaks[0].baseline;
  for(const [index,kelvin] of [7200,5800,3900].entries()){
   const peak=peaks[index],wavelength=bb.peakWavelength(kelvin),exitance=bb.spectralExitance(wavelength,kelvin)/1e6;
   assert.ok(Math.abs(peak.nm-wavelength*1000)<1);
   assert.ok(Math.abs(peak.exitance/exitance-1)<.01);
   assert.ok(Math.abs(peak.curveTop-peak.top)<1);
   assert.ok(Math.abs(peak.baseline-baseline)<1);
   const plottedExitance=maxExitance*((baseline-peak.top)/axisHeight)**2;
   assert.ok(Math.abs(plottedExitance/peak.exitance-1)<.01);
  }
  assert.equal(await plotting.locator('[data-star-temperature-band]').isVisible(),true);
  assert.match(await plotting.textContent(),/kW\/m² per nm/);
  const colorMatching=content.locator('[data-question="ce-u-17"]');
  const curvePaths=figure=>figure.locator('[data-star-temperature]').evaluateAll(paths=>paths.map(path=>path.getAttribute('d')));
  assert.deepEqual(await curvePaths(colorMatching),await curvePaths(temperature));
  assert.equal(await colorMatching.locator('[data-star-color]').count(),3);
  assert.equal(await colorMatching.locator('[data-star-color="3"]').getAttribute('data-rgb'),'255,255,255');
  const correct=temperature.getByRole('button',{name:/A, B, C/});
  await temperature.getByRole('button',{name:/C, B, A/}).click();
  assert.match(await temperature.locator('.feedback').innerText(),/stemmer ikke/i);
  await correct.click();
  assert.equal(await temperature.locator('.feedback').innerText(),'Riktig!');

  const spectra=mode=>comparison.locator(`[data-stellar-spectrum="${mode}"] [data-spectrum-line]`).evaluateAll(lines=>lines.map(line=>[
   line.dataset.spectrumLine,Number(line.getAttribute('x1'))
  ]));
  const lab=await spectra('lab'),a=new Map(await spectra('a')),b=new Map(await spectra('b'));
  assert.deepEqual([lab.length,a.size,b.size],[4,4,6]);
  const overlap=sample=>lab.filter(([key,x])=>sample.get(key)===x).length;
  assert.equal(overlap(a),1);
  assert.equal(overlap(b),4);
  assert.equal(await comparison.locator('.solution').isVisible(),false);
  await comparison.getByRole('button',{name:'Vis veiledende svar',exact:true}).click();
  const solution=await comparison.locator('.solution').innerText();
  assert.match(solution,/Stjerne B/);
  assert.match(solution,/bare én linje/);
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   for(const exercise of [temperature,colorMatching,comparison]){
    assert.equal(await exercise.locator('.q-figure').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
   }
  }
 });
 await attempt('Green stellar peak produces nearly white light in the interactive question',async()=>{
  await page.setViewportSize({width:1366,height:768});
  const content=await route('universet','oppgaver');
  const exercise=content.locator('[data-question="ce-u-15"]'),model=exercise.locator('[data-ce-green-star]');
  const slider=model.locator('[data-ce-green-temperature]'),peak=model.locator('[data-ce-green-peak]');
  const unit=model.locator('[data-ce-green-unit]'),temperature=model.locator('[data-ce-green-temperature-value]');
  const curve=model.locator('[data-ce-green-curve]'),swatch=model.locator('[data-ce-green-swatch]');
  const chart=model.locator('.ce-gs-chart'),band=model.locator('[data-ce-green-spectrum]');
  const starStyle=()=>swatch.evaluate(el=>{
   const style=getComputedStyle(el,'::after');
   return {color:style.backgroundColor,shape:style.clipPath,width:parseFloat(style.width)};
  });
  const color=async()=>(await swatch.getAttribute('data-rgb')).split(',').map(Number);
  assert.equal(await slider.inputValue(),'3150');
  assert.equal(await slider.getAttribute('min'),'2900');
  assert.equal(await slider.getAttribute('max'),'8500');
  assert.match(await temperature.innerText(),/3\s*150\s*°C/);
  assert.equal(await exercise.locator('.q-prompt').innerText(),'Finnes det grønne stjerner? Endre temperaturen i animasjonen til høyre og se utstrålingen ved ulike bølgelengder. Klarer du å lage en grønn stjerne? Hvordan forklarer du det du ser?');
  const promptBox=await exercise.locator('.q-prompt').boundingBox(),modelBox=await model.boundingBox();
  assert.ok(promptBox&&modelBox&&promptBox.x+promptBox.width<=modelBox.x);
  assert.equal(await chart.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
  assert.equal(await band.isVisible(),true);
  assert.deepEqual(await band.evaluate(el=>[getComputedStyle(el).opacity,getComputedStyle(el).fillOpacity]),['1','1']);
  const shape=await curve.evaluate(path=>{
   const bounds=path.getBBox(),band=path.parentNode.querySelector('[data-ce-green-spectrum]').getBBox();
   return {bandHeight:band.height,headroom:bounds.y-band.y,fall:(path.getPointAtLength(path.getTotalLength()).y-bounds.y)/bounds.height};
  });
  assert.ok(shape.bandHeight>100&&shape.headroom>=12&&shape.fall>.8);
  const warmColor=await color(),warmCurve=await curve.getAttribute('d');
  await slider.fill('5000');
  const wavelength=Number(await peak.getAttribute('data-wavelength'));
  assert.ok(Math.abs(wavelength-bb.peakWavelength(5273.15)*1000)<.02);
  assert.match(await peak.innerText(),/550 nm/);
  assert.notEqual(await curve.getAttribute('d'),warmCurve);
  const mixture=await color();
  assert.notDeepEqual(mixture,warmColor);
  assert.equal(mixture.length,3);
  assert.ok(Math.min(...mixture)/Math.max(...mixture)>.75);
  const star=await starStyle();
  assert.equal(star.color,`rgb(${mixture.join(', ')})`);
  assert.match(star.shape,/^polygon\(/);
  assert.ok(star.width>=60);
  const currentCurve=await curve.getAttribute('d');
  assert.equal(await model.locator('[data-ce-green-curve-halo]').getAttribute('d'),currentCurve);
  await unit.click();
  assert.match(await temperature.innerText(),/5\s*273\s*K/);
  assert.equal(await curve.getAttribute('d'),currentCurve);
  assert.equal(Number(await peak.getAttribute('data-wavelength')),wavelength);
  assert.deepEqual(await color(),mixture);
  await unit.click();
  assert.match(await temperature.innerText(),/5\s*000\s*°C/);
  assert.equal(await exercise.locator('.solution').isVisible(),false);
  await exercise.getByRole('button',{name:'Vis veiledende svar',exact:true}).click();
  const answer=await exercise.locator('.solution').innerText();
  assert.match(answer,/blandingen av alle disse bølgelengdene som nesten hvitt lys/i);
  await page.reload();
  assert.equal(await slider.inputValue(),'3150');
  await inDarkWaves(content,async()=>{
   for(const width of [320,390]){
    await page.setViewportSize({width,height:844});
    assert.equal(await model.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
    assert.equal(await band.isVisible(),true);
    assert.ok(await starStyle().then(style=>style.width>=60));
   }
   await slider.fill('8500');
   assert.match(await peak.innerText(),/330 nm/);
   assert.notEqual(await curve.getAttribute('d'),warmCurve);
  });
 });
 await attempt('Recombination question uses the Celsius spectrum and checks the correct temperature',async()=>{
  await page.setViewportSize({width:390,height:844});
  const content=await route('universet','oppgaver');
  const exercise=content.locator('[data-question="ce-u-16"]');
  const model=exercise.locator('[data-ce-green-star]');
  const slider=model.locator('[data-ce-green-temperature]'),unit=model.locator('[data-ce-green-unit]');
  const temperature=model.locator('[data-ce-green-temperature-value]');
  const curve=model.locator('[data-ce-green-curve]');
  const chart=model.locator('.ce-gs-chart');
  const choices=exercise.locator('.q-choice');
  const options=async()=>(await choices.locator('[data-ce-gs-option-unit]:not([hidden])').allTextContents()).map(text=>text.replace(/\s/g,''));
  const backgroundColor=locator=>locator.evaluate(el=>getComputedStyle(el).backgroundColor.match(/\d+/g).map(Number));
  assert.equal(await slider.getAttribute('min'),'2000');
  assert.equal(await slider.getAttribute('max'),'8000');
  assert.match(await temperature.innerText(),/°C/);
  assert.deepEqual(await choices.locator('.choice-letter').allTextContents(),['A','B','C','D']);
  assert.deepEqual(await options(),['2700°C','4500°C','6000°C','7500°C']);
  assert.equal(await model.locator('[data-ce-green-peak],[data-ce-green-guide],[data-ce-green-marker],[data-ce-green-swatch]').count(),0);
  assert.equal(await chart.locator('[data-ce-green-spectrum]').isVisible(),true);
  assert.deepEqual(await backgroundColor(chart),[255,255,255]);
  const initialCurve=await curve.getAttribute('d');
  const releaseColor=await backgroundColor(exercise);
  assert.ok(releaseColor[0]>releaseColor[1]&&releaseColor[1]>releaseColor[2]);
  const correct=data.find(topic=>topic.id==='universet').questions.find(question=>question.id==='ce-u-16').correct;
  const choice=exercise.locator(`[data-choice="${correct}"]`);
  assert.match(await choice.innerText(),/2\s*700\s*°C/);
  await slider.fill('2700');
  assert.match(await temperature.innerText(),/2\s*700\s*°C/);
  const recombinationCurve=await curve.getAttribute('d');
  assert.notEqual(recombinationCurve,initialCurve);
  assert.deepEqual(await backgroundColor(chart),[255,255,255]);
  assert.deepEqual(await backgroundColor(exercise),releaseColor);
  await unit.press('Enter');
  assert.match(await temperature.innerText(),/2\s*973\s*K/);
  assert.deepEqual(await options(),['3000K','4800K','6300K','7800K']);
  assert.equal(await curve.getAttribute('d'),recombinationCurve);
  assert.equal(await model.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  assert.match(await choice.innerText(),/3\s*000\s*K/);
  await choice.click();
  assert.equal(await exercise.locator('.feedback').innerText(),'Riktig!');
  assert.equal(await exercise.locator('.solution').isVisible(),true);
 });
 await attempt('Question banks omit the filter row and concept lists start with terms',async()=>{
  await route('alle','oppgaver');
  assert.equal(await page.locator('.q-card').count(),qAll.length);
  assert.equal(await page.locator('.q-card.q-has-figure').count(),qAll.filter(question=>question.figure).length);
  assert.equal(await page.locator('.filterbar').count(),0);
  const communication=data.find(t=>t.id==='kommunikasjon');
  const content=await route('kommunikasjon','oppgaver');
  assert.equal(await content.locator('.q-card').count(),communication.questions.length);
  assert.ok(communication.questions.filter(question=>question.figure).length>=4);
  assert.equal(await content.locator('.q-card.q-has-figure').count(),communication.questions.filter(question=>question.figure).length);
  assert.equal(await content.locator('.filterbar').count(),0);
  await route('kommunikasjon','begreper');
  assert.equal(await content.locator('#topic-content > .terms-list').count(),1);
  assert.equal(await content.locator('.question-summary').count(),0);
 });
 await attempt('Automatic graphics respect reduced-motion preference',async()=>{const content=await route('fenomener');const svg=content.locator('#wv-interference');const before=await svg.innerHTML();await page.waitForTimeout(180);assert.equal(await svg.innerHTML(),before);await page.emulateMedia({reducedMotion:'no-preference'});await page.reload();const moving=await svg.innerHTML();await page.waitForTimeout(180);assert.notEqual(await svg.innerHTML(),moving);await page.emulateMedia({reducedMotion:'reduce'});await page.reload();const frozen=await svg.innerHTML();await page.waitForTimeout(180);assert.equal(await svg.innerHTML(),frozen);});
 await attempt('Each animated figure has an independent pause button',async()=>{await page.emulateMedia({reducedMotion:'no-preference'});const content=await route('bolger');const travel=content.locator('#wv-travel'),particles=content.locator('#wv-particles');await travel.evaluate(el=>el.closest('.model').querySelector('.animation-toggle').click());const stopped=await travel.innerHTML(),moving=await particles.innerHTML();await page.waitForTimeout(180);assert.equal(await travel.innerHTML(),stopped);assert.notEqual(await particles.innerHTML(),moving);assert.equal(await travel.evaluate(el=>el.closest('.model').querySelector('.animation-toggle').getAttribute('aria-pressed')),'true');await travel.evaluate(el=>el.closest('.model').querySelector('.animation-toggle').click());await page.waitForTimeout(180);assert.notEqual(await travel.innerHTML(),stopped);await page.emulateMedia({reducedMotion:'reduce'});});
 await attempt('Naturfag shares the dark theme with the universe topic after reload',async()=>{
  const content=await route('universet');
  await inDarkWaves(content,async()=>{
   await page.reload();
   await page.locator('body.dark').waitFor();
   await content.locator('body.dark').waitFor();
  });
 });
 await attempt('Keyboard skip link preserves the current topic in the prototype',async()=>{await route('atmosfaeren');const before=page.url();await page.locator('.skip').focus();await page.keyboard.press('Enter');assert.equal(page.url(),before);assert.equal(await page.evaluate(()=>document.activeElement.id),'main');});
 for(const width of [390,320])for(const id of [...promotedAndPrototypeIds,'universet','kommunikasjon'])await attempt('Mobile '+width+' '+id,async()=>{
  await page.setViewportSize({width,height:844});
  for(const [view,selector] of [['fagstoff','.content-section'],['oppgaver','.q-card']]){
   const content=await route(id,view);
   await content.locator(selector).first().waitFor();
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'Host document overflow: '+view);
   assert.equal(await content.locator('html').evaluate(html=>html.scrollWidth>html.clientWidth+1),false,'Rendered content overflow: '+view);
  }
 });
 await attempt('The shared mobile navigation opens and closes and radioactivity is keyboard reachable',async()=>{
  await page.setViewportSize({width:390,height:844});
  const content=await route('radioaktivitet'),menu=page.locator('#nfModulesMenu');
  assert.equal(await content.locator('#menu-button').isVisible(),false);
  await menu.click();
  assert.equal(await menu.getAttribute('aria-expanded'),'true');
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'),'false');
  assert.equal(await menu.evaluate(el=>el===document.activeElement),true);
  await menu.click();
  const bank=page.locator('[data-waves-topic="radioaktivitet"][data-waves-view="oppgaver"]');
  await bank.press('Enter');
  await page.waitForURL(/#waves\/radioaktivitet\/oppgaver$/);
  await content.locator('.q-card').first().waitFor();
  assert.equal(await bank.getAttribute('aria-current'),'page');
  assert.equal(await menu.getAttribute('aria-expanded'),'false');
 });
 await attempt('Prototype lists the unpublished topics and redirects legacy wave routes',async()=>{
  await page.setViewportSize({width:1366,height:768});
  await page.goto(url+'#oversikt');
  await page.locator('.topic-card').first().waitFor();
  const cards=await page.locator('.topic-card').evaluateAll(links=>links.map(link=>link.hash.slice(1).split('/')[0]));
  const navigation=await page.locator('[data-topic-button]').evaluateAll(buttons=>buttons.map(button=>button.dataset.topicButton));
  assert.deepEqual(cards,prototypeIds);
  assert.deepEqual(navigation,prototypeIds);
  await route('alle','oppgaver');
  const bankIds=await page.locator('.q-card').evaluateAll(cards=>cards.map(card=>card.dataset.question).sort());
  const expectedIds=data.filter(topic=>prototypeIds.includes(topic.id)).flatMap(topic=>topic.questions.map(question=>question.id)).sort();
  assert.deepEqual(bankIds,expectedIds);
  for(const id of ['bolger','fenomener','universet','kommunikasjon',...radiationIds])for(const [view,selector] of [['fagstoff','.content-section'],['oppgaver','.q-card'],['begreper','.term']]){
   await page.goto(url+'?legacy-wave=1#'+id+'/'+view);
   await page.waitForURL(new RegExp('/naturfag(?:\\.html)?#waves/'+id+'/'+view+'$'));
   const content=page.frameLocator('#waves-module-frame');
   await content.locator(selector).first().waitFor();
   assert.equal(await page.locator(`[data-waves-topic="${id}"][data-waves-view="${view}"]`).getAttribute('aria-current'),'page');
  }
  await page.goto(url+'#oversikt');
  await page.locator('.topic-card').first().waitFor();
  await page.evaluate(()=>{location.hash='fenomener/fagstoff/to-spalter';});
  await page.waitForURL(/\/naturfag(?:\.html)?#waves\/fenomener\/fagstoff\/to-spalter$/);
  await page.frameLocator('#waves-module-frame').locator('#wave-anchor-to-spalter:focus').waitFor();
  await page.goto(url+'#kommunikasjon/fagstoff/signalrekkevidde');
  await page.waitForURL(/\/naturfag(?:\.html)?#waves\/kommunikasjon\/fagstoff\/signalrekkevidde$/);
  await page.frameLocator('#waves-module-frame').locator('#wave-anchor-signalrekkevidde:focus').waitFor();
  await page.goto(url+'#radioaktivitet/fagstoff/halveringstid');
  await page.waitForURL(/\/naturfag(?:\.html)?#waves\/radioaktivitet\/fagstoff\/halveringstid$/);
  await page.frameLocator('#waves-module-frame').locator('#wave-anchor-halveringstid:focus').waitFor();
  await page.goto(url+'#stralevern/fagstoff/kjerneenergi');
  await page.waitForURL(/\/naturfag(?:\.html)?#waves\/stralevern\/fagstoff\/kjerneenergi$/);
  await page.frameLocator('#waves-module-frame').locator('#wave-anchor-kjerneenergi:focus').waitFor();
 });
 await attempt('The published atom topic supports all views and legacy routes',async()=>{
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(url+'#oversikt');
  await page.locator('.topic-card').first().waitFor();
  assert.equal(await page.locator('.topic-card[href="#atomer/fagstoff"]').count(),0);
  await page.goto(base+'/naturfag.html#waves/fenomener/fagstoff');
  const nav=page.locator('[data-waves-toggle="atomer"]');
  assert.equal(await nav.innerText(),'Stråling fra atomet');
  await nav.click();
  await page.waitForURL(/#waves\/atomer\/fagstoff$/);
  const atom=page.frameLocator('#waves-module-frame');
  const firstSection=atom.locator('.content-section').first();
  await firstSection.getByRole('heading',{name:'Spekteret til hydrogen',exact:true}).waitFor();
  assert.equal(await atom.locator('.content-section').count(),5);
  const groundIntro=firstSection.locator('.al-h-ground-intro');
  assert.equal(await groundIntro.locator('p').innerText(),'Visste du at hydrogen egentlig har flere ubrukte skall? Ved å bruke disse skallene kan hydrogen sende ut lys i forskjellige farger.');
  const model=firstSection.locator('#al-hydrogen-model'),stage=firstSection.locator('#al-hydrogen-svg');
  const controls=firstSection.locator('#al-h-spectrum-controls'),reveal=firstSection.locator('#al-h-reveal');
  const rings=stage.locator('circle[fill=none]');
  const onInnerShell=()=>stage.locator('[data-h-atom]').evaluate(el=>{
   const inner=el.querySelector('circle[fill=none]');
   const electron=Array.from(el.querySelectorAll('circle')).at(-1);
   const distance=Math.hypot(electron.cx.baseVal.value-inner.cx.baseVal.value,electron.cy.baseVal.value-inner.cy.baseVal.value);
   return Math.abs(distance-inner.r.baseVal.value)<.01;
  });
  const figures=['#al-hydrogen-svg'];
  const originalBounds=await drawingBounds(firstSection,figures);
  assert.equal(await model.getAttribute('data-levels-revealed'),'false');
  assert.equal(await stage.getAttribute('data-h-phase'),'ground');
  assert.equal(await rings.count(),1);
  assert.equal(await onInnerShell(),true);
  assert.equal(await stage.getAttribute('aria-label'),'Hydrogenatom i grunntilstanden');
  assert.equal(await stage.getAttribute('data-transition'),null);
  assert.equal(await stage.locator('.al-band').count(),0);
  assert.doesNotMatch(await stage.textContent(),/Energinivåer/);
  assert.equal(await controls.isVisible(),false);
  assert.equal(await controls.locator('[data-h-line]').count(),0);
  assert.equal(await firstSection.locator('#al-h-readout').isVisible(),false);
  assert.equal(await reveal.innerText(),'Åpne Bohrs modell av atomet for å se hvordan hydrogen sender ut lys');
  await reveal.click();
  const revealedBounds=await drawingBounds(firstSection,figures);
  assert.deepEqual(revealedBounds[0].slice(0,3),originalBounds[0].slice(0,3));
  assert.ok(revealedBounds[0][3]>originalBounds[0][3]);
  assert.equal(await reveal.isVisible(),false);
  assert.equal(await groundIntro.isVisible(),false);
  assert.equal(await stage.evaluate(el=>el.ownerDocument.activeElement===el),true);
  assert.equal(await model.getAttribute('data-levels-revealed'),'true');
  assert.equal(await rings.count(),6);
  assert.equal(await onInnerShell(),true);
  assert.match(await stage.textContent(),/Energinivåer/);
  assert.equal(await stage.locator('.al-band').count(),1);
  assert.equal(await stage.locator('[data-h-emission-arrow]').count(),0);
  assert.equal(await stage.getAttribute('data-transition'),null);
  assert.equal(await stage.getAttribute('data-h-phase'),'ground');
  assert.equal(await controls.locator('[data-h-line][aria-pressed=false]').count(),4);
  assert.match(await firstSection.locator('.al-h-spectrum-intro').innerText(),/nivå 2.*synlig lys.*emisjonsspekter/);
  const guide=firstSection.locator('#al-h-spectrum-guide');
  assert.match(await guide.innerText(),/←\s*Velg en spektrallinje for å se overgangen/);
  assert.equal(await guide.evaluate(el=>el.getBoundingClientRect().left>=document.querySelector('#al-hydrogen-svg').getBoundingClientRect().right),true);
  assert.equal(await guide.evaluate(el=>getComputedStyle(el).animationName),'none','The cue respects reduced motion.');
  const wavelength=firstSection.locator('#al-h-readout [data-al-wavelength-example]');
  assert.equal(await wavelength.isVisible(),false);
  assert.equal(await firstSection.locator('#al-h-show-energy').count(),0);
  assert.doesNotMatch(await firstSection.locator('#al-h-readout').innerText(),/ΔE/);
  await firstSection.locator('#al-h-spectrum-controls [data-h-line="6"]').click();
  assert.match(await wavelength.innerText(),/410,2\s*nm/);
  assert.equal(await stage.getAttribute('data-h-phase'),'settled');
  assert.equal(await firstSection.locator('#al-hydrogen-svg').getAttribute('data-photon-arrived'),'true');
  assert.match(await firstSection.locator('#al-h-phase').innerText(),/tok atomet opp energi.*sendte det ut lys/i);
  assert.equal(await atom.locator('#ema-ion-plot').count(),0);
  await wavelength.click();
  const calculation=firstSection.locator('#al-h-calculation-dialog[open]');
  assert.equal(await calculation.isVisible(),true);
  for(const step of ['1. Finn energinivåene med Bohrs formel','2. Finn energien til fotonet','3. Finn bølgelengden']){
   assert.equal(await calculation.getByRole('heading',{name:step,exact:true}).isVisible(),true);
  }
  const steps=await calculation.innerText();
  assert.match(steps,/1\s*aJ\s*=\s*10/);
  assert.match(steps,/410,2\s*nm/);
  assert.match(steps,/Fysikk 1/i);
  assert.deepEqual(await drawingBounds(firstSection,figures),revealedBounds);
  await page.keyboard.press('Escape');
  await calculation.waitFor({state:'hidden'});
  assert.equal(await wavelength.evaluate(el=>el.ownerDocument.activeElement===el),true);
  for(const [view, selector, count] of [['fagstoff','#al-hydrogen-svg',1],['oppgaver','.q-card',data.find(t=>t.id==='atomer').questions.length],['begreper','.term',data.find(t=>t.id==='atomer').terms]]){
   await page.goto(url+'?legacy-atom=1#atomer/'+view);
   await page.waitForURL(new RegExp('/naturfag(?:\\.html)?#waves/atomer/'+view+'$'));
   await atom.locator(selector).first().waitFor();
   assert.equal(await atom.locator(selector).count(),count);
   assert.equal(await page.locator('[data-waves-topic="atomer"][data-waves-view="'+view+'"]').getAttribute('aria-current'),'page');
  }
 });
 await attempt('The published question banks render figures and preserve shared answer behavior',async()=>{
  await page.setViewportSize({width:1366,height:768});
  await page.goto(base+'/naturfag.html#waves/atomer/oppgaver');
  const atom=page.frameLocator('#waves-module-frame');
  const questions=data.find(topic=>topic.id==='atomer').questions.filter(question=>question.figure);
  const card=id=>atom.locator('.q-card[data-question="'+id+'"]');
  await card('atom-01').waitFor();
  assert.equal(await atom.locator('.q-card.q-has-figure').count(),questions.length);
  assert.deepEqual((await atom.locator('.q-card').evaluateAll(cards=>cards.map(card=>card.dataset.question))).slice(-physicsOneQuestions.length),physicsOneQuestions);
  assert.equal(await atom.locator('.q-course').count(),physicsOneQuestions.length);
  for(const id of physicsOneQuestions)assert.equal(await card(id).locator('.q-course').innerText(),'(fra Fysikk 1)');
  for(const id of ['atom-19','atom-20'])assert.equal(await card(id).locator('.q-course').count(),0);
  assert.match(await card('atom-12').locator('.q-prompt').innerText(),/E\s*=\s*h\s*f/);
  for(const {id} of questions){
   const svg=card(id).locator('.q-figure svg[data-atom-figure="'+id+'"]');
   assert.equal(await svg.count(),1);
   assert.ok(await svg.getAttribute('viewBox'));
  }
  const multipleChoice=card('atom-13');
  const position=question=>question.evaluate(el=>{
   const box=selector=>el.querySelector(selector).getBoundingClientRect().toJSON();
   return {prompt:box('.q-prompt'),figure:box('.q-figure'),controls:box('.q-controls')};
  });
  const desktop=await position(multipleChoice);
  assert.ok(desktop.prompt.right<=desktop.figure.left&&desktop.controls.right<=desktop.figure.left,'The drawing sits to the right of the prompt and choices.');
  const geometry=await drawingBounds(multipleChoice,['.q-figure svg']);
  await multipleChoice.locator('[data-choice="0"]').click();
  assert.match(await multipleChoice.locator('.feedback').innerText(),/stemmer ikke/i);
  assert.equal(await multipleChoice.locator('.q-status').isVisible(),false);
  await multipleChoice.locator('[data-choice="1"]').click();
  assert.equal(await multipleChoice.locator('.feedback').innerText(),'Riktig!');
  assert.equal(await multipleChoice.locator('.q-status').isVisible(),true);
  assert.deepEqual(await drawingBounds(multipleChoice,['.q-figure svg']),geometry,'Showing feedback does not move the drawing.');

  const numeric=card('atom-05');
  assert.match(await numeric.locator('.q-physics-note').innerText(),/Fysikk 1/);
  const numericPrompt=await numeric.locator('.q-prompt').innerText();
  assert.match(numericPrompt,/aJ/i);
  assert.match(numericPrompt,/negativ|under null/i);
  await numeric.locator('input').fill('0,30');
  await numeric.getByRole('button',{name:'Sjekk',exact:true}).click();
  assert.equal(await numeric.locator('.feedback').innerText(),'Riktig!');
  assert.equal(await numeric.locator('.solution .calc-lines').isVisible(),true);

  const drawing=card('atom-10'),draw=drawing.locator('.q-figure');
  const diagram=draw.locator('.q-energy-diagram');
  const drawStatus=draw.locator('#atom-10-drawing-status');
  const drawSummary=drawStatus.locator('[data-energy-summary]');
  const level=n=>diagram.locator('[data-energy-level="'+n+'"]');
  const arrows=()=>diagram.locator('path[data-energy-arrow]').evaluateAll(paths=>paths.map(path=>path.dataset.energyArrow));
  const undo=draw.getByRole('button',{name:'Angre',exact:true}),clear=draw.getByRole('button',{name:'Tøm',exact:true});
  const check=draw.getByRole('button',{name:'Sjekk svar',exact:true});
  async function arrow(from,to){await level(from).click();await level(to).click();}
  assert.equal(await drawing.locator('textarea').count(),0);
  assert.match(await draw.locator('#atom-10-drawing-instruction').innerText(),/Velg to nivåer/);
  assert.equal(await drawStatus.getAttribute('role'),'status');
  assert.equal(await drawSummary.innerText(),'0 piler tegnet');
  assert.equal(await undo.isDisabled(),true);
  assert.equal(await clear.isDisabled(),true);
  const drawGeometry=await drawingBounds(draw,['svg']);
  await level(4).press('Enter');
  await level(2).press('Enter');
  assert.deepEqual(await arrows(),['4-2']);
  assert.equal(await diagram.locator('path[data-energy-arrow="4-2"]').evaluate(path=>path.getPointAtLength(path.getTotalLength()).y>path.getPointAtLength(0).y),true);
  assert.equal(await drawSummary.innerText(),'1 pil tegnet');
  await level(2).click();
  await level(4).click();
  assert.deepEqual(await arrows(),['4-2'],'One pair of levels counts once in either order.');
  await check.click();
  assert.equal(await drawing.locator('.q-status').isVisible(),false);
  assert.equal(await diagram.locator('path[data-energy-duplicate="4-2"]').count(),1);
  assert.deepEqual(await diagram.locator('path[data-energy-missing]').evaluateAll(paths=>paths.map(path=>path.dataset.energyMissing).sort()),['2-1','3-1','3-2','4-1','4-3']);
  await undo.click();
  assert.equal(await diagram.locator('path[data-energy-missing],path[data-energy-duplicate]').count(),0);
  assert.deepEqual(await arrows(),['4-2']);
  await level(1).click();
  await level(3).click();
  assert.deepEqual((await arrows()).sort(),['3-1','4-2']);
  assert.equal(await drawSummary.innerText(),'2 piler tegnet');
  await undo.click();
  assert.deepEqual(await arrows(),['4-2']);
  assert.equal(await drawSummary.innerText(),'1 pil tegnet');
  await clear.click();
  assert.deepEqual(await arrows(),[]);
  assert.equal(await drawSummary.innerText(),'0 piler tegnet');
  assert.deepEqual(await drawingBounds(draw,['svg']),drawGeometry);
  for(const [from,to] of [[4,3],[4,2],[4,1],[3,2],[3,1],[2,1]])await arrow(from,to);
  await arrow(4,3);
  await check.click();
  assert.equal(await drawing.locator('.q-status').isVisible(),false);
  assert.equal(await diagram.locator('path[data-energy-duplicate="4-3"]').count(),1);
  await undo.click();
  await check.click();
  assert.equal(await drawing.locator('.q-status').isVisible(),true);
  assert.match(await drawSummary.innerText(),/riktig/i);
  await clear.click();

  const open=card('atom-16');
  assert.equal(await open.locator('.solution').isVisible(),false);
  await open.getByRole('button',{name:'Vis veiledende svar',exact:true}).click();
  assert.equal(await open.locator('.solution').isVisible(),true);
  assert.equal(await open.getByRole('button',{name:'Dette fikk jeg til',exact:true}).isVisible(),true);
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   const mobile=await position(multipleChoice);
   assert.ok(mobile.prompt.bottom<=mobile.figure.top&&mobile.figure.bottom<=mobile.controls.top,'The drawing precedes the choices on mobile.');
   assert.equal(await atom.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,'Atom question bank fits '+width+'px.');
  }
  await level(4).click();
  await level(1).click();
  assert.deepEqual(await arrows(),['4-1']);
  await page.reload();
  await diagram.waitFor();
  assert.deepEqual(await arrows(),[]);
  assert.equal(await drawSummary.innerText(),'0 piler tegnet');
  for(const topicId of ['bolger','fenomener','em']){
   await page.goto(base+'/naturfag.html#waves/'+topicId+'/oppgaver');
   const otherQuestions=data.find(topic=>topic.id===topicId).questions;
   await card(otherQuestions[0].id).waitFor();
   assert.equal(await atom.locator('.q-card').count(),otherQuestions.length);
   if(topicId==='bolger')assert.equal(await card('wv-b14').locator('.q-prompt svg.q-wave-figure').isVisible(),true);
   assert.equal(await atom.locator('.q-card.q-has-figure').count(),otherQuestions.filter(question=>question.figure).length);
   await page.setViewportSize({width:320,height:844});
   assert.equal(await atom.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,`${topicId} question bank fits 320px.`);
  }
 });
 await attempt('Classification tables allow one choice per row and clear choices on reload',async()=>{
  for(const [topicId,id,correct] of matrixQuestions){
   const width=topicId==='bolger'?1366:320;
   await page.setViewportSize({width,height:844});
   const topic=await route(topicId,'oppgaver');
   const card=topic.locator(`.q-card[data-question="${id}"]`),form=card.locator('form.q-matrix-form');
   await form.waitFor();
   const rows=form.locator('[data-matrix-row]'),status=card.locator('.q-status');
   const feedback=form.locator('.q-matrix-feedback[role=status]'),check=form.getByRole('button',{name:'Sjekk',exact:true});
   const option=(row,column)=>rows.nth(row).getByRole('radio').nth(column);
   assert.equal(await rows.count(),correct.length);
   const question=data.find(topic=>topic.id===topicId).questions.find(q=>q.id===id);
   const choiceCount=row=>(question.rows[row].choices??question.columns).length;
   const select=row=>rows.nth(row).getByRole('combobox');
   const choose=(row,column)=>question.rows[row].suffix
    ?select(row).selectOption(String(column))
    :option(row,column).press('Space');
   const picked=(row,column)=>question.rows[row].suffix
    ?select(row).inputValue().then(value=>value===String(column))
    :option(row,column).isChecked();
   assert.equal(await form.getByRole('columnheader').count(),question.columns?.length??0);
   assert.equal(await form.getByRole('rowheader').count(),question.columns?.length?correct.length:0);
   for(let index=0;index<correct.length;index++){
    if(question.rows[index].suffix)assert.equal(await select(index).locator('option').count(),choiceCount(index)+1);
    else assert.equal(await rows.nth(index).getByRole('radio').count(),choiceCount(index));
   }
   if(id==='atom-20'){
    const choices=[['470 nm','650 nm'],['4,0 · 1014 Hz','7,0 · 1014 Hz'],['Grønt lys','Gult lys']];
    assert.equal(await form.locator('thead,th').count(),0);
    for(const [index,values] of choices.entries()){
     assert.equal(await rows.nth(index).getByRole('cell').count(),2);
     assert.deepEqual(await rows.nth(index).locator('td label > span').allTextContents(),values);
    }
    assert.deepEqual(await rows.nth(1).locator('sup').allTextContents(),['14','14']);
    assert.equal(await rows.nth(0).getByRole('radio',{name:/a\)\s*470 nm/i}).count(),1);
    assert.equal(await rows.nth(2).getByRole('radio',{name:/c\)\s*Gult lys/i}).count(),1);
   }
   const figure=card.locator('.q-figure svg');
   const renderedFigure=card.locator('.q-figure :is(svg, iframe.q-nuclide-chart, .q-periodic-table)');
   assert.equal(await renderedFigure.first().isVisible(),Boolean(question.figure),id);
   if(topicId==='bolger'){
    assert.ok(await figure.locator('[data-water-region=II] [data-water-crest]').count()>await figure.locator('[data-water-region=I] [data-water-crest]').count());
   }else if(id==='atom-17'){
    assert.equal(await figure.locator('[data-atom-level="∞"][stroke-dasharray]').count(),1);
   }else if(id==='atom-18'){
    const energy=figure.locator('[data-balmer-level-diagram]');
    assert.equal(await figure.evaluate(svg=>{
     const spectrum=svg.querySelector('[data-balmer-spectrum]').getBBox();
     const energy=svg.querySelector('[data-balmer-level-diagram]').getBBox();
     return spectrum.y+spectrum.height<energy.y;
    }),true,'The Balmer energy diagram sits below the spectrum.');
    const transitions=energy.locator('[data-balmer-transition]');
    assert.deepEqual(await transitions.evaluateAll(nodes=>nodes.map(node=>node.dataset.balmerTransition).sort()),['3-2','4-2','5-2','6-2']);
    const strokes=await transitions.locator('path').evaluateAll(paths=>paths.map(path=>getComputedStyle(path).stroke));
    assert.equal(strokes.length,4);
    assert.equal(new Set(strokes).size,1,'The arrows leave the color matching to the learner.');
    assert.doesNotMatch(await energy.textContent(),/\b(?:410|434|486|656)\b/);
   }else if(id==='ce-u-08'){
    const spectra=kind=>figure.locator(`[data-star-doppler-spectrum="${kind}"] [data-star-doppler-line]`).evaluateAll(lines=>lines.map(line=>[
     line.dataset.starDopplerLine,Number(line.getAttribute('x1'))
    ]));
    const reference=await spectra('lab'),a=await spectra('a'),b=await spectra('b');
    assert.equal(reference.length,4);
    for(const observations of [a,b])assert.deepEqual(observations.map(([key])=>key),reference.map(([key])=>key));
    assert.ok(reference.every(([,x],index)=>a[index][1]<x&&x<b[index][1]));
    const axis=await figure.locator('[data-star-doppler-axis] text').allTextContents();
    const ticks=axis.map(Number).filter(Number.isFinite);
    assert.ok(ticks.length>=3&&ticks.every((value,index)=>index===0||value>ticks[index-1]));
   }
   assert.equal(await topic.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,`Classification table fits ${width}px.`);

   await check.click();
   assert.equal(await status.isVisible(),false);
   assert.equal(await card.locator('.solution').isVisible(),false);
   assert.match(await feedback.innerText(),/rad/i);
   await choose(0,correct[0]);
   assert.equal(await picked(0,correct[0]),true);
   const wrong=(correct[0]+1)%choiceCount(0);
   await choose(0,wrong);
   assert.equal(await picked(0,correct[0]),false);
   assert.equal(await picked(0,wrong),true);
   await page.reload();
   await form.waitFor();
   assert.equal(await form.locator('input:checked').count(),0);
   assert.ok((await form.locator('select').evaluateAll(fields=>fields.map(field=>field.value))).every(value=>value===''));
   await choose(0,wrong);
   for(let index=1;index<correct.length;index++)await choose(index,correct[index]);

   await check.click();
   assert.equal(await status.isVisible(),false);
   assert.equal(await rows.nth(0).getAttribute('data-result'),'wrong');
   assert.equal(await rows.nth(0).locator('.q-matrix-row-result').innerText(),'Prøv igjen');
   assert.equal(await rows.and(form.locator('[data-result=correct]')).count(),correct.length-1);
   await choose(0,correct[0]);
   await check.click();
   assert.equal(await status.isVisible(),true);
   assert.match(await feedback.innerText(),/riktig/i);
   assert.equal(await rows.and(form.locator('[data-result=correct]')).count(),correct.length);
   assert.equal(await card.locator('.solution').isVisible(),true);
   await page.reload();
   await form.waitFor();
   assert.equal(await status.isVisible(),false);
   assert.equal(await form.locator('input:checked').count(),0);
   assert.ok((await form.locator('select').evaluateAll(fields=>fields.map(field=>field.value))).every(value=>value===''));
   assert.equal(await form.locator('[data-matrix-row][data-result]').count(),0);
   assert.equal(await card.locator('.solution').isVisible(),false);
  }
 });
 await attempt('Photon energy sorting accepts four positions and supports retries',async()=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'/naturfag.html#waves/atomer/oppgaver');
  const topic=page.frameLocator('#waves-module-frame');
  const card=topic.locator('.q-card[data-question="atom-19"]'),sorter=card.locator('[data-em-order]');
  const slot=i=>sorter.locator(`[data-em-order-slot="${i}"]`);
  const chip=key=>sorter.locator(`[data-em-order-item="${key}"]`);
  const master=card.locator('.q-status'),status=sorter.locator('[data-em-order-status]');
  const check=sorter.locator('[data-em-order-check]'),reset=sorter.locator('[data-em-order-reset]');
  const placed=()=>sorter.locator('[data-em-order-slot]').evaluateAll(slots=>slots.map(el=>el.dataset.emOrderValue));
  await sorter.waitFor();
  assert.equal(await card.locator('.q-figure svg[data-atom-figure="atom-19"]').isVisible(),true);
  assert.equal(await sorter.locator('[data-em-order-slot]').count(),4);
  assert.equal(await sorter.locator('[data-em-order-bank] [data-em-order-item]').count(),4);
  await check.click();
  assert.match(await status.innerText(),/Plasser alle/i);
  for(const [index,key] of ['a','b','c','d'].entries()){
   await chip(key).click();
   await slot(index+1).click();
  }
  await check.click();
  assert.equal(await master.isVisible(),false);
  assert.equal(await sorter.locator('[data-em-order-slot][data-result=wrong]').count(),2);
  await reset.click();
  for(const [index,key] of ['c','b','a','d'].entries()){
   await chip(key).press('Enter');
   await slot(index+1).press('Enter');
  }
  assert.deepEqual(await placed(),['c','b','a','d']);
  await check.click();
  assert.equal(await master.isVisible(),true);
  assert.match(await status.innerText(),/riktig/i);
 });
 await attempt('Atom diagram requires four visible wavelengths and reveals their colors',async()=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'/naturfag.html#waves/atomer/oppgaver');
  await page.evaluate(()=>{
   const key='onlyfag-bolger-straling-v1';
   const saved=JSON.parse(localStorage.getItem(key)||'{}');
   saved.answers={...saved.answers,'atom-21':{solved:true,answerRevision:2}};
   saved.bookmarks={...saved.bookmarks,'atom-21':true};
   saved.drafts={...saved.drafts,'atom-05':'0,30','atom-18':['3','0','2','1']};
   localStorage.setItem(key,JSON.stringify(saved));
  });
  await page.reload();
  const topic=page.frameLocator('#waves-module-frame');
  const card=topic.locator('.q-card[data-question="atom-21"]');
  const model=card.locator('[data-atom-diagram-question]');
  const check=model.locator('[data-adq-check]'),status=model.locator('[data-adq-status]');
  const diagram=model.locator('[data-adq-svg]');
  const handle=index=>model.locator(`[data-adq-drag="${index}"]`);
  const visible=model.locator('[data-adq-line][data-region="Synlig"]');
  const lit=visible.and(model.locator('[data-adq-lit]'));
  const coloredArrows=diagram.locator('[data-adq-arrow][data-adq-colored]');
  const strokes=lines=>lines.evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node.querySelector('line:last-child')).stroke));
  const mastery=card.locator('.q-status');
  await model.waitFor();
  assert.equal(await mastery.isVisible(),false,'Legacy mastery does not come back on reload.');
  assert.equal(await card.locator('.q-bookmark').getAttribute('aria-pressed'),'true');
  assert.equal(await topic.locator('[data-question="atom-05"] input').inputValue(),'');
  assert.equal(await topic.locator('[data-question="atom-18"] input:checked').count(),0);
  assert.equal(await page.evaluate(()=>{
   const saved=JSON.parse(localStorage.getItem('onlyfag-bolger-straling-v1')||'{}');
   return Object.hasOwn(saved,'drafts')||Object.hasOwn(saved,'answers');
  }),false);
  assert.equal(await card.locator('textarea').count(),0);
  assert.equal(await model.locator('input[type=range]').count(),0);
  assert.match(await card.locator('.q-prompt').innerText(),/fire (?:ulike|forskjellige) synlige bølgelengder/i);
  assert.doesNotMatch(await card.locator('.q-prompt').innerText(),/glidebryter/i);
  assert.equal(await model.getByRole('slider').count(),3);
  assert.equal(await visible.count(),2);
  const wavelengths=await diagram.locator('[data-adq-wavelength-label]').allTextContents();
  assert.ok(wavelengths.length>=2&&wavelengths.every(label=>/\d\s*nm/.test(label)));
  assert.equal(await diagram.locator('[data-adq-group]').count(),0);
  assert.ok((await diagram.locator('text').allTextContents()).every(label=>!['UV','Synlig lys','Infrarødt'].includes(label.trim())));
  const arrowColors=await diagram.locator('[data-adq-arrow]').evaluateAll(arrows=>arrows.map(arrow=>arrow.getAttribute('stroke')));
  assert.equal(new Set(arrowColors).size,1,'Unanswered transitions use a single neutral color.');
  const lineColors=await strokes(diagram.locator('[data-adq-line]'));
  assert.equal(new Set(lineColors).size,1,'Unanswered spectrum lines use a single neutral color.');
  const [neutral]=lineColors;
  assert.equal(await topic.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  await check.click();
  assert.equal(await model.getAttribute('data-adq-state'),'wrong');
  assert.equal(await mastery.isVisible(),false);
  assert.match(await status.innerText(),/2 forskjellige synlige bølgelengder/i);
  assert.equal(await lit.count(),2,'Reduced motion still reveals the emitted colors.');
  await handle(1).focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await handle(1).evaluate(el=>el.ownerDocument.activeElement===el),true,'The handle keeps focus after repainting.');
  await page.keyboard.press('ArrowRight');
  assert.equal(await model.getAttribute('data-adq-state'),'idle');
  assert.equal(await visible.count(),3);
  assert.equal(await lit.count(),0);
  await check.click();
  assert.equal(await model.getAttribute('data-adq-state'),'wrong');
  assert.match(await status.innerText(),/3 forskjellige synlige bølgelengder/i);
  assert.equal(await mastery.isVisible(),false);
  await handle(1).press('Home');
  for(let step=0;step<3;step++)await handle(1).press('ArrowRight');
  await handle(2).press('PageUp');
  await handle(2).press('ArrowLeft');
  assert.equal(await model.getAttribute('data-adq-visible'),'4');
  assert.ok((await strokes(visible)).every(stroke=>stroke===neutral));

  await page.emulateMedia({reducedMotion:'no-preference'});
  try{
   await check.click();
   assert.equal(await model.getAttribute('data-adq-state'),'checking');
   await model.locator('[data-adq-electron]').waitFor();
   await model.locator('[data-adq-photon]').waitFor();
   const checking=model.and(card.locator('[data-adq-state="checking"]'));
   await checking.locator('[data-adq-line][data-adq-lit]').first().waitFor({state:'attached'});
   const revealed=await strokes(lit);
   assert.ok(revealed.length>=1&&revealed.length<4&&revealed.every(stroke=>stroke!==neutral));
   await model.and(card.locator('[data-adq-state="correct"]')).waitFor();
   assert.equal(await lit.count(),4);
   const finalColors=await strokes(lit);
   assert.equal(new Set(finalColors).size,4);
   assert.ok(finalColors.every(stroke=>stroke!==neutral));
   assert.equal(await coloredArrows.count(),4);
   assert.ok((await strokes(diagram.locator('[data-adq-line]:not([data-region="Synlig"])'))).every(stroke=>stroke===neutral));
   assert.equal(await mastery.isVisible(),true);
   assert.match(await status.innerText(),/riktig/i);
   await page.setViewportSize({width:420,height:844});
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert.deepEqual(await strokes(lit),finalColors,'The colors stay visible until the levels change.');
   await handle(1).press('ArrowRight');
   assert.equal(await lit.count(),0);
   assert.equal(await coloredArrows.count(),0);
   assert.ok((await strokes(visible)).every(stroke=>stroke===neutral));
   await page.reload();
   await model.waitFor();
   assert.equal(await mastery.isVisible(),false);
   assert.equal(await model.getAttribute('data-adq-state'),'idle');
   assert.equal(await lit.count(),0);
   assert.equal(await visible.count(),2);
  }finally{await page.emulateMedia({reducedMotion:'reduce'});}
 });
 await attempt('White-light diagram reveals the checked color and preserves the best score',async()=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'/naturfag.html#waves/atomer/oppgaver');
  const topic=page.frameLocator('#waves-module-frame');
  const card=topic.locator('.q-card[data-question="atom-22"]');
  const model=card.locator('[data-atom-diagram-question][data-adq-mode="white"]');
  const swatch=model.locator('[data-adq-swatch]');
  const hintButton=card.getByRole('button',{name:'Et hint',exact:true}),hint=card.locator('.q-hint');
  const check=model.getByRole('button',{name:'Sjekk fargen',exact:true});
  const score=model.locator('[data-adq-score]'),best=model.locator('[data-adq-best]');
  const diagram=model.locator('[data-adq-svg]');
  const handle=index=>model.locator(`[data-adq-drag="${index}"]`);
  const rgb=async()=>(await swatch.getAttribute('data-rgb')).split(',').map(Number);
  const visibleLines=()=>diagram.locator('[data-adq-line][data-region="Synlig"]').evaluateAll(lines=>lines.map(line=>line.dataset.adqLine));
  await model.waitFor();
  assert.equal(await model.locator('input[type=range]').count(),0);
  assert.equal(await model.getByRole('slider').count(),4);
  assert.deepEqual(await model.getByRole('slider').evaluateAll(handles=>handles.map(el=>Number(el.getAttribute('aria-valuenow')))),[22,40,59,78]);
  assert.equal(await swatch.isVisible(),true);
  assert.equal(await best.isVisible(),true);
  assert.equal(await card.locator('.q-prompt').innerText(),'Flytt nivåhåndtakene slik at det samlede lyset blir så hvitt som mulig. Husk at bare linjene i den synlige delen av spekteret bidrar til fargen vi ser. Sjekk fargen for å få en verdi mellom 0 og 100 (helt hvitt lys).');
  assert.equal(await card.locator('.show-answer').count(),0);
  assert.equal(await hintButton.getAttribute('aria-controls'),await hint.getAttribute('id'));
  assert.equal(await hintButton.getAttribute('aria-expanded'),'false');
  assert.equal(await hint.isVisible(),false);
  await hintButton.click();
  assert.equal(await hintButton.getAttribute('aria-expanded'),'true');
  assert.equal(await hint.isVisible(),true);
  assert.match(await hint.innerText(),/fordele linjene så jevnt som mulig i den synlige delen av spekteret/i);
  await hintButton.click();
  assert.equal(await hintButton.getAttribute('aria-expanded'),'false');
  assert.equal(await hint.isVisible(),false);
  assert.deepEqual(await diagram.locator('[data-adq-group]').evaluateAll(groups=>groups.map(el=>el.dataset.adqGroup)),['UV','Synlig','IR']);
  const startingColor=await rgb(),startingLines=await visibleLines();
  await check.click();
  const startScore=Number(await score.innerText());
  await handle(2).press('PageUp');
  assert.equal(await swatch.isVisible(),false);
  assert.deepEqual(await rgb(),startingColor,'The swatch keeps its last result until the next check.');
  assert.notDeepEqual(await visibleLines(),startingLines,'The spectrum responds before the color is checked.');
  assert.equal(await best.isVisible(),true);
  assert.equal(Number(await best.innerText()),startScore,'Changing a level does not submit a score.');
  await check.click();
  assert.equal(await swatch.isVisible(),true);
  const checkedColor=await rgb();
  assert.notDeepEqual(checkedColor,startingColor);
  const record=Number(await score.innerText());
  assert.ok(record>startScore&&record<=100);
  assert.equal(Number(await best.innerText()),record);

  const upper=handle(4);
  await upper.scrollIntoViewIfNeeded();
  const box=await upper.boundingBox();
  assert.ok(box);
  const upperLevel=Number(await upper.getAttribute('aria-valuenow'));
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x,y+10,{steps:4});
  await page.mouse.up();
  assert.ok(Number(await upper.getAttribute('aria-valuenow'))<upperLevel,'Dragging the handle moves the energy level.');
  assert.equal(await swatch.isVisible(),false);
  assert.deepEqual(await rgb(),checkedColor);

  for(let index=1;index<=4;index++)await handle(index).press('Home');
  assert.equal((await visibleLines()).length,0);
  assert.equal(await swatch.isVisible(),false);
  assert.equal(Number(await best.innerText()),record);
  await check.click();
  assert.equal(await swatch.isVisible(),true);
  assert.deepEqual(await rgb(),[0,0,0]);
  assert.equal(Number(await score.innerText()),0);
  assert.equal(Number(await best.innerText()),record);
  await handle(1).press('Home');
  assert.equal(await swatch.isVisible(),true,'A key press at the limit leaves the checked color visible.');
  await page.reload();
  await best.waitFor();
  assert.equal(Number(await best.innerText()),record);
  assert.equal(await score.innerText(),'–');
  assert.equal(await swatch.isVisible(),true);
  assert.deepEqual(await rgb(),startingColor);
  assert.equal(await topic.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
 });
 await attempt('Hydrogen transitions play from the atom, energy diagram and spectrum',async()=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  try{
   await page.setViewportSize({width:1366,height:768});
   const {topic,model,board,spectrum,targets,target,lineKeys,phase}=await hydrogenSeries('all');
   const keys=['2-1','3-1','3-2','4-1','4-2','4-3','5-1','5-2','5-3','6-1','6-2','6-3'];
   assert.equal(await model.getAttribute('data-mode'),'all');
   assert.equal(await model.locator('[data-series-mode]').count(),3);
   assert.deepEqual(await board.locator('.hs-series-name').allTextContents(),['UV','Synlig','IR']);
   const legend=await model.locator('#hs-legend').innerText();
   assert.match(legend,/n = 1.*UV-lys.*Lyman/);
   assert.match(legend,/n = 2.*synlig lys.*Balmer/);
   assert.match(legend,/n = 3.*IR-lys.*Paschen/);
   assert.equal(await topic.locator('.content-section').nth(0).locator('#hs-model').count(),0);
   assert.equal(await topic.locator('.content-section').nth(1).locator('#hs-model').count(),1);
   assert.equal(await topic.locator('.animation-toggle').count(),0,'Animation controls are omitted throughout the atom topic.');
   await topic.locator('#al-h-reveal').click();
   const guide=topic.locator('#al-h-spectrum-guide');
   assert.deepEqual(await guide.evaluate(el=>{
    const style=getComputedStyle(el);
    return [style.animationName,style.animationIterationCount];
   }),['al-h-guide-cue','infinite']);
   const spectrumLine=topic.locator('#al-h-spectrum-controls [data-h-line="6"]');
   await spectrumLine.click();
   assert.equal(await spectrumLine.getAttribute('aria-pressed'),'true');
   assert.equal(await guide.evaluate(el=>getComputedStyle(el).animationName),'none');
   const firstDiagram=topic.locator('#al-hydrogen-svg[data-transition="6-2"]');
   const firstPhase=value=>firstDiagram.and(topic.locator(`#al-hydrogen-svg[data-h-phase="${value}"]`));
   await firstPhase('excitation').locator('[data-h-excitation-arrow]').waitFor();
   assert.match(await topic.locator('#al-h-transition').innerText(),/Eksitasjon.*1\s*→\s*6/);
   await firstPhase('excited').waitFor();
   assert.match(await topic.locator('#al-h-transition').innerText(),/Eksitert atom.*n\s*=\s*6/);
   await firstPhase('emission').locator('[data-h-emitted-photon]').waitFor();
   assert.match(await topic.locator('#al-h-transition').innerText(),/Emisjon.*6\s*→\s*2/);
   await firstPhase('settled').and(topic.locator('#al-hydrogen-svg[data-photon-arrived="true"]')).waitFor();
   const selection=model.locator('#hs-selection');
   assert.equal(await selection.isVisible(),true);
   assert.match(await selection.innerText(),/klikk på en pil eller en spektrallinje/i);
   assert.equal(await besideHydrogenModes(selection),true,'The overview readout sits beside the mode controls.');
   assert.deepEqual(await lineKeys(),keys);
   for(const part of ['atom','diagram','spectrum'])assert.equal(await targets(part).count(),12);
   assert.doesNotMatch(await board.textContent(),/15 mulige hopp|Andre/);
   await model.evaluate(el=>el.closest('section').scrollIntoView());
   assert.equal(await spectrum.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),true,'The full spectrum fits below the figures at 100% zoom.');
   for(const [part,key] of [['diagram','6-1'],['atom','3-2'],['spectrum','5-2']]){
    const atomArrow=target('atom',key).locator('.hs-mark');
    await target(part,key).click();
    await phase('emission');
    assert.equal(await model.getAttribute('data-selected'),key);
    const [from,to]=key.split('-');
    const details=await selection.innerText();
    assert.match(details,new RegExp('Overgang\\s*n\\s*=\\s*'+from+'\\s*→\\s*(?:n\\s*=\\s*)?'+to));
    assert.match(details,/Bølgelengde\s*λ\s*=\s*\d+(?:[,.]\d+)?\s*nm/);
    assert.equal(await atomArrow.count(),0);
    await board.locator('.hs-motion path').first().waitFor();
    await phase('idle');
    assert.equal(await atomArrow.count(),1);
    assert.equal(await spectrum.locator('[data-series-line="'+key+'"].hs-selected').count(),1);
   }
  }finally{await page.emulateMedia({reducedMotion:'reduce'});}
 });
 await attempt('Hydrogen excitation reveals downhill transitions from bound levels and ionizes at infinity',async()=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  try{
   const {topic,model,board,selectMode,targets,target,lineKeys,phase}=await hydrogenSeries('excite');
   const explainControls=model.locator('#hs-explain-controls');
   const explainTrigger=explainControls.getByRole('button',{name:'Hvorfor gir ett innkommende foton så mange overganger ut?',exact:true});
   const help=model.locator('[data-series-excitation-help]');
   const helpDialog=topic.locator('#hs-excitation-help[open]');
   const summary=model.locator('#hs-excitation-summary');
   const sceneBounds=()=>drawingBounds(model,['#hs-board','#hs-spectrum']);
   assert.equal(await model.getAttribute('data-mode'),'excite');
   assert.deepEqual(await model.locator('[data-series-level]:visible').evaluateAll(levels=>levels.map(level=>level.dataset.seriesLevel)),['2','3','4','5','6','Infinity']);
   const exciteControls=model.locator('#hs-excite');
   assert.equal(await exciteControls.isVisible(),true);
   assert.equal(await besideHydrogenModes(exciteControls),true,'The excitation panel sits beside the mode controls.');
   assert.equal(await model.locator('#hs-selection').isVisible(),false);
   assert.equal(await summary.isVisible(),false);
   assert.equal(await explainControls.isVisible(),false);
   assert.equal(await explainTrigger.isVisible(),false);
   assert.deepEqual(await lineKeys(),[]);
   assert.equal(await targets('atom').count(),0);
   assert.equal(await targets('diagram').count(),0);
   assert.equal(await board.locator('[data-series-diagram-electron="ground"]').count(),1);
   const finiteBounds=await sceneBounds();
   assert.equal(await help.isVisible(),true);
   assert.equal(await help.evaluate(el=>{
    const button=el.getBoundingClientRect();
    const mode=el.closest('#hs-model').querySelector('[data-series-mode="excite"]').getBoundingClientRect();
    return button.top>=mode.bottom&&Math.abs(button.left+button.width/2-mode.left-mode.width/2)<=2;
   }),true,'Excitation help is centered below the Exciter button.');
   await help.click();
   await helpDialog.waitFor();
   assert.match(await helpDialog.innerText(),/foton/i);
   assert.match(await helpDialog.innerText(),/energi/i);
   assert.deepEqual(await sceneBounds(),finiteBounds);
   await page.keyboard.press('Escape');
   await helpDialog.waitFor({state:'hidden'});
   await model.locator('[data-series-level="5"]').click();
   await phase('absorb');
   assert.deepEqual(await lineKeys(),[]);
   assert.equal(await model.getAttribute('data-excited'),'5');
   assert.equal(await board.locator('[data-series-excited-row="5"]').count(),1);
   const absorbElectron=board.locator('[data-series-diagram-electron="absorb"] circle');
   const startY=Number(await absorbElectron.getAttribute('cy'));
   await page.waitForFunction(y=>{
    const electron=document.getElementById('waves-module-frame')?.contentDocument?.querySelector('[data-series-diagram-electron="absorb"] circle');
    return electron&&Number(electron.getAttribute('cy'))<y-1;
   },startY);
   await phase('burst');
   const keys=['2-1','3-1','3-2','4-1','4-2','4-3','5-1','5-2','5-3','5-4'];
   assert.deepEqual(await lineKeys(),keys);
   for(const part of ['atom','diagram','spectrum']){
    assert.deepEqual(await targets(part).evaluateAll(nodes=>nodes.map(node=>node.dataset.seriesKey).sort()),keys);
   }
   await phase('idle');
   assert.deepEqual(await lineKeys(),keys);
   assert.equal(await explainTrigger.isVisible(),true);
   const chosenSummary=await summary.innerText();
   const summaryTitle=summary.locator('.hs-excitation-level-title'),summaryCount=summary.locator('.hs-excitation-count');
   assert.equal(await summaryTitle.innerText(),'Eksitasjon opp til n = 5.');
   assert.equal(await summaryCount.innerText(),'Gir 10 overganger:');
   assert.equal(await summaryTitle.evaluate(el=>getComputedStyle(el).textDecorationLine.includes('underline')),true);
   assert.equal(await summaryCount.evaluate(el=>el.getBoundingClientRect().top>=el.previousElementSibling.getBoundingClientRect().bottom-1),true);
   assert.deepEqual(await sceneBounds(),finiteBounds,'Showing the explanation control keeps both drawings in place.');
   await target('diagram','5-4').press('Space');
   await phase('emission');
   assert.equal(await model.getAttribute('data-selected'),'5-4');
   assert.equal(await model.locator('#hs-selection').isVisible(),false);
   assert.equal(await summary.innerText(),chosenSummary);
   assert.equal(await explainTrigger.isVisible(),true);
   assert.equal(await model.evaluate(el=>el.querySelector('.hs-legend').getBoundingClientRect().bottom<=el.querySelector('#hs-explain-controls').getBoundingClientRect().top),true);
   await explainTrigger.click();
   const explanation=topic.locator('#hs-explanation[open]');
   await explanation.waitFor();
   assert.match(await explanation.innerText(),/mange hydrogenatomer/i);
   await page.keyboard.press('Escape');
   await explanation.waitFor({state:'hidden'});
   const ionize=model.getByRole('button',{name:'n = ∞',exact:true});
   const ionization=model.locator('#hs-ionization');
   await phase('idle');
   assert.deepEqual(await sceneBounds(),finiteBounds,'Selecting an emitted line keeps both drawings in place.');
   await ionize.click();
   await phase('ionize');
   assert.equal(await model.getAttribute('data-excited'),'Infinity');
   assert.deepEqual(await lineKeys(),[]);
   assert.equal(await targets('atom').count()+await targets('diagram').count(),0);
   assert.equal(await board.locator('[data-series-excited-row="Infinity"]').count(),1);
   assert.match(await board.textContent(),/n\s*=\s*∞/);
   await board.locator('[data-series-diagram-electron="ionize"]').waitFor();
   await board.locator('[data-series-ionizing-photon]').waitFor();
   await board.locator('[data-series-escaping-electron]').waitFor();
   await phase('idle');
   assert.equal(await board.locator('[data-series-ionized]').count(),1);
   assert.match(await board.textContent(),/H⁺/);
   assert.equal(await ionization.isVisible(),true);
   assert.equal(await summary.isVisible(),false);
   assert.equal(await help.isVisible(),true);
   assert.equal(await explainControls.isVisible(),false);
   assert.deepEqual(await sceneBounds(),finiteBounds,'Ionization keeps the atom, energy diagram and spectrum in place.');
   assert.equal(await model.evaluate(el=>{
    const bounds=selector=>el.querySelector(selector).getBoundingClientRect();
    return bounds('#hs-side').left>=bounds('#hs-board').right&&bounds('#hs-ionization').bottom+25<=bounds('.hs-legend').top;
   }),true,'Ionization status has space before the legend.');
   assert.deepEqual(await lineKeys(),[]);
   await selectMode('all');
   await selectMode('excite');
   assert.deepEqual(await lineKeys(),[]);
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.setViewportSize({width:390,height:844});
   assert.equal(await explainControls.isVisible(),false);
   await model.locator('[data-series-level="2"]').click();
   await phase('idle');
   assert.deepEqual(await lineKeys(),['2-1']);
   assert.equal(await explainControls.isVisible(),false);
   assert.equal(await summaryTitle.innerText(),'Eksitasjon opp til n = 2.');
   assert.equal(await summaryCount.innerText(),'Gir 1 overgang:');
   const mobileFiniteBounds=await sceneBounds();
   for(const level of [3,4,5,6]){
    await model.locator('[data-series-level="'+level+'"]').click();
    await phase('idle');
    assert.equal(await explainTrigger.isVisible(),true);
    assert.equal((await lineKeys()).length,level*(level-1)/2);
    assert.deepEqual(await sceneBounds(),mobileFiniteBounds);
    assert.equal(await summaryTitle.innerText(),`Eksitasjon opp til n = ${level}.`);
    assert.equal(await summaryCount.innerText(),`Gir ${level*(level-1)/2} overganger:`);
    if(level===4){
     const wavelengths=await summary.innerText();
     assert.match(wavelengths,/UV[^\d]*97,\s*103,\s*122\s*nm/i);
     assert.match(wavelengths,/Synlig[^\d]*486,\s*656\s*nm/i);
     assert.match(wavelengths,/(?:IR|Infrarødt)[^\d]*1\s*875\s*nm/i);
    }
   }
   await ionize.click();
   await phase('idle');
   assert.equal(await board.locator('[data-series-ionized]').count(),1);
   assert.equal(await explainControls.isVisible(),false);
   assert.deepEqual(await sceneBounds(),mobileFiniteBounds,'Ionization keeps both drawings in place on mobile.');
   assert.deepEqual(await lineKeys(),[]);
   await model.locator('[data-series-level="2"]').click();
   assert.equal(await ionization.isVisible(),false);
   assert.equal(await explainControls.isVisible(),false);
   assert.equal(await board.locator('[data-series-ionized]').count(),0);
   assert.deepEqual(await lineKeys(),['2-1']);
  }finally{await page.emulateMedia({reducedMotion:'reduce'});}
 });
 await attempt('Hydrogen quiz reshuffles all 12 and keeps missed clues in retry order',async()=>{
  await page.setViewportSize({width:390,height:844});
  const {hydrogenQuiz}=await import(moduleUrl('hydrogen-series-quiz'));
  const {topic,model,board,spectrum,chooser,selectMode,selectDifficulty,targets,target,lineKeys,phase}=await hydrogenSeries('quiz');
  const clue=model.locator('#hs-clue'),progress=model.locator('#hs-progress'),feedback=model.locator('#hs-feedback');
  const instruction=model.locator('#hs-quiz-instruction'),progressPanel=model.locator('#hs-side #hs-quiz-progress');
  const formulas=model.locator('#hs-formulas');
  const difficulty=model.locator('#hs-difficulty-value'),restart=model.locator('[data-series-reset]');
  const choose=key=>target('diagram',key).press('Enter');
  const clueHasFocus=()=>clue.evaluate(el=>el.ownerDocument.activeElement===el);
  const fitsViewport=()=>topic.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth+1);
  const allKeys=hydrogenQuiz.mild.map(([key])=>key);
  const setQuizSeed=seed=>model.evaluate((el,value)=>{
   el.ownerDocument.defaultView.Math.random=()=>{
    value=(1664525*value+1013904223)>>>0;
    return value/2**32;
   };
  },seed);
  async function question(level='mild'){
   const prompt=await clue.textContent();
   const entry=hydrogenQuiz[level].find(([,text])=>text===prompt);
   assert.ok(entry,'Expected a clue in the '+level+' bank.');
   return {key:entry[0],prompt};
  }
  const solved=[];
  async function solve(key){
   assert.equal(solved.includes(key),false);
   await choose(key);
   await phase('idle');
   solved.push(key);
   assert.equal(await clueHasFocus(),true);
   assert.equal(await targets('diagram').and(board.locator('.hs-solved')).count(),solved.length);
   assert.deepEqual(await lineKeys(),[...solved].sort());
  }
  async function restartWith(level){
   await restart.click();
   await selectDifficulty(level);
   await chooser.waitFor({state:'hidden'});
  }
  assert.equal(await fitsViewport(),true,'Hydrogen diagrams fit the phone width.');
  assert.deepEqual(await chooser.locator('[data-series-difficulty]').allTextContents(),['Mild','Småspicy','Vindaloo']);
  assert.equal(await chooser.evaluate(el=>el.matches(':modal')),true);
  await page.keyboard.press('Tab');
  assert.equal(await chooser.evaluate(el=>el.contains(el.ownerDocument.activeElement)),true,'The modal keeps keyboard focus on the difficulty choices.');
  for(const element of [restart,instruction,clue,progress,difficulty,formulas])assert.equal(await element.isVisible(),false);
  for(const element of [board,spectrum])assert.equal(await element.isVisible(),true);
  const previousLines=await lineKeys();
  assert.equal(previousLines.length,12);
  await page.keyboard.press('Escape');
  await chooser.waitFor({state:'hidden'});
  assert.equal(await model.getAttribute('data-mode'),'all','Cancelling the first chooser keeps the previous mode.');
  assert.deepEqual(await lineKeys(),previousLines);
  await selectMode('quiz');
  await setQuizSeed(1);
  await chooser.getByRole('button',{name:'Mild',exact:true}).press('Enter');
  await chooser.waitFor({state:'hidden'});
  assert.equal(await instruction.isVisible(),true);
  assert.match(await instruction.innerText(),/Finn overgangen og klikk på riktig pil/i);
  assert.equal(await model.locator('#hs-quiz #hs-quiz-instruction').count(),0);
  assert.equal(await difficulty.innerText(),'(Mild)');
  assert.equal(await progressPanel.isVisible(),true);
  assert.match(await progressPanel.locator('#hs-progress').innerText(),/^0\s*(?:av|\/)\s*12\b/);
  assert.equal(await progressPanel.locator('#hs-difficulty-value').count(),1);
  assert.equal(await model.locator('[data-series-difficulty]:visible').count(),0);
  assert.equal(await restart.isVisible(),true);
  assert.equal(await feedback.isVisible(),false);
  for(const element of [clue,progress,board,spectrum])assert.equal(await element.isVisible(),true);
  assert.equal(await targets('diagram').count(),12);
  assert.deepEqual(await board.locator('.hs-series-name').allTextContents(),['UV','Synlig','IR']);
  assert.doesNotMatch(await board.textContent(),/aJ/);
  assert.equal(await formulas.isVisible(),false);
  assert.deepEqual(await lineKeys(),[]);
  const first=await question();
  const initialProgress=await progress.textContent();
  await choose(allKeys.find(key=>key!==first.key));
  const second=await question();
  assert.notEqual(second.key,first.key);
  assert.equal(await clueHasFocus(),true);
  assert.equal(await progress.textContent(),initialProgress);
  assert.deepEqual(await lineKeys(),[]);
  assert.equal(await feedback.isVisible(),true);
  assert.match(await feedback.textContent(),/ledetråden kommer tilbake/i);

  await solve(second.key);
  const third=await question();
  const progressAfterOne=await progress.textContent();
  await selectMode('all');
  await selectMode('quiz');
  assert.equal(await chooser.isVisible(),false,'Returning to a started quiz does not reopen the chooser.');
  assert.equal(await clue.textContent(),third.prompt);
  assert.equal(await progress.textContent(),progressAfterOne);
  assert.equal(await difficulty.innerText(),'(Mild)');
  assert.deepEqual(await lineKeys(),[second.key]);
  await restart.click();
  await chooser.waitFor();
  assert.equal(await board.isVisible(),true);
  assert.deepEqual(await lineKeys(),[second.key]);
  await page.keyboard.press('Escape');
  await chooser.waitFor({state:'hidden'});
  assert.equal(await clue.textContent(),third.prompt);
  assert.equal(await progress.textContent(),progressAfterOne);
  assert.equal(await difficulty.innerText(),'(Mild)');
  assert.deepEqual(await lineKeys(),[second.key]);
  const originalOrder=[first.key,second.key,third.key];
  await choose(allKeys.find(key=>!originalOrder.includes(key)));
  assert.notEqual(await clue.textContent(),third.prompt);
  assert.equal(await clueHasFocus(),true);
  assert.equal(await progress.textContent(),progressAfterOne);
  assert.deepEqual(await lineKeys(),[second.key]);
  while(originalOrder.length<allKeys.length){
   const {key}=await question();
   assert.equal(originalOrder.includes(key),false,'A missed clue waits until the rest of the original round is attempted.');
   originalOrder.push(key);
   await solve(key);
  }
  assert.equal(await clue.textContent(),first.prompt,'The first missed clue returns after the original round.');
  const retryProgress=await progress.textContent();
  for(const [key,next] of [[third.key,third.prompt],[first.key,first.prompt]]){
   await choose(key);
   assert.equal(await clue.textContent(),next,'The missed clues return in the order they were attempted.');
   assert.equal(await clueHasFocus(),true);
   assert.equal(await progress.textContent(),retryProgress);
   assert.deepEqual(await lineKeys(),[...solved].sort());
  }
  await solve(first.key);
  assert.equal(await clue.textContent(),third.prompt);
  const finalProgress=await progress.textContent();
  await choose(first.key);
  assert.equal(await clue.textContent(),third.prompt,'Reviewing a solved arrow preserves the last pending clue.');
  assert.equal(await progress.textContent(),finalProgress);
  assert.deepEqual(await lineKeys(),[...solved].sort());
  await solve(third.key);
  assert.match(await progress.textContent(),/12\s*(?:av|\/)\s*12/);

  await setQuizSeed(2);
  await restartWith('mild');
  assert.equal(await progress.textContent(),initialProgress);
  assert.equal(await difficulty.innerText(),'(Mild)');
  assert.deepEqual(await lineKeys(),[]);
  solved.length=0;
  for(let index=0;index<allKeys.length;index++)await solve((await question()).key);
  assert.notDeepEqual(solved,originalOrder,'Restart shuffles the same clue bank with fresh randomness.');

  await setQuizSeed(1);
  await restartWith('medium');
  assert.equal(await difficulty.innerText(),'(Småspicy)');
  assert.deepEqual(await board.locator('.hs-series-name').allTextContents(),['Lyman','Balmer','Paschen']);
  const firstMedium=(await question('medium')).prompt;
  assert.equal(await formulas.isVisible(),false);
  await restartWith('spicy');
  assert.equal(await difficulty.innerText(),'(Vindaloo)');
  assert.deepEqual(await board.locator('.hs-series-name').allTextContents(),['Lyman','Balmer','Paschen']);
  assert.match(await board.textContent(),/\d[,.]\d+\s*aJ/);
  assert.deepEqual(await lineKeys(),[]);
  assert.equal(await formulas.isVisible(),true);
  const formulaText=await formulas.innerText();
  const formulaLines=await Promise.all([
   formulas.getByText(/ΔE\s*=\s*E\s*øvre\s*−\s*E\s*nedre/).boundingBox(),
   formulas.getByText('ΔE = hf',{exact:true}).boundingBox(),
   formulas.getByText('c = λf',{exact:true}).boundingBox()
  ]);
  assert.ok(formulaLines.every(Boolean));
  assert.ok(formulaLines.every((line,i)=>i===0||line.y>=formulaLines[i-1].y+formulaLines[i-1].height-1),'Each equation has its own row.');
  assert.match(formulaText,/ΔE\s*=\s*h\s*[·⋅×]?\s*f/);
  assert.match(formulaText,/c\s*=\s*λ\s*[·⋅×]?\s*f/);
  assert.match(formulaText,/h\s*[=≈]\s*6[,.]6\d*/);
  assert.match(formulaText,/c\s*[=≈]\s*[23][,.]\d+/);
  const worked=model.locator('#hs-worked-solution');
  assert.equal(await worked.isVisible(),false);
  const firstSpicy=await question('spicy');
  await choose(allKeys.find(key=>key!==firstSpicy.key));
  assert.equal(await worked.isVisible(),false,'An incorrect answer does not reveal a worked solution.');
  const {key:spicyAnswer}=await question('spicy');
  await choose(spicyAnswer);
  assert.equal(await worked.isVisible(),true);
  const workedText=(await worked.innerText()).replace(/\s+/g,' ');
  const {transition}=await import(moduleUrl('atom-lab'));
  const [from,to]=spicyAnswer.split('-').map(Number);
  const actual=transition(from,to);
  const wavelength=actual.wavelengthNM.toLocaleString('nb-NO',{maximumFractionDigits:1}).replace(/\s+/g,' ');
  assert.match(workedText,/ΔE/);
  assert.match(workedText,/f\s*=\s*ΔE\s*\/\s*h/);
  assert.match(workedText,/λ\s*=\s*c\s*\/\s*f/);
  assert.ok(workedText.includes(wavelength+' nm'),'The worked answer gives the wavelength of the chosen transition.');
  assert.equal(await formulas.evaluate(el=>{
   const side=el.ownerDocument.getElementById('hs-side');
   const solution=el.ownerDocument.getElementById('hs-worked-solution');
   return side.contains(el)&&side.contains(solution)&&solution.getBoundingClientRect().bottom<=el.getBoundingClientRect().top;
  }),true,'The solved calculation appears above the formulas in the side panel.');
  assert.equal(await fitsViewport(),true,'Vindaloo formulas fit the phone width.');
  const nextSpicy=await question('spicy');
  await choose(allKeys.find(key=>key!==nextSpicy.key&&key!==spicyAnswer));
  assert.equal(await worked.isVisible(),false,'Incorrect feedback clears the previous worked solution.');
  await setQuizSeed(2);
  await restartWith('medium');
  assert.notEqual((await question('medium')).prompt,firstMedium,'Selecting the same difficulty after another difficulty starts a newly shuffled round.');
  assert.doesNotMatch(await board.textContent(),/aJ/);
  assert.equal(await formulas.isVisible(),false);
  assert.equal(await worked.isVisible(),false);
  await restartWith('mild');
  const {key}=await question();
  await target('atom',key).press('Space');
  assert.deepEqual(await lineKeys(),[key]);
 });
 await attempt('Hydrogen quiz keeps its drawing and side panel readable at desktop and phone widths',async()=>{
  await page.setViewportSize({width:1366,height:768});
  const {hydrogenQuiz}=await import(moduleUrl('hydrogen-series-quiz'));
  const {topic,model,target,chooser,selectDifficulty}=await hydrogenSeries('quiz',{difficulty:'mild'});
  const restart=model.locator('[data-series-reset]');
  const position=()=>model.evaluate(el=>{
   const bounds=selector=>el.querySelector(selector).getBoundingClientRect().toJSON();
   return {
    mode:bounds('[data-series-mode="quiz"]'),
    restart:bounds('[data-series-reset]'),
    difficulty:bounds('#hs-difficulty-value'),
    progress:bounds('#hs-progress'),
    progressPanel:bounds('#hs-quiz-progress'),
    instruction:bounds('#hs-quiz-instruction'),
    prompt:bounds('#hs-quiz'),
    board:bounds('#hs-board'),
    spectrum:bounds('#hs-spectrum'),
    side:bounds('#hs-side'),
    feedback:bounds('#hs-quiz-feedback'),
    formulas:bounds('#hs-formulas')
   };
  });
  await target('diagram','3-2').press('Enter');
  const desktop=await position();
  assert.ok(desktop.mode.right<=desktop.restart.left&&desktop.mode.top<desktop.restart.bottom&&desktop.restart.top<desktop.mode.bottom,'Restart sits beside the mode controls.');
  assert.ok(desktop.instruction.right<=desktop.prompt.left+1&&desktop.instruction.top<desktop.prompt.bottom&&desktop.prompt.top<desktop.instruction.bottom,'Instruction sits beside the prompt on desktop.');
  assert.ok(desktop.prompt.bottom<=desktop.board.top,'The quiz prompt stays above the drawing.');
  assert.ok(desktop.difficulty.top<desktop.progress.bottom&&desktop.progress.top<desktop.difficulty.bottom,'Difficulty and progress share a row.');
  assert.ok(desktop.board.right<=desktop.side.left&&desktop.side.left<=desktop.feedback.left,'Feedback belongs in the panel to the right of the drawing.');
  assert.ok(desktop.progressPanel.top>=desktop.feedback.bottom&&desktop.side.left<=desktop.progressPanel.left,'Progress belongs below feedback in the sidebar.');
  await restart.click();
  await selectDifficulty('spicy');
  const prompt=await model.locator('#hs-clue').textContent();
  const matching=hydrogenQuiz.spicy.find(([,text])=>text===prompt);
  assert.ok(matching);
  await target('diagram',matching[0]).press('Enter');
  const advanced=await position();
  assert.ok(advanced.side.top<=advanced.board.top+1&&advanced.side.bottom>=advanced.spectrum.bottom-1,'Vindaloo side panel spans both drawings.');
  assert.ok(advanced.feedback.bottom<=advanced.progressPanel.top&&advanced.progressPanel.bottom<=advanced.formulas.top&&Math.abs(advanced.side.bottom-advanced.formulas.bottom)<=8,'Progress separates worked feedback from the formula panel at the bottom right.');

  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   const mobile=await position();
   assert.ok(Math.abs(mobile.instruction.left-mobile.prompt.left)<=2&&mobile.instruction.bottom<=mobile.prompt.top+1,'Instruction stays above the prompt on mobile.');
   assert.ok(mobile.prompt.bottom<=mobile.board.top,'The question stays above the drawing on mobile.');
   assert.ok(Math.max(mobile.board.bottom,mobile.spectrum.bottom)<=mobile.side.top,'The side panel wraps below both drawings on mobile.');
   assert.equal(await topic.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,'Hydrogen quiz fits '+width+'px without horizontal overflow.');
   await restart.click();
   assert.equal(await chooser.evaluate(el=>{
    const box=el.getBoundingClientRect();
    return box.left>=0&&box.right<=el.ownerDocument.defaultView.innerWidth;
   }),true,'The difficulty chooser fits '+width+'px.');
   await page.keyboard.press('Escape');
   await chooser.waitFor({state:'hidden'});
  }
 });
 await attempt('Custom atom levels update the spectrum and the visible gas color together',async()=>{
  await page.setViewportSize({width:1366,height:768});
  const {topic}=await hydrogenSeries('all');
  const model=topic.locator('#al-custom-model');
  const diagram=model.locator('#al-custom-svg');
  const spectrum=model.locator('#al-custom-spectrum'),handle=model.locator('[data-custom-index="1"]');
  const gas=model.locator('#al-custom-gas-color'),gasStatus=model.locator('#al-custom-gas-status');
  const lines=()=>spectrum.locator('[data-custom-line]').evaluateAll(items=>items.map(item=>item.innerHTML));
  const color=()=>gas.evaluate(el=>getComputedStyle(el).backgroundColor);
  const region=name=>diagram.locator(`[data-custom-region="${name}"]`);
  assert.equal(await topic.getByRole('heading',{name:'Hva med andre atomer?',exact:true}).isVisible(),true);
  assert.equal(await model.locator('select,[data-excite-level],#al-custom-targets').count(),0);
  assert.equal(await gas.isVisible(),true);
  const originalLines=await lines(),originalColor=await color();
  assert.equal(originalLines.length,10);
  assert.equal(await gas.getAttribute('data-visible-lines'),'5');
  assert.equal(await region('Synlig').locator('[data-custom-transition]').count(),5);
  assert.equal(await region('UV').locator('[data-custom-transition="3-0"]').count(),1);
  assert.equal(await region('Synlig').locator('[data-custom-transition="1-0"]').count(),1);
  assert.doesNotMatch(await diagram.textContent(),/\b(?:aJ|eV)\b/);
  await handle.click();
  assert.deepEqual(await lines(),originalLines,'Clicking without moving a level leaves the spectrum unchanged.');
  await handle.scrollIntoViewIfNeeded();
  const box=await handle.boundingBox();
  assert.ok(box);
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x,y-20,{steps:5});
  await page.mouse.up();
  const edited=await lines();
  assert.equal(edited.length,originalLines.length);
  assert.notDeepEqual(edited,originalLines);
  assert.notEqual(await color(),originalColor);
  await handle.press('ArrowUp');
  assert.notDeepEqual(await lines(),edited);
  const handles=model.getByRole('slider');
  assert.equal(await handles.count(),4);
  for(let index=0;index<4;index++)await handles.nth(index).press('Home');
  assert.equal((await lines()).length,10);
  assert.equal(await gas.getAttribute('data-visible-lines'),'0');
  assert.equal(await region('IR').locator('[data-custom-transition]').count(),10);
  assert.equal(await region('UV').locator('[data-custom-transition]').count()+await region('Synlig').locator('[data-custom-transition]').count(),0);
  assert.match(await gasStatus.innerText(),/ingen synlige linjer/i);
  assert.notEqual(await color(),originalColor);
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   assert.equal(await model.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,'Custom atom fits '+width+'px.');
   assert.equal(await handle.isVisible(),true);
   assert.equal(await gas.isVisible(),true);
  }
 });
 await attempt('Inline periodic table shows neutral spectra and opens the selected comparison below',async()=>{
  await page.setViewportSize({width:1366,height:768});
  const {topic}=await hydrogenSeries('all');
  const {getElementEmissionLines}=await import(moduleUrl('element-spectra-data'));
  const section=topic.locator('.content-section').nth(3);
  const model=section.locator('#es-model'),table=model.locator('#es-periodic'),viewer=model.locator('#es-viewer');
  const tile=z=>table.locator('[data-es-z="'+z+'"]');
  const graph=viewer.locator('#es-spectrum .es-spectrum-area svg');
  assert.equal(await table.isVisible(),true);
  assert.equal(await viewer.isVisible(),false);
  assert.equal(await topic.locator('#es-open,#es-dialog,#es-stage').count(),0);
  assert.equal(await table.locator('[data-es-z]').count(),118);
  assert.equal(await table.locator('.es-symbol').count(),0);
  assert.match(await tile(11).getAttribute('title'),/natrium/i);
  assert.match(await tile(11).getAttribute('aria-label'),/natrium/i);
  for(const z of [1,11])assert.equal(await tile(z).locator('.es-swatch line').count(),getElementEmissionLines(z,'I').length);
  const tileGeometry=z=>tile(z).evaluate(el=>{
   const bounds=selector=>el.querySelector(selector).getBoundingClientRect();
   const tile=el.getBoundingClientRect(),swatch=bounds('.es-swatch'),plot=bounds('.es-swatch svg');
   const fill=getComputedStyle(el.querySelector('.es-swatch rect')).fill.match(/\d+/g).slice(0,3).map(Number);
   return {
    fillsTile:swatch.width>=tile.width-2.5&&swatch.height>=tile.height-2.5&&plot.width>=swatch.width-1&&plot.height>=swatch.height-1,
    dark:fill.every(channel=>channel<36)};
  });
  async function checkTiles(){
   for(const z of [1,11,118])assert.deepEqual(await tileGeometry(z),{fillsTile:true,dark:true});
  }
  await checkTiles();
  const tableBefore=await drawingBounds(model,['#es-periodic']);
  await tile(11).click();
  assert.equal(await viewer.isVisible(),true);
  assert.equal(await tile(11).getAttribute('aria-pressed'),'true');
  assert.match(await viewer.locator('#es-selected-title').innerText(),/natrium/i);
  assert.equal(await graph.locator('line').count(),getElementEmissionLines(11,'I').length);
  assert.deepEqual(await drawingBounds(model,['#es-periodic']),tableBefore,'Choosing an element keeps the table in place.');
  const [tableBounds,viewerBounds]=await drawingBounds(model,['#es-periodic','#es-viewer']);
  assert.ok(viewerBounds[1]>=tableBounds[1]+tableBounds[3]);
  await viewer.locator('#es-info-open').click();
  const source=section.locator('#es-info-dialog[open]');
  assert.match(await source.locator('#es-line-values').innerText(),/589[,.]\d+/);
  await page.keyboard.press('Escape');
  await source.waitFor({state:'hidden'});
  await viewer.locator('#es-info-open:focus').waitFor();
  assert.equal(await viewer.isVisible(),true,'Closing the source leaves the inline spectrum open.');
  await tile(11).press('End');
  await table.locator('[data-es-z="118"]:focus').waitFor();
  assert.match(await viewer.locator('#es-selected-title').innerText(),/natrium/i);
  await tile(118).press('Enter');
  assert.match(await viewer.locator('#es-status').innerText(),/ingen tabell/i);
  assert.equal(await graph.locator('line').count(),0);
  await tile(118).press('Home');
  await table.locator('[data-es-z="1"]:focus').waitFor();
  await tile(1).press('Space');
  assert.match(await viewer.locator('#es-selected-title').innerText(),/hydrogen/i);
  assert.equal(await graph.locator('line').count(),getElementEmissionLines(1,'I').length);
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   await checkTiles();
   const scroller=model.locator('.es-periodic-scroll');
   await tile(2).scrollIntoViewIfNeeded();
   assert.equal(await scroller.evaluate(el=>el.scrollWidth>el.clientWidth&&el.scrollLeft>0),true,'The last column is reachable by local scrolling at '+width+'px.');
   assert.equal(await topic.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,'Periodic table fits '+width+'px.');
   await tile(2).click();
   assert.match(await viewer.locator('#es-selected-title').innerText(),/helium/i);
  }
 });
 await attempt('Hydrogen lesson compares continuous, emission and absorption spectra',async()=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  try{
   await page.setViewportSize({width:1366,height:768});
   const {topic}=await hydrogenSeries('all');
   const model=topic.locator('.content-section').nth(4).locator('#sl-model'),overview=model.locator('#sl-overview');
   const detail=model.locator('#sl-absorption-detail'),toggle=model.locator('#sl-absorption-toggle');
   const darkExplanation=model.locator('#sl-dark-open');
   const gasButtons=model.locator('[data-spectra-gas]');
   const band=kind=>overview.locator('[data-spectra-case="'+kind+'"]');
   const wavelengths=kind=>band(kind).locator('[data-spectra-wavelength]').evaluateAll(marks=>marks.map(mark=>Number(mark.dataset.spectraWavelength.replace(',','.'))).sort((a,b)=>a-b));
   const scene=()=>drawingBounds(model,['#sl-overview','.sl-controls']);
   assert.equal(await model.getAttribute('data-gas'),'Ne');
   assert.deepEqual((await gasButtons.evaluateAll(buttons=>buttons.map(button=>button.dataset.spectraGas))).sort(),['H','He','N','Na','Ne','O']);
   for(const name of ['continuous','emission','absorption'])assert.equal(await band(name).count(),1);
   const phase=await overview.locator('[data-spectra-beam]').evaluateAll(beams=>beams.map(beam=>beam.outerHTML).join(''));
   const frame=await (await overview.elementHandle()).ownerFrame();
   await frame.waitForFunction(previous=>{
    const beams=[...document.querySelectorAll('#sl-overview [data-spectra-beam]')];
    return beams.length>0&&beams.map(beam=>beam.outerHTML).join('')!==previous;
   },phase);
   const baseline=await scene();
   const representative={H:[486.13615,656.28518],He:[587.56148],N:[575.25],Na:[588.995,589.5924],Ne:[585.24879],O:[777.194]};
   const glows=new Set();
   for(const [gas,expected] of Object.entries(representative)){
    const button=gasButtons.and(model.locator('[data-spectra-gas="'+gas+'"]'));
    await button.click();
    assert.equal(await model.getAttribute('data-gas'),gas);
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    assert.equal(await gasButtons.and(model.locator('[aria-pressed=true]')).count(),1);
    glows.add(await overview.locator('[data-spectra-glow]').getAttribute('fill'));
    const emission=await wavelengths('emission');
    assert.deepEqual(await wavelengths('absorption'),emission);
    for(const wavelength of expected)assert.ok(emission.some(actual=>Math.abs(actual-wavelength)<.05),`${gas} has a line at ${wavelength} nm.`);
    assert.deepEqual(await scene(),baseline);
   }
   assert.equal(glows.size,6);
   assert.equal(await detail.isVisible(),false);
   await toggle.click();
   assert.equal(await detail.locator('#sl-absorption-figure').isVisible(),true);
   assert.deepEqual(await scene(),baseline,'Opening the absorption figure leaves the comparison fixed.');
   await detail.locator('[data-spectrum-detail="incoming-photon"]').waitFor();
   await detail.locator('[data-spectrum-detail="reemitted-photon"]').waitFor();
   await darkExplanation.click();
   const dialog=topic.locator('#sl-dark-dialog[open]');
   await dialog.waitFor();
   assert.match(await dialog.locator('#sl-dark-figure').textContent(),/Lysstyrke over 0/);
   assert.deepEqual(await scene(),baseline,'Opening the dialog leaves the comparison fixed.');
   await page.keyboard.press('Escape');
   await dialog.waitFor({state:'hidden'});
   assert.equal(await darkExplanation.evaluate(el=>el.ownerDocument.activeElement===el),true);
   await toggle.click();
   assert.equal(await detail.isVisible(),false);
   assert.deepEqual(await scene(),baseline);
   for(const width of [320,390]){
    await page.setViewportSize({width,height:844});
    await toggle.click();
    const narrow=await scene();
    assert.equal(await model.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,'Spectra comparison fits '+width+'px.');
    await toggle.click();
    assert.deepEqual(await scene(),narrow);
   }
  }finally{await page.emulateMedia({reducedMotion:'reduce'});}
 });
 await attempt('Wave views share the original figure and controls',async()=>{
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(base+'/naturfag.html#waves/bolger/fagstoff');
  const wave=page.frameLocator('#waves-module-frame');
  const front=wave.locator('.wb-wave-stage');
  await front.waitFor();
  assert.equal(await front.locator('#wv-particles').isVisible(),true);
  assert.equal(await front.locator('#wv-spatial').isVisible(),false);
  await wave.locator('#wv-longitudinal').click();
  await front.locator('#wv-show-3d').click();
  assert.equal(await front.locator('#wv-particles').isVisible(),false);
  assert.equal(await front.locator('#wv-spatial').isVisible(),true);
  assert.equal(await wave.locator('#wv-longitudinal').getAttribute('aria-pressed'),'true');
  await front.locator('#wv-show-2d').click();
  assert.equal(await front.locator('#wv-particles').isVisible(),true);
 });
 await attempt('Coastal response controls appear next to the shore figure',async()=>{
  await page.goto(base+'/naturfag.html#waves/fenomener/fagstoff');
  const waves=page.frameLocator('#waves-module-frame');
  await waves.locator('#ex-open').click();
  await waves.locator('#ex-tab-coast').click();
  const panel=waves.locator('#ex-refraction-panel .model-panel');
  assert.equal(await panel.locator('#re-shore-question').isVisible(),true);
  assert.equal(await panel.locator('#re-car-controls').isVisible(),false);
  assert.doesNotMatch(await panel.locator('#re-readout').innerText(),/°/);
  await panel.locator('[name="re-frequency"][value="unchanged"]').check();
  await panel.locator('[name="re-wavelength"][value="down"]').check();
  assert.match(await panel.locator('#re-shore-feedback').innerText(),/Begge svarene stemmer/);
  await page.keyboard.press('Escape');
 });
 await attempt('Published spectrum and existing deep links',async()=>{
  const spectrum=data.find(t=>t.id==='em');
  await page.goto(url+'?legacy-link=1#em/oppgaver');
  await page.waitForURL(/\/naturfag(?:\.html)?#waves\/em\/oppgaver$/);
  const content=page.frameLocator('#waves-module-frame');
  await content.locator('.q-card').first().waitFor();
  assert.equal(await content.locator('.q-card').count(),spectrum.questions.length);
  for(const width of [320,390,1440]){
   await page.setViewportSize({width,height:844});
   await page.goto(base+'/naturfag.html#waves/em/fagstoff');
   await content.locator('.content-section').first().waitFor();
   assert.equal(await content.locator('main').evaluate(e=>e.scrollWidth>e.clientWidth+1),false,'published spectrum overflow');
   const white=content.locator('.content-section').nth(2);
   assert.equal(await white.getByRole('heading',{name:'Hvitt lys',exact:true}).isVisible(),true);
   assert.equal(await white.locator('#wl-model #wl-scene [data-wl-wave]').count(),7);
   const absorption=content.locator('.content-section').nth(3).locator('.abs-model');
   assert.equal(await absorption.locator('#abs-light').isVisible(),true);
   const absorptionWidth=(await absorption.boundingBox()).width;
   const diagramWidth=(await absorption.locator('#abs-figure').boundingBox()).width;
   assert.ok(absorptionWidth<=640&&diagramWidth<absorptionWidth);
   for(const [id,denominator] of [['wavelength','f'],['frequency','λ']]){
    const formula=content.locator('#ema-'+id+'-calculation');
    assert.equal(await formula.isVisible(),true);
    const fraction=formula.locator('.frac').first();
    assert.equal(await fraction.locator('.num').textContent(),'c');
    assert.equal(await fraction.locator('.den').textContent(),denominator);
    assert.ok(await formula.locator('.frac').count()>=2);
   }
   const energy=await content.locator('#ema-energy-calculation').textContent();
   assert.match(energy,/E\s*=\s*h\s*·?\s*f/);
   assert.match(energy,/6[,.]626.*10/);
  }
  const whiteModel=content.locator('#wl-model');
  const wave=whiteModel.locator('#wl-scene [data-wl-wave]').first();
  const pause=whiteModel.locator('.animation-toggle');
  assert.equal(await whiteModel.locator('#wl-scene [data-wl-prism]').count(),1);
  assert.equal(await whiteModel.locator('#wl-scene [data-wl-incoming]').count(),1);
  assert.equal(await whiteModel.locator('#wl-scene [data-wl-spectrum]').count(),1);
  assert.equal(await pause.getAttribute('aria-pressed'),'true','The white-light animation respects reduced motion.');
  await page.emulateMedia({reducedMotion:'no-preference'});
  try{
   const initial=await wave.getAttribute('d');
   const frame=await (await wave.elementHandle()).ownerFrame();
   await frame.waitForFunction(previous=>document.querySelector('#wl-scene [data-wl-wave]')?.getAttribute('d')!==previous,initial);
   await pause.click();
   assert.equal(await pause.getAttribute('aria-pressed'),'true');
   const stopped=await wave.getAttribute('d');
   const spectrumWave=await frame.locator('#ema-spectrum-wave path').first().getAttribute('d');
   await frame.waitForFunction(previous=>document.querySelector('#ema-spectrum-wave path')?.getAttribute('d')!==previous,spectrumWave);
   assert.equal(await wave.getAttribute('d'),stopped,'Pausing the prism freezes its waves only.');
  }finally{await page.emulateMedia({reducedMotion:'reduce'});}
  await content.locator('.abs-stage #abs-light').selectOption('blue');
  await content.locator('.abs-stage #abs-surface').selectOption('white');
  assert.match(await content.locator('#abs-readout').innerText(),/Reflektert:\s*bl/);
  const more=content.locator('details.ld-more');
  const duality=content.locator('section.content-section:has(details.ld-more)');
  assert.equal(await more.getAttribute('open'),null);
  const visibleLesson=await duality.innerText();
  assert.match(visibleLesson,/dobbeltspalte[^.]*bølgeegenskaper/i,'The visible lesson connects the two slits with wave behavior.');
  assert.match(visibleLesson,/fotoelektrisk[^.]*partikkelegenskaper/i,'The visible lesson connects the photoelectric effect with particle behavior.');
  await more.locator('summary').click();
  const photoScene=content.locator('#ld-pe-scene');
  const figure=await photoScene.boundingBox();
  const feedback=await content.locator('#ld-pe-result').boundingBox();
  for(const id of ['ld-pe-wavelength','ld-pe-intensity']){
   const slider=content.locator('#'+id);
   assert.equal(await slider.getAttribute('type'),'range');
   assert.ok(await slider.evaluate(el=>Boolean(el.labels?.length)),'Both sliders have an accessible label.');
   const bounds=await slider.boundingBox();
   assert.ok(bounds.y>=figure.y+figure.height-1,'Both settings are below the experiment.');
   assert.ok(feedback.y>=bounds.y+bounds.height-1,'The explanation follows both settings.');
  }
  const peWavelength=content.locator('#ld-pe-wavelength');
  const peIntensity=content.locator('#ld-pe-intensity');
  await peIntensity.press('Home');
  await peWavelength.press('Home');
  await peWavelength.press('ArrowRight');
  assert.equal(await peWavelength.inputValue(),'321','Keyboard input selects intermediate wavelengths.');
  assert.equal(await content.locator('#ld-pe-count').textContent(),'0');
  await peIntensity.press('End');
  const photoPause=duality.locator('.ld-pe-model .animation-toggle');
  if(await photoPause.getAttribute('aria-pressed')==='true')await photoPause.click();
  await content.locator('#ld-pe-count').filter({hasText:/[1-9]/}).waitFor();
  await peWavelength.press('End');
  assert.equal(await content.locator('#ld-pe-count').textContent(),'0');
  await content.locator('#ld-one').click();
  await content.locator('#ld-count').filter({hasText:/^1$/}).waitFor();
  await page.goto(base+'/naturfag.html#waves/em/begreper');
  await content.locator('.term').first().waitFor();
  assert.equal(await content.locator('.term').count(),spectrum.terms);
 });
 await attempt('EM question bank shows formulas and checks sorting and ionization',async()=>{
  await page.setViewportSize({width:1366,height:768});
  await page.goto(base+'/naturfag.html#waves/em/oppgaver');
  const content=page.frameLocator('#waves-module-frame');
  const card=id=>content.locator('.q-card[data-question="'+id+'"]');
  const emQuestions=data.find(topic=>topic.id==='em').questions;
  await card('em-03').waitFor();
  for(const [id,denominator,prefix,value] of [
   ['em-03','f',/Mega \(M\) betyr én million/, '3,00'],
   ['em-04','λ',/Nano \(n\) betyr én milliarddel/, '6,00']
  ]){
   const question=card(id);
   const formula=question.locator('.q-formula'),conversion=question.locator('.q-prefix');
   assert.equal(await formula.isVisible(),true);
   assert.equal(await formula.locator('.frac .num').textContent(),'c');
   assert.equal(await formula.locator('.frac .den').textContent(),denominator);
   assert.equal(await conversion.isVisible(),true);
   assert.match(await conversion.innerText(),prefix);
   await question.locator('input').fill(value);
   await question.getByRole('button',{name:'Sjekk',exact:true}).click();
   assert.equal(await question.locator('.feedback').innerText(),'Riktig!');
  }
  const sorting=card('em-15'),sorter=sorting.locator('[data-em-order]');
  const slots=sorter.locator('[data-em-order-slot]');
  const slot=i=>sorter.locator('[data-em-order-slot="'+i+'"]');
  const chip=key=>sorter.locator('[data-em-order-item="'+key+'"]');
  const check=sorter.locator('[data-em-order-check]'),reset=sorter.locator('[data-em-order-reset]');
  const status=sorter.locator('[data-em-order-status]'),mastery=sorting.locator('.q-status');
  const order=['radio','micro','infrared','visible','ultraviolet','xray','gamma'];
  const values=()=>slots.evaluateAll(elements=>elements.map(el=>el.dataset.emOrderValue));
  const place=async(key,index)=>{
   await chip(key).press('Enter');
   assert.equal(await slot(index).evaluate(el=>el.ownerDocument.activeElement===el),true);
   await slot(index).press('Enter');
  };
  assert.match(await sorting.locator('.q-prompt').innerText(),/lavest til høyest frekvens/i);
  assert.equal(await sorter.locator('[data-em-order-bank] [data-em-order-item]:visible').count(),7);
  await chip('micro').dragTo(slot(1));
  assert.equal(await slot(1).getAttribute('data-em-order-value'),'micro');
  await check.click();
  assert.match(await status.innerText(),/Plasser alle sju brikkene/i);
  assert.equal(await mastery.isVisible(),false);
  const mixed=['micro','radio',...order.slice(2)];
  for(let i=1;i<mixed.length;i++)await place(mixed[i],i+1);
  assert.deepEqual(await values(),mixed);
  await check.click();
  assert.match(await status.innerText(),/5 av 7 på rett plass/i);
  assert.equal(await mastery.isVisible(),false);
  assert.equal(await sorter.locator('[data-em-order-slot][data-result=wrong]').count(),2);
  await reset.click();
  assert.deepEqual(await values(),Array(7).fill(''));
  assert.equal(await sorter.locator('[data-em-order-item]:visible').count(),7);

  await page.setViewportSize({width:320,height:844});
  assert.equal(await content.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  await chip('radio').click();
  await slot(1).click();
  for(let i=1;i<order.length;i++)await place(order[i],i+1);
  assert.deepEqual(await values(),order);
  await check.click();
  assert.match(await status.innerText(),/Riktig!/);
  assert.equal(await mastery.isVisible(),true);
  const ionizing=emQuestions.find(question=>question.id==='em-16');
  assert.match(ionizing.choices[ionizing.correct],/elektron/i);
  await card('em-16').locator('[data-choice="'+ionizing.correct+'"]').click();
  assert.equal(await card('em-16').locator('.feedback').innerText(),'Riktig!');
  const travelTime=card('em-17'),hint=travelTime.locator('.q-hint');
  assert.equal(await hint.isVisible(),false);
  await travelTime.getByRole('button',{name:'Et hint',exact:true}).click();
  assert.equal(await hint.isVisible(),true);
  assert.equal(await hint.locator('.frac .num').textContent(),'strekning');
  assert.equal(await hint.locator('.frac .den').textContent(),'fart');
  await travelTime.locator('input').fill('500');
  await travelTime.getByRole('button',{name:'Sjekk',exact:true}).click();
  assert.equal(await travelTime.locator('.feedback').innerText(),'Riktig!');
  assert.match(await travelTime.locator('.solution .calc-lines').innerText(),/500\s*s/);
  assert.match(await travelTime.locator('.solution').innerText(),/8\s*min\s+20\s*s/);
  await page.reload();
  await sorter.waitFor();
  assert.equal(await mastery.isVisible(),false);
  assert.deepEqual(await values(),Array(7).fill(''));
  assert.equal(await card('em-16').locator('.q-choice[aria-pressed=true]').count(),0);
  assert.equal(await travelTime.locator('input').inputValue(),'');
 });
 await attempt('RGB triangle shows the three primary colors and grades submitted mixtures',async()=>{
  await page.setViewportSize({width:390,height:844});
  const content=await route('em','oppgaver');
  const rgb=content.locator('[data-question="em-19"]');
  const chart=rgb.locator('svg[data-cie-figure]');
  const channels=['red','green','blue'];
  const slider=channel=>rgb.locator(`[data-cie-rgb-channel="${channel}"]`);
  const check=rgb.locator('[data-cie-rgb-check]'),result=rgb.locator('[data-cie-rgb-score]');
  const targetMarker=rgb.locator('[data-cie-marker="target"]'),userMarker=rgb.locator('[data-cie-marker="user"]');
  const color=kind=>rgb.locator(`[data-cie-rgb-swatch="${kind}"]`).evaluate(swatch=>getComputedStyle(swatch).backgroundColor);
  async function setChannels(values){
   for(const [index,channel] of channels.entries())await slider(channel).fill(String(values[index]));
  }
  await chart.waitFor();
  assert.equal(await content.locator('[data-question="em-20"]').count(),0);
  assert.equal(await chart.locator('[data-cie-gamut]').isVisible(),true);
  assert.deepEqual((await chart.locator('[data-cie-primary]').allTextContents()).sort(),['B','G','R']);
  assert.equal(await chart.locator('[data-cie-spectral-locus],[data-cie-white-point],[data-cie-planck-locus]').count(),0);
  assert.notEqual(await color('target'),await color('user'));
  assert.equal(await targetMarker.isVisible(),true);
  assert.equal(await userMarker.isVisible(),false);
  assert.equal(await result.getAttribute('data-score'),null);
  await check.press('Enter');
  const initialScore=Number.parseInt(await result.getAttribute('data-score'),10);
  assert.ok(initialScore>=0&&initialScore<100);
  assert.equal(await userMarker.isVisible(),true);
  assert.equal(await rgb.locator('.q-status').isVisible(),false);
  await setChannels([64,160,240]);
  assert.equal(await color('target'),await color('user'));
  assert.equal(await result.getAttribute('data-score'),null);
  assert.equal(await userMarker.isVisible(),false);
  await check.click();
  assert.equal(await result.getAttribute('data-score'),'100');
  assert.equal(await rgb.locator('.q-status').isVisible(),true);
  await setChannels([0,0,0]);
  await check.click();
  assert.equal(await result.getAttribute('data-score'),'0');
  assert.equal(await userMarker.isVisible(),false);
  assert.equal(await rgb.locator('.q-status').isVisible(),false);
  await page.setViewportSize({width:320,height:844});
  assert.equal(await content.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
 });
 await attempt('Planck color diagram opens by the thermometer and follows temperature in the modal',async()=>{
  await page.setViewportSize({width:390,height:844});
  const content=await route('universet');
  const thermometer=content.locator('#ce-temperature'),launch=content.locator('#ce-bb-open-color');
  const dialog=content.locator('#ce-bb-color-dialog');
  const control=dialog.locator('#ce-bb-color-temperature');
  const chart=dialog.locator('[data-cie-figure="ce-bb-temperature-colors"]');
  const marker=chart.locator('[data-cie-marker="planck"]');
  const coordinates=point=>point.evaluate(el=>[Number(el.dataset.cieX),Number(el.dataset.cieY)]);
  await launch.waitFor();
  const sliderBox=await thermometer.boundingBox(),launcherBox=await launch.boundingBox();
  assert.ok(sliderBox&&launcherBox&&launcherBox.y>=sliderBox.y+sliderBox.height-1);
  await thermometer.fill(temperatureSliderPosition(288));
  await launch.press('Enter');
  await dialog.waitFor();
  assert.equal(await launch.getAttribute('aria-expanded'),'true');
  assert.equal(await control.inputValue(),temperatureSliderPosition(288));
  assert.equal(await dialog.locator('[data-ce-bb-color-dark]').isVisible(),true);
  assert.equal(await marker.isVisible(),false);
  assert.equal(await chart.locator('[data-cie-gamut]').isVisible(),true);
  assert.equal(await chart.locator('[data-cie-planck-locus]').isVisible(),true);
  assert.equal(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  const positions=[];
  for(const kelvin of [2500,5500,12000,15000,25000]){
   const position=temperatureSliderPosition(kelvin);
   await control.fill(position);
   assert.equal(await thermometer.inputValue(),position);
   assert.equal(await marker.isVisible(),true);
   positions.push(await coordinates(marker));
  }
  const separation=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  assert.ok(separation(positions[0],positions[1])>3*separation(positions[2],positions[3]));
  assert.ok(positions[0][0]>positions[1][0]&&positions[2][0]>positions[3][0]);
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  await content.locator('#ce-bb-open-color:focus').waitFor();
  assert.equal(await launch.getAttribute('aria-expanded'),'false');
  assert.equal(await thermometer.inputValue(),temperatureSliderPosition(25000));
  await content.locator('#ce-temperature-unit').click();
  await launch.click();
  await dialog.waitFor();
  assert.equal(await control.inputValue(),temperatureSliderPosition(25000));
  assert.match(await dialog.locator('#ce-bb-color-temperature-value').innerText(),/24\s*726,85\s*°C/);
  await dialog.locator('#ce-bb-close-color').click();
  await dialog.waitFor({state:'hidden'});
 });
 await attempt('Sky scattering dialog works on a phone and runs the sunset',async()=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'/naturfag#waves/em/fagstoff');
  const content=page.frameLocator('#waves-module-frame');
  const launcher=content.locator('#sky-open'),dialog=content.locator('#sky-dialog');
  await launcher.click();
  await content.locator('#sky-dialog[open]').waitFor();
  assert.equal(await launcher.getAttribute('aria-expanded'),'true');
  assert.equal(await dialog.evaluate(d=>d.scrollWidth>d.clientWidth+1),false,'Dialog fits the phone width.');
  const disc=content.locator('#sky-disc'),daylight=await disc.getAttribute('fill');
  await content.locator('#sky-elevation').press('Home');
  assert.equal(await content.locator('#sky-angle').innerText(),'0°');
  assert.notEqual(await disc.getAttribute('fill'),daylight);
  await content.locator('#sky-play').click();
  await content.locator('#sky-angle').filter({hasNotText:/^0°$/}).waitFor();
  await page.keyboard.press('Escape');
  await content.locator('#sky-dialog[open]').waitFor({state:'hidden'});
  await content.locator('#sky-open:focus').waitFor();
  assert.equal(await launcher.getAttribute('aria-expanded'),'false');
 });
 await attempt('Interference link opens two slits and the fixed pattern',async()=>{
  await page.setViewportSize({width:1440,height:1000});
  const hash='#waves/fenomener/fagstoff/to-spalter';
  await page.goto(base+'/naturfag#waves/em/fagstoff');
  const content=page.frameLocator('#waves-module-frame');
  await content.locator('.ld-more summary').click();
  const link=content.locator('.ld-interference-link');
  assert.equal(await link.getAttribute('href'),'/naturfag'+hash);
  await link.click();
  await page.waitForURL('**/naturfag'+hash);
  await content.locator('#wave-anchor-to-spalter:focus').waitFor();
  assert.ok(await content.locator('#df-two').isChecked());
  assert.ok(await content.locator('#df-show-pattern').isChecked());
  assert.match(await content.locator('#wv-diffraction').getAttribute('aria-label'),/Fast interferensmønster/);
  await page.reload();
  await content.locator('#wave-anchor-to-spalter:focus').waitFor();
  assert.ok(await content.locator('#df-two').isChecked());
  await page.goto(base+'/naturfag#waves/fenomener/fagstoff/interferens');
  await content.locator('#wave-anchor-interferens:focus').waitFor();
  assert.equal(await content.locator('#df-two').isChecked(),false);
 });
 await page.setViewportSize({width:1440,height:1000});await page.goto(url+'#oversikt');await page.screenshot({path:path.join(shots,'overview-desktop.png'),fullPage:true});
 await route('fenomener');await page.screenshot({path:path.join(shots,'phenomena-desktop.png'),fullPage:true});
 await route('radioaktivitet');await page.screenshot({path:path.join(shots,'radioactivity-desktop.png'),fullPage:true});
 await inDarkWaves(await route('universet'),()=>page.screenshot({path:path.join(shots,'universe-dark.png'),fullPage:true}));
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/naturfag.html#waves/em/fagstoff');await page.frameLocator('#waves-module-frame').locator('.content-section').first().waitFor();await page.screenshot({path:path.join(shots,'em-mobile.png'),fullPage:true});
 if(errors.length)failures.push('Browser errors: '+errors.join('\n'));
 const report={topics:data.map(t=>({id:t.id,questions:t.questions.length,sections:t.sections,terms:t.terms})),totalQuestions:data.reduce((sum,topic)=>sum+topic.questions.length,0),passed:coverage.length,failures,warnings,shots};
 fs.writeFileSync(path.join(shots,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(failures.length)process.exitCode=1;
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
