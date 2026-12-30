import {load,picture,has,art,label,chip,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,tube,near,alpha,ink,muted,ball,mix,light,dark,shuffled,pick,nb,roundRect,arrow,mother,father,pointer,chromatid} from '../kit/paint.js?v=20261230-ga1';
import {on} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {carry} from '../kit/carry.js?v=20261230-ga1';
import {sorting} from '../kit/sort.js?v=20261230-ga1';
import {drawFamily,test,show} from '../kit/family.js?v=20261230-ga1';
import {pod,peaArt} from '../kit/peas.js?v=20261230-ga1';

// ---------- 7. The rabbit that gets dark where it is cold ----------
const cold=[[.1,.1,.16],[.17,.18,.13],[.02,.42,.13],[.18,.97,.13],[.27,.97,.1],[.5,.96,.12],[.68,.96,.17],[.98,.6,.09]];
// Both pictures are drawn once and kept until the size or the ice pack changes.
const coats={};
function coat(name,W,H,key,paint) {
  const q=coats[name]??={canvas:document.createElement('canvas')},id=[W,H,key].join();
  if (q.id!==id) {
    q.id=id;q.canvas.width=W;q.canvas.height=H;const m=q.canvas.getContext('2d');
    paint(m,(px,py,r,a=1,color='0,0,0')=>{const g=m.createRadialGradient(px*W,py*H,0,px*W,py*H,r*W);g.addColorStop(0,`rgba(${color},${a})`);g.addColorStop(.62,`rgba(${color},${a*.85})`);g.addColorStop(1,`rgba(${color},0)`);m.fillStyle=g;m.fillRect(0,0,W,H);});
  }
  return q.canvas;
}
// The dark coat only where the skin is cold. extra is a place with an ice pack.
export function himalayan(c,x,y,s,{extra=null,grow=0,heat=0}={}) {
  const h=s*479/453,k=Math.min(2,Math.max(1,devicePixelRatio||1)),W=Math.ceil(s*k),H=Math.ceil(h*k);picture(c,'rabbit',x,y,s);if (!has('rabbit-dark')||!has('rabbit')) return;
  const put=(canvas,a)=>{c.save();c.globalAlpha*=a;c.drawImage(canvas,x-s/2,y-h/2,s,h);c.restore();};
  if (heat<1) put(coat('dark',W,H,extra?[...extra,Math.round(grow*40)]:'',(m,blob)=>{for (const b of cold) blob(...b);if (extra) blob(extra[0],extra[1],.17,Math.round(grow*40)/40);m.globalCompositeOperation='source-in';m.drawImage(art('rabbit-dark'),0,0,W,H);}),1-heat);
  if (heat>0) put(coat('heat',W,H,extra?[...extra]:'',(m,blob)=>{m.fillStyle='#ff7a2e';m.fillRect(0,0,W,H);blob(.55,.5,.4,1,'255,214,92');blob(.2,.36,.14,1,'255,196,80');for (const b of cold) blob(b[0],b[1],b[2]*1.15,1,'70,90,230');if (extra) blob(extra[0],extra[1],.19,1,'70,90,230');m.globalCompositeOperation='destination-in';m.drawImage(art('rabbit'),0,0,W,H);}),heat*.93);
}
const ice=(c,x,y,r)=>{c.save();c.shadowColor='#6fc4ff';c.shadowBlur=18;roundRect(c,x-r,y-r*.62,2*r,r*1.24,r*.3);const g=c.createLinearGradient(0,y-r*.6,0,y+r*.6);g.addColorStop(0,'#d9f3ff');g.addColorStop(1,'#6fb8ea');c.fillStyle=g;c.fill();c.shadowBlur=0;c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();label(c,'❄',x,y+1,{size:r*.95,color:'#1f6fae',halo:false});c.restore();};
export const rabbit={id:'kaninen',nav:'Kaninen',title:'Når kulde bestemmer fargen',mount(ctx) {
  const {stage}=ctx;load(stage,'rabbit','rabbit-dark');let heat=0,goal=0,t=0,mode='look',at=null,grow=0,pack=0,layer,task,sorter;
  const box=(w,h)=>{const s=Math.min(w*.72,h*.86*453/479);return [w/2,h*.5,s,s*479/453];};
  ctx.describe('En hvit kanin med mørke ører, nese, føtter og hale.');
  ctx.say('<p>Himalayakaninen er hvit med mørk nese, ører, føtter og hale. Alle hårene har de samme genene. Hvorfor er de ikke like mørke overalt?</p>');
  const sw=ctx.controls('<div class="g-row"><button type="button" class="secondary" data-heat aria-pressed="false">Varmekamera</button></div>');
  on(sw,'[data-heat]',b=>{goal=goal?0:1;b.setAttribute('aria-pressed',String(!!goal));ctx.describe(goal?'Varmebildet viser kroppen i gult og oransje. Ører, nese, føtter og hale er blå, altså kalde.':'En hvit kanin med mørke ører, nese, føtter og hale.');stage.wake();});
  task=ctx.task('Hva har de mørke delene til felles? Bruk varmekameraet.',{choices:['De er varmest','De er kaldest','De er eldst'],correct:1,row:true,wrong:'Slå på varmekameraet. Gult er varmt, og blått er kaldt.',onRight(){
    ctx.explain('<p>Genet gir et enzym som lager mørkt fargestoff. Enzymet virker bare når huden er kaldere enn omtrent 35 grader.</p>');on(ctx.controls('<div class="g-row"><button type="button" data-go>Gjør et forsøk</button></div>'),'[data-go]',trial);}});
  function trial() {
    mode='trial';goal=0;ctx.clear('controls','task','learn');ctx.say('<p>Du kan barbere bort litt pels og legge på en ispose mens den nye pelsen vokser ut.</p>');
    task=ctx.task('Lag en mørk flekk på ryggen. Trykk der isposen skal ligge.');
    layer=spots(ctx,[['rygg',[.58,.42],.17],['bak',[.8,.6],.15],['side',[.5,.68],.15],['bryst',[.2,.62],.13]].map(([id,p,r])=>({id,round:true,label:{rygg:'Ryggen',bak:'Bakparten',side:'Siden',bryst:'Brystet'}[id],rect:(w,h)=>{const [x,y,s,q]=box(w,h);return [x-s/2+p[0]*s-r*s,y-q/2+p[1]*q-r*s,2*r*s,2*r*s];}})),id=>{
      at={rygg:[.58,.42],bak:[.8,.6],side:[.5,.68],bryst:[.2,.62]}[id];layer.end();layer=null;pack=1;grow=0;ctx.describe('Isposen ligger på kaninen, og pelsen vokser ut mørk.');stage.wake();});
    stage.wake();
  }
  function grown() {
    pack=0;task.complete('Den nye pelsen er mørk.');
    ctx.task('Hva har endret seg i hårcellene?',{slot:'extra',choices:['Genet for farge','Om enzymet virker'],correct:1,wrong:'Isposen endrer temperaturen. Kan den endre rekkefølgen av baser?',onRight(){
      ctx.explain('<p>DNA er det samme. <strong>Genotypen</strong> er lik, men <strong>fenotypen</strong> er blitt en annen. Hvordan vi blir, kommer av både arv og miljø.</p>');
      const row=document.createElement('div');row.className='g-row';row.innerHTML='<button type="button">Hva med mennesker?</button>';row.firstElementChild.onclick=people;ctx.extra(row);}});
  }
  function people() {
    mode='sort';ctx.clear('controls','task','learn','extra');ctx.heading('Arv, miljø eller begge?');ctx.say('');ctx.describe('Tre felt på scenen: arv, begge deler og miljø.');
    sorter=sorting(ctx,{name:'Egenskaper',groups:[['arv','#ff9f8e'],['begge','#c79bff'],['miljø','#7fd3a4']],items:[['blod','Blodtype','arv','Kan blodtypen din endre seg etter hva du gjør?'],['språk','Morsmål','miljø','Hva hadde du snakket hvis du vokste opp i Japan?'],['høyde','Høyde','begge','Høye foreldre får ofte høye barn. Men hva skjer hvis barn ikke får nok mat?'],['hud','Hudfarge','begge','Hva skjer med huden om sommeren?']],onHint:text=>task.hint(text),onDone(){
      ctx.clear('controls');task.complete('Alle er sortert.');ctx.explain('<p>De fleste egenskaper er litt av begge. Høyde påvirkes av tusenvis av steder i DNA, og av maten du får som barn.</p>');ctx.finish();}});
    task=ctx.task('Dra hver egenskap dit den hører hjemme.');stage.wake();
  }
  return {leave(){layer?.end();sorter?.end();},resize(w,h){layer?.place(w,h);sorter?.place(w,h);},
    step(dt){if (!stage.reduced) t+=dt;heat=near(heat,goal,stage.reduced?9:dt,4);if (pack) {grow=Math.min(1,grow+dt*(stage.reduced?9:.55));if (grow>=1) grown();}sorter?.step(dt);},
    draw(c,w,h) {
      if (mode==='sort') {backdrop(c,w,h,'#2d2f55');sorter.draw(c,w,h);return;}
      backdrop(c,w,h,mix('#35505a','#101a3a',heat));const [x,y,s,q]=box(w,h);c.save();c.globalAlpha=.35*(1-heat);c.fillStyle='#000';c.beginPath();c.ellipse(x+s*.02,y+q*.49,s*.46,s*.05,0,0,tau);c.fill();c.restore();
      himalayan(c,x,y,s,{extra:at,grow,heat});
      if (pack) ice(c,x-s/2+at[0]*s,y-q/2+at[1]*q-(1-Math.min(1,grow*4))*50,s*.11);
      if (heat>.5) {const small=w<520,bw=small?120:190,bx=w-bw-(small?14:26),by=h-(small?20:32),g=c.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,'#465ae6');g.addColorStop(.5,'#ff7a2e');g.addColorStop(1,'#ffd65c');c.fillStyle=g;roundRect(c,bx,by,bw,9,5);c.fill();label(c,'kaldt',bx,by-11,{size:small?12:14,weight:650,align:'left'});label(c,'varmt',bx+bw,by-11,{size:small?12:14,weight:650,align:'right'});}
    }};
}};

// ---------- 8. Same DNA, two kinds of bees ----------
export const bees={id:'biene',nav:'Biene',title:'Samme gener, to slags bier',mount(ctx) {
  const {stage}=ctx;load(stage,'bee-worker','bee-queen');let t=0,mode='feed',move,task,age=0,fed={},marks=[1,1,1,1],lit=0,layer;
  ctx.describe('To like bielarver i hver sin sekskantede celle.');
  ctx.say('<p>Dette er to søstre med samme DNA. Den ene kan bli en <strong>dronning</strong> som legger 1500 egg om dagen. Den andre kan bli en <strong>arbeider</strong> som ikke legger egg.</p>');
  const place=(k,w,h)=>[w*(k?.73:.27),h*.45,Math.min(w*.23,h*.34)];
  const spoon=(color)=>`<svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true"><ellipse cx="20" cy="24" rx="17" ry="11" fill="#b9c7cf"/><ellipse cx="20" cy="22" rx="14" ry="8" fill="${color}"/><path d="M35 19 47 6" stroke="#b9c7cf" stroke-width="4" stroke-linecap="round"/></svg>`;
  move=carry(ctx,{label:'Mat',columns:2,chips:[{id:'gele',html:`${spoon('#fff3d6')}Dronninggelé`},{id:'honning',html:`${spoon('#f0a92e')}Pollen og honning`}],
    spots:[0,1].map(k=>({id:String(k),label:`Larve ${k+1}`,rect:(w,h)=>{const [x,y,r]=place(k,w,h);return [x-r,y-r,2*r,2*r];}})),
    onDrop(id,k){if (fed[k]) return null;fed[k]=id;move.done(k);if (Object.keys(fed).length===2) {move.end();ctx.clear('controls');task.complete('Larvene vokser.');}return true;}});
  task=ctx.task('Gi de to larvene ulik mat.');
  function grown() {
    mode='bees';ctx.describe('Larven som fikk dronninggelé, er blitt en stor dronning. Den andre er blitt en arbeider.');
    ctx.explain('<p>Larven som bare fikk <strong>dronninggelé</strong>, ble en dronning. Hun lever i flere år. Arbeideren lever noen uker om sommeren.</p>');
    ctx.task('De har samme DNA. Hva er da forskjellen?',{slot:'extra',choices:['Maten ga dem nye gener','Ulike gener er slått på'],correct:1,wrong:'Mat kan ikke legge til nye gener.',onRight(){const row=document.createElement('div');row.className='g-row';row.innerHTML='<button type="button">Se på genet</button>';row.firstElementChild.onclick=gene;ctx.extra(row);}});stage.wake();
  }
  const cap=(i,w,h)=>[w*(.2+.2*i),h*(w<520?.38:.37)];
  function gene() {
    mode='gene';ctx.clear('task','learn','extra');ctx.heading('Merker som slår av gener');ctx.describe('En DNA-tråd med et gen. Fire små merker sitter på det, og genet er slått av.');
    ctx.say('<p>Dette er et gen som gir store eggstokker. Hos arbeideren sitter det små kjemiske merker på det. Da blir ikke genet lest.</p>');
    task=ctx.task('Slå genet på. Trykk på merkene for å fjerne dem.');
    layer=spots(ctx,[0,1,2,3].map(i=>({id:String(i),round:true,label:`Merke ${i+1}`,rect:(w,h)=>{const [x,y]=cap(i,w,h),r=Math.min(w*.06,h*.07);return [x-r,y-r*2.3,2*r,2*r];}})),(id,b)=>{b.disabled=true;marks[id]=.99;stage.wake();
      if (marks.every(m=>m<1)) {layer.end();layer=null;task.complete('Genet leses nå.');ctx.say('');ctx.describe('Merkene er borte, og genet er slått på.');
        ctx.explain('<p>Slike merker kalles <strong>epigenetikk</strong>. Rekkefølgen av baser er uendret. Det er bruken av genene som endres. Mat, stress og alder kan påvirke merkene, også hos oss.</p>');
        ctx.task('Eneggede tvillinger har likt DNA. Hvorfor blir de litt ulike med årene?',{slot:'extra',choices:['De lever ulikt, og genene brukes ulikt','De får ulike kromosomer når de vokser','De mister gener de ikke trenger'],correct:0,wrong:'DNA er det samme hele livet. Hva kan da være ulikt?',onRight:()=>ctx.finish()});}});stage.wake();
  }
  return {leave(){move?.end();layer?.end();},resize(w,h){move?.place(w,h);layer?.place(w,h);},
    step(dt){if (!stage.reduced) t+=dt;if (mode==='feed'&&Object.keys(fed).length===2) {age=Math.min(1,age+dt*(stage.reduced?9:.42));if (age>=1) grown();}marks=marks.map(m=>m<1?Math.max(0,m-dt*(stage.reduced?9:2)):m);lit=near(lit,marks.every(m=>m<.5)?1:0,stage.reduced?9:dt,2.5);},
    draw(c,w,h) {
      const small=w<520;
      if (mode==='gene') {
        backdrop(c,w,h,'#4a3a1c');const y=h*.45,color=mix('#5a6b74','#ffb347',lit),th=Math.min(h*.075,w*.05);tube(c,[[-20,y],[w+20,y]],th*.8,'#9fb8cc');roundRect(c,w*.12,y-th,w*.76,th*2,th*.6);if (lit>.1) {c.save();c.shadowColor='#ffb347';c.shadowBlur=30*lit;c.fillStyle=color;c.fill();c.restore();}c.fillStyle=color;c.fill();
        label(c,'gen for store eggstokker',w/2,y+1,{size:small?14:20,weight:750,color:'#0b2130',halo:false});
        marks.forEach((m,i)=>{if (m<=0) return;const [x,yy]=cap(i,w,h),r=Math.min(w*.045,h*.05),up=(1-m)*80;c.save();c.globalAlpha=m;c.strokeStyle='#d9c7ff';c.lineWidth=4;c.beginPath();c.moveTo(x,y-th);c.lineTo(x,yy-r*1.3-up);c.stroke();ball(c,x,yy-r*1.6-up,r,'#a57bff');c.restore();});
        label(c,lit>.5?'på':'av',w/2,y+th*2.3,{size:small?16:22,weight:800,color:lit>.5?'#ffd08a':muted});
        if (lit>.05) for (let i=0;i<5;i++) {const u=(t*.25+i/5)%1;c.save();c.globalAlpha=lit*Math.sin(u*Math.PI);tube(c,Array.from({length:14},(_,j)=>[w*(.2+.6*u)-40+j*7,y+th*3.6+u*h*.16+Math.sin(j*.8+t*2+i)*6]),6,'#b08cff');c.restore();}
        return;
      }
      backdrop(c,w,h,'#4a3512');
      const hex=(x,y,r)=>{c.beginPath();for (let i=0;i<6;i++) {const a=(i+.5)/6*tau;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();},R=Math.min(w*.13,h*.17);
      c.save();c.globalAlpha=.5;for (let j=-1;j<h/(R*1.5)+1;j++) for (let i=-1;i<w/(R*1.73)+1;i++) {hex((i+(j%2?.5:0))*R*1.76,j*R*1.53,R*.94);c.fillStyle='#6b4a16';c.fill();c.lineWidth=R*.09;c.strokeStyle='#c98f2b';c.stroke();}c.restore();
      for (const k of [0,1]) {const [x,y,r]=place(k,w,h),queen=fed[k]==='gele',u=easeInOut(age);hex(x,y,r*1.12);const g=c.createRadialGradient(x,y,0,x,y,r*1.1);g.addColorStop(0,'#5a3c10');g.addColorStop(1,'#2d1d07');c.fillStyle=g;c.fill();c.lineWidth=r*.1;c.strokeStyle='#eab24a';c.stroke();
        if (fed[k]&&age<.75) {c.save();c.globalAlpha=(1-age)*.9;c.fillStyle=queen?'#fff3d6':'#f0a92e';c.beginPath();c.ellipse(x,y+r*.55,r*.62,r*.24,0,0,tau);c.fill();c.restore();}
        if (u<1) {c.save();c.globalAlpha=1-smooth(.45,.8,u);const s=r*(.42+.22*u),wob=Math.sin(t*2+k)*.04;for (let i=0;i<9;i++) {const a=-2.4+i*.52+wob;ball(c,x+Math.cos(a)*s*.72,y+Math.sin(a)*s*.72,s*(.36-.018*Math.abs(i-4)),i===8?'#e9d9b8':'#fbf4e2');}c.restore();}
        if (u>.5) picture(c,queen?'bee-queen':'bee-worker',x,y+Math.sin(t*2+k)*3,r*(queen?2.35:1.7)*lerp(.7,1,smooth(.5,1,u)),{alpha:smooth(.5,.85,u)});
        if (mode==='bees') label(c,queen?'dronning':'arbeider',x,y+r*1.12+(small?13:24),{size:small?14:19,weight:750});}
    }};
}};

// ---------- 9. Practice without an end ----------
const kinds=[
  {letter:'E',name:'erter',dom:'gul',rec:'grønn',domT:'gult',recT:'grønt',draw:(c,x,y,s,d)=>picture(c,d?'pea-yellow':'pea-green',x,y,s*.82)},
  {letter:'F',name:'kaniner',dom:'svart',rec:'hvit',domT:'svart',recT:'hvitt',draw:(c,x,y,s,d)=>picture(c,d?'rabbit-dark':'rabbit',x,y,s*.86)}
];
const mixOf=(m,f)=>[0,1,2,3].map(k=>[f[k%2],m[k>>1]].sort().join(''));
export const crossPractice={id:'ov-arv',nav:'Øv',title:'Krysninger og slektstrær',mount(ctx) {
  const {stage}=ctx;load(stage,...peaArt,'rabbit','rabbit-dark');let q,task,solved=0,t=0,bag=[],since=0,kind=0;
  const big=x=>x.split('').sort().join('');
  const makers={
    chance(){const k=kinds[kind++%2],L=k.letter,l=L.toLowerCase(),types=[L+L,L+l,l+l];let m,f;do {m=pick(types);f=pick(types);} while (m===f&&m!==L+l);const list=mixOf(m,f),n=list.filter(x=>x===l+l).length*25,wantDom=Math.random()<.4;
      return {show:'table',k,m,f,list,ask:`${L} gir ${k.dom} farge og er dominant. ${l} gir ${k.rec}. Foreldrene er ${big(m)} og ${big(f)}. Hvor stor er sjansen for at et barn blir <strong>${wantDom?k.domT:k.recT}</strong>?`,choices:['0 %','25 %','50 %','75 %','100 %'],correct:(wantDom?100-n:n)/25,wrong:`Tegn skjemaet. Hvor mange av de fire rutene har ${wantDom?`minst én ${L}`:`${l}${l}`}?`,done:`${(wantDom?100-n:n)/25} av 4 ruter gir ${wantDom?k.dom:k.rec} farge.`};},
    parents(){const k=kinds[0],opts=[['Ee','Ee',.75],['Ee','ee',.5],['EE','ee',1],['ee','ee',0]],c=pick([0,0,1,2]),[m,f,p]=opts[c];let peas;do peas=Array.from({length:8},()=>Math.random()<p);while (c<2&&(peas.every(Boolean)||peas.filter(x=>!x).length<1||c===1&&(peas.filter(Boolean).length<3||peas.filter(Boolean).length>5)||c===0&&peas.filter(Boolean).length<5));
      return {show:'pod',k,m,f,peas,ask:'E gir gul farge og er dominant. e gir grønn. Se på foreldrene og barna. Hvilke gener har foreldrene?',choices:['Ee og Ee','Ee og ee','EE og ee','EE og EE'],correct:c,wrong:'En grønn ert er alltid ee. Den har fått én e fra hver forelder.',done:c===0?'To gule får grønne barn. Da må begge bære på e.':c===1?'Den grønne forelderen er ee. Noen barn er grønne, så den gule må ha en e å gi.':'Ingen av barna er grønne. Da har den gule trolig bare E å gi.'};},
    tree(){const sick=Math.random()<.5,people={m:{x:.36,y:.2,sick:false},f:{x:.64,y:.2,man:true,sick},a:{x:.2,y:.76,sick:false},b:{x:.5,y:.76,man:true,sick:true},c:{x:.8,y:.76,sick:false}};const ask=pick(sick?['m','a']:['m','f','b']);const right=ask==='b'?'aa':'Aa';
      return {show:'tree',people,mark:ask,right,ask:'Sykdommen i familien er <strong>recessiv</strong>. Hvilke gener har personen med spørsmålstegn?',choices:['AA','Aa','aa'],correct:['AA','Aa','aa'].indexOf(right),wrong:ask==='b'?'Personen er syk. Hva kreves når sykdommen er recessiv?':ask==='a'?'Personen er frisk, men har en syk forelder. Hva må den ha fått derfra?':'Personen er frisk, men har et sykt barn. Hva må barnet ha fått herfra?',done:right==='aa'?'En recessiv sykdom vises bare med to a.':'Personen er frisk, men bærer på a.'};},
    color(){const v=pick([[['A','a'],'A',0,'sønn',50,'Mor er bærer, og far har vanlig fargesyn.'],[['A','A'],'a',0,'sønn',0,'Mor har to vanlige X. Far er fargeblind.'],[['A','a'],'A',1,'datter',0,'Mor er bærer, og far har vanlig fargesyn.'],[['A','a'],'a',1,'datter',50,'Mor er bærer, og far er fargeblind.'],[['a','a'],'A',0,'sønn',100,'Mor er fargeblind. Far har vanlig fargesyn.']]);
      return {show:'x',v,ask:`Genet for fargeblindhet er recessivt og sitter på X. ${v[5]} Hvor stor er sjansen for at en <strong>${v[3]}</strong> blir fargeblind?`,choices:['0 %','50 %','100 %'],correct:[0,50,100].indexOf(v[4]),wrong:v[3]==='sønn'?'En sønn får Y fra far og X fra mor.':'En datter får ett X fra hver. Hun blir fargeblind bare hvis begge har feilen.',done:v[3]==='sønn'?'En sønn får sitt eneste X fra mor.':'En datter får fars X og ett av mors.'};}
  };
  function next() {
    if (!bag.length) bag=shuffled(Object.keys(makers));q=makers[bag.pop()]();q.solved=false;ctx.clear('controls','learn','extra');ctx.describe({table:'Et tomt krysningsskjema med foreldrene langs kantene.',pod:'To foreldreerter og en belg med åtte barn.',tree:'Et lite slektstre med to foreldre og tre barn.',x:'Mors og fars kjønnskromosomer.'}[q.show]);
    task=ctx.task(q.ask,{choices:q.choices,correct:q.correct,row:q.choices.length!==4||q.show==='tree',wrong:()=>q.wrong,onRight(){q.solved=true;since=0;solved++;ctx.explain(`<p>${q.done}</p>`);on(ctx.controls('<div class="g-row"><button type="button" data-next>Ny oppgave</button></div>'),'[data-next]',next);if (solved>=4) ctx.finish();stage.wake();}});stage.wake();
  }
  next();
  const chromo=(c,x,y,len,kind,bad)=>{const L=kind==='Y'?len*.5:len,wd=len*.2;chromatid(c,x,y,L,wd,{parts:kind==='Y'?[[0,1,'#8fb4d8']]:[[0,.58,'#b9a2ff'],[.58,.82,bad?'#ff5d5d':'#63d99a'],[.82,1,'#b9a2ff']]});label(c,kind,x,y-L*.16,{size:wd*.8,weight:800,color:'#0b2130',halo:false});};
  return {step(dt){if (!stage.reduced) t+=dt;since+=dt*(stage.reduced?9:1);},
    draw(c,w,h) {
      const small=w<520,size=small?13:17;backdrop(c,w,h,q.show==='tree'?'#123a4a':q.show==='x'?'#2b2550':'#24452f');
      if (q.show==='table') {
        const s=Math.min(w*.3,h*.33),x=w*.56-s,y=h*.57-s,r=s*.17,disc=(letter,px,py,color)=>{const D=letter===letter.toUpperCase();c.beginPath();c.arc(px,py,r,0,tau);c.fillStyle=q.k.letter==='E'?(D?'#ffd84d':'#8bd45f'):D?'#4a4a55':'#eef3f5';c.fill();c.lineWidth=3;c.strokeStyle=color;c.stroke();label(c,letter,px,py+1,{size:r*1.25,weight:800,color:q.k.letter==='F'&&D?'#fff':'#0b2130',halo:false});};
        for (const i of [0,1]) {disc(q.f[i],x+(i+.5)*s,y-r*1.4,father);disc(q.m[i],x-r*1.4,y+(i+.5)*s,mother);}
        label(c,'far',x+s,y-r*1.4,{size,weight:700,color:'#a9d2ff'});label(c,'mor',x-r*1.4,y+s,{size,weight:700,color:'#ffb3a5'});
        q.list.forEach((word,k)=>{const cx=x+(k%2)*s,cy=y+(k>>1)*s,u=q.solved?easeOut(clamp(since*2.5-k*.35)):0;c.fillStyle='#ffffff12';roundRect(c,cx+3,cy+3,s-6,s-6,12);c.fill();c.lineWidth=2;c.strokeStyle='#8fb79a';c.stroke();if (u>0) {q.k.draw(c,cx+s/2,cy+s*.42,s*.66*u,word[0]===q.k.letter);label(c,word,cx+s/2,cy+s*.87,{size:s*.15,weight:800,alpha:u});}});
      }
      if (q.show==='pod') {const s=Math.min(w*.18,h*.26),y=h*.24;kinds[0].draw(c,w*.32,y,s*1.2,q.m[0]==='E');kinds[0].draw(c,w*.68,y,s*1.2,q.f[0]==='E');label(c,'×',w/2,y,{size:s*.45,weight:700});pod(c,w/2,h*.67,Math.min(w*.78,h*1.15),q.peas);if (q.solved) {label(c,q.m,w*.32,y+s*.72,{size:s*.26,weight:800});label(c,q.f,w*.68,y+s*.72,{size:s*.26,weight:800});}}
      if (q.show==='tree') {const sz=Math.min(h*.2,w*.17);drawFamily(c,[w*.04,h*.08,w*.92,h*.84],q.people,[['m','f',['a','b','c']]],{size:sz,text:id=>id===q.mark?(q.solved?q.right:'?'):'',tone:id=>id===q.mark?'#ffe08a':null,pulse:.5+.5*Math.sin(t*3)});for (const [i,[color,text]] of [['#ff8a5c','syk'],['#dbe8ee','frisk']].entries()) {const x=small?12:24,y=h-(small?32:48)+i*(small?17:24);c.fillStyle=color;roundRect(c,x,y-7,14,14,3);c.fill();label(c,text,x+21,y+1,{size:size*.88,weight:650,align:'left'});}}
      if (q.show==='x') {const [mor,far]=q.v,len=h*.36,y=h*.42;for (const [x0,name,pair,color] of [[w*.29,'mor',[['X',mor[0]==='a'],['X',mor[1]==='a']],'#ffb3a5'],[w*.71,'far',[['X',far==='a'],['Y',false]],'#a9d2ff']]) {pair.forEach(([kind,bad],i)=>chromo(c,x0+(i?1:-1)*len*.19,y,len,kind,bad));label(c,name,x0,y+len*.62,{size:size*1.25,weight:750,color});}
        for (const [i,[color,text]] of [['#63d99a','vanlig utgave'],['#ff5d5d','utgave med feil']].entries()) {const x=small?12:24,yy=h-(small?32:48)+i*(small?17:24);c.fillStyle=color;roundRect(c,x,yy-7,14,14,3);c.fill();label(c,text,x+21,yy+1,{size:size*.88,weight:650,align:'left'});}}
    }};
}};
