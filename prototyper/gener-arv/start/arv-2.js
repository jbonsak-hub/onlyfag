import {load,picture,label,chip,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,near,alpha,ink,muted,ball,mix,light,dark,shuffled,pick,nb,roundRect,arrow,mother,father} from '../kit/paint.js?v=20261230-ga1';
import {on} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {drawFamily,familyRect,test,show} from '../kit/family.js?v=20261230-ga1';

// ---------- 4. Healthy parents, sick child ----------
export const carrier={id:'slektstre',nav:'Slektstre',title:'Friske foreldre, sykt barn',mount(ctx) {
  const {stage}=ctx;load(stage,'cftr');let t=0,mode='why',layer,task;const guess={mor:'',far:'',ola:'',ida:''};
  const people={mor:{x:.36,y:.2,sick:false},far:{x:.64,y:.2,man:true,sick:false},ola:{x:.5,y:.76,man:true,sick:true},ida:{x:.2,y:.76,sick:false},per:{x:.8,y:.76,man:true,sick:false}},couples=[['mor','far',['ida','ola','per']]];
  const geo=(w,h)=>{const small=w<520;return {box:[w*.04,h*.07,w*.92,h*.86],size:Math.min(h*.2,w*.17),small};};
  ctx.describe('Et slektstre. Mor og far er friske. De har tre barn. Det midterste har cystisk fibrose.');
  ctx.say('<p><strong>Cystisk fibrose</strong> gir seigt slim i lungene. Den kommer av feil i ett gen. Et <strong>slektstre</strong> viser familien: Firkant er mann, runding er kvinne, og farget betyr syk.</p>');
  ctx.task('Mor og far er friske. Hvor kommer sykdommen fra?',{choices:['Bare fra mor','Bare fra far','Fra begge'],correct:2,row:true,wrong:'Hvis bare én ga feilen videre, hadde barnet fortsatt hatt en utgave som virker.',onRight(){
    ctx.explain('<p>Sykdommen er recessiv. Du blir syk bare hvis begge utgavene har feilen. En som har én feil, er frisk og kalles <strong>bærer</strong>.</p>');on(ctx.controls('<div class="g-row"><button type="button" data-go>Finn genene i familien</button></div>'),'[data-go]',find);}});
  function find() {
    mode='find';ctx.clear('controls','task','learn');ctx.say('<p><strong>A</strong> er utgaven som virker. <strong>a</strong> er utgaven med feil. Trykk på en person for å bytte mellom AA, Aa og aa.</p>');
    task=ctx.task('Finn genene til det syke barnet og til foreldrene.');
    layer=spots(ctx,['mor','far','ola'].map(id=>({id,round:!people[id].man,label:{mor:'Mor',far:'Far',ola:'Det syke barnet'}[id],rect:(w,h)=>{const g=geo(w,h);return familyRect(g.box,people[id],g.size);}})),(id,b)=>{
      const list=['AA','Aa','aa'];guess[id]=list[(list.indexOf(guess[id])+1)%3];b.setAttribute('aria-label',`${b.getAttribute('aria-label').split(',')[0]}, ${guess[id]}`);stage.wake();
      const {mor,far,ola}=guess;if (!mor||!far||!ola) return;
      if (ola!=='aa') task.hint('Barnet er sykt. Hvilke to må det ha?');else if (mor==='aa'||far==='aa') task.hint('En med aa er syk. Begge foreldrene er friske.');else if (mor==='AA'||far==='AA') task.hint('En med AA har ingen a å gi videre.');
      else {layer.end();layer=null;task.complete('Begge foreldrene er bærere.');
        ctx.task('Hvor stor er sjansen for at det neste barnet deres får sykdommen?',{slot:'extra',choices:['0 %','25 %','50 %','100 %'],correct:1,row:true,wrong:'Tegn krysningsskjemaet for Aa og Aa. Hvor mange av de fire rutene er aa?',onRight(){
          ctx.explain('<p>Med ett sykt barn er sjansen fortsatt 25 % for det neste. I Norge blir alle nyfødte testet for cystisk fibrose med en blodprøve fra hælen, slik at behandlingen kan starte tidlig.</p>');ctx.finish();}});}
    });stage.wake();
  }
  return {leave:()=>layer?.end(),resize:(w,h)=>layer?.place(w,h),step(dt){if (!stage.reduced) t+=dt;},
    draw(c,w,h) {
      backdrop(c,w,h,'#123a4a');const g=geo(w,h),k=.5+.5*Math.sin(t*3);
      const at=drawFamily(c,g.box,people,couples,{size:g.size,text:id=>mode==='find'?(guess[id]||(['ida','per'].includes(id)?'':'?')):'',tone:id=>mode==='find'&&!task?.done&&['mor','far','ola'].includes(id)&&!guess[id]?'#ffe08a':null,pulse:k});
      const s=g.small?13:17;label(c,'mor',at('mor')[0],at('mor')[1]-g.size*.5-(g.small?11:17),{size:s,weight:700});label(c,'far',at('far')[0],at('far')[1]-g.size*.5-(g.small?11:17),{size:s,weight:700});
      if (mode==='why') {const [x,y]=at('ola');label(c,'syk',x,y+g.size*.5+(g.small?13:20),{size:s,weight:700,color:'#ffc0a4'});}
    }};
}};

// ---------- 5. Dominant or recessive ----------
const trees=[
  {title:'Familie 1',name:'Huntingtons sykdom ødelegger nerveceller i hjernen, ofte fra 40-årsalderen.',dominant:true,
    people:{a:{x:.3,y:.12,man:true,sick:true},b:{x:.5,y:.12,sick:false},c:{x:.13,y:.5,man:true,sick:false},d:{x:.32,y:.5,sick:true},e:{x:.51,y:.5,man:true,sick:false},f:{x:.72,y:.5,man:true,sick:true},g:{x:.9,y:.5,sick:false},h:{x:.32,y:.88,man:true,sick:true},i:{x:.51,y:.88,sick:false},j:{x:.72,y:.88,sick:true},k:{x:.9,y:.88,man:true,sick:false}},
    couples:[['a','b',['c','d','f']],['d','e',['h','i']],['f','g',['j','k']]],
    end:'Hver syk person har en syk forelder, og sykdommen hopper aldri over et ledd. Det er typisk for <strong>dominant</strong> arv. Her holder det å ha fått den fra én.',wrongHint:'Går det an at begge er recessive? Se om alle kan forklares.'},
  {title:'Familie 2',name:'I denne familien mangler noen fargestoff i hud og hår. Det heter albinisme.',dominant:false,
    people:{a:{x:.26,y:.12,man:true,sick:false},b:{x:.46,y:.12,sick:false},c:{x:.1,y:.5,sick:true},d:{x:.3,y:.5,man:true,sick:false},e:{x:.48,y:.5,sick:false},f:{x:.68,y:.5,man:true,sick:false},g:{x:.88,y:.5,man:true,sick:false},h:{x:.48,y:.88,sick:false},i:{x:.68,y:.88,man:true,sick:true},j:{x:.86,y:.88,sick:false}},
    couples:[['a','b',['c','d','e']],['e','f',['h','i','j']]],
    end:'To friske foreldre får et barn med albinisme. Da må begge bære på den uten at det synes. Det er bare mulig ved <strong>recessiv</strong> arv.'}
];
export const detective={id:'dominant-eller-recessiv',nav:'Detektiv',title:'Dominant eller recessiv?',mount(ctx) {
  const {stage}=ctx;let n=0,result=null,t=0,task,box,since=0,solved=false,tried=new Set();
  const geo=(w,h)=>{const small=w<520;return {box:[w*.03,h*.09,w*.94,h*.82],size:Math.min(h*.145,w*.115),small};};
  function begin() {
    result=null;solved=false;tried.clear();const tree=trees[n];ctx.heading(n?'Neste familie':'Dominant eller recessiv?');ctx.describe(`Slektstre over tre generasjoner med ${Object.values(tree.people).filter(p=>p.sick).length} fargede personer.`);
    ctx.say(`<p>${tree.name}</p><p>Prøv begge forklaringene. En person som ikke kan forklares, får rødt lys.</p>`);
    box=ctx.controls('<div class="g-grid"><button type="button" class="secondary" data-kind="dominant" aria-pressed="false">Dominant</button><button type="button" class="secondary" data-kind="recessiv" aria-pressed="false">Recessiv</button></div>');
    task=ctx.task('Hvordan arves egenskapen i denne familien?');
    on(box,'[data-kind]',b=>{
      const dominant=b.dataset.kind==='dominant';for (const q of box.querySelectorAll('button')) q.setAttribute('aria-pressed',String(q===b));
      result={...test(trees[n].people,trees[n].couples,dominant),dominant};since=0;tried.add(dominant);stage.wake();
      if (n===0&&!dominant) {task.hint('Alle kan forklares, men da måtte tre friske som giftet seg inn, tilfeldigvis være bærere. Prøv dominant også.');return;}
      if (!result.ok) {task.hint(dominant?'Barnet har egenskapen, men ingen av foreldrene. Hvor skulle A komme fra?':'Dette går ikke opp.');return;}
      task.complete(dominant?'Dominant.':'Recessiv.');ctx.explain(`<p>${trees[n].end}</p>`);solved=true;
      if (n===0) on(ctx.controls('<div class="g-row"><button type="button" data-next>Neste familie</button></div>'),'[data-next]',()=>{n=1;ctx.clear('controls','learn');begin();});
      else {ctx.clear('controls');ctx.task('En person med Huntingtons sykdom er Aa og får barn med en frisk (aa). Hvor stor er sjansen for at barnet arver den?',{slot:'extra',choices:['25 %','50 %','100 %'],correct:1,row:true,wrong:'Den syke gir enten A eller a videre.',onRight(){ctx.explain('<p>En gentest kan vise om du har arvet genet, lenge før du blir syk. Vil du vite det? Svaret er ulikt fra person til person.</p>');ctx.finish();}});}
    });stage.wake();
  }
  begin();
  return {step(dt){if (!stage.reduced) t+=dt;since+=dt*(stage.reduced?9:1);},
    draw(c,w,h) {
      backdrop(c,w,h,'#2b2f58');const g=geo(w,h),tree=trees[n],k=.6+.4*Math.sin(t*5),color=n?'#ffd98a':'#ff8a5c';
      drawFamily(c,g.box,tree.people,tree.couples,{size:g.size,color,text:id=>result?.ok&&since>.2?(result.sure[id]?show(result.types[id]):'A?'):'',tone:id=>result&&!result.ok&&result.wrong.includes(id)?'#ff5d5d':null,pulse:k});
    }};
}};

// ---------- 6. Colour vision and the X chromosome ----------
const linear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;},gamma=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*Math.max(0,v)**(1/2.4)-.055));
const seen=([r,g,b],k)=>{const L=[linear(r),linear(g),linear(b)],M=[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]];return `rgb(${L.map((v,i)=>gamma(clamp(lerp(v,M[i][0]*L[0]+M[i][1]*L[1]+M[i][2]*L[2],k)))).join(',')})`;};
export function plate(digit,seed=3) {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=200;const c=canvas.getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.font='800 150px Inter, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(digit,100,108);
  const data=c.getImageData(0,0,200,200).data,r=seeded(seed),dots=[],on=[[206,120,70],[219,142,86],[196,104,72],[226,158,100]],off=[[128,146,74],[150,164,92],[112,132,72],[164,172,106]];
  for (let n=0;n<9000&&dots.length<620;n++) {const s=n<1500?.034+r()*.012:n<4000?.02+r()*.012:.011+r()*.008,a=r()*tau,d=Math.sqrt(r())*(1-s);const x=Math.cos(a)*d,y=Math.sin(a)*d;if (dots.some(q=>(q.x-x)**2+(q.y-y)**2<(q.s+s+.006)**2)) continue;const inside=data[(Math.floor((y+1)*99.9)*200+Math.floor((x+1)*99.9))*4+3]>120;dots.push({x,y,s,rgb:(inside?on:off)[Math.floor(r()*4)]});}
  return dots;
}
export const drawPlate=(c,dots,x,y,R,k)=>{c.fillStyle='#f3efe4';c.beginPath();c.arc(x,y,R*1.04,0,tau);c.fill();for (const d of dots) {c.fillStyle=seen(d.rgb,k);c.beginPath();c.arc(x+d.x*R,y+d.y*R,d.s*R,0,tau);c.fill();}};
export const colour={id:'fargesyn',nav:'Fargesyn',title:'Hvorfor er flest gutter fargeblinde?',mount(ctx) {
  const {stage}=ctx,dots=plate('5',8);let k=0,goal=0,t=0,mode='plate',task,layer,since=0;const picked={m:null,f:null};
  ctx.describe('En rund plate med prikker. Prikkene i midten danner et tall i en annen farge.');
  ctx.say('<p>Noen ser liten forskjell på rødt og grønt. Bryteren viser omtrent hvordan platen ser ut for dem.</p>');
  const sw=ctx.controls('<div class="g-grid"><button type="button" class="secondary" data-k="0" aria-pressed="true">Vanlig fargesyn</button><button type="button" class="secondary" data-k="1" aria-pressed="false">Rød-grønn fargeblind</button></div>');
  on(sw,'[data-k]',b=>{goal=Number(b.dataset.k);for (const q of sw.querySelectorAll('button')) q.setAttribute('aria-pressed',String(q===b));stage.wake();if (goal&&!task.done) {task.complete('Tallet forsvinner.');ctx.explain('<p>Omtrent 8 av 100 menn er rød-grønn fargeblinde, men bare 1 av 200 kvinner. Genet sitter på <strong>X-kromosomet</strong>.</p>');const row=document.createElement('div');row.className='g-row';row.innerHTML='<button type="button">Se på kromosomene</button>';row.firstElementChild.onclick=cross;ctx.extra(row);}});
  task=ctx.task('Slå om bryteren og se på tallet.');
  function cross() {
    mode='cross';since=0;ctx.clear('controls','task','learn','extra');ctx.heading('Menn har bare ett X');ctx.describe('Krysningsskjema med mor X X og far X Y. Ett av mors X-kromosomer har feilen.');
    ctx.say('<p>Mor har to X. Ett har feilen, men det andre virker, så hun ser farger som vanlig. Far har ett X og ett Y.</p>');
    task=ctx.task('Trykk på barnet som blir fargeblindt.');
    layer=spots(ctx,[0,1,2,3].map(i=>({id:String(i),label:['Datter med to vanlige X','Datter med ett X med feil og ett vanlig','Sønn med vanlig X','Sønn med X med feil'][i===0?0:i===2?1:i===1?2:3],rect:(w,h)=>{const [x,y,s]=cell(i,w,h);return [x+3,y+3,s-6,s-6];}})),(id,b)=>{
      if (id!=='3') {b.dataset.no='';setTimeout(()=>delete b.dataset.no,700);task.hint(id==='2'?'Hun har ett X som virker. Det er nok.':'Dette barnet har ikke fått feilen.');return;}
      layer.end();layer=null;since=0;mode='found';task.complete('Sønnen har ikke noe annet X som kan hjelpe.');stage.wake();
      ctx.task('Hvor stor er sjansen for at en <strong>sønn</strong> av dette paret er fargeblind?',{slot:'extra',choices:['25 %','50 %','100 %'],correct:1,row:true,wrong:'Se bare på de to sønnene i skjemaet.',onRight(){ctx.explain('<p>En datter blir bare fargeblind hvis hun får feilen fra begge foreldrene. Slik arv kalles <strong>kjønnsbundet</strong>. Blødersykdom arves på samme måte.</p>');ctx.finish();}});
    });stage.wake();
  }
  const cell=(i,w,h)=>{const s=Math.min(w*.31,h*.34),x0=w*.57-s,y0=h*.61-s;return [x0+(i%2)*s,y0+Math.floor(i/2)*s,s];};
  const chromo=(c,x,y,len,kind,bad)=>{const wd=len*.2,L=kind==='Y'?len*.5:len;c.save();c.lineCap='round';c.lineWidth=wd;c.strokeStyle=kind==='Y'?'#8fb4d8':'#c9b6ff';c.beginPath();c.moveTo(x,y-L/2+wd/2);c.lineTo(x,y+L/2-wd/2);c.stroke();if (kind==='X') {c.lineCap='butt';c.strokeStyle=bad?'#ff5d5d':'#63d99a';c.beginPath();c.moveTo(x,y+L*.12);c.lineTo(x,y+L*.34);c.stroke();}c.restore();label(c,kind,x,y-L*.12,{size:wd*.95,weight:800,color:'#0b2130',halo:false});};
  return {leave:()=>layer?.end(),resize:(w,h)=>layer?.place(w,h),step(dt){if (!stage.reduced) t+=dt;since+=dt;k=near(k,goal,stage.reduced?9:dt,4);},
    draw(c,w,h) {
      backdrop(c,w,h,'#23303f');const small=w<520;
      if (mode==='plate') {drawPlate(c,dots,w/2,h/2,Math.min(w,h)*.45,k);return;}
      const s=cell(0,w,h)[2],[x,y]=cell(0,w,h),far=[['X',false],['Y',false]],mor=[['X',false],['X',true]],len=s*.52,size=small?13:17;
      far.forEach(([kind],i)=>chromo(c,x+(i+.5)*s,y-len*.62,len,kind,false));mor.forEach(([kind,bad],i)=>chromo(c,x-s*.24,y+(i+.5)*s,len,kind,bad));
      label(c,'far',x+s,y-len*.62,{size,weight:750,color:'#a9d2ff'});label(c,'mor',x-s*.24,y+s,{size,weight:750,color:'#ffb3a5'});
      for (let i=0;i<4;i++) {const [cx,cy]=cell(i,w,h),bad=i===3,g=mode==='found'&&bad;c.fillStyle=g?'#ff5d5d30':'#ffffff12';roundRect(c,cx+3,cy+3,s-6,s-6,12);c.fill();c.lineWidth=g?3.5:2;c.strokeStyle=g?'#ff9d94':'#6f8ba0';c.stroke();
        chromo(c,cx+s*.36,cy+s*.42,len,'X',i>1);chromo(c,cx+s*.64,cy+s*.42,len,i%2?'Y':'X',false);label(c,i%2?'sønn':'datter',cx+s/2,cy+s*.86,{size:size*.92,weight:650});}
      for (const [color,text,q] of [['#63d99a','vanlig utgave',0],['#ff5d5d','utgave med feil',1]]) {const lx=small?w*.03:w*.03,ly=h-(small?28:44)+q*(small?16:23);c.fillStyle=color;roundRect(c,lx,ly-6,13,13,3);c.fill();label(c,text,lx+20,ly+1,{size:size*.85,weight:600,align:'left'});}
    }};
}};
