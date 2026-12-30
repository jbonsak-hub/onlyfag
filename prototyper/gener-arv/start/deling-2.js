import {load,picture,label,chip,pointer,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,tube,near,alpha,ink,ball,mix,light,dark,shuffled,pick,mother,father,drawCell,nb,chromatid,roundRect,arrow} from '../kit/paint.js?v=20261230-ga1';
import {on} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {Division} from '../kit/division.js?v=20261230-ga1';

// ---------- 4. Meiosis ----------
export const meiosis={id:'meiose',nav:'Meiose',title:'Halvparten til barnet',mount(ctx) {
  const {stage}=ctx,cell=new Division({kind:'meiose'});load(stage,'egg','sperm');let k=-1,mode='sum',bar,layer,task,guess=null,flipped=false,t=0;
  ctx.describe('En sædcelle er på vei mot en eggcelle.');
  ctx.say('<p>Kroppscellene dine har 46 kromosomer. Når en eggcelle og en sædcelle smelter sammen, legges kromosomene deres sammen.</p>');
  ctx.task('Barnet skal også ha 46. Hvor mange kromosomer må eggcellen og sædcellen ha hver?',{choices:['23','46','92'],correct:0,row:true,wrong:i=>{guess=[23,46,92][i];stage.wake();return i===1?'46 + 46 = 92. Da ville tallet doblet seg for hver generasjon.':'Da ville barnet fått 184.';},
    onRight(){guess=23;ctx.explain('<p>Derfor trengs en egen slags celledeling som halverer antallet. Den heter <strong>meiose</strong> og skjer bare i eggstokker og testikler.</p>');on(ctx.controls('<div class="g-row"><button type="button" data-go>Se hvordan</button></div>'),'[data-go]',begin);stage.wake();}});
  function begin() {
    mode='cell';ctx.clear('controls','task','learn');ctx.heading('Først legger parene seg sammen');cell.set('kopi');
    ctx.say('<p>Denne cellen har to par kromosomer. Rødt er fra mor, blått er fra far. DNA er allerede kopiert.</p>');ctx.describe('En celle med to par kopierte kromosomer.');next('Finn partneren',pairUp);
  }
  const next=(text,run)=>{bar?.remove();bar=ctx.over(`<button type="button" data-next>${text}</button>`,'r2-bottom r2-stagebuttons');on(bar,'[data-next]',()=>{bar.remove();bar=null;run();stage.wake();});};
  const frame=(w,h)=>{const wide=Math.max(1,...cell.cells.filter(q=>q.to.seen).map(q=>Math.abs(q.to.x)+q.to.r)),tall=Math.max(1,...cell.cells.filter(q=>q.to.seen).map(q=>Math.abs(q.to.y)+q.to.r));return {x:w/2,y:h*.485,R:Math.min(w*.47/wide,h*.44/tall,h*.42)};};
  const pairRect=(p,w,h)=>{const {x,y,R}=frame(w,h),a=cell.of(p,0,0).to,q=cell.pairs[p]*R*.62;return [x-R*.36,y+a.y*R-q/2,R*.72,q];};
  function pairUp() {
    cell.set('par');ctx.say('<p>Det røde og det blå kromosomet i hvert par legger seg inntil hverandre. De har de samme genene på de samme plassene.</p>');
    task=ctx.task('Trykk på hvert par og se hva som skjer.');
    layer=spots(ctx,[0,1].map(p=>({id:String(p),label:`Par ${p+1}`,rect:(w,h)=>pairRect(p,w,h)})),id=>{
      if (!cell.cross(Number(id))) return;stage.wake();
      if (cell.crossed.every(Boolean)) {layer.end();layer=null;task.complete('Kromosomene har byttet biter.');ctx.heading('De bytter biter');ctx.explain('<p>Dette kalles <strong>overkrysning</strong>. Nå finnes det kromosomer med gener fra både mor og far på samme tråd. Ingen har hatt akkurat disse før.</p>');next('Still dem opp',lineUp);}
    });
  }
  function lineUp() {
    cell.set('parlinje');ctx.heading('Hvem havner på hvilken side?');ctx.clear('task','learn');ctx.say('<p>Parene stiller seg på linje. Om det røde eller det blå peker mot venstre, er helt tilfeldig for hvert par.</p>');
    task=ctx.task('Snu et par ved å trykke på det.');
    layer=spots(ctx,[0,1].map(p=>({id:String(p),label:`Snu par ${p+1}`,rect:(w,h)=>pairRect(p,w,h)})),id=>{const p=Number(id);cell.flips[p]=!cell.flips[p];cell.set('parlinje');stage.wake();if (!task.done) {task.complete('Snu gjerne flere ganger. Alle måtene gir ulike celler.');next('Første deling',first);}});
  }
  function first() {
    layer.end();layer=null;cell.set('del1');ctx.heading('Første deling');ctx.clear('task');ctx.say('<p>Ett kromosom fra hvert par går til hver side. Nå er antallet halvert: to i hver celle, ikke fire. Hvert kromosom har fortsatt to halvdeler.</p>');next('Andre deling',second);
  }
  function second() {
    cell.set('linje2');ctx.heading('Andre deling');ctx.say('<p>Så deler begge cellene seg én gang til. Denne gangen skilles de to halvdelene, slik som i mitosen.</p>');setTimeout(()=>{if (mode!=='cell') return;cell.set('fire');stage.wake();ask();},stage.reduced?0:1900);
  }
  function ask() {
    ctx.heading('Fire celler');ctx.describe('Fire små celler med to kromosomer hver. Fargemønsteret er ulikt i alle fire.');
    ctx.task('Sammenlikn de fire cellene. Hva er riktig?',{choices:['Alle er like','To og to er like','Alle er ulike'],correct:2,wrong:'Se på de blandede kromosomene. Finner du to celler med samme mønster?',onRight(){ctx.explain('<p>Hver celle har én av hver type kromosom, og alle er ulike. I en mann blir de fire til sædceller. I en kvinne blir én av dem en stor eggcelle.</p>');ctx.finish();}});
  }
  return {
    leave(){mode='gone';layer?.end();},resize:(w,h)=>layer?.place(w,h),
    step(dt){if (!stage.reduced) t+=dt;cell.step(stage.reduced?9:dt,2.4);},
    draw(c,w,h) {
      backdrop(c,w,h,mode==='sum'?'#4a2440':'#123a4a');
      if (mode==='sum') {
        const small=w<520,s=Math.min(w*.34,h*.5),y=h*.44,ex=w*.29,num=guess;
        picture(c,'egg',ex,y,s);picture(c,'sperm',w*.735+Math.sin(t*2)*5,y+Math.sin(t*6)*3,Math.min(w*.4,s*1.25),{});
        const size=small?26:42;label(c,num?String(num):'?',ex,y+s*.5+size*.85,{size,weight:800,color:'#ffc3b0'});label(c,'+',w*.52,y+s*.5+size*.85,{size,weight:700});label(c,num?String(num):'?',w*.735,y+s*.5+size*.85,{size,weight:800,color:'#b9dcff'});
        label(c,`= ${num?num*2:'46'} i barnet`,w/2,y+s*.5+size*1.95,{size:size*.62,weight:750,color:num===23?'#b9f2d8':num?'#ff9d94':ink});return;
      }
      const {x,y,R}=frame(w,h);cell.view??=[x,y,R];cell.view=cell.view.map((v,i)=>near(v,[x,y,R][i],stage.reduced?9:.016,3.2));
      cell.draw(c,...cell.view,{color:'#4f8fa8'});
      if (cell.phase==='par') for (const p of [0,1]) if (!cell.crossed[p]) {const a=cell.of(p,0,1),k=.5+.5*Math.sin(t*4);glow(c,cell.view[0],cell.view[1]+a.y*cell.view[2]+cell.pairs[p]*cell.view[2]*.13,R*.16,'#ffe08a',.35+.35*k);}
    }
  };
}};

// ---------- 5. More combinations than people ----------
export const shuffle={id:'tilfeldig',nav:'Tilfeldig',title:'Hvorfor er søsken ulike?',mount(ctx) {
  const {stage}=ctx;let n=2,drawn=[],mode='count',t=0,task,seen=new Set(),now=null,since=9;
  ctx.describe('Kolonner av røde og blå kromosomer viser hvilke kombinasjoner som er mulige.');
  ctx.say('<p>Fra hvert par får kjønnscellen enten det <span style="color:#d9604c;font-weight:750">røde</span> eller det <span style="color:var(--blue);font-weight:750">blå</span> kromosomet. Med to par er det fire muligheter.</p>');
  const box=ctx.controls('<label class="w2-range"><span>Antall kromosompar: <output>2</output></span><input type="range" min="1" max="6" value="2" aria-label="Antall kromosompar"></label>'),input=box.querySelector('input');
  task=ctx.task('Hvor mange muligheter er det med fem par? Prøv deg fram.',{choices:['10','25','32'],correct:2,row:true,wrong:i=>i?'Det er ikke 5 · 5. Hva skjer med tallet hver gang du legger til ett par?':'Se på tallet når du drar i glideren: 2, 4, 8 …',onRight(){
    n=5;input.value=5;box.querySelector('output').textContent=5;ctx.explain('<p>Hvert nytt par dobler antallet: 2 · 2 · 2 · 2 · 2 = 32. Du har 23 par.</p>');on(ctx.controls('<div class="g-row"><button type="button" data-go>Bruk alle 23 parene</button></div>'),'[data-go]',real);stage.wake();}});
  input.addEventListener('input',()=>{n=Number(input.value);box.querySelector('output').textContent=n;stage.wake();});
  function real() {
    mode='real';ctx.clear('task','learn');ctx.heading('23 par');ctx.say('<p>Hver strek er et kromosom. Trekk kjønnsceller, og se om du får to like.</p>');ctx.describe('Hver rad er én kjønnscelle med 23 røde eller blå streker.');
    task=ctx.task('Trekk minst fem kjønnsceller.');on(ctx.controls('<div class="g-row"><button type="button" data-draw>Trekk en kjønnscelle</button></div>'),'[data-draw]',draw);draw();
  }
  function draw() {
    since=0;drawn.unshift(Array.from({length:23},()=>Math.random()<.5));drawn=drawn.slice(0,9);seen.add(drawn[0].join());stage.wake();
    if (seen.size===5) {task.complete('Alle er ulike.');ctx.task('Hvor mange ulike kjønnsceller kan ett menneske lage, uten å regne med overkrysning?',{slot:'extra',choices:['529','Omtrent 47 000','Over 8 millioner'],correct:2,wrong:'Start med 2, og doble 22 ganger.',
      onRight(){ctx.explain('<p>2²³ er omtrent 8,4 millioner. Det gjelder begge foreldrene. Med overkrysning er antallet nesten uten grense. Derfor er søsken ulike, men aldri helt ulike.</p>');ctx.finish();}});}
  }
  return {
    step(dt){if (!stage.reduced) t+=dt;since+=dt*(stage.reduced?9:1);},
    draw(c,w,h) {
      backdrop(c,w,h,'#33265e');const small=w<520;
      if (mode==='count') {
        const total=2**n,cols=Math.ceil(Math.sqrt(total*w/h*.75)),rows=Math.ceil(total/cols),cw=(w-24)/cols,ch=(h*.83)/rows,s=Math.min(cw/(n*.42+.9),ch/2.1),len=Math.min(s*1.5,h*.32),wd=Math.min(s*.26,w*.028);
        for (let i=0;i<total;i++) {const x=12+(i%cols+.5)*cw+((Math.floor(i/cols)===rows-1&&total%cols)?(cols-total%cols)*cw/2:0),y=h*.03+(Math.floor(i/cols)+.5)*ch;c.fillStyle='#ffffff0f';roundRect(c,x-cw*.45,y-ch*.44,cw*.9,ch*.88,Math.min(14,ch*.2));c.fill();for (let k=0;k<n;k++) chromatid(c,x+(k-(n-1)/2)*wd*1.75,y,len*(1-.09*k),wd,{parts:[[0,1,i>>k&1?father:mother]]});}
        label(c,`${nb(total)} muligheter`,w/2,h*.935,{size:small?16:21,weight:750});return;
      }
      const row=h/(small?9.6:9.4),bw=(w-(small?20:60))/23;
      drawn.forEach((list,j)=>{const slide=j===0?1-easeOut(since*2):0,y=row*(j+.75)-slide*row-(since<.5?row*(1-easeOut(since*2))*(j?1:0):0);c.save();c.globalAlpha=j===0?1-slide:lerp(.95,.4,j/8);
        list.forEach((blue,i)=>{const tall=row*.76*lerp(1,.42,i/22);chromatid(c,(small?10:30)+(i+.5)*bw,y,tall,Math.min(bw*.44,row*.17),{parts:[[0,1,blue?father:mother]]});});c.restore();});
    }
  };
}};

// ---------- 6. The egg and the sperm cell ----------
export const fertilise={id:'befruktning',nav:'Befruktning',title:'En ny celle med 46 kromosomer',mount(ctx) {
  const {stage}=ctx;load(stage,'egg','sperm');let mode='wait',racers=[],t=0,since=0,sex='',tally={X:0,Y:0},task,first=true,winner=null,quick=0;
  ctx.describe('En stor eggcelle med mange små sædceller på vei mot den.');
  ctx.say('<p>Eggcellen er den største cellen i kroppen, så vidt synlig for øyet. Sædcellene er blant de minste. Bare én av dem slipper inn.</p>');
  const place=(w,h)=>[w*.66,h*.5,Math.min(w*.42,h*.66)];
  const start=()=>{const list=shuffled([...'XXXXXXXYYYYYYY']);racers=list.map((kind,i)=>({kind,d:1.5+Math.random()*.9,a:Math.PI+(i/(list.length-1)-.5)*1.9,p:Math.random()*6,v:.24+Math.random()*.07}));winner=null;mode='swim';since=0;stage.wake();};
  task=ctx.task('Eggcellen har alltid et X-kromosom. Sædcellen har enten X eller Y. Slipp dem løs, og se hva barnet får.');
  on(ctx.controls('<div class="g-row"><button type="button" data-go>Slipp sædcellene</button></div>'),'[data-go]',()=>{if (mode==='swim') return;ctx.clear('learn');start();});
  function landed() {
    sex=winner.kind;tally[sex]++;mode='done';since=0;
    if (first) {first=false;task.complete(sex==='X'?'X fra mor og X fra far. Det blir en jente.':'X fra mor og Y fra far. Det blir en gutt.');ctx.explain('<p>Den befruktede eggcellen har 23 + 23 = 46 kromosomer. Så deler den seg ved mitose, igjen og igjen. Alle cellene i kroppen din kommer fra den.</p>');
      ctx.clear('text');ctx.task('Hvem sin celle avgjør om det blir gutt eller jente?',{slot:'extra',choices:['Mors eggcelle','Fars sædcelle','Begge like mye'],correct:1,wrong:'Eggcellen har alltid X. Hvilken celle kan ha noe annet?',
        onRight(){ctx.explain('<p>Halvparten av sædcellene har X og halvparten har Y. Derfor fødes det omtrent like mange gutter og jenter.</p>');ctx.finish();
          ctx.controls('<div class="g-row"><button type="button" class="secondary" data-many>100 fødsler til</button></div>').addEventListener('click',event=>{if (event.target.closest('[data-many]')) {for (let i=0;i<100;i++) tally[Math.random()<.5?'X':'Y']++;stage.wake();}});}});}
  }
  return {
    step(dt){if (!stage.reduced) t+=dt;since+=dt;if (mode==='swim') {for (const s of racers) {if (winner) {s.d+=s===winner?-dt*.5:dt*.12;continue;}s.d-=dt*s.v*(stage.reduced?9:1);if (s.d<=1.02) winner=s;}if (winner&&winner.d<.35) landed();}},
    draw(c,w,h) {
      backdrop(c,w,h,'#4a2038');const [x,y,s]=place(w,h),small=w<520;
      const pass=inside=>{for (const q of racers) {if ((q===winner)!==inside) continue;const r=q.d*s*.5,a=q.a+Math.sin(t*3+q.p)*.02,px=x+Math.cos(a)*r-Math.cos(a)*-s*.17*0,py=y+Math.sin(a)*r,len=s*.36,fade=q===winner?clamp((q.d-.4)*3):winner?clamp(1.6-q.d*.5):1;c.save();c.translate(px+Math.cos(a)*len*.45,py+Math.sin(a)*len*.45);c.rotate(a+Math.sin(t*9+q.p)*.05);c.globalAlpha*=fade;picture(c,'sperm',0,0,len,{});c.restore();if (!small||q===winner) label(c,q.kind,px+Math.cos(a)*len*.05,py+Math.sin(a)*len*.05,{size:s*.052,weight:800,color:'#0d2a45',halo:false,alpha:fade});}};
      pass(false);picture(c,'egg',x,y,s,{angle:Math.sin(t*.15)*.03});pass(true);
      if (mode==='wait') for (let i=0;i<9;i++) {const a=(i-4)*.25,px=w*(.1+.045*Math.abs(i-4)*.4)+Math.sin(t+i)*6,py=h*(.12+i*.095);picture(c,'sperm',px,py,s*.36,{angle:Math.PI+Math.sin(t*5+i)*.04-a*.12});}
      glow(c,x,y,s*.2,mode==='done'?'#ffe9a8':'#ffd2c2',.4);
      const size=Math.max(17,s*.1),go=mode==='done'?easeOut(since*1.6):0;
      label(c,'X',x-(go?size*.8*go:0),y,{size:size*1.5,weight:800,color:'#ffd0dc'});if (go) label(c,sex,x+size*.8*go,y,{size:size*1.5*go,weight:800,color:sex==='X'?'#ffd0dc':'#a9d6ff'});
      if (tally.X+tally.Y>1) {const n=tally.X+tally.Y,bw=small?w*.5:w*.3,bx=small?12:26,by=h-(small?20:34);c.fillStyle='#ff9db6';roundRect(c,bx,by,bw*tally.X/n,small?9:13,4);c.fill();c.fillStyle='#7fb8ff';roundRect(c,bx+bw*tally.X/n,by,bw*tally.Y/n,small?9:13,4);c.fill();label(c,`${tally.X} jenter`,bx,by-11,{size:small?12:14,weight:700,align:'left',color:'#ffc0d0'});label(c,`${tally.Y} gutter`,bx+bw,by-11,{size:small?12:14,weight:700,align:'right',color:'#b5d6ff'});}
    }
  };
}};

// ---------- 7. Practice: which division, how many chromosomes ----------
const species=[['menneske',46],['katt',38],['hund',78],['hest',64],['ert',14],['løk',16],['bananflue',8],['potet',48],['tomat',24],['laks',58]];
export const divisionPractice={id:'mitose-eller-meiose',nav:'Øv',title:'Mitose eller meiose?',mount(ctx) {
  const {stage}=ctx;let q,task,solved=0,t=0,last='';
  ctx.describe('Tegning av en celle som deler seg.');
  // A small picture of the cells before and after.
  const makers=[
    ()=>{const m=Math.random()<.5,n=pick([1,2]);return {show:m?'four':'two',n,ask:'Hvilken celledeling viser figuren?',choices:['Mitose','Meiose'],correct:m?1:0,wrong:m?'Tell cellene til høyre, og se om de er like.':'De nye cellene er like den første. Hvilken deling gir like celler?',done:m?'Meiose: fire celler med halvparten av kromosomene.':'Mitose: to celler med de samme kromosomene.'};},
    ()=>{const [name,n]=pick(species.filter(s=>s[0]!==last));last=name;return {show:'sum',a:n,b:'?',kind:'mitose',name,ask:`En kroppscelle hos ${name} har ${n} kromosomer. Hvor mange får hver av de nye cellene etter <strong>mitose</strong>?`,choices:shuffled([n,n/2,n*2]),right:n,wrong:'Etter mitose er de nye cellene like den gamle.',done:`Mitose gir like celler: ${n} kromosomer.`};},
    ()=>{const [name,n]=pick(species.filter(s=>s[0]!==last));last=name;return {show:'sum',a:n,b:'?',kind:'meiose',name,ask:`En kroppscelle hos ${name} har ${n} kromosomer. Hvor mange får hver kjønnscelle etter <strong>meiose</strong>?`,choices:shuffled([n,n/2,n*2]),right:n/2,wrong:'Kjønnscellene skal ha halvparten, så barnet får riktig antall.',done:`Meiose halverer antallet: ${n/2} kromosomer.`};},
    ()=>{const [name,n]=pick(species.filter(s=>s[0]!==last));last=name;return {show:'sum',a:'?',b:n/2,kind:'meiose',name,ask:`En kjønnscelle hos ${name} har ${n/2} kromosomer. Hvor mange har en vanlig kroppscelle?`,choices:shuffled([n,n/2,n*2]),right:n,wrong:'Kroppscellen fikk ett sett fra mor og ett fra far.',done:`${n/2} + ${n/2} = ${n} kromosomer.`};},
    ()=>{const [text,m,done]=pick([['Huden din fornyes hele tida.',0,'Nye hudceller skal være like de gamle: mitose.'],['Det lages sædceller i testiklene.',1,'Sædceller skal ha halvparten av kromosomene: meiose.'],['Et brukket bein gror.',0,'Nye beinceller skal være like de gamle: mitose.'],['En eggcelle dannes i eggstokken.',1,'Eggceller skal ha halvparten av kromosomene: meiose.'],['En befruktet eggcelle vokser til et foster.',0,'Alle cellene i fosteret skal ha det samme DNA-et: mitose.'],['En plante vokser seg høyere.',0,'Vekst skjer ved mitose.']].filter(x=>x[0]!==last));last=text;return {show:'word',text,ask:`${text} Hvilken celledeling er det?`,choices:['Mitose','Meiose'],correct:m,wrong:m?'Skal cellene ha alle kromosomene, eller halvparten?':'Skal de nye cellene være like de gamle?',done};}
  ];
  let bag=[];
  function next() {
    if (!bag.length) bag=shuffled(makers);q=bag.pop()();const correct=q.correct??q.choices.indexOf(q.right);ctx.clear('controls','extra','learn');
    task=ctx.task(q.ask,{choices:q.choices.map(String),correct,row:true,wrong:()=>q.wrong,onRight(){
      q.solved=true;solved++;ctx.explain(`<p>${q.done}</p>`);on(ctx.controls('<div class="g-row"><button type="button" data-next>Ny oppgave</button></div>'),'[data-next]',next);if (solved>=4) ctx.finish();stage.wake();}});stage.wake();
  }
  const set=(c,x,y,r,list)=>{list.forEach(([len,parts],i)=>{const n=list.length,cols=Math.min(n,4);chromatid(c,x+(i%cols-(cols-1)/2)*r*.34,y+(n>4?(Math.floor(i/4)-.5)*r*.7:0),r*len*(n>4?.6:1),r*.15,{parts,angle:(i%2?.12:-.1)});});};
  const M=[[0,1,mother]],F=[[0,1,father]],MF=[[0,.62,mother],[.62,1,father]],FM=[[0,.62,father],[.62,1,mother]];
  next();
  return {
    step(dt){if (!stage.reduced) t+=dt;},
    draw(c,w,h) {
      backdrop(c,w,h,'#123a4a');const small=w<520,R=Math.min(w*.145,h*.25),y=h*.5,x1=w*.2,x2=w*.76;
      const kind=q.show,start=kind==='sum'||kind==='word'?null:q.n===2?[[.95,M],[.95,F],[.62,M],[.62,F]]:[[.95,M],[.95,F]];
      const cell=(x,yy,r,list,text,color)=>{drawCell(c,x,yy,r,{color:color??'#4aa3a0',nucleus:1,wobble:.015,time:t+x});if (list) set(c,x,yy,r*.62,list);if (text!==undefined) label(c,String(text),x,yy+1,{size:r*.5,weight:800});};
      if (kind==='word') {const m=q.solved?q.correct:null;cell(w/2,y,R*1.3,null);if (m===null) label(c,'?',w/2,y+2,{size:R*.8,weight:800,color:'#ffe08a'});else label(c,m?'meiose':'mitose',w/2,y+2,{size:R*.36,weight:800,color:'#b9f2d8'});return;}
      const color=kind==='two'||q.kind==='mitose'?'#4aa3a0':'#4aa3a0';
      cell(x1,y,R*1.12,start,kind==='sum'?(q.a==='?'&&q.solved?q.right:q.a):undefined);arrow(c,x1+R*1.4,y,x2-R*(kind==='two'||q.kind==='mitose'?1.2:1.75),y,{color:'#9fc2cf',width:4,head:14});
      const four=kind==='four'||q.kind==='meiose',r=four?R*.72:R*.92,spots4=four?[[-.85,-.85],[.85,-.85],[-.85,.85],[.85,.85]]:[[0,-1.08],[0,1.08]];
      const packs=kind==='four'?(q.n===2?[[[.95,M],[.62,F]],[[.95,MF],[.62,FM]],[[.95,F],[.62,M]],[[.95,FM],[.62,MF]]]:[[[.95,M]],[[.95,MF]],[[.95,FM]],[[.95,F]]]):[start,start];
      spots4.forEach(([dx,dy],i)=>cell(x2+dx*r*1.24,y+dy*(four?r*1.24:r),r,kind==='sum'?null:packs[i],kind==='sum'?(q.b==='?'&&q.solved?q.right:q.b):undefined));
      if (q.name) label(c,q.name,x1,y-R*1.45,{size:small?14:18,weight:700});
    }
  };
}};
