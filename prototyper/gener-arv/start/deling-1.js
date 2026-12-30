import {load,picture,label,chip,pointer,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,tube,drawHelix,drawBase,near,alpha,ink,ball,mix,light,dark,shuffled,pick,bases,complement,dnaPair,stampCell,drawCell,nb} from '../kit/paint.js?v=20261230-ga1';
import {on,letters,letterButtons} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {Division} from '../kit/division.js?v=20261230-ga1';
import {globin} from '../kit/code.js?v=20261230-ga1';

// ---------- 1. A wound that heals ----------
export const wound={id:'sar',nav:'Et sår gror',title:'Hva skjer når et sår gror?',mount(ctx) {
  const {stage}=ctx,random=seeded(9);let cells=[],t=0,W=0,H=0,r=30,clicks=0,auto=false,healed=false,task,layer=null;
  ctx.describe('Hudceller tett i tett, med et åpent sår i midten.');
  ctx.say('<p>Du har fått et kutt. Etter en uke er det borte. Huden har laget nye celler som fyller hullet.</p>');
  function fill(w,h) {
    W=w;H=h;r=Math.sqrt(w*h)/(w<520?15:19);cells=[];const dx=r*1.86,dy=r*1.62;
    for (let j=-1;j*dy<h+r;j++) for (let i=-1;i*dx<w+r;i++) {const x=(i+(j%2?.5:0))*dx+(random()-.5)*r*.3,y=j*dy+(random()-.5)*r*.3;if (!hole(x,y)) cells.push({x,y,r,s:1,p:random()*6,age:9});}
  }
  // The wound. Only free places in it are filled.
  const hole=(x,y)=>Math.abs(x-W/2-Math.sin(y/H*5)*W*.03)<=W*(.135+.05*Math.sin(y/H*7+1));
  const open=q=>{let n=0;for (let a=0;a<8;a++) {const x=q.x+Math.cos(a/8*tau)*r*1.75,y=q.y+Math.sin(a/8*tau)*r*1.75;if (y<0||y>H||!hole(x,y)) continue;if (!cells.some(o=>o!==q&&Math.hypot(o.x-x,o.y-y)<r*1.02)) n++;}return n;};
  const edge=()=>cells.filter(q=>q.age>.8&&q.x>0&&q.x<W&&q.y>0&&q.y<H&&open(q)>0);
  function divide(q) {
    let best=null;for (let a=0;a<16;a++) {const x=q.x+Math.cos(a/16*tau)*r*1.75,y=q.y+Math.sin(a/16*tau)*r*1.75,free=Math.min(...cells.filter(o=>o!==q).map(o=>Math.hypot(o.x-x,o.y-y)));if (!best||free>best[0]) best=[free,a/16*tau];}
    const a=best[1];q.age=0;q.r=r*.74;cells.push({x:q.x+Math.cos(a)*r*.5,y:q.y+Math.sin(a)*r*.5,r:r*.74,s:1,p:random()*6,age:0});stage.wake();
  }
  function press(q) {
    if (healed||!q) return;
    if (!open(q)) {task.hint('Denne cellen har naboer på alle sider. Da deler den seg ikke. Prøv en celle ved kanten av såret.');return;}
    task.hint('');divide(q);clicks++;if (clicks===4) {auto=true;task.complete('Cellene ved kanten deler seg til hullet er fylt.');}
  }
  task=ctx.task('Få cellene til å dele seg. Trykk på celler ved kanten av såret.');
  ctx.controls('<div class="g-row"><button type="button" class="secondary" data-one>Del en celle ved kanten</button></div>').addEventListener('click',event=>{if (event.target.closest('[data-one]')) press(pick(edge()));});
  function done() {
    healed=true;ctx.clear('controls');
    ctx.explain('<p>Når en celle får naboer på alle sider, slutter den å dele seg. Kroppen din lager omtrent <strong>4 millioner nye celler hvert sekund</strong>.</p>');
    ctx.task('Én celle deler seg i to. Begge deler seg igjen. Hvor mange celler er det etter 10 runder?',{slot:'extra',choices:['20','100','1024'],correct:2,row:true,wrong:'Tallet dobles hver gang: 2, 4, 8, 16 …',onRight:()=>ctx.finish()});
  }
  stage.canvas.dataset.tap='';
  return {
    resize(w,h){if (Math.abs(w-W)>4||Math.abs(h-H)>4) {fill(w,h);if (healed) while (edge().length&&cells.length<900) {const q=pick(edge());divide(q);for (const o of cells) o.age=9,o.r=r;relax(.2);}}},
    pointer:{down(x,y){press(cells.filter(q=>Math.hypot(q.x-x,q.y-y)<r*1.15).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]);}},
    step(dt) {
      if (stage.reduced) dt*=3;else t+=dt;
      for (const q of cells) {q.age+=dt;q.r=near(q.r,r,dt,1.9);}
      relax(dt);
      if (auto&&!healed) {since+=dt;if (since>.09) {since=0;const e=edge();if (e.length) for (let i=0;i<4&&e.length;i++) divide(e.splice(Math.floor(Math.random()*e.length),1)[0]);else if (cells.every(q=>q.age>.8)) done();if (!healed&&(filling+=.09)>7) done();}}
    },
    draw(c,w,h) {
      c.fillStyle='#3a1216';c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.4);g.addColorStop(0,'#8d1d22');g.addColorStop(1,'#4a1418');c.fillStyle=g;c.fillRect(0,0,w,h);
      for (const q of cells) {const fresh=clamp(1-q.age/3);stampCell(c,q.x,q.y,q.r*.96,{color:mix('#d98a6d','#ffd2a8',Math.round(fresh*5)/5),nucleusColor:'#7a5fd0',variant:Math.floor(q.p)%6});if (fresh>.6) glow(c,q.x,q.y,q.r*1.3,'#ffe9c9',.6*(fresh-.6));}
    }
  };
  function relax(dt) {
    for (let it=0;it<2;it++) for (let i=0;i<cells.length;i++) for (let j=i+1;j<cells.length;j++) {const a=cells[i],b=cells[j],dx=b.x-a.x,dy=b.y-a.y;if (Math.abs(dx)>r*2||Math.abs(dy)>r*2) continue;const d=Math.hypot(dx,dy)||.01,want=(a.r+b.r)*.88;if (d<want&&(a.age<4||b.age<4)) {const f=(want-d)/d*.5*Math.min(1,dt*9),m=a.age<b.age?.75:.25;a.x-=dx*f*m*2;a.y-=dy*f*m*2;b.x+=dx*f*(1-m)*2;b.y+=dy*f*(1-m)*2;}}
  }
}};
let since=0,filling=0;

// ---------- 2. Copy the DNA first ----------
export const replicate={id:'kopier-dna',nav:'Kopier DNA',title:'Først må DNA kopieres',mount(ctx) {
  const {stage}=ctx,text=(globin+'TTCATCCACGTTCACCTTGCC').slice(0,60),other=complement(text),begin=9,need=4;
  let fork=begin,goal=begin,filled=begin*2,t=0,mode='build',task,arrive=1,wrong=null,misses=0;
  ctx.describe('DNA er åpnet som en glidelås. Til venstre har hver tråd fått en ny partner. Midt på mangler det baser på begge trådene.');
  ctx.say('<p>Før en celle deler seg, må hun lage en kopi av alt DNA. Trådene skilles, og begge får en ny partner.</p>'.replace('må hun','må den'));
  on(ctx.controls(letterButtons('ATGC')),'[data-base]',b=>add(b.dataset.base));
  task=ctx.task('Fyll de tomme plassene på begge trådene.');
  const next=()=>{const i=filled>>1,top=filled%2===0;return {i,top,want:top?other[i]:text[i],face:top?text[i]:other[i]};};
  function add(b) {
    if (mode!=='build'||arrive<1&&!stage.reduced) {if (mode!=='build') return;}
    const q=next();if (b!==q.want) {wrong={b,t:0,...q};misses++;task.hint(`${q.face} skal ha ${misses>1?q.want:'en annen partner'}.`);stage.wake();return;}
    task.hint('');wrong=null;filled++;arrive=0;stage.wake();
    if (filled===2*(begin+need)) setTimeout(()=>{
      mode='ready';task.complete('Begge trådene har fått riktig partner.');ctx.explain('<p>Enzymet som setter inn basene, heter <strong>DNA-polymerase</strong>. Det setter inn omtrent 50 baser i sekundet og leser korrektur underveis.</p>');
      on(ctx.controls('<div class="g-row"><button type="button" data-rest>Kopier resten</button></div>'),'[data-rest]',()=>{mode='run';ctx.clear('controls');stage.wake();});
    },stage.reduced?0:450);
  }
  function finished() {
    mode='done';ctx.say('<p>Nå er det to like DNA-molekyler. De nye trådene er grønne.</p>');ctx.clear('task');
    ctx.task('Se på fargene. Hva består hvert av de to molekylene av?',{choices:['Bare gamle tråder','Bare nye tråder','Én gammel og én ny tråd'],correct:2,wrong:'De grå trådene er gamle, og de grønne er nye.',
      onRight(){ctx.explain('<p>Å kopiere DNA kalles <strong>replikasjon</strong>. Alle 46 kromosomene kopieres på omtrent åtte timer. Enzymene begynner tusenvis av steder samtidig.</p>');ctx.finish();}});
  }
  return {
    key(event){const b=event.key.toUpperCase();if (b.length===1&&'ATGC'.includes(b)&&mode==='build') {add(b);return true;}return false;},
    step(dt){if (!stage.reduced) t+=dt;arrive=Math.min(1,arrive+dt*(stage.reduced?9:3));if (wrong) {wrong.t+=dt;if (wrong.t>.7) wrong=null;}
      if (mode==='run') {goal=Math.min(text.length+14,goal+dt*(stage.reduced?90:lerp(2,11,smooth(begin,begin+16,goal))));filled=Math.max(filled,Math.min(2*text.length,2*Math.floor(goal+need)));if (goal>=text.length+13.9) finished();}
      fork=goal;},
    draw(c,w,h) {
      backdrop(c,w,h,'#12385a');const small=w<520,k=small?24:Math.min(40,w/19),L=k*1.18,y=h/2,x=w*.62,cam=Math.min(fork,text.length-need-(w*.95-x)/k),at=i=>x+(i-cam-need+.5)*k;
      const f=i=>smooth(need+1.5,-2.4,i-fork),D=Math.min(h*.255,L*3.1),mid=i=>D*f(i),top=i=>y-mid(i)-L,low=i=>y+mid(i)+L;
      const from=Math.max(0,Math.floor(cam+need-x/k)-1),to=Math.min(text.length,Math.ceil(cam+need+(w-x)/k)+1),line=(fn,a,b,s)=>{const out=[];for (let i=a;i<=b;i+=.5) out.push([at(i-.5),fn(i-.5)+s]);return out;};
      if (to>from) {tube(c,line(top,from,to,-k*.12),k*.27,'#c7d6e2');tube(c,line(low,from,to,k*.12),k*.27,'#c7d6e2');}
      const nTop=Math.ceil(filled/2),nLow=Math.floor(filled/2),lag=arrive<1?1:0;
      if (nTop-(filled%2?lag:0)>from) tube(c,line(i=>top(i)+2*L,from,nTop-(filled%2?lag:0),k*.12),k*.27,'#4fd08f');
      if (nLow-(filled%2?0:lag)>from) tube(c,line(i=>low(i)-2*L,from,nLow-(filled%2?0:lag),-k*.12),k*.27,'#4fd08f');
      for (let i=from;i<to;i++) {
        drawBase(c,text[i],at(i),top(i),k*.92,L);drawBase(c,other[i],at(i),low(i),k*.92,L,{up:true});
        const come=(q)=>arrive<1&&filled-1===q?1-easeOut(arrive):0;
        if (i<nTop) {const u=come(2*i);drawBase(c,other[i],at(i),top(i)+2*L+u*34,k*.92,L,{up:true,alpha:1-u});}
        if (i<nLow) {const u=come(2*i+1);drawBase(c,text[i],at(i),low(i)-2*L-u*34,k*.92,L,{alpha:1-u});}
      }
      if (mode==='build'&&filled<2*(begin+need)) {
        for (let q=filled;q<2*(begin+need);q++) {const i=q>>1,up=q%2===0,yy=up?top(i)+L+k*.2:low(i)-2*L,now=q===filled;c.setLineDash([5,4]);c.lineWidth=now?2.4:1.2;c.strokeStyle=now?'#ffe08a':'#4f7188';c.beginPath();c.roundRect(at(i)-k*.44,yy,k*.88,L-k*.2,5);c.stroke();c.setLineDash([]);if (now&&!wrong) label(c,'?',at(i),yy+L*.42,{size:k*.55,weight:800,color:'#ffe08a'});}
        if (wrong) {const s=clamp(1-wrong.t/.7),i=wrong.i;drawBase(c,wrong.b,at(i)+Math.sin(wrong.t*40)*5*s,wrong.top?top(i)+2*L+14:low(i)-2*L-14,k*.92,L,{up:wrong.top,alpha:s});}
      }
      const size=small?12.5:15;if (mode==='done'||mode==='run') {label(c,'gammel tråd',small?58:80,top(from)-k*.75,{size,weight:700,color:'#c7d6e2'});label(c,'ny tråd',small?44:62,top(from)+2*L+k*.8,{size,weight:700,color:'#7fe6b0'});}
    }
  };
}};

// ---------- 3. Mitosis ----------
const act=[
  ['kopi','Kopier kromosomene','<p>Hvert kromosom er kopiert. De to like halvdelene henger sammen på midten. Derfor ser kromosomer ofte ut som en X.</p>'],
  ['linje','Still dem opp','<p>Kjernen løser seg opp. Tynne tråder fra hver side fester seg midt på kromosomene og stiller dem på linje.</p>'],
  ['dra','Trekk dem fra hverandre','<p>Trådene blir kortere. De to halvdelene trekkes hver sin vei. Hver side får nøyaktig det samme.</p>'],
  ['to','Del cellen','<p>Det dannes en ny kjerne rundt hvert sett, og cellen snører seg av på midten.</p>']
];
export const mitosis={id:'mitose',nav:'Mitose',title:'Én celle blir to like',mount(ctx) {
  const {stage}=ctx,cell=new Division();let k=-1,button;
  ctx.describe('En celle med fire kromosomer: to røde fra mor og to blå fra far.');
  ctx.say('<p>Denne cellen har fire kromosomer. Mennesker har 46, men det samme skjer med dem.</p>');
  const bar=ctx.over(`<button type="button" data-next>${act[0][1]}</button>`,'r2-bottom r2-stagebuttons');button=bar.firstElementChild;
  on(bar,'[data-next]',()=>{
    k++;cell.set(act[k][0]);ctx.say(act[k][2]);if (k<3) button.textContent=act[k+1][1];else {bar.remove();ask();}
    ctx.describe(['Hvert kromosom er blitt to like halvdeler som henger sammen.','Kromosomene står på en rett linje midt i cellen.','Halvdelene er trukket til hver sin side av cellen.','To nye celler med fire kromosomer hver.'][k]);stage.wake();
  });
  function ask() {
    ctx.task('Sammenlikn de to nye cellene. Hva er riktig?',{choices:['De har halvparten av kromosomene hver','De har de samme kromosomene','De har ulike kromosomer'],correct:1,wrong:i=>i?'Se på farge og lengde. Finnes alle fire i begge?':'Tell kromosomene i den ene cellen. Hvor mange var det i starten?',
      onRight(){ctx.explain('<p>Denne delingen heter <strong>mitose</strong>. Slik vokser du, og slik byttes gamle celler ut. Alle får det samme DNA-et.</p><p>Hvis en celle deler seg uten kontroll, kan det bli kreft.</p>');ctx.finish();}});
  }
  return {step(dt){cell.step(stage.reduced?9:dt,k===3?2.2:2.8);},draw(c,w,h){backdrop(c,w,h,'#123a4a');const wide=smooth(1,2.1,Math.max(...cell.cells.map(q=>Math.abs(q.x)+1))),R=lerp(Math.min(w*.34,h*.41),Math.min(w*.235,h*.4),wide);cell.draw(c,w/2,h*.48,R);}};
}};
