import {load,picture,label,chip,pointer,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,tube,drawHelix,drawCell,cellPath,near,alpha,ink,ball,mix,light,dark,shuffled,art,has} from '../kit/paint.js?v=20261230-ga1';
import {Zoom,on} from '../kit/lesson.js?v=20261230-ga1';
import {spots,around} from '../kit/spots.js?v=20261230-ga1';
import {fit,parts,cellShape} from '../kit/cells.js?v=20261230-ga1';
import {carry} from '../kit/carry.js?v=20261230-ga1';
import {globin} from '../kit/code.js?v=20261230-ga1';

// ---------- Drawings that several chapters use ----------
// DNA wound around proteins, like thread on spools.
export function beads(c,w,h,t,{size=Math.max(w,h)*.21,count=7,wave=.13,y=h/2}={}) {
  const pts=[],gap=size*1.22,x0=w/2-(count-1)/2*gap;
  for (let i=0;i<count;i++) pts.push([x0+i*gap,y+(i%2?1:-1)*h*wave+Math.sin(t*.6+i)*4]);
  const line=[];pts.forEach(([x,q],i)=>{line.push([x-size*.42,q+size*.1*(i%2?-1:1)],[x+size*.42,q-size*.1*(i%2?1:-1)]);});
  tube(c,[[x0-gap,h/2],...line,[x0+count*gap,h/2]],size*.075,'#4d9bea');
  pts.forEach(([x,q],i)=>picture(c,'nucleosome',x,q,size,{angle:(i%2?.3:-.2)+Math.sin(t*.4+i)*.04,flip:!!(i%2)}));
}
const loops=(()=>{const r=seeded(31),out=[];for (let i=0;i<230;i++) {const s=i/230*tau*3.5;out.push([Math.sin(s*1.0)*.44+(i/230-.5)*1.2,Math.cos(s*2.02)*.3+Math.sin(s*.53)*.12,r()*.5+.5*Math.sin(s*3)*.5+.4,r()*tau]);}return out;})();
export function coils(c,w,h,t) {
  const s=Math.max(w,h),size=s*.052;
  [...loops].map((p,i)=>[p,i]).sort((a,b)=>a[0][2]-b[0][2]).forEach(([p,i])=>{
    c.save();c.globalAlpha*=clamp(.45+.6*p[2]);picture(c,'nucleosome',w/2+p[0]*s*.72,h/2+p[1]*s*.72+Math.sin(t*.5+i*.05)*3,size*(.8+.4*p[2]),{angle:p[3]});c.restore();
  });
}
const skin=(()=>{const r=seeded(12),out=[];for (let j=-3;j<=3;j++) for (let i=-4;i<=4;i++) out.push([i+(j%2?.5:0)+(r()-.5)*.16,j*.84+(r()-.5)*.14,.475+r()*.02,r()*6]);return out;})();

// ---------- 1. From the hand to the letters ----------
const lens=[
  {tag:'20 centimeter',name:'En hånd',text:'Se på hånden din. Den er bygd av milliarder av små deler som du ikke kan se.'},
  {tag:'0,1 millimeter',name:'Hudceller',text:'Huden er satt sammen av <strong>celler</strong>. Omtrent 30 av dem på rad blir én millimeter.'},
  {tag:'0,03 millimeter',name:'Én celle',text:'Cellen er den minste enheten som lever. Den runde kulen er <strong>cellekjernen</strong>. Du har omtrent 30 000 milliarder celler.'},
  {tag:'0,005 millimeter',name:'Et kromosom',text:'I cellekjernen ligger <strong>kromosomene</strong>. De inneholder oppskriftene på deg.'},
  {tag:'11 nanometer',name:'DNA på spoler',text:'Kromosomet er én lang tråd som er viklet rundt proteiner. Tråden heter <strong>DNA</strong>. En nanometer er en milliontedels millimeter.'},
  {tag:'2 nanometer',name:'DNA',text:'DNA ser ut som en vridd stige. Hvert trinn er to <strong>baser</strong> som passer sammen. Det finnes fire slags baser, og her har de hver sin farge.'}
];
export const zoomIn={id:'zoom',nav:'Zoom inn',title:'Hva er du laget av?',mount(ctx) {
  const {stage}=ctx;let t=0,level=0,move=null;load(stage,'hand','animal','chromosome','nucleosome','dna');
  const zoom=new Zoom([
    {focus:(w,h)=>[w*.52,h*.62],draw(c,w,h){backdrop(c,w,h,'#4a2a22');const s=Math.min(w*.72,h*.98*391/585);picture(c,'hand',w/2,h*.52,s);}},
    {focus:(w,h)=>[w/2,h/2],draw(c,w,h) {
      c.fillStyle='#3b201b';c.fillRect(-w,-h,3*w,3*h);const s=Math.max(w,h)*.24;
      for (const [x,y,r,p] of skin) drawCell(c,w/2+x*s,h/2+y*s,s*r,{color:'#d98a6d',nucleus:1,nucleusColor:'#7a5fd0',wobble:.05,time:p+t*.15});
    }},
    {focus:(w,h)=>{const b=fit('animal',0,0,w,h);return [b[0]+b[2]*.575,b[1]+b[3]*.42];},draw(c,w,h){backdrop(c,w,h);const s=Math.min(w*.92,h*.92/cellShape.animal);picture(c,'animal',w/2,h/2,s);}},
    {focus:(w,h)=>[w*.53,h*.42],draw(c,w,h){backdrop(c,w,h,'#3b2568');const s=h*.86*366/675;for (const [x,y,k,a,n] of [[.17,.3,.34,.9,'chromosome-blue'],[.85,.27,.3,-.5,'chromosome'],[.2,.78,.3,-1.1,'chromosome'],[.82,.76,.36,.6,'chromosome-blue']]) picture(c,n,w*x,h*y,s*k*1.4,{alpha:.4,angle:a+Math.sin(t*.2+x*9)*.04});picture(c,'chromosome',w/2,h/2,s,{angle:.12});}},
    {focus:(w,h)=>[w*.5,h*.63],draw(c,w,h){backdrop(c,w,h,'#12385a');beads(c,w,h,t);}},
    {draw(c,w,h){backdrop(c,w,h,'#12385a');const s=Math.max(w*1.35,h*1.9);picture(c,'dna',w/2,h/2,s,{angle:-.22+Math.sin(t*.2)*.02});}}
  ],7);
  load(stage,'chromosome-blue');
  const tag=ctx.over('<strong></strong><span></span>','r2-id'),nav=ctx.over('<button type="button" class="quiet" data-out>Zoom ut</button><button type="button" data-in>Zoom inn</button>','r2-bottom r2-stagebuttons');
  nav.style.display='flex';
  const show=()=>{
    const l=lens[level];ctx.say(`<p>${l.text}</p>`);tag.firstElementChild.textContent=l.name;tag.lastElementChild.textContent=l.tag;ctx.describe(`${l.name}, omtrent ${l.tag}.`);
    nav.querySelector('[data-out]').hidden=!level;nav.querySelector('[data-in]').hidden=level===lens.length-1;
    if (level===lens.length-1&&!move) sort();
  };
  on(nav,'[data-in]',()=>{level=Math.min(lens.length-1,level+1);zoom.goal=level;show();stage.wake();});
  on(nav,'[data-out]',()=>{level=Math.max(0,level-1);zoom.goal=level;show();stage.wake();});
  const names=['Celle','Cellekjerne','Kromosom','Basepar'],right=[0,1,2,3];
  function sort() {
    ctx.extra(document.createElement('div'));
    const go=ctx.task('Sorter delene fra størst til minst.',{slot:'extra'});let n=0;
    const list=['Kromosom','Celle','Basepar','Cellekjerne'];
    const box=ctx.controls(`<div class="cy-tray" style="--n:2">${list.map(name=>`<button type="button" class="cy-chip" data-name="${name}">${name}</button>`).join('')}</div>`);move=true;
    on(box,'[data-name]',b=>{
      if (b.dataset.name!==names[n]) {go.hint(n?`Hva er størst av delene som er igjen? Zoom ut og se etter.`:'Hvilken del har alle de andre inni seg?');b.removeAttribute('data-no');void b.offsetWidth;b.setAttribute('data-no','');return;}
      n++;b.disabled=true;b.dataset.used='';b.textContent=`${n}. ${b.dataset.name}`;go.hint('');
      if (n===4) {go.complete('Celle, cellekjerne, kromosom, basepar.');ctx.finish();}
    });
  }
  show();
  return {step(dt){if (!stage.reduced) t+=dt;zoom.step(dt,stage.reduced);},draw(c,w,h){backdrop(c,w,h);zoom.draw(c,w,h);},
    pointer:{wheel(event){if (Math.abs(event.deltaY)<8||!zoom.still&&Math.abs(zoom.at-zoom.goal)>.4) return Math.abs(event.deltaY)>0&&level<lens.length-1&&level>0;const next=clamp(level+(event.deltaY<0?1:-1),0,lens.length-1);if (next===level) return false;level=next;zoom.goal=level;show();stage.wake();return true;}}};
}};

// ---------- 2. Three cells ----------
const hunt=[
  ['kjerne','Finn <strong>cellekjernen</strong>. Den er rund, og DNA ligger inni.','cellekjerne'],
  ['mito','Finn et <strong>mitokondrie</strong>. Det er avlangt og har brettet innside. Her frigjøres energi fra maten.','mitokondrie'],
  ['kloroplast','Finn et <strong>kloroplast</strong>. Det er ovalt og har stabler inni som fanger sollys.','kloroplast'],
  ['vakuole','Finn <strong>vakuolen</strong>. Den er en stor blære med vann som gjør cellen stiv.','vakuole'],
  ['vegg','Finn <strong>celleveggen</strong>. Den er en hard ramme utenfor cellemembranen.','cellevegg']
];
export const threeCells={id:'celletyper',nav:'Tre celler',title:'Tre slags celler',mount(ctx) {
  const {stage}=ctx;load(stage,'animal','plant','bacterium');let mode='pick',k=0,at=0,found={},layer,task;
  const places=(w,h)=>{const small=w<520,p=small?6:14;return {animal:fit('animal',p,h*.03,w/2-p*1.4,h*.46),plant:fit('plant',w/2+p*.4,h*.03,w/2-p*1.4,h*.46),bacterium:fit('bacterium',w*.17,h*.6,w*.66,h*.33)};};
  const big=(w,h)=>fit('plant',w*.03,h*.03,w*.94,h*.94);
  ctx.describe('Tre celler: en dyrecelle, en plantecelle og en bakterie.');
  ctx.say('<p>Alt som lever, er bygd av celler. Dyr og planter har store celler med mange deler. Bakterier er én liten celle.</p>');
  task=ctx.task('Én av cellene har ikke cellekjerne. Trykk på den.');
  layer=spots(ctx,['animal','plant','bacterium'].map((id,i)=>({id,label:`Celle ${i+1}`,rect:(w,h)=>places(w,h)[id]})),(id,b)=>{
    if (id!=='bacterium') {b.dataset.no='';task.hint('Se etter en stor, rund kule med tråder inni. Den er der.');return;}
    layer.end();layer=null;mode='bac';task.complete('Bakterien har ingen cellekjerne.');
    ctx.explain('<p>I <strong>bakterien</strong> ligger DNA fritt som en floke. De små ringene er ekstra DNA og heter <strong>plasmider</strong>. De blir viktige når vi kommer til bioteknologi.</p>');
    on(ctx.controls('<div class="g-row"><button type="button" data-go>Gå inn i plantecellen</button></div>'),'[data-go]',start);stage.wake();
  });
  function start() {
    mode='plant';ctx.clear('controls','learn');ctx.heading('Inne i plantecellen');ctx.describe('En plantecelle i nærbilde, skåret opp så delene inni synes.');ctx.say('');at=0;
    const list=[];for (const [id,all] of Object.entries(parts.plant)) all.forEach((p,i)=>list.push({id:`${id}-${i}`,round:true,label:`Del ${list.length+1} i cellen`,rect:(w,h)=>around(big(w,h),p,p[2])}));
    for (const [i,r] of [[0,[0,0,1,.075]],[1,[0,.94,1,.06]],[2,[0,0,.055,1]],[3,[.955,0,.045,1]]]) list.push({id:`vegg-${i}`,label:`Del ${list.length+1} i cellen`,rect:(w,h)=>{const b=big(w,h);return [b[0]+r[0]*b[2],b[1]+r[1]*b[3],r[2]*b[2],r[3]*b[3]];}});
    layer=spots(ctx,list,(id,b)=>{
      if (at>=hunt.length) return;const kind=id.split('-')[0];
      if (kind!==hunt[at][0]) {b.dataset.no='';setTimeout(()=>delete b.dataset.no,700);task.hint(`Det var ${{kjerne:'cellekjernen',mito:'et mitokondrie',kloroplast:'et kloroplast',vakuole:'vakuolen',vegg:'celleveggen'}[kind]}.`);return;}
      found[kind]=id;at++;next();
    });
    next();stage.wake();
  }
  function next() {
    if (at<hunt.length) {task=ctx.task(hunt[at][1]);return;}
    layer.end();layer=null;ctx.clear('task');
    ctx.task('Hvilke to av disse delene har også cellene i kroppen din?',{choices:['cellekjerne','kloroplast','mitokondrie','cellevegg'],correct:[0,2],wide:true,onPart:()=>'Riktig. Finn én til.',wrong:i=>i===1?'Kan huden din lage mat av sollys?':'Dyreceller er myke. De har bare en tynn cellemembran ytterst.',
      onRight(){ctx.explain('<p>Kloroplaster, vakuole og cellevegg finner du i planter. Alle tre cellene har DNA, cellemembran og ribosomer. Ribosomene er de små prikkene som lager proteiner.</p>');ctx.finish();}});
    stage.wake();
  }
  return {
    resize:(w,h)=>layer?.place(w,h),
    step(dt){k=near(k,mode==='plant'?1:0,stage.reduced?9:dt,3);},
    draw(c,w,h) {
      backdrop(c,w,h);const p=places(w,h),b=big(w,h),small=w<520,size=small?13:17;
      for (const id of ['animal','bacterium']) {const q=p[id];picture(c,id,q[0]+q[2]/2,q[1]+q[3]/2,q[2],{alpha:1-k});label(c,{animal:'dyrecelle',bacterium:'bakterie'}[id],q[0]+q[2]/2,q[1]+q[3]+size*1.05,{size,weight:700,alpha:1-k});}
      const q=p.plant.map((v,i)=>lerp(v,b[i],k));picture(c,'plant',q[0]+q[2]/2,q[1]+q[3]/2,q[2]);label(c,'plantecelle',q[0]+q[2]/2,q[1]+q[3]+size*1.05,{size,weight:700,alpha:1-k});
      if (mode==='bac') {const r=p.bacterium;pointer(c,r[0]+r[2]*.3,r[1]-h*.03,r[0]+r[2]*.36,r[1]+r[3]*.45);chip(c,'DNA',r[0]+r[2]*.3,r[1]-h*.035,{size:size*.9});pointer(c,r[0]+r[2]*.74,r[1]-h*.03,r[0]+r[2]*.675,r[1]+r[3]*.27);chip(c,'plasmid',r[0]+r[2]*.76,r[1]-h*.035,{size:size*.9});}
      if (k>.9) for (const [kind,,name] of hunt) if (found[kind]) {
        const [id,i]=found[kind].split('-'),spot=id==='vegg'?[.5,.03]:parts.plant[id][i];
        chip(c,name,b[0]+spot[0]*b[2],b[1]+spot[1]*b[3],{size:small?11.5:15});
      }
    }
  };
}};

// ---------- 3. Two metres in a tiny nucleus ----------
const packing=[
  [3,'DNA-tråden','Tråden er bare 2 nanometer tykk. Et hår er 40 000 ganger tykkere.'],
  [2,'Viklet på spoler','DNA er viklet rundt runde proteiner som heter <strong>histoner</strong>, som sytråd på sneller.'],
  [1,'Lagt i slynger','Spolene legger seg tett inntil hverandre, og tråden legger seg i slynger.'],
  [0,'Kromosom','Helt sammenpakket er DNA-tråden omtrent 10 000 ganger kortere. Nå kan den flyttes uten å gå i floke.']
];
export const pack={id:'pakking',nav:'Pakking',title:'To meter i en prikk',mount(ctx) {
  const {stage}=ctx;let t=0,goal=3,seen=new Set([3]),done=false,input;load(stage,'nucleosome','chromosome','dna');
  const zoom=new Zoom([
    {focus:(w,h)=>[w*.53,h*.36],draw(c,w,h){backdrop(c,w,h,'#3b2568');picture(c,'chromosome',w/2,h*.5,h*.88*366/675,{angle:.1});}},
    {focus:(w,h)=>[w*.5,h*.5],draw(c,w,h){backdrop(c,w,h,'#2a2f6a');coils(c,w,h,t);}},
    {focus:(w,h)=>[w*.5,h*.63],draw(c,w,h){backdrop(c,w,h,'#12385a');beads(c,w,h,t,{size:Math.max(w,h)*.18,count:9});}},
    {draw(c,w,h){backdrop(c,w,h,'#12385a');const s=Math.max(w*1.2,h*1.5);picture(c,'dna',w/2,h/2,s,{angle:-.16+Math.sin(t*.2)*.015});}}
  ],5);
  zoom.at=zoom.goal=3;
  ctx.describe('DNA-tråden i nærbilde.');
  ctx.say('<p>Cellekjernen er så liten at 150 av dem på rad blir én millimeter. Likevel har den plass til alt DNA-et ditt.</p>');
  ctx.task('Tenk deg at du trekker ut alt DNA fra én celle. Hvor lang blir tråden?',{choices:['2 millimeter','2 centimeter','2 meter'],correct:2,row:true,wrong:'Lengre. Tråden er svært tynn, så det er plass til mye.',onRight(){
    ctx.say('<p>Hvis cellekjernen var så stor som en fotball, ville DNA-tråden vært over 70 kilometer lang.</p>');
    input=ctx.controls('<label class="w2-range"><span>Pakk DNA</span><input type="range" min="0" max="3" step="0.01" value="0" aria-label="Pakk DNA sammen"></label>').querySelector('input');
    const go=ctx.task('Hvordan får cellen plass? Pakk tråden sammen.');
    input.addEventListener('input',()=>{
      goal=3-Number(input.value);zoom.goal=goal;const near=packing.find(([v])=>Math.abs(v-goal)<=.5);
      if (seen.last!==near[0]) {seen.last=near[0];seen.add(near[0]);ctx.explain(`<p>${near[2]}</p>`);ctx.describe(near[1]+'.');}
      if (goal<.06&&!done) {done=true;go.complete('Tråden er blitt et kromosom.');
        ctx.task('Når er det viktigst for cellen at DNA er tett pakket?',{slot:'extra',choices:['Når genene skal leses','Når cellen skal dele seg'],correct:1,wrong:'Når et gen skal leses, må tråden pakkes ut igjen.',onRight:()=>ctx.finish()});}
      stage.wake();
    });
  }});
  const tag=ctx.over('<strong></strong>','r2-id');
  return {
    step(dt){if (!stage.reduced) t+=dt;zoom.step(dt,stage.reduced);},
    draw(c,w,h){backdrop(c,w,h);zoom.draw(c,w,h);const near=packing.find(([v])=>Math.abs(v-zoom.at)<=.5);if (input&&tag.firstElementChild.textContent!==near[1]) tag.firstElementChild.textContent=near[1];}
  };
}};
