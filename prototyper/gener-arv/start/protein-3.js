import {load,picture,label,chip,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,tau,drawBase,drawStrand,bases,near,ink,rnaPair,dnaPair,complement,ball,pick,shuffled,mix,alpha} from '../kit/paint.js?v=20261230-ga1';
import {on,letters,letterButtons} from '../kit/lesson.js?v=20261230-ga1';
import {translate,aminoColor,aminoName,toRna,codons} from '../kit/code.js?v=20261230-ga1';
import {Folding} from '../kit/fold.js?v=20261230-ga1';
import {Wheel} from './protein-2.js?v=20261230-ga1';

// ---------- 7. The chain folds itself ----------
export const fold={id:'folding',nav:'Folding',title:'Kjeden folder seg',mount(ctx) {
  const {stage}=ctx,chain=new Folding();load(stage,'hemoglobin');
  let mode='loose',heme=0,stretched=false,task,heat=0,since=0,group=0,spin=null,best=0;
  const view=(w,h)=>[w/2,h*(w<520?.5:.49),Math.min(w/68,h/62)*lerp(.62,1,smooth(0,1,chain.pull))];
  ctx.describe('En lang, løs kjede av fargede kuler. Hver kule er en aminosyre.');
  ctx.say('<p>Her er hele kjeden, alle 146 aminosyrene. Den er like lang som den skal være, men den kan ikke frakte oksygen ennå.</p>');
  const start=ctx.over('<button type="button" id="g-fold">Slipp den løs i cellen</button>','r2-bottom r2-stagebuttons');
  on(start,'#g-fold',()=>{start.remove();mode='fold';stage.wake();ctx.say('<p>Noen aminosyrer trekker på hverandre. Andre vil bort fra vannet og legger seg innerst. Derfor krøller kjeden seg alltid til den samme formen.</p>');if (stage.reduced) {chain.pull=1;chain.finish();folded();}});
  function folded() {
    mode='pull';stage.canvas.dataset.grab='';ctx.describe('Kjeden har krøllet seg til en tett klump. En rød skive med jern sitter i en lomme.');
    ctx.explain('<p>Et protein er ferdig først når det har riktig form. Inni klumpen er det en lomme til en rød skive med jern.</p>');
    task=ctx.task('Ta tak i kjeden, dra den ut og slipp.');
    ctx.controls('<div class="g-row"><button type="button" class="secondary" data-tug>Rykk i kjeden</button></div>').addEventListener('click',event=>{if (event.target.closest('[data-tug]')) tug();});
  }
  // The same pull without a pointer.
  let auto=null;
  function tug() {if (mode==='pull') {auto={t:0};stage.wake();if (stage.reduced) {stretched=true;released();}}}
  function released() {
    if (!stretched||task.done) return;
    task.complete('Den finner tilbake til den samme formen.');ctx.clear('controls');
    ctx.explain('<p>Formen er bestemt av <strong>rekkefølgen</strong> av aminosyrer. Og rekkefølgen er bestemt av genet.</p>');
    ctx.task('Hva tror du skjer med proteiner som blir for varme?',{slot:'extra',choices:['De blir sterkere','De mister formen','De deler seg i aminosyrer'],correct:1,wrong:i=>i?'Båndene langs kjeden tåler mye varme. Kreftene som holder klumpen sammen, er svakere.':'Tenk på eggehvite i en varm panne.',onRight:warm});
  }
  function warm() {
    mode='heat';ctx.clear('task','learn');ctx.heading('For varmt');
    ctx.say('<p>Et protein som har mistet formen, kan ikke gjøre jobben sin. Vi sier at det er <strong>denaturert</strong>.</p>');
    const input=ctx.controls('<label class="w2-range"><span>Temperatur: <output>37 °C</output></span><input type="range" min="37" max="90" value="37" aria-label="Temperatur"></label>').querySelector('input');
    const t=ctx.task('Varm opp proteinet til formen er borte.',{slot:'extra'});
    input.addEventListener('input',()=>{
      const v=Number(input.value);heat=clamp((v-37)/45);input.previousElementSibling.querySelector('output').textContent=v+' °C';stage.wake();
      if (v>=72&&!t.done) setTimeout(()=>{if (t.done) return;t.complete('Formen er borte, men kjeden er hel.');ctx.explain('<p>Det er dette som skjer når eggehvite blir hvit og stiv i panna. Høy feber er farlig fordi noen av kroppens proteiner begynner å miste formen.</p>');ctx.controls('<div class="g-row"><button type="button" data-four>Sett sammen hemoglobinet</button></div>').addEventListener('click',event=>{if (event.target.closest('[data-four]')) four();});},stage.reduced?0:900);
    });
  }
  function four() {
    mode='four';since=0;heat=0;delete stage.canvas.dataset.grab;ctx.heading('Fire kjeder blir ett protein');ctx.clear('controls','extra','learn');
    ctx.describe('Fire foldede kjeder ligger tett sammen og danner ett hemoglobin.');
    ctx.say('<p>To kjeder av denne typen og to av en annen legger seg sammen. Da er hemoglobinet ferdig, og blodet kan frakte oksygen.</p>');
    ctx.explain('<p><strong>Gen → mRNA → kjede av aminosyrer → foldet protein.</strong></p><p>Slik blir en rekkefølge av bokstaver til en egenskap i kroppen din.</p>');ctx.finish();stage.wake();
  }
  const grab=(x,y)=>{
    const [cx,cy,s]=view(stage.width,stage.height);let hit=null,near2=(stage.width<520?46:40)**2;
    for (let i=0;i<chain.n;i++) {const [px,py,z]=chain.project(cx,cy,s,[chain.p[3*i],chain.p[3*i+1],chain.p[3*i+2]]),d=(px-x)**2+(py-y)**2-z*14;if (d<near2) {near2=d;hit={i,z};}}
    return hit;
  };
  const span=()=>{let far=0;const {p,n}=chain;for (let i=0;i<n;i+=3) far=Math.max(far,Math.hypot(p[3*i],p[3*i+1],p[3*i+2]));return far;};
  return {
    pointer:{
      down(x,y) {if (mode==='loose'||mode==='fold'||mode==='four') return;const hit=grab(x,y);if (hit) {const [cx,cy,s]=view(stage.width,stage.height);chain.held={i:hit.i,z:hit.z,at:chain.unproject(cx,cy,s,x,y,hit.z)};best=0;}else spin={x,turn:chain.turn};stage.wake();},
      move(x,y) {if (chain.held) {const [cx,cy,s]=view(stage.width,stage.height);chain.held.at=chain.unproject(cx,cy,s,x,y,chain.held.z);if (chain.error>3.2) stretched=true;}else if (spin) chain.turn=spin.turn+(x-spin.x)*.011;},
      up() {spin=null;if (chain.held) {chain.held=null;if (mode==='pull') released();}},cancel() {spin=null;chain.held=null;}
    },
    step(dt) {
      since+=dt;const rot=stage.reduced?0:.22;
      if (!chain.held&&!spin) chain.turn+=dt*rot*(mode==='loose'?0:1);
      if (mode!=='loose') chain.pull=Math.min(1,chain.pull+dt*(mode==='fold'?.17:.6));
      chain.heat=near(chain.heat,heat,dt,3);
      if (auto) {auto.t+=dt;const u=auto.t;if (u<1.1) {chain.held={i:20,z:0,at:[-75*easeOut(u),45*easeOut(u),0]};}else {chain.held=null;auto=null;stretched=true;released();}}
      if (mode!=='four'||since<1.2) {const loops=stage.reduced?6:1;for (let i=0;i<loops;i++) chain.step(dt);}
      heme=near(heme,(mode==='pull'||mode==='four'||mode==='heat')&&chain.heat<.45?1:mode==='fold'&&chain.error<2.4?1:0,dt,2.2);
      if (mode==='fold'&&chain.error<1.5) folded();
    },
    draw(c,w,h) {
      const [x,y,s]=view(w,h);backdrop(c,w,h,mode==='heat'?mix('#12334a','#6b1f14',heat):'#12384f');
      const f=mode==='four'?smooth(.9,2,since):0;
      if (f<1) {if (chain.pull>.5) glow(c,x,y,s*40,mix('#3a8fc0','#ff7043',heat),.16);chain.draw(c,x,y,s*lerp(1,.62,f),{heme,alpha:1-f});}
      if (f>0) {const size=Math.min(w*.7,h*.86);picture(c,'hemoglobin',x,y,size*lerp(.8,1,f),{alpha:f});}
      if (mode==='loose') label(c,'146 aminosyrer',x,h*(w<520?.1:.8),{size:15,weight:700});
    }
  };
}};

// ---------- 8. From gene to protein, without end ----------
export const recipes=[
  ['insulin','ATGGCCCTGTGGATGCGC','Insulin senker blodsukkeret.'],
  ['hemoglobin (den ene kjeden)','ATGGTGCATCTGACTCCTGAGGAG','Hemoglobin frakter oksygen i blodet.'],
  ['hemoglobin (den andre kjeden)','ATGGTGCTGTCTCCTGCCGACAAG','To slike kjeder sitter i hvert hemoglobin.'],
  ['et fargesynsprotein i øyet','ATGGCCCAGCAGTGGAGCCTC','Proteinet gjør at du kan se rødt lys.'],
  ['kanalproteinet CFTR','ATGCAGAGGTCGCCTCTGGAA','Feil i dette genet gir cystisk fibrose.'],
  ['kollagen','ATGTTCAGCTTTGTGGACCTC','Kollagen gir styrke til hud, sener og bein.'],
  ['aktin','ATGGATGATGATATCGCCGCG','Aktin gjør at musklene kan trekke seg sammen.']
];
const kinds=['rna','acid','anti','dna','acid2'];
export function makePuzzle(kind=pick(kinds),last='') {
  const [name,text,fact]=pick(recipes.filter(r=>r[0]!==last)),n=kind==='acid'?3:2,from=Math.floor(Math.random()*(text.length/3-n+1))*3,gene=text.slice(from,from+3*n),rna=toRna(gene);
  return {kind,name,fact,start:from===0,gene,template:complement(gene),rna,anti:complement(rna,rnaPair),acids:codons(rna).map(translate)};
}
const asks={
  rna:['Hvilken mRNA-kopi får du av DNA-tråden?','AUGC'],anti:['Hvilke antikodoner passer til mRNA-et?','AUGC'],dna:['Hvordan så DNA-tråden ut som ble kopiert?','ATGC'],
  acid:['Hvilke aminosyrer gir dette mRNA-et?'],acid2:['Hvilke aminosyrer gir denne DNA-tråden? Finn mRNA først.']
};
export const practice={id:'fra-gen-til-protein',nav:'Øv',title:'Fra gen til protein',mount(ctx) {
  const {stage}=ctx,wheel=new Wheel();let puzzle,given=[],task,t=0,streak=0,solved=0,shake=0,order=[],busy=false,misses=0,scratch='';
  const target=()=>({rna:puzzle.rna,anti:puzzle.anti,dna:puzzle.template,acid:puzzle.acids,acid2:puzzle.acids})[puzzle.kind];
  ctx.describe('Radene viser DNA, mRNA, tRNA og aminosyrer for et lite stykke av et ekte gen. Én rad mangler.');
  function next() {
    if (!order.length) order=shuffled(kinds);
    puzzle=makePuzzle(solved<2?['rna','acid'][solved]:order.pop(),puzzle?.name);given=[];busy=false;misses=0;scratch='';wheel.path='';
    const [ask,list]=asks[puzzle.kind];
    ctx.say('');ctx.clear('learn','extra');
    if (list) on(ctx.controls(letterButtons(list)),'[data-base]',b=>put(b.dataset.base));
    else {
      const right=[...new Set(puzzle.acids)],more=shuffled(['Val','Leu','Pro','Glu','Ser','Lys','His','Ala','Gly','Asp','Met','Trp'].filter(a=>!right.includes(a))).slice(0,6-right.length);
      on(ctx.controls(`<div class="g-grid three" role="group" aria-label="Aminosyrer">${shuffled([...right,...more]).map(a=>`<button type="button" class="secondary" data-acid="${a}"><span class="g-acid" style="--c:${aminoColor(a)}">${a}</span></button>`).join('')}</div>`),'[data-acid]',b=>put(b.dataset.acid));
    }
    task=ctx.task(ask);stage.wake();
  }
  function put(value) {
    const goal=target();if (busy||given.length>=goal.length) return;
    const need=goal[given.length];
    if (value!==need) {
      shake=.5;misses++;streak=0;const i=given.length;
      task.hint(puzzle.kind==='rna'?`Under ${puzzle.template[i]} skal det stå en bokstav som passer. ${puzzle.template[i]==='A'?'RNA har ikke T.':''}`:puzzle.kind==='anti'?`Hvilken bokstav passer til ${puzzle.rna[i]}?`:puzzle.kind==='dna'?`Hvilken DNA-bokstav gir ${puzzle.rna[i]} i kopien?`:puzzle.kind==='acid2'&&misses<2?'Skriv av DNA-tråden til mRNA først. Så leser du i hjulet.':`Finn ${codons(puzzle.rna)[i]} i hjulet, fra midten og utover.`);
      if (misses>=2&&puzzle.acids===goal) {wheel.path=codons(puzzle.rna)[i];scratch=puzzle.rna.slice(0,3*(i+1));}
      stage.wake();return;
    }
    task.hint('');given.push(value);wheel.path='';misses=0;
    if (given.length===goal.length) {
      busy=true;solved++;streak++;task.complete('Riktig.');
      ctx.explain(`<p>Dette er ${puzzle.start?'starten på':'et stykke av'} oppskriften på <strong>${puzzle.name}</strong>. ${puzzle.fact}</p>`);
      ctx.controls('<div class="g-row"><button type="button" data-next>Ny oppgave</button></div>').addEventListener('click',event=>{if (event.target.closest('[data-next]')) next();});
      if (solved>=3) ctx.finish();
    }
    stage.wake();
  }
  next();
  const rowNames={dna:'DNA-tråden som kopieres',rna:'mRNA',anti:'antikodon på tRNA',acid:'aminosyrer'};
  return {
    pointer:{down(x,y) {if (busy||!puzzle.kind.startsWith('acid')) return;const hit=wheel.hit(x,y);if (hit?.ring===4) put(translate(hit.codon));else if (hit) {wheel.path=hit.codon.slice(0,hit.ring);stage.wake();}}},
    key(event) {const b=event.key.toUpperCase(),list=asks[puzzle.kind][1];if (b.length===1&&list?.includes(b)) {put(b);return true;}return false;},
    step(dt){if (!stage.reduced) t+=dt;shake=Math.max(0,shake-dt);},
    draw(c,w,h) {
      backdrop(c,w,h);
      const small=w<620,n=puzzle.gene.length,kind=puzzle.kind,area=small?w:w*.52,tile=Math.min(small?(kind==='acid2'?27:36):46,(area-36)/n),letter=tile*1.12,r=small?Math.min(w*.47,h*.315):Math.min(h*.44,w*.235),useWheel=kind.startsWith('acid');
      const x0=(small?w/2:area/2+8)-n*tile/2,showAnti=!kind.startsWith('acid2')&&kind!=='rna'&&kind!=='dna'||busy,gap=small?(useWheel?Math.min(letter*1.55,h*(kind==='acid2'?.123:.17)):h*.24):letter*2.05,top=small?(useWheel?31:h*.1):h*.5-gap*1.62;
      const all=[['dna',puzzle.template,kind==='dna'],['rna',puzzle.rna,kind==='rna'],['anti',puzzle.anti,kind==='anti'],['acid',puzzle.acids,kind.startsWith('acid')]],rows=small?all.filter(([id])=>useWheel?(id==='acid'||id==='rna'||kind==='acid2'&&id==='dna'):true):all;
      const s=shake>0?Math.sin(shake*50)*5*shake*2:0;
      rows.forEach(([id,list,ask],k)=>{
        const y=top+k*gap,size=small?11.5:14.5;
        label(c,rowNames[id],small?w/2:x0-2,y-size*.85-(id==='acid'?0:tile*.3),{size,weight:650,align:small?'center':'left',color:ask&&!busy?'#ffe08a':'#a9c3cf'});
        const hide=id==='rna'&&kind==='acid2'&&!busy||id==='anti'&&!showAnti,up=id==='dna'?true:false;
        if (id==='acid') {
          list.forEach((to,i)=>{
            const x=x0+(3*i+1.5)*tile,yy=y+letter*.62,rr=Math.min(tile*.95,letter*.78),got=!ask||busy||i<given.length;
            if (i) {c.strokeStyle='#d6e3ea66';c.lineWidth=5;c.beginPath();c.moveTo(x-3*tile+rr,yy);c.lineTo(x-rr,yy);c.stroke();}
            if (got&&(ask||busy)) {ball(c,x,yy,rr,aminoColor(to));label(c,to,x,yy+1,{size:rr*.62,weight:800,color:'#0b2130',halo:false});}
            else {const now=ask&&i===given.length;c.setLineDash([5,5]);c.lineWidth=2;c.strokeStyle=now?'#ffe08a':'#5f7c8b';c.beginPath();c.arc(x+(now?s:0),yy,rr-1,0,tau);c.stroke();c.setLineDash([]);if (now) label(c,'?',x+s,yy+1,{size:rr*.9,weight:800,color:'#ffe08a'});}
          });
          return;
        }
        const count=ask&&!busy?given.length:hide?(id==='rna'?scratch.length:0):n;
        if (count) drawStrand(c,list.slice(0,count),x0,y+(up?letter:0),{w:tile,h:letter*.86,up,kind:id==='dna'?'dna':'rna'});
        for (let i=count;i<n;i++) {
          const now=ask&&i===given.length;if (hide&&id==='anti') {if (i%3===1) label(c,'·',x0+(i+.5)*tile,y+letter*.5,{size:20,color:'#5f7c8b'});continue;}
          c.setLineDash([4,4]);c.lineWidth=now?2.2:1.4;c.strokeStyle=now?'#ffe08a':'#4f6d7c';c.beginPath();c.roundRect(x0+i*tile+2+(now?s:0),y+3,tile-4,letter*.92,5);c.stroke();c.setLineDash([]);
          if (now) label(c,'?',x0+(i+.5)*tile+s,y+letter*.52,{size:tile*.6,weight:800,color:'#ffe08a'});
        }
      });
      // Codon borders.
      c.strokeStyle='#ffffff1c';c.lineWidth=1.5;for (let i=1;i<n/3;i++) {const x=x0+3*i*tile;c.beginPath();c.moveTo(x,top-4);c.lineTo(x,top+(rows.length-1)*gap+letter);c.stroke();}
      wheel.place(small?w/2:w*.755,small?h-r-6:h/2,r);
      if (useWheel||!small) {c.save();if (!useWheel) c.globalAlpha=.3;wheel.draw(c);c.restore();}
      if (streak>1) label(c,`${streak} på rad`,small?w-44:w-60,small?14:22,{size:14,weight:750,color:'#b9f2d8'});
    }
  };
}};
