import {load,picture,label,chip,pointer,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,tube,drawBase,drawStrand,near,alpha,ink,muted,ball,mix,light,dark,shuffled,pick,bases,complement,nb,roundRect,arrow} from '../kit/paint.js?v=20261230-ga1';
import {on,letters,letterButtons} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {translate,aminoColor,aminoName,codons,toRna,globin} from '../kit/code.js?v=20261230-ga1';

export const read=codon=>codon.length===3?translate(toRna(codon)):'';
// A row of codons with the building block that each of them gives.
export function acid(c,name,x,y,r,{alpha:a=1,ring=null}={}) {
  c.save();c.globalAlpha*=a;
  if (name==='Stopp') {c.fillStyle='#ff5d5d';c.beginPath();for (let i=0;i<8;i++) {const q=(i+.5)/8*tau;c.lineTo(x+Math.cos(q)*r,y+Math.sin(q)*r);}c.closePath();c.fill();label(c,'Stopp',x,y+1,{size:r*.56,weight:800,color:'#fff',halo:false});}
  else {ball(c,x,y,r,aminoColor(name));label(c,name,x,y+1,{size:r*.72,weight:800,color:'#0b2130',halo:false});}
  if (ring) {c.strokeStyle=ring;c.lineWidth=3;c.beginPath();c.arc(x,y,r+4,0,tau);c.stroke();}
  c.restore();
}

// ---------- 1. One letter ----------
export const oneLetter={id:'en-bokstav',nav:'Én bokstav',title:'Én feil bokstav',mount(ctx) {
  const {stage}=ctx,random=seeded(5),gene=globin.slice(12,30),spot=7;let letter='T',bend=1,t=0,mode='flow',task,tried=new Set();
  load(stage,'rbc','sickle','hemoglobin');
  const cells=Array.from({length:30},(_,i)=>({x:random()*1.2-.1,l:random()*1.7-.85,v:.09+random()*.05,a:random()*tau,z:.75+random()*.4,j:[.47-.34*Math.pow(random(),.8),random()*1.6-.8],s:random()})),fibres=Array.from({length:22},(_,i)=>({x:random()*1.7-.85,y:random()*1.7-.85,a:random()*tau,k:i}));
  ctx.describe('Blod strømmer gjennom en trang blodåre. Blodcellene er bøyde og setter seg fast.');
  ctx.say('<p>Noen får plutselig sterke smerter i armer, bein eller mage. Blodcellene deres er bøyd som en <strong>sigd</strong>. De setter seg fast i de trangeste blodårene, og da får ikke kroppen oksygen.</p>');
  on(ctx.controls('<div class="g-row"><button type="button" data-go>Se på genet</button></div>'),'[data-go]',()=>{
    mode='gene';letter='A';for (const q of cells) {q.x=random()*1.2-.1;q.l=random()*1.7-.85;}ctx.heading('Genet for hemoglobin');ctx.describe('Øverst strømmer runde blodceller. Under er en bit av genet for hemoglobin med én markert bokstav.');
    ctx.say('<p>Slik ser genet ut hos de fleste, og blodcellene er runde. Under hver gruppe på tre bokstaver står aminosyren den gir.</p>');
    on(ctx.controls(letterButtons('ATGC')),'[data-base]',b=>change(b.dataset.base));
    task=ctx.task('Bytt ut den markerte bokstaven. Hvilken bokstav gjør blodcellene bøyde?');stage.wake();
  });
  function change(b) {
    if (mode!=='gene') return;letter=b;tried.add(b);stage.wake();const codon=gene.slice(6,7)+b+gene.slice(8,9);
    ctx.describe(`Kodonet er nå ${codon} og gir ${aminoName(read(codon))}.`);
    if (b!=='T') {task.hint(b==='A'?'Dette er den vanlige utgaven.':`${codon} gir ${aminoName(read(codon))}. Cellene er fortsatt runde.`);return;}
    task.hint('');mode='done';task.complete('GAG er blitt GTG.');ctx.clear('controls');
    ctx.explain('<p>GTG gir <strong>valin</strong> i stedet for glutaminsyre. Valin er klebrig. Hemoglobinene fester seg til hverandre i lange, stive tråder som bøyer cellen.</p>');
    ctx.task('Hvor mange av de 146 aminosyrene i kjeden er byttet ut?',{slot:'extra',choices:['1','20','Alle etter feilen'],correct:0,wrong:'Se på rekken av aminosyrer. Hvor mange er annerledes enn før?',row:true,onRight(){ctx.explain('<p>En endring i rekkefølgen av baser i DNA er en <strong>mutasjon</strong>. Denne gir sigdcellesykdom hvis du har den fra både mor og far. Flere millioner mennesker har sykdommen.</p>');ctx.finish();}});
  }
  return {
    key(event){const b=event.key.toUpperCase();if (mode==='gene'&&b.length===1&&'ATGC'.includes(b)) {change(b);return true;}return false;},
    step(dt){if (!stage.reduced) t+=dt;bend=near(bend,letter==='T'?1:0,stage.reduced?9:dt,1.1);const go=stage.reduced?0:dt;
      for (const q of cells) {
        const free=1-smooth(.4,.9,bend);q.x+=q.v*go*lerp(.12,1,free)*(q.s>.72?1:free);
        if (bend>.4&&q.s<=.72) {q.x=near(q.x,q.j[0],stage.reduced?9:dt,1.1*bend);q.l=near(q.l,q.j[1],dt,1.1);}
        if (q.x>1.12) {q.x=-.12;q.l=random()*1.7-.85;}
        q.a+=go*.25*free;
      }},
    draw(c,w,h) {
      backdrop(c,w,h,'#4a1420');const small=w<520,flow=mode==='flow',top=0,bottom=flow?h:h*(small?.5:.56),mid=(top+bottom)/2,big=(bottom-top)*.42,wall=x=>big*(1-.62*Math.exp(-(((x-.58)/.13)**2)));
      const path=(s,grow)=>{c.beginPath();for (let i=0;i<=40;i++) {const x=i/40;c.lineTo(x*w,mid-(wall(x)+grow));}for (let i=40;i>=0;i--) {const x=i/40;c.lineTo(x*w,mid+wall(x)+grow);}c.closePath();};
      path(1,14);c.fillStyle='#c76a66';c.fill();path(1,0);const g=c.createLinearGradient(0,mid-big,0,mid+big);g.addColorStop(0,'#4d0d14');g.addColorStop(.5,'#8a1a22');g.addColorStop(1,'#4d0d14');c.fillStyle=g;c.fill();
      const size=big*(flow?.44:.56);
      for (const q of [...cells].sort((a,b)=>a.z-b.z)) {const squeeze=clamp(wall(q.x)/big+.25),y=mid+q.l*(wall(q.x)-size*.3),sick=smooth(.35,.8,bend);
        if (sick<1) picture(c,'rbc',q.x*w,y,size*q.z*(1-.12*sick),{angle:q.a,alpha:(1-sick)*.97,h:size*q.z*.73*lerp(.7,1,squeeze)});
        if (sick>0) picture(c,'sickle',q.x*w,y,size*q.z*1.1,{angle:q.a,alpha:sick});}
      // What the haemoglobin does inside one cell.
      const r=flow?Math.min(h*.19,w*.19):(bottom-top)*.29,ix=w-r-(small?10:20),iy=flow?r+(small?10:20):r+(small?6:12);
      c.save();c.beginPath();c.arc(ix,iy,r,0,tau);c.fillStyle='#5d0f18';c.fill();c.lineWidth=3;c.strokeStyle='#ffd9cf';c.stroke();c.clip();
      const s=r*.5,k=smooth(.1,.8,bend);
      fibres.forEach((f,i)=>{const row=i%3,col=Math.floor(i/3),fx=(col-3.4)*.31+row*.12,fy=(row-1)*.62+fx*.18*(row-1)*.4,wx=f.x+Math.sin(t*.8+f.k)*.06,wy=f.y+Math.cos(t*.7+f.k)*.06,x=lerp(wx,fx,k),y=lerp(wy,fy,k);if (k<.5&&Math.hypot(x,y)>1.05) return;picture(c,'hemoglobin',ix+x*r,iy+y*r,s,{angle:lerp(f.a+t*.15,.35*(i%2),k)});});
      c.restore();label(c,'inni en celle',ix,iy+r+(small?11:15),{size:small?11:13.5,weight:650});
      if (flow) return;
      const tile=Math.min((w-(small?16:56))/19.6,small?26:42),gap=tile*.32,x0=(w-18*tile-5*gap)/2,high=tile*1.25,y=bottom+(h-bottom)*(small?.16:.17),text=gene.slice(0,spot)+letter+gene.slice(spot+1);
      codons(text).forEach((codon,i)=>{
        const x=x0+i*(3*tile+gap),name=read(codon),changed=i===2&&letter!=='A';
        drawStrand(c,codon,x,y,{w:tile,h:high});acid(c,name,x+1.5*tile,y+high+tile*1.35,Math.min(tile*.86,30),{ring:changed?'#ffe08a':null});
        c.strokeStyle='#7b98a8';c.lineWidth=1.5;c.beginPath();c.moveTo(x+4,y+high+tile*.2);c.lineTo(x+3*tile-4,y+high+tile*.2);c.stroke();
      });
      const px=x0+2*(3*tile+gap)+tile;c.strokeStyle='#ffe08a';c.lineWidth=3;roundRect(c,px-2,y-tile*.36,tile+4,high+tile*.42,7);c.stroke();
    }
  };
}};

// ---------- 2. Words of three letters ----------
const sentence='HUNGAVMEGTREEGG';
export const frame={id:'tre-og-tre',nav:'Tre og tre',title:'HUN GAV MEG TRE EGG',mount(ctx) {
  const {stage}=ctx;let id=0,row=[...sentence].map((ch,i)=>({ch,id:id++,from:i})),gone=[],tool='bytt',step=0,task,layer,locked=false;const pos=new Map();
  ctx.describe('Setningen HUN GAV MEG TRE EGG, delt i ord på tre bokstaver.');
  ctx.say('<p>Ribosomet leser tre og tre bokstaver, uten mellomrom. Tenk på et gen som en setning der alle ordene har tre bokstaver.</p>');
  const place=(i,w)=>{const small=w<520,tile=Math.min((w-(small?14:60))/17,small?28:52),gap=tile*.42,x0=(w-15*tile-4*gap)/2;return {x:x0+i*tile+Math.floor(i/3)*gap+tile/2,tile,gap};};
  const words=()=>codons(row.map(q=>q.ch).join('')),good=()=>words().filter(q=>'HUN GAV MEG TRE EGG'.split(' ').includes(q)).length;
  const reset=()=>{row=[...sentence].map((ch,i)=>({ch,id:id++,from:i}));gone=[];locked=false;pos.clear();stage.wake();layer.again();};
  const tools=()=>on(ctx.controls('<div class="g-row"><button type="button" class="secondary" data-reset>Start på nytt</button></div>'),'[data-reset]',()=>{reset();task.hint('');});
  layer=spots(ctx,Array.from({length:15},(_,i)=>({id:String(i),label:`Bokstav ${i+1}`,rect:(w,h)=>{if (i>=row.length) return null;const p=place(i,w);return [p.x-p.tile/2,h*.5-p.tile*.72,p.tile,p.tile*1.44];}})),(s)=>{
    if (locked) return;const i=Number(s),q=row[i];if (!q) return;
    if (tool==='bytt') {row[i]={ch:pick([...'AEIOULKSTRNM'].filter(b=>b!==q.ch)),id:id++,from:q.from,fresh:true};const p=place(i,stage.width);pos.set(row[i].id,[p.x,stage.height*.5,0]);locked=true;}
    else {row.splice(i,1);gone.push({...q,t:0,at:pos.get(q.id)??[0,0]});if (step===1) locked=true;}
    layer.again();stage.wake();ctx.describe(`Setningen er nå ${words().join(' ')}.`);judge(i);
  });
  tools();task=ctx.task('Bytt ut én bokstav. Trykk på den du vil endre.');
  function judge(i) {
    if (step===0) {task.complete('Bare ett ord ble ødelagt.');advance('Fjern en bokstav',()=>{step=1;tool='fjern';task=ctx.task('Fjern én bokstav fra det første ordet.');});return;}
    if (step===1) {if (i>2) {locked=true;task.hint('Den sto lenger ut i setningen. Start på nytt, og ta en fra det første ordet.');return;}task.complete(`${words().join(' ')}`);
      ctx.explain('<p>Alle ordene etter feilen ble ødelagt. Leseren hopper fortsatt tre bokstaver om gangen og merker ikke at én mangler. Dette kalles <strong>leserammeforskyvning</strong>.</p>');
      advance('Reparer setningen',()=>{step=2;locked=false;task=ctx.task('Fjern to bokstaver til, slik at slutten blir riktig igjen.');},true);return;}
    const n=gone.length,end=words().slice(-2).join(' ')==='TRE EGG';
    if (n===3&&end) {locked=true;task.complete(words().join(' '));ctx.clear('controls');
      ctx.explain('<p>Når tre bokstaver er borte, mangler ett ord, men resten kan leses. Slik er det i et gen også: Proteinet mangler én aminosyre.</p>');
      ctx.task('Hvilken endring i et gen gjør vanligvis mest skade?',{slot:'extra',choices:['Én bokstav er byttet ut','Én bokstav mangler','Tre bokstaver etter hverandre mangler'],correct:1,wrong:'Tell hvor mange ord som ble ødelagt i hvert av tilfellene.',onRight:()=>ctx.finish()});}
    else if (n>=3) {locked=true;task.hint('Slutten ble ikke riktig. Start på nytt, og fjern tre bokstaver tidlig i setningen.');}
  }
  function advance(text,run,keep=false) {on(ctx.controls(`<div class="g-row"><button type="button" data-next>${text}</button></div>`),'[data-next]',()=>{ctx.clear('learn');if (!keep) reset();tools();run();stage.wake();});}
  return {
    leave:()=>layer.end(),resize:(w,h)=>layer.place(w,h),
    step(dt){row.forEach((q,i)=>{const p=place(i,stage.width),y=stage.height*.5,now=pos.get(q.id);pos.set(q.id,now?[near(now[0],p.x,stage.reduced?9:dt,6),near(now[1],y,dt,6),near(now[2]??1,1,stage.reduced?9:dt,7)]:[p.x,y,1]);});for (const g of gone) g.t+=dt;},
    draw(c,w,h) {
      backdrop(c,w,h,'#123a4a');const colors=['#ff9f6e','#ffd257','#63d99a','#5cc8ff','#c79bff'],right='HUN GAV MEG TRE EGG'.split(' '),small=w<520,{tile}=place(0,w);
      [...sentence].forEach((ch,i)=>{const p=place(i,w);label(c,ch,p.x,h*.5-tile*2.35,{size:tile*.62,weight:700,color:alpha(colors[Math.floor(i/3)],.75)});});
      label(c,'originalen',w/2,h*.5-tile*3.25,{size:small?12:15,weight:600,color:muted});
      const list=words();
      row.forEach((q,i)=>{const [x,y,s]=pos.get(q.id)??[place(i,w).x,h*.5,1],full=list[Math.floor(i/3)],ok=right.includes(full);c.save();c.translate(x,y);c.scale(s,s);roundRect(c,-tile*.46,-tile*.7,tile*.92,tile*1.4,tile*.17);c.fillStyle=ok?colors[right.indexOf(full)]:'#6f8592';c.fill();if (q.fresh) {c.strokeStyle='#ffe08a';c.lineWidth=3;c.stroke();}label(c,q.ch,0,2,{size:tile*.74,weight:800,color:'#0b2130',halo:false});c.restore();});
      for (const g of gone) if (g.t<.8) {c.save();c.globalAlpha=1-g.t/.8;label(c,g.ch,g.at[0],g.at[1]-g.t*90,{size:tile*.8,weight:800,color:'#ff9d94'});c.restore();}
      list.forEach((word,i)=>{const a=place(i*3,w),b=place(i*3+2,w),ok=right.includes(word),y=h*.5+tile*1.05;c.strokeStyle=ok?'#8fe3b4':'#ff8d86';c.lineWidth=3;c.beginPath();c.moveTo(a.x-tile*.4,y-7);c.lineTo(a.x-tile*.4,y);c.lineTo(b.x+tile*.4,y);c.lineTo(b.x+tile*.4,y-7);c.stroke();});
      const n=good();label(c,`${n} av 5 ord kan leses`,w/2,h*.5+tile*2.1,{size:small?15:19,weight:700,color:n===5?'#b9f2d8':ink});
    }
  };
}};

// ---------- 3. Change a gene ----------
const start='ATGGTGCATCTGACTCCTGAGGAGAAG';
export const editGene={id:'endre',nav:'Endre genet',title:'Endre et gen selv',mount(ctx) {
  const {stage}=ctx;let row=[...start].map((b,i)=>({b,id:i})),id=99,at=null,layer,task,goal=0,wait=false;const pos=new Map(),base=codons(start).map(read);
  ctx.describe('Starten av genet for hemoglobin. Under hvert kodon står aminosyren det gir.');
  ctx.say('<p>Dette er starten av genet for hemoglobin. Trykk på en bokstav, og velg hva den skal bli.</p>');
  const text=()=>row.map(q=>q.b).join(''),grid=(w,h)=>{const small=w<620,cols=small?3:5,lines=Math.ceil(9/cols),tile=Math.min((w-(small?20:70))/(cols*3+(cols-1)*.4),(h-20)/(lines*4.1),46),gap=tile*.4;return {cols,lines,tile,gap,x:(w-cols*3*tile-(cols-1)*gap)/2,block:tile*4.05,y:(h-lines*tile*4.05)/2+tile*.55};};
  const place=(i,g)=>{const k=Math.floor(i/3);return [g.x+(k%g.cols)*(3*g.tile+g.gap)+(i%3)*g.tile,g.y+Math.floor(k/g.cols)*g.block];};
  const goals=[
    ['Bytt ut én bokstav <strong>uten</strong> at proteinet endrer seg.',(list,n)=>n===27&&diff()===1&&list.join()===base.join(),'Kodonet endret seg, men ikke aminosyren.','<p>Flere kodoner kan bety det samme. En slik mutasjon kalles <strong>stille</strong>. Den merkes vanligvis ikke.</p>','Prøv den siste bokstaven i et kodon.'],
    ['Bytt ut én bokstav slik at proteinet blir <strong>for kort</strong>.',(list,n)=>n===27&&diff()===1&&list.includes('Stopp'),'Ribosomet stopper for tidlig.','<p>Kodonet ble til et stoppkodon. Resten av proteinet blir aldri laget, og det virker sjelden.</p>','Stoppkodonene er TAA, TAG og TGA. Hvilket kodon likner?'],
    ['Fjern én bokstav slik at <strong>alle</strong> aminosyrene etter den første endrer seg.',(list,n)=>n===26&&list.filter((q,i)=>i&&q&&q===base[i]).length===0,'Hele resten av proteinet er feil.','<p>Leserammen er forskjøvet. Dette er den typen mutasjon som oftest ødelegger et protein.</p>','Jo tidligere bokstaven mangler, jo mer blir feil.']
  ];
  const diff=()=>row.filter((q,i)=>q.b!==start[i]).length;
  layer=spots(ctx,row.map((_,i)=>({id:String(i),label:`Bokstav ${i+1}`,rect:(w,h)=>{if (i>=row.length) return null;const g=grid(w,h),[x,y]=place(i,g);return [x,y-g.tile*.3,g.tile,g.tile*1.5];}})),s=>{if (wait) return;at=Number(s);tools();stage.wake();});
  function tools() {
    const has=at!==null&&!wait;
    const box=ctx.controls(`${letterButtons('ATGC')}<div class="g-row"><button type="button" class="secondary" data-cut>Fjern bokstaven</button><button type="button" class="secondary" data-reset>Start på nytt</button></div>`);
    for (const b of box.querySelectorAll('[data-base],[data-cut]')) b.disabled=!has;
    on(box,'[data-base]',b=>{if (row[at].b===b.dataset.base) return;row[at]={b:b.dataset.base,id:id++};judge();});
    on(box,'[data-cut]',()=>{row.splice(at,1);at=null;layer.again();tools();judge();});
    on(box,'[data-reset]',reset);
  }
  function reset() {row=[...start].map((b,i)=>({b,id:id++}));at=null;pos.clear();layer.again();tools();task?.hint('');stage.wake();}
  function judge() {
    const list=codons(text()).map(read),n=row.length;stage.wake();ctx.describe(`Genet gir nå ${list.map(aminoName).join(', ')}.`);
    if (goals[goal][1](list,n)) {
      wait=true;at=null;task.complete(goals[goal][2]);ctx.explain(goals[goal][3]);goal++;
      if (goal===3) {ctx.clear('controls');ctx.finish();return;}
      on(ctx.controls('<div class="g-row"><button type="button" data-next>Neste</button></div>'),'[data-next]',()=>{wait=false;ctx.clear('learn');reset();task=ctx.task(goals[goal][0]);});return;
    }
    if (n<26||diff()>1&&n===27) task.hint('Bare én endring. Start på nytt.');
    else if (n===26&&goal<2) task.hint('Her skal du bytte ut en bokstav, ikke fjerne den.');
    else if (goal===1&&list.join()!==base.join()) task.hint(`Én aminosyre ble byttet ut. ${goals[1][4]}`);
    else task.hint(goals[goal][4]);
  }
  tools();task=ctx.task(goals[0][0]);
  return {
    leave:()=>layer.end(),resize:(w,h)=>{pos.clear();layer.place(w,h);},
    key(event){const b=event.key.toUpperCase();if (at!==null&&!wait&&b.length===1&&'ATGC'.includes(b)) {ctx.overlay.closest('.r2').querySelector(`[data-base="${b}"]`)?.click();return true;}return false;},
    step(dt){const g=grid(stage.width,stage.height);row.forEach((q,i)=>{const p=place(i,g),now=pos.get(q.id);pos.set(q.id,now?now.map((v,j)=>near(v,p[j],stage.reduced?9:dt,7)):p);});},
    draw(c,w,h) {
      backdrop(c,w,h,'#12385a');const g=grid(w,h),t=g.tile,list=codons(text()).map(read),end=list.indexOf('Stopp');
      row.forEach((q,i)=>{const [x,y]=pos.get(q.id)??place(i,g);drawStrand(c,q.b,x,y,{w:t,h:t*1.2});if (q.b!==start[i]&&row.length===27||i===at) {c.strokeStyle=i===at?'#fff':'#ffe08a';c.lineWidth=3;roundRect(c,x+1,y-t*.36,t-2,t*1.66,7);c.stroke();}});
      for (let k=0;k<9;k++) {const [x,y]=place(k*3,g),name=list[k],cut=end>=0&&k>end,yy=y+t*2.32,r=t*.72;
        if (k<8&&(k+1)%g.cols&&!(end>=0&&k>=end)&&list[k+1]) {c.strokeStyle='#8fa9b7';c.lineWidth=4;c.beginPath();c.moveTo(x+1.5*t+r,yy);c.lineTo(x+4.5*t+g.gap-r,yy);c.stroke();}
        if (!name) {continue;}acid(c,name,x+1.5*t,yy,r,{alpha:cut?.16:1,ring:!cut&&name!==base[k]?'#ffe08a':null});}
    }
  };
}};
