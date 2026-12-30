import {load,picture,label,chip,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,near,alpha,ink,muted,ball,mix,light,dark,shuffled,pick,nb,roundRect,arrow,chromatid,mother,father} from '../kit/paint.js?v=20261230-ga1';
import {on} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {carry} from '../kit/carry.js?v=20261230-ga1';
import {pea,pod,peaArt} from '../kit/peas.js?v=20261230-ga1';

// ---------- 1. Mendel's peas ----------
export const peas={id:'erter',nav:'Mendels erter',title:'Hvor ble det av det grønne?',mount(ctx) {
  const {stage}=ctx;load(stage,...peaArt);let step=0,since=0,pods=[],count=[0,0],t=0,task,fast=0;
  ctx.describe('En gul og en grønn ert.');
  ctx.say('<p>I 1856 begynte munken <strong>Gregor Mendel</strong> å krysse erteplanter i klosterhagen. Han ville finne ut hvordan egenskaper går i arv.</p>');
  ctx.task('En plante fra en gul ert krysses med en fra en grønn. Hvilken farge får barna, tror du?',{choices:['Alle blir gule','Alle blir grønne','Halvparten av hver','Gulgrønne'],correct:0,wide:true,wrong:'Det trodde mange på Mendels tid også. Prøv et annet svar.',onRight(){
    step=1;since=0;ctx.describe('Alle ertene i belgen er gule.');ctx.explain('<p>Alle ble gule. Det grønne så ut til å være borte. Så krysset Mendel to av de gule barna med hverandre.</p>');
    on(ctx.controls('<div class="g-row"><button type="button" data-go>Kryss to av barna</button></div>'),'[data-go]',second);stage.wake();}});
  function second() {
    step=2;pods=[];count=[0,0];ctx.clear('task','learn');ctx.heading('Det grønne kommer tilbake');ctx.describe('Belger med erter fra to gule foreldre. Noen er grønne.');
    ctx.say('<p>Begge foreldrene er gule. Åpne flere belger, og tell ertene.</p>');
    on(ctx.controls('<div class="g-row"><button type="button" data-pod>Åpne en belg</button><button type="button" class="secondary" data-many>Åpne 50</button></div>'),'button',b=>{const n=b.hasAttribute('data-many')?50:1;for (let i=0;i<n;i++) open();stage.wake();if (count[0]+count[1]>=24&&!task.done) ask();});
    task=ctx.task('Hvor stor del blir grønne?');open();stage.wake();
  }
  function open() {const list=Array.from({length:8},()=>Math.random()>=.25);for (const y of list) count[y?0:1]++;pods.unshift({list,t:0});pods=pods.slice(0,6);}
  let asked=false;
  function ask() {
    if (asked) return;asked=true;task=ctx.task('Omtrent hvor stor del av ertene er grønne?',{choices:['Halvparten','En fjerdedel','En tiendedel'],correct:1,row:true,wrong:'Sammenlikn de to stolpene. Åpne flere belger hvis du er usikker.',onRight(){
      ctx.explain('<p>Mendel talte 6022 gule og 2001 grønne, altså nesten nøyaktig tre gule for hver grønne. Han forsto at de gule ertene måtte bære på noe grønt uten at det syntes.</p>');ctx.finish();}});
  }
  return {
    step(dt){if (!stage.reduced) t+=dt;since+=dt*(stage.reduced?9:1);for (const p of pods) p.t+=dt*(stage.reduced?9:1);},
    draw(c,w,h) {
      backdrop(c,w,h,'#24452f');const small=w<520,size=small?13:17;
      if (step<2) {
        const s=Math.min(w*.2,h*.3),y=h*.27;pea(c,w*.29,y,s,true,{angle:Math.sin(t)*.05});pea(c,w*.71,y,s,false,{angle:-Math.sin(t*.9)*.05});label(c,'×',w/2,y,{size:s*.5,weight:700});
        label(c,'foreldre',w/2,y+s*.75,{size,weight:650,color:muted});
        if (step===1) {pod(c,w/2,h*.7,Math.min(w*.7,h*1.05),Array(8).fill(true),{show:clamp(since/1.3)});label(c,'barna',w/2,h*.9,{size,weight:650,color:muted});}
        else {c.setLineDash([7,7]);c.strokeStyle='#8fb79a';c.lineWidth=2;roundRect(c,w/2-w*.3,h*.6,w*.6,h*.2,h*.1);c.stroke();c.setLineDash([]);label(c,'?',w/2,h*.7,{size:h*.12,weight:800,color:'#ffe08a'});}
        return;
      }
      const cols=small?2:2,pw=Math.min(w*.43,h*.62),rh=h*.235;
      pods.forEach((p,i)=>{const x=w*(i%2?.74:.27),y=h*.135+Math.floor(i/2)*rh;pod(c,x,y,pw,p.list,{show:clamp(p.t/(i?.4:.9)),alpha:1-.1*Math.floor(i/2)});});
      const n=count[0]+count[1],bx=w*.08,bw=w*.84,by=h*.86,bh=h*.045,g=n?count[0]/n:0;
      c.fillStyle='#e9c63f';roundRect(c,bx,by,bw*g,bh,6);c.fill();c.fillStyle='#6fbf4a';roundRect(c,bx+bw*g+2,by,bw*(1-g)-2,bh,6);c.fill();
      for (let i=1;i<4;i++) {c.fillStyle='#ffffff66';c.fillRect(bx+bw*i/4-1,by-5,2,bh+10);}
      label(c,`${nb(count[0])} gule`,bx,by-h*.04,{size:size*1.1,weight:750,align:'left',color:'#ffe37a'});label(c,`${nb(count[1])} grønne`,bx+bw,by-h*.04,{size:size*1.1,weight:750,align:'right',color:'#b4ec94'});
    }
  };
}};

// ---------- 2. Two of each ----------
export const alleles={id:'to-av-hver',nav:'To av hver',title:'Du har to av hvert gen',mount(ctx) {
  const {stage}=ctx;load(stage,...peaArt);let pair=['E','E'],t=0,turn=[0,0],mix2=1,task,goal=0,layer,busy=false;
  ctx.describe('En stor gul ert med to kromosomer. På begge står det en stor E.');
  ctx.say('<p>Kromosomer kommer i par, ett fra mor og ett fra far. Erten har derfor <strong>to</strong> utgaver av genet for farge. <strong>E</strong> gir gul farge, og <strong>e</strong> gir grønn.</p>');
  layer=spots(ctx,[0,1].map(i=>({id:String(i),label:i?'Bytt genet fra far':'Bytt genet fra mor',rect:(w,h)=>{const g=geo(w,h);return [g.x(i)-g.cw*1.3,g.y-g.len/2-8,g.cw*2.6,g.len+16];}})),id=>{
    if (busy) return;const i=Number(id);pair[i]=pair[i]==='E'?'e':'E';turn[i]=1;ctx.describe(`Erten har ${pair.join('')} og er ${pair.includes('E')?'gul':'grønn'}.`);stage.wake();judge();});
  const geo=(w,h)=>{const small=w<520,s=Math.min(w*.4,h*.56),len=Math.min(h*.5,w*.42),cw=len*.17;return {small,s,len,cw,px:w*.28,y:h*.46,x:i=>w*(small?.64:.62)+i*cw*(small?3:3.4)};};
  const goals=[
    ['Lag en grønn ert. Trykk på kromosomene for å bytte utgave.',()=>pair.join('')==='ee','To ganger e.','<p>Grønn farge vises bare når begge er <strong>e</strong>. En slik utgave kalles <strong>recessiv</strong>, altså vikende. <strong>E</strong> er <strong>dominant</strong>: Den vises selv om det bare er én av den.</p>'],
    ['Lag en gul ert som kan få grønne barn.',()=>pair.includes('E')&&pair.includes('e'),'En gul ert som bærer på e.','<p>Du ser ikke på erten at den har <strong>e</strong>. Hva den har av gener, kalles <strong>genotype</strong>. Det du kan se, kalles <strong>fenotype</strong>.</p>']
  ];
  function judge() {
    if (!goals[goal][1]()) {if (goal===1) task.hint(pair[0]==='E'?'Denne har ingen e å gi videre.':'Denne er grønn.');return;}
    busy=true;task.complete(goals[goal][2]);ctx.explain(goals[goal][3]);goal++;
    if (goal===1) on(ctx.controls('<div class="g-row"><button type="button" data-next>Neste</button></div>'),'[data-next]',()=>{busy=false;ctx.clear('controls','learn');task=ctx.task(goals[1][0]);});
    else {layer.end();layer=null;ctx.task('Når de to er like, kalles det <strong>homozygot</strong>. Når de er ulike, kalles det <strong>heterozygot</strong>. Hva er denne erten?',{slot:'extra',choices:['Homozygot','Heterozygot'],correct:1,wrong:'Er E og e like?',onRight:()=>ctx.finish()});}
  }
  task=ctx.task(goals[0][0]);
  return {
    leave:()=>layer?.end(),resize:(w,h)=>layer?.place(w,h),
    step(dt){if (!stage.reduced) t+=dt;turn=turn.map(v=>Math.max(0,v-dt*(stage.reduced?99:3)));mix2=near(mix2,pair.includes('E')?1:0,stage.reduced?9:dt,4);},
    draw(c,w,h) {
      backdrop(c,w,h,'#24452f');const g=geo(w,h),bob=Math.sin(t*1.1)*.05;
      picture(c,'pea-green',g.px,g.y,g.s,{angle:bob});picture(c,'pea-yellow',g.px,g.y,g.s,{angle:bob,alpha:mix2});
      pair.forEach((letter,i)=>{const x=g.x(i),k=Math.abs(Math.cos(turn[i]*Math.PI)),color=i?father:mother;chromatid(c,x,g.y,g.len,g.cw,{parts:[[0,1,color]],waist:.42});
        const y=g.y+g.len*.2,r=g.cw*.92;c.save();c.translate(x,y);c.scale(Math.max(.05,k),1);c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=letter==='E'?'#ffd84d':'#8bd45f';c.fill();c.lineWidth=2.5;c.strokeStyle='#ffffffcc';c.stroke();label(c,letter,0,1,{size:r*1.35,weight:800,color:'#0b2130',halo:false});c.restore();
        label(c,i?'fra far':'fra mor',x,g.y+g.len*.56+(g.small?14:22),{size:g.small?12:15,weight:650,color:i?'#a9d2ff':'#ffb3a5'});});
      label(c,pair.slice().sort().join(''),g.px,g.y+g.s*.5+(g.small?20:32),{size:g.small?22:32,weight:800});
    }
  };
}};

// ---------- 3. A table for crossing ----------
export const square={id:'krysning',nav:'Krysningsskjema',title:'Regn ut hva barna kan bli',mount(ctx) {
  const {stage}=ctx;load(stage,...peaArt);let set=0,t=0,move,task,sim=null,simT=0;const filled=new Map();
  const crosses=[{m:['E','e'],f:['E','e']},{m:['E','e'],f:['e','e']}];
  const cell=(k,w,h)=>{const small=w<520,s=Math.min(w*.3,h*.305),x0=w*(small?.56:.54)-s,y0=h*.61-s;return [x0+(k%2)*s,y0+Math.floor(k/2)*s,s];};
  const want=k=>[crosses[set].f[k%2],crosses[set].m[Math.floor(k/2)]].sort().join('');
  ctx.describe('Et skjema med to rader og to kolonner. Mors gener står til venstre, fars gener står øverst.');
  function begin() {
    filled.clear();sim=null;const {m,f}=crosses[set],list=[0,1,2,3].map(want);
    ctx.say(set?'<p>Nå er den ene forelderen grønn.</p>':'<p>Hver forelder gir <strong>én</strong> av sine to. Mors står til venstre og fars øverst. Hver rute er ett mulig barn.</p>');
    move=carry(ctx,{label:'Kombinasjoner',columns:4,chips:shuffled(list).map((x,i)=>({id:`${x}-${i}`,html:`<strong style="font-size:20px">${x}</strong>`})),
      spots:[0,1,2,3].map(k=>({id:String(k),label:`Rad ${Math.floor(k/2)+1} (${m[Math.floor(k/2)]} fra mor), kolonne ${k%2+1} (${f[k%2]} fra far)`,rect:(w,h)=>{const [x,y,s]=cell(k,w,h);return [x+4,y+4,s-8,s-8];}})),
      onDrop(id,place){const k=Number(place),x=id.split('-')[0];if (filled.has(k)) return null;if (x!==want(k)) {task.hint(`Ruten får ${crosses[set].m[Math.floor(k/2)]} fra mor og ${crosses[set].f[k%2]} fra far.`);return false;}
        filled.set(k,0);move.done(place);task.hint('');if (filled.size===4) full();return true;}});
    task=ctx.task('Fyll ut skjemaet.');stage.wake();
  }
  function full() {
    move.end();ctx.clear('controls');task.complete('Skjemaet er ferdig.');
    const right=set?1:0;ctx.task('Hvor stor er sjansen for at et barn blir grønt?',{slot:'extra',choices:['25 %','50 %','75 %'],correct:right,row:true,wrong:'Tell rutene med ee. Hver rute er 25 %.',onRight(){
      if (!set) {ctx.explain('<p>Én av fire ruter er <strong>ee</strong>. Derfor fikk Mendel tre gule for hver grønne.</p>');on(ctx.controls('<div class="g-row"><button type="button" data-next>Prøv en annen krysning</button></div>'),'[data-next]',()=>{set=1;ctx.clear('controls','learn','extra');begin();});}
      else {ctx.explain('<p>Sjansen gjelder for <strong>hvert</strong> barn. Selv om det første ble grønt, er sjansen like stor for det neste.</p>');sim=Array.from({length:100},()=>Math.random()<.5);simT=0;ctx.describe(`100 tilfeldige barn: ${sim.filter(Boolean).length} gule og ${sim.filter(q=>!q).length} grønne.`);ctx.finish();}
    }});
  }
  begin();
  return {
    leave:()=>move?.end(),resize:(w,h)=>move?.place(w,h),
    step(dt){if (!stage.reduced) t+=dt;for (const [k,v] of filled) filled.set(k,Math.min(1,v+dt*(stage.reduced?9:3)));simT+=dt*(stage.reduced?9:1);},
    draw(c,w,h) {
      backdrop(c,w,h,'#24452f');const small=w<520,{m,f}=crosses[set];
      if (sim) {
        const cols=w>h?14:10,lines=Math.ceil(100/cols),s=Math.min((w-30)/cols,h*.84/lines),x0=(w-cols*s)/2,y0=h*.03;
        sim.forEach((y,i)=>{const u=easeOut(clamp(simT*60-i)/1);if (u>0) pea(c,x0+(i%cols+.5)*s,y0+(Math.floor(i/cols)+.5)*s,s*.86*u,y);});
        const n=sim.filter(Boolean).length;label(c,`${n} gule og ${100-n} grønne`,w/2,h*.94,{size:small?15:20,weight:750});return;
      }
      const [x,y,s]=cell(0,w,h),disc=(letter,px,py,r,color)=>{c.beginPath();c.arc(px,py,r,0,tau);c.fillStyle=letter==='E'?'#ffd84d':'#8bd45f';c.fill();c.lineWidth=3;c.strokeStyle=color;c.stroke();label(c,letter,px,py+1,{size:r*1.3,weight:800,color:'#0b2130',halo:false});};
      const r=s*.17;for (const i of [0,1]) {disc(f[i],x+(i+.5)*s,y-r*1.4,r,father);disc(m[i],x-r*1.4,y+(i+.5)*s,r,mother);}
      const pf=f.includes('E'),pm=m.includes('E');pea(c,x+s,y-r*(small?3.6:3.75),r*1.9,pf);label(c,'far',x+s+r*1.7,y-r*3.7,{size:small?13:17,weight:700,color:'#a9d2ff',align:'left'});
      pea(c,x-r*(small?3.55:3.9),y+s,r*1.9,pm);label(c,'mor',x-r*(small?3.55:3.9),y+s+r*1.5,{size:small?13:17,weight:700,color:'#ffb3a5'});
      for (let k=0;k<4;k++) {const [cx,cy]=cell(k,w,h);c.fillStyle='#ffffff12';roundRect(c,cx+3,cy+3,s-6,s-6,12);c.fill();c.lineWidth=2;c.strokeStyle='#8fb79a';c.stroke();
        if (filled.has(k)) {const u=easeOut(filled.get(k)),word=want(k);pea(c,cx+s/2,cy+s*.42,s*.56*u,word.includes('E'));label(c,word,cx+s/2,cy+s*.84,{size:s*.17,weight:800,alpha:u});}}
    }
  };
}};
