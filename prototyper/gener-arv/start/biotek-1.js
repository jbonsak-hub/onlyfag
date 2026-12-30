import {load,picture,art,has,artUrl,label,chip,pointer,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,tube,drawBase,drawStrand,near,alpha,ink,muted,ball,mix,light,dark,shuffled,pick,nb,roundRect,arrow,bases,complement} from '../kit/paint.js?v=20261230-ga1';
import {on,letters,letterButtons} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {drawGel,laneRect,pattern} from '../kit/gel.js?v=20261230-ga1';

// ---------- 1. Living things at work ----------
const speed=T=>T<5?.02:T>58?0:Math.exp(-(((T-36)/12)**2))*(1-smooth(46,57,T));
export const yeast={id:'gjær',nav:'Gjær',title:'Levende hjelpere i deigen',mount(ctx) {
  const {stage}=ctx;load(stage,'yeast');let T=8,rise=0,time=0,t=0,run=false,task,seen=new Set(),bubbles=[],best=0;const r=seeded(4),cells=Array.from({length:26},()=>({x:r()*2-1,y:r()*2-1,a:r()*tau,s:.5+r()*.5})).filter(q=>Math.hypot(q.x,q.y)<.95);
  ctx.describe('En glasskrukke med litt deig i bunnen, og gjærceller i forstørrelse.');
  ctx.say('<p>Å bruke levende organismer til å lage noe vi trenger, kalles <strong>bioteknologi</strong>. Bakere har gjort det i tusenvis av år: Gjær er små sopper som spiser sukker og lager gassen CO₂.</p>');
  const box=ctx.controls('<label class="w2-range"><span>Temperatur: <output>8 °C</output></span><input type="range" min="0" max="80" value="8" aria-label="Temperatur i grader"></label><div class="g-row"><button type="button" data-run>La deigen stå i én time</button></div>'),input=box.querySelector('input'),out=box.querySelector('output'),b=box.querySelector('[data-run]');
  input.addEventListener('input',()=>{T=Number(input.value);out.textContent=`${T} °C`;if (!run) {rise=0;time=0;}stage.wake();});
  on(box,'[data-run]',()=>{if (run) return;run=true;rise=0;time=0;b.disabled=true;input.disabled=true;stage.wake();});
  task=ctx.task('Få deigen til å fylle krukka. Finn en temperatur som passer.');
  function done() {
    run=false;b.disabled=false;input.disabled=false;seen.add(T);ctx.describe(`Etter en time på ${T} grader fyller deigen ${Math.round(rise*100)} prosent av plassen.`);
    if (rise>.86&&!task.done) {ctx.clear('text');task.complete(`${T} grader passet.`);ctx.explain('<p>Gjær har <strong>enzymer</strong>, akkurat som oss. Enzymer er proteiner som får stoffer til å reagere raskt. De virker best ved omtrent 35 grader.</p>');
      ctx.task('Hva skjer hvis vannet er 70 grader?',{slot:'extra',choices:['Deigen hever dobbelt så fort','Deigen hever ikke'],correct:1,wrong:'Prøv det i krukka.',onRight(){ctx.explain('<p>Over omtrent 55 grader mister enzymene formen sin, og gjæren dør. Ost, øl og yoghurt lages også med levende organismer.</p>');ctx.finish();}});}
    else if (!task.done) task.hint(T<30?'For kaldt. Gjæren jobber sakte.':'For varmt. Enzymene i gjæren ødelegges.');
  }
  return {step(dt){if (!stage.reduced) t+=dt;if (run) {time=Math.min(1,time+dt*(stage.reduced?3:.42));rise=clamp(speed(T)*1.02)*easeInOut(time);if (time>=1) done();}
      const v=(run?speed(T):0);if (v>.1&&Math.random()<v*dt*26) bubbles.push({x:r()*1.6-.8,y:.8,s:.3+r()*.7,v:.5+r()*.5});for (const q of bubbles) q.y-=dt*q.v;bubbles=bubbles.filter(q=>q.y>-1.1);},
    draw(c,w,h) {
      backdrop(c,w,h,'#4a3a22');const small=w<520,jw=Math.min(w*.36,h*.52),jh=h*.72,x=w*.27,y=h*.52,top=y-jh/2,floor=y+jh/2-8,H=jh*(.2+.66*rise);
      c.save();roundRect(c,x-jw/2,top,jw,jh,26);c.clip();const wob=Math.sin(t*3)*(run?3:0);c.beginPath();c.moveTo(x-jw/2,floor+20);c.lineTo(x-jw/2,floor-H+10);c.bezierCurveTo(x-jw*.25,floor-H-jw*.13*rise-8+wob,x+jw*.25,floor-H-jw*.13*rise-8-wob,x+jw/2,floor-H+10);c.lineTo(x+jw/2,floor+20);c.closePath();const g=c.createLinearGradient(0,floor-H,0,floor);g.addColorStop(0,'#f3e0b8');g.addColorStop(1,'#cfae74');c.fillStyle=g;c.fill();
      const q=seeded(2);for (let i=0;i<60;i++) {const px=x+(q()-.5)*jw*.94,py=floor-q()*H*.93,s=(2+q()*9)*Math.min(1,rise*1.6)*(jw/230);if (s>1) {c.fillStyle='#a8844a55';c.beginPath();c.ellipse(px,py,s*1.2,s,0,0,tau);c.fill();c.fillStyle='#fff3d455';c.beginPath();c.ellipse(px-s*.2,py+s*.3,s*.7,s*.4,0,0,tau);c.fill();}}
      c.restore();c.lineWidth=5;c.strokeStyle='#d5eaf2aa';roundRect(c,x-jw/2,top,jw,jh,26);c.stroke();c.strokeStyle='#ffffff55';c.lineWidth=6;c.beginPath();c.moveTo(x-jw*.39,top+jh*.12);c.lineTo(x-jw*.39,top+jh*.6);c.stroke();
      const R=Math.min(w*.21,h*.3),ix=w*.74,iy=h*.45;c.strokeStyle='#ffffff66';c.lineWidth=2;c.beginPath();c.moveTo(x+jw*.2,floor-H*.4);c.lineTo(ix-R*.8,iy+R*.6);c.stroke();c.save();c.beginPath();c.arc(ix,iy,R,0,tau);c.fillStyle='#7a5c2c';c.fill();c.clip();const dead=T>56;
      for (const p of cells) picture(c,'yeast',ix+p.x*R+Math.sin(t+p.a)*2,iy+p.y*R,R*.42*p.s,{angle:p.a,color:dead?'#a99a86':undefined});
      for (const p of bubbles) {const s=R*.1*p.s;c.strokeStyle='#fff';c.lineWidth=1.8;c.fillStyle='#ffffff33';c.beginPath();c.arc(ix+p.x*R,iy+p.y*R,s,0,tau);c.fill();c.stroke();}c.restore();c.lineWidth=3;c.strokeStyle='#ffe9c2';c.beginPath();c.arc(ix,iy,R,0,tau);c.stroke();
      const size=small?12.5:16;label(c,'gjær i deigen',ix,iy+R+size*1.2,{size,weight:700});if (bubbles.length>2) label(c,'CO₂',ix+R*.95,iy-R*.8,{size:size*1.1,weight:750,color:'#fff4d8'});
      label(c,`${T} °C`,x,top-size*.9,{size:size*1.2,weight:750,color:T>50?'#ff9d80':T<20?'#a9d8ff':'#ffe08a'});
    }};
}};

// ---------- 2. Bacteria that make medicine ----------
export const ring=(c,x,y,r,width,{gene=0,open=0,color='#e9c04a'}={})=>{c.save();c.lineCap='butt';const a0=-Math.PI/2+open*.62,a1=1.5*Math.PI-open*.62,line=(from,to,col)=>{c.strokeStyle=dark(col,.35);c.lineWidth=width;c.beginPath();c.arc(x,y,r,from,to);c.stroke();c.strokeStyle=col;c.lineWidth=width*.72;c.stroke();c.strokeStyle='#ffffff66';c.lineWidth=width*.16;c.beginPath();c.arc(x,y,r-width*.16,from,to);c.stroke();};line(a0,a1,color);if (gene) {c.globalAlpha=gene;line(-Math.PI/2-.62,-Math.PI/2+.62,'#ff7f5c');}c.restore();};
export const insulin={id:'insulin',nav:'Insulin',title:'Bakterier som lager medisin',mount(ctx) {
  const {stage}=ctx;load(stage,'insulin','ecoli','bacterium');let mode='ring',open=0,goal=0,t=0,since=0,piece=null,wrong=0,task,cells=[],n=0;
  const ends=['AATT','GATC','TCGA'];ctx.describe('En ring av DNA fra en bakterie.');
  ctx.say('<p>Folk med diabetes type 1 mangler <strong>insulin</strong>. Før fikk de insulin fra griser. I dag kommer det fra bakterier som har fått et menneskegen.</p>');
  const bar=ctx.over('<button type="button" data-cut>Klipp opp ringen</button>','r2-bottom r2-stagebuttons');
  ctx.explain('<p>Ringen er et <strong>plasmid</strong>, altså ekstra DNA som bakterier har. Vi klipper den opp med et enzym.</p>');
  on(bar,'[data-cut]',()=>{bar.remove();goal=1;mode='open';stage.wake();setTimeout(()=>{if (mode!=='open') return;mode='fit';since=0;ctx.clear('learn');ctx.heading('Finn biten som passer');ctx.describe('Plasmidet i nærbilde. Fire baser stikker ut nederst: T T A A.');
    ctx.say('<p>Enzymet klipper skjevt, så fire baser stikker ut. Genet for insulin må ha en ende som passer.</p>');
    const box=ctx.controls(`<div class="g-ends">${shuffled(ends).map(e=>`<button type="button" class="secondary" data-end="${e}" aria-label="Bit med enden ${e}">${letters(e)}</button>`).join('')}</div>`);
    on(box,'[data-end]',b=>{if (mode!=='fit') return;piece={e:b.dataset.end,t:0,ok:b.dataset.end==='AATT'};stage.wake();if (!piece.ok) {task.hint('Basene passer ikke. A passer til T, og G passer til C.');return;}
      mode='glue';task.complete('Endene passer i hverandre.');ctx.clear('controls');ctx.explain('<p>Et annet enzym limer trådene sammen. Nå er menneskegenet en del av bakteriens ring.</p>');on(ctx.controls('<div class="g-row"><button type="button" data-in>Sett ringen inn i en bakterie</button></div>'),'[data-in]',culture);});
    task=ctx.task('Hvilken bit med insulingenet passer?');stage.wake();},stage.reduced?50:1100);});
  function culture() {
    mode='grow';since=0;n=1;cells=[{x:0,y:0,a:-.2,k:1}];ctx.clear('controls','task','learn');ctx.heading('Én bakterie blir til mange');ctx.describe('Én bakterie med ringen inni.');ctx.say('<p>Når bakterien deler seg, kopieres ringen også. Alle etterkommerne kan lage insulin.</p>');
    task=ctx.task('La bakterien dele seg til det er minst 64.');on(ctx.controls('<div class="g-row"><button type="button" data-split>Vent 20 minutter</button></div>'),'[data-split]',()=>{if (n>=64) return;n*=2;since=0;cells=cells.flatMap(q=>[{...q,k:1},{...q,a:q.a+(Math.random()-.5)*1.4,k:0}]);ctx.describe(`${n} bakterier som lager insulin.`);stage.wake();
      if (n>=64) {ctx.clear('controls');task.complete('64 bakterier etter to timer.');ctx.task('Hvorfor kan en bakterie lese et gen fra et menneske?',{slot:'extra',choices:['Alt liv bruker den samme genetiske koden','Bakterien har lært seg det','Insulin er et bakterieprotein'],correct:0,wrong:'Tenk på kodonene. Hva betyr AUG i en bakterie, og hva betyr det hos oss?',onRight(){ctx.explain('<p>En organisme som har fått endret genene sine slik, er <strong>genmodifisert</strong> (GMO). Insulin fra bakterier kom i 1982 og var den første medisinen laget på denne måten.</p>');ctx.finish();}});}});stage.wake();
  }
  return {leave(){mode='gone';},step(dt){if (!stage.reduced) t+=dt;since+=dt*(stage.reduced?9:1);open=near(open,goal,stage.reduced?9:dt,3);if (piece) piece.t+=dt*(stage.reduced?9:1);
      if (mode==='grow') {const m=cells.length,s=1/Math.sqrt(m);for (const q of cells) q.k=Math.min(1,q.k+dt*3);for (let it=0;it<3;it++) for (let i=0;i<m;i++) {const a=cells[i];a.x*=1-dt*.25;a.y*=1-dt*.25;for (let j=i+1;j<m;j++) {const b=cells[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if (d<1e-4) {const v=Math.random()*tau;dx=Math.cos(v);dy=Math.sin(v);d=1;b.x+=dx*.01;b.y+=dy*.01;}const want=s*1.32;if (d<want) {const f=(want-d)/d*.5*Math.min(1,dt*10),rx=dx,ry=dy;a.x-=rx*f;a.y-=ry*f;b.x+=rx*f;b.y+=ry*f;}}}}},
    draw(c,w,h) {
      const small=w<520;
      if (mode==='ring'||mode==='open') {backdrop(c,w,h,'#1f4a55');const R=Math.min(w,h)*.3;ring(c,w/2,h*.49,R,R*.17,{open});c.save();c.globalAlpha=1-open;chip(c,'plasmid',w/2,h*.49,{size:small?15:19});c.restore();return;}
      if (mode==='fit'||mode==='glue') {
        backdrop(c,w,h,'#12385a');const tile=Math.min(w/14.5,h*.1),L=tile*1.25,y=h*.5-L,x0=w/2-tile*6.6,stick='TTAA',left='GACTG',leftLow='CTGAC';
        drawStrand(c,left,x0,y,{w:tile,h:L,back:'#e9c04a',ends:false});drawStrand(c,leftLow+stick,x0,y+2*L,{w:tile,h:L,up:true,back:'#e9c04a',ends:false});
        const u=piece?(piece.ok?easeOut(clamp(piece.t*1.6)):Math.sin(clamp(piece.t*1.4)*Math.PI)*.86):0,shift=(1-u)*Math.min(w*.3,tile*4.2),e=piece?.e??'????',x=x0+5*tile+shift+(piece?0:tile*.3);
        if (piece&&(piece.ok||piece.t<.75)) {const more='GTTCA',seq=e+more;drawStrand(c,seq.slice(0,8),x,y-(1-u)*tile*.4,{w:tile,h:L,back:'#ff7f5c',ends:false});drawStrand(c,complement(more).slice(0,4),x+4*tile,y+2*L-(1-u)*tile*.4,{w:tile,h:L,up:true,back:'#ff7f5c',ends:false});}
        else for (let i=0;i<4;i++) {c.setLineDash([5,5]);c.strokeStyle='#ffe08a';c.lineWidth=1.8;roundRect(c,x0+(5+i)*tile+3,y+tile*.1,tile-6,L-tile*.12,6);c.stroke();c.setLineDash([]);}
        const size=small?12.5:16;label(c,'plasmid',x0+tile*2.2,y-tile*.95,{size,weight:700,color:'#f3d67e'});if (piece?.ok) label(c,'gen for insulin',x+tile*4.6,y-tile*.95,{size,weight:700,color:'#ffb39c',alpha:u});
        if (mode==='glue') {const k=smooth(.9,1.7,piece.t),R=h*.13;c.save();c.globalAlpha=k;ring(c,w/2,h*.83,R*.8,R*.17,{gene:1});c.restore();}return;
      }
      backdrop(c,w,h,'#1f4a55');const S=Math.min(w*.44,h*.4)*(n===1?1:1),s=1/Math.sqrt(cells.length);
      for (const q of cells) {const x=w/2+q.x*S*1.25,y=h*.47+q.y*S,l=S*1.12*s*Math.min(1.9,1.15+s*.8)*(.75+.25*easeOut(q.k));c.save();c.translate(x,y);c.rotate(q.a);picture(c,'ecoli',0,0,l,{color:'#8fc9c0'});ring(c,-l*.13,0,l*.075,l*.028,{gene:1});if (since>.35||q.k===1) {const k=clamp(since*1.4-.3);for (let i=0;i<(n>16?2:4);i++) picture(c,'insulin',l*(.08+.09*i),l*.05*(i%2?1:-1),l*.1*k,{angle:i*1.7+t*.3});}c.restore();}
      label(c,`${n} ${n===1?'bakterie':'bakterier'}`,w/2,h*.94,{size:small?15:21,weight:750});
    }};
}};

// ---------- 3. Copy DNA ----------
export const pcr={id:'pcr',nav:'PCR',title:'Fra ett hår til en milliard kopier',mount(ctx) {
  const {stage}=ctx;load(stage,'taq');let mols=[{x:.5,y:.5,s:0}],sep=0,prime=0,copy=0,step=0,cycle=0,temp=37,showT=37,t=0,mode='run',task,busy=false,total=1,shownTotal=1,spread=1,oldPos=null;
  ctx.describe('Ett DNA-molekyl med to tråder, og et termometer.');
  ctx.say('<p>På et åsted ligger ett hår. DNA-et i det er altfor lite til å undersøkes. Med <strong>PCR</strong> kan vi kopiere det. Du styrer bare temperaturen.</p>');
  const steps=[[95,'Varmen løser båndene mellom basene. Trådene skilles.','DNA må først åpnes. Hva kan skille trådene?'],[55,'Nå er det kjølig nok til at korte startbiter, <strong>primere</strong>, fester seg der kopien skal begynne.','Startbitene fester seg bare når det er kjøligere enn dette.'],[72,'Ved 72 grader jobber enzymet <strong>DNA-polymerase</strong> best. Det kommer fra en bakterie i varme kilder.','Enzymet som kopierer, jobber best ved 72 grader.']];
  const box=ctx.controls('<div class="g-grid three">'+[95,72,55].map(v=>`<button type="button" class="secondary" data-t="${v}">${v} °C</button>`).join('')+'</div>');
  task=ctx.task('Kopier DNA tre ganger. Finn riktig rekkefølge på temperaturene.');
  on(box,'[data-t]',b=>{const v=Number(b.dataset.t);if (busy||mode!=='run') return;temp=v;stage.wake();if (v!==steps[step][0]) {task.hint(steps[step][2]);return;}task.hint('');if (cycle===0) ctx.explain(`<p>${steps[step][1]}</p>`);busy=true;step++;});
  function advance() {
    busy=false;if (step<3) return;step=0;cycle++;const next=[];mols.forEach(m=>{next.push({a:'old',b:'new',from:[m,-1]},{a:'new',b:'old',from:[m,1]});});mols=next;spread=0;sep=prime=copy=0;total*=2;ctx.describe(`${total} DNA-molekyler etter ${cycle} runder.`);
    if (cycle===1) ctx.explain('<p>Ett DNA er blitt til to. Gjør det samme igjen.</p>');if (cycle===2) ctx.clear('learn');
    if (cycle===3) {task.complete('Tre runder gir 8 kopier.');ctx.clear('controls','learn');ctx.task('Omtrent hvor mange kopier blir det etter 30 runder?',{slot:'extra',choices:['240','30 000','1 milliard'],correct:2,row:true,wrong:'Antallet dobles hver gang. 10 runder gir 1024, og 20 runder gir en million.',onRight(){mode='many';total=2**30;ctx.explain('<p>30 runder tar omtrent én time. PCR brukes i politisaker, i koronatester og for å finne arvelige sykdommer.</p>');ctx.finish();}});}
  }
  const slot=(i,n,w,h)=>{const small=w<520,cols=n<=2?1:2,rows=Math.ceil(n/cols),x0=w*(small?.17:.15),W=w-x0-(small?8:20);return [x0+W*((i%cols)+.5)/cols,h*(Math.floor(i/cols)+.5)/rows*.94+h*.02,W/cols*.9,Math.min(h*.94/rows*.9,h*.6)];};
  const strand=(c,x,y,len,th,color,from=0,to=1)=>{if (to<=from) return;tube(c,[[x-len/2+len*from,y],[x-len/2+len*to,y]],th,color);};
  return {step(dt){if (!stage.reduced) t+=dt;const q=stage.reduced?9:dt;showT=near(showT,temp,q,5);spread=Math.min(1,spread+q*1.4);if (busy) {if (step===1) {sep=Math.min(1,sep+q*1.3);if (sep>=1) advance();}else if (step===2) {prime=Math.min(1,prime+q*1.3);if (prime>=1) advance();}else {copy=Math.min(1,copy+q*.75);if (copy>=1) advance();}}
      if (mode==='many') shownTotal=Math.min(total,shownTotal*Math.exp(q*4.6));},
    draw(c,w,h) {
      const heat=clamp((showT-37)/58);backdrop(c,w,h,mix('#1d3b5c','#6a2a1f',heat));const small=w<520,size=small?13:17,tx=small?w*.07:w*.065,ty=h*.12,th=h*.62,tw=small?12:18;
      roundRect(c,tx-tw/2,ty,tw,th,tw/2);c.fillStyle='#ffffff22';c.fill();c.lineWidth=2;c.strokeStyle='#dce8ee';c.stroke();const fill=clamp((showT-30)/70),fh=th*fill;roundRect(c,tx-tw/2+3,ty+th-fh,tw-6,fh,tw/2-3);c.fillStyle='#ff6b4f';c.fill();ball(c,tx,ty+th+tw*.5,tw*.95,'#ff6b4f');label(c,`${Math.round(showT)} °C`,Math.max(tx,small?26:34),ty+th+tw*2.4,{size,weight:750});
      if (mode==='many') {const r=seeded(6),k=Math.log2(shownTotal)/30;for (let i=0;i<k*900;i++) {const x=w*.16+r()*w*.82,y=h*.04+r()*h*.78,a=r()*3;c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#d5e3ee';c.fillRect(-9,-2.5,18,2);c.fillStyle='#4fd08f';c.fillRect(-9,1.2,18,2);c.restore();}label(c,`${nb(Math.round(shownTotal))} kopier`,w*.57,h*.92,{size:small?17:26,weight:800,color:'#b9f2d8'});return;}
      const n=mols.length;mols.forEach((m,i)=>{
        let [x,y,W,H]=slot(i,n,w,h);const u=easeInOut(spread);if (m.from&&u<1) {const [X,Y,WW,HH]=slot(i>>1,n/2,w,h);x=lerp(X,x,u);y=lerp(Y+m.from[1]*HH*.27,y,u);W=lerp(WW,W,u);H=lerp(HH*.5,H,u);}
        const thick=Math.max(5,Math.min(H*.1,15)),near0=H*.09,s=near0+easeInOut(sep)*H*.2,cols=[m.a==='new'?'#4fd08f':'#c7d6e2',m.b==='new'?'#4fd08f':'#c7d6e2'];
        const rungs=(y0,y1,from,to,col)=>{const k=Math.round(W/16);for (let j=0;j<k;j++) {const v=(j+.5)/k;if (v<from||v>to) continue;const xx=x-W/2+v*W,letter='GATTACAGCTTGCATGACCTGATC'[j%24];c.strokeStyle=bases[letter].color;c.lineWidth=Math.max(3,W/k*.55);c.lineCap='butt';c.beginPath();c.moveTo(xx,y0);c.lineTo(xx,(y0+y1)/2);c.stroke();c.strokeStyle=bases[complement(letter)].color;c.beginPath();c.moveTo(xx,(y0+y1)/2);c.lineTo(xx,y1);c.stroke();}};
        const half=(y0,dir)=>{const k=Math.round(W/16);for (let j=0;j<k;j++) {const xx=x-W/2+(j+.5)/k*W,letter=dir>0?'GATTACAGCTTGCATGACCTGATC'[j%24]:complement('GATTACAGCTTGCATGACCTGATC'[j%24]);c.strokeStyle=bases[letter].color;c.lineWidth=Math.max(3,W/k*.55);c.lineCap='butt';c.beginPath();c.moveTo(xx,y0);c.lineTo(xx,y0+dir*near0);c.stroke();}};
        if (sep<.03) rungs(y-s,y+s,0,1);else {half(y-s,1);half(y+s,-1);}
        strand(c,x,y-s,W,thick,cols[0]);strand(c,x,y+s,W,thick,cols[1]);
        if (prime>0) {const p=.16,drop=(1-easeOut(prime))*H*.2,upTo=p+(1-p)*easeInOut(copy);const y1=y-s+2*near0+drop,y2=y+s-2*near0-drop;c.save();c.globalAlpha=prime;if (copy>0) {rungs(y-s,y1,0,upTo);rungs(y2,y+s,1-upTo,1);}strand(c,x,y1,W,thick,'#4fd08f',0,upTo);strand(c,x,y2,W,thick,'#4fd08f',1-upTo,1);strand(c,x,y1,W,thick*1.05,'#ff9f4a',0,p);strand(c,x,y2,W,thick*1.05,'#ff9f4a',1-p,1);if (copy>.02&&copy<1&&n<=4) {const S=Math.min(H*.42,120)*.55;picture(c,'taq',x-W/2+W*upTo,y-s+near0,S);picture(c,'taq',x-W/2+W*(1-upTo),y+s-near0,S,{flip:true});}c.restore();}
      });
      label(c,n===1?'1 DNA-molekyl':`${n} DNA-molekyler`,w*.57,h*.955,{size,weight:700});
    }};
}};

// ---------- 4. The crime scene ----------
export const profile={id:'dna-profil',nav:'DNA-profil',title:'Hvem var på åstedet?',mount(ctx) {
  const {stage}=ctx;let run=0,goal=0,t=0,mode='idle',lanes,layer,task,answer,reveal=0,second=false;
  ctx.describe('En gel med fem brønner øverst. Prøvene er ikke kjørt ennå.');
  ctx.say('<p>Noen steder i DNA gjentas den samme lille biten mange ganger. Antallet er ulikt fra person til person. Når bitene klippes ut, får hver person sitt eget mønster av lange og korte biter.</p>');
  const frame=(w,h)=>{const small=w<520;return [w*.04,h*(small?.1:.095),w*.92,h*.87];};
  function crime() {const culprit=pattern(5),people=[0,1,2].map(()=>pattern(5));people.splice(answer=Math.floor(Math.random()*4),0,culprit);lanes=[{name:'åstedet',bands:culprit,color:'#ffe08a'},...people.map((bands,i)=>({name:'ABCD'[i],bands}))];}
  function family() {const mor=pattern(6),fathers=[0,1,2].map(()=>pattern(6,mor,.04)),pickHalf=list=>shuffled(list).slice(0,3);answer=Math.floor(Math.random()*3);lanes=[{name:'mor',bands:mor,color:'#ffb3a5'},{name:'barnet',bands:[...pickHalf(mor),...pickHalf(fathers[answer])],color:'#ffe08a'},...fathers.map((bands,i)=>({name:'ABC'[i],bands}))];}
  crime();task=ctx.task('Sett på strøm. Da trekkes DNA-bitene nedover i geleen.');
  on(ctx.controls('<div class="g-row"><button type="button" data-run>Slå på strømmen</button></div>'),'[data-run]',()=>{goal=1;ctx.clear('controls');stage.wake();});
  const pickable=()=>{const from=second?2:1;layer?.end();layer=spots(ctx,lanes.slice(from).map((l,i)=>({id:String(i),label:`Person ${l.name}`,rect:(w,h)=>laneRect(frame(w,h),lanes.length,i+from)})),(id,b)=>{
    if (Number(id)!==answer) {b.dataset.no='';setTimeout(()=>delete b.dataset.no,800);task.hint(second?'Barnet har striper som verken mor eller denne har.':'Følg stripene bortover. Alle må være på samme høyde.');return;}
    layer.end();layer=null;lanes[answer+from].lit=true;lanes[second?1:0].lit=true;reveal=1;stage.wake();
    if (!second) {task.complete('Alle stripene er like.');ctx.explain('<p>Et slikt mønster kalles en <strong>DNA-profil</strong>. Bare eneggede tvillinger har samme profil. Den viser hvem DNA-et kommer fra, men ikke hva personen gjorde der.</p>');
      on(ctx.controls('<div class="g-row"><button type="button" data-next>Hvem er faren?</button></div>'),'[data-next]',()=>{second=true;run=0;goal=1;mode='idle';reveal=0;family();ctx.clear('controls','learn','task');ctx.heading('Hvem er faren?');ctx.describe('En ny gel med mor, barnet og tre menn.');ctx.say('<p>Barnet har fått halvparten av bitene sine fra mor og halvparten fra far.</p>');task=ctx.task('Finn faren.');stage.wake();});}
    else {task.complete('Stripene som ikke er fra mor, er fra ham.');lanes[1].colors=lanes[1].bands.map(b=>lanes[0].bands.includes(b)?'#ff9d8a':'#7fc0ff');ctx.explain('<p>De røde stripene kommer fra mor og de blå fra far.</p>');ctx.finish();}
  });};
  return {leave:()=>layer?.end(),resize:(w,h)=>layer?.place(w,h),
    step(dt){if (!stage.reduced) t+=dt;if (goal&&run<1) {run=Math.min(1,run+dt*(stage.reduced?9:.5));if (run>=1&&mode==='idle') {mode='pick';if (!second) {task.complete('Korte biter kommer lengst.');task=ctx.task('Hvem har samme mønster som prøven fra åstedet?');}ctx.describe(lanes.map(l=>`${l.name}: striper i høydene ${l.bands.slice().sort((a,b)=>b-a).map(b=>Math.round(b*100)).join(', ')}`).join('. ')+'.');pickable();}}},
    draw(c,w,h) {
      backdrop(c,w,h,'#132a4f');const f=frame(w,h),small=w<520;drawGel(c,f,lanes,{run:easeInOut(run),size:small?13:17,hint:reveal&&!second?lanes[0].bands:null});
      if (run>0&&run<1) {const k=.5+.5*Math.sin(t*14);label(c,'⚡',f[0]+f[2]-16,f[1]+18,{size:22,alpha:.5+.5*k});}
      if (run>.98) {const size=small?10.5:13;label(c,'lange',f[0]+8,f[1]+f[3]*.12,{size,align:'left',color:muted});label(c,'korte',f[0]+8,f[1]+f[3]*.955,{size,align:'left',color:muted});}
    }};
}};
