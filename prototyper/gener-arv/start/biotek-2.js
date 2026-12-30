import {load,picture,label,chip,pointer,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,drawBase,drawStrand,near,alpha,ink,muted,ball,mix,light,dark,shuffled,pick,nb,roundRect,arrow,bases,complement,rnaPair,mother,father} from '../kit/paint.js?v=20261230-ga1';
import {on,letters,letterButtons} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {carry} from '../kit/carry.js?v=20261230-ga1';
import {sorting,wrap} from '../kit/sort.js?v=20261230-ga1';
import {Vessel} from '../kit/vessel.js?v=20261230-ga1';
import {drawGel,laneRect,pattern} from '../kit/gel.js?v=20261230-ga1';
import {drawFamily} from '../kit/family.js?v=20261230-ga1';

// ---------- 5. CRISPR ----------
export function water(c,w,h,t) {const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2f86a6');g.addColorStop(1,'#0b3a55');c.fillStyle=g;c.fillRect(0,0,w,h);c.save();c.globalCompositeOperation='lighter';for (let i=0;i<7;i++) {const x=w*(i+.3)/6.4+Math.sin(t*.3+i)*12;c.fillStyle=`rgba(180,230,240,${.035+.02*Math.sin(t*.7+i*2)})`;c.beginPath();c.moveTo(x-10,0);c.lineTo(x+26,0);c.lineTo(x-w*.1,h);c.lineTo(x-w*.24,h);c.closePath();c.fill();}c.restore();const r=seeded(9);for (let i=0;i<22;i++) {const x=r()*w,y=((r()-t*(.02+r()*.03))%1+1)%1*h;c.strokeStyle='#ffffff44';c.lineWidth=1.2;c.beginPath();c.arc(x,y,1.5+r()*3.5,0,tau);c.stroke();}}
export const crispr={id:'crispr',nav:'CRISPR',title:'En saks som finner fram selv',mount(ctx) {
  const {stage}=ctx;load(stage,'cas9','salmon-wild','salmon-gold');const top='CTGATGCGATTGACTTAGCA',from=6,len=6,low=complement(top),want=[...low.slice(from,from+len)].map(b=>rnaPair[b]).join('');
  let guide='',down=0,cut=0,fix=0,mode='guide',t=0,task,gold=0;
  ctx.describe('Fisker i vann. Under dem en bit av DNA-et deres med seks uthevede baser.');
  ctx.say('<p>Norske forskere har laget laks som ikke kan få yngel. Rømmer den, blander den seg ikke med villaksen. De brukte <strong>CRISPR</strong>, et verktøy som klipper i akkurat det genet vi velger.</p>');
  const box=ctx.controls(`${letterButtons()}<div class="g-row"><button type="button" class="secondary" data-undo>Slett siste</button></div>`);
  task=ctx.task('Lag en RNA-bit som passer til de seks uthevede basene.');
  on(box,'[data-undo]',()=>{guide=guide.slice(0,-1);stage.wake();});
  on(box,'[data-base]',b=>{if (mode!=='guide'||guide.length>=len) return;const base=b.dataset.base,need=want[guide.length];if (base!==need) {task.hint(`Under står ${low[from+guide.length]}. Hvilken base i RNA passer til den?`);return;}task.hint('');guide+=base;ctx.describe(`Guiden er ${guide}.`);stage.wake();
    if (guide.length===len) {mode='ready';ctx.clear('controls','text');task.complete('Biten passer. Den kalles en guide.');ctx.explain('<p>Guiden festes i enzymet <strong>Cas9</strong>. Sammen leter de gjennom DNA-et til de finner stedet der guiden passer.</p>');on(ctx.controls('<div class="g-row"><button type="button" data-send>Send inn Cas9</button></div>'),'[data-send]',()=>{ctx.clear('controls');mode='cut';stage.wake();});}});
  function broken() {
    mode='broken';ctx.describe('Cas9 har klippet over begge trådene.');ctx.clear('task');ctx.explain('<p>Nå er begge trådene klippet over. Cellen skjøter dem med en gang, men da faller ofte noen baser ut.</p>');
    on(ctx.controls('<div class="g-row"><button type="button" data-fix>La cellen reparere</button></div>'),'[data-fix]',()=>{ctx.clear('controls','learn');mode='fix';stage.wake();ctx.describe('Trådene er skjøtt, men to basepar mangler.');
      ctx.task('To basepar mangler nå. Hva skjer med proteinet fra dette genet?',{slot:'task',choices:['Nesten alle aminosyrene etter bruddet blir feil','Det blir akkurat som før','Det blir laget dobbelt så mye'],correct:0,wrong:'Husk at basene leses tre og tre. Hva skjer når to mangler?',onRight(){
        ctx.explain('<p>Genet er slått av. Forskerne slo også av et gen for farge. Slik kunne de se med en gang hvilke laks CRISPR hadde virket på.</p>');on(ctx.controls('<div class="g-row"><button type="button" data-gold>Slå av fargegenet også</button></div>'),'[data-gold]',()=>{mode='gold';ctx.clear('controls','learn');ctx.describe('En gul laks svømmer ved siden av de grå.');ctx.explain('<p>CRISPR kommer fra bakterier, som bruker det til å klippe i stykker virus. Emmanuelle Charpentier og Jennifer Doudna fikk nobelprisen for verktøyet i 2020.</p>');ctx.finish();stage.wake();});}});});
  }
  return {step(dt){if (!stage.reduced) t+=dt;const q=stage.reduced?9:dt;if (mode==='cut') {down=Math.min(1,down+q*.62);if (down>=1) {cut=Math.min(1,cut+q*1.4);if (cut>=1) broken();}}if (mode==='fix'||mode==='gold') {fix=Math.min(1,fix+q*.9);down=Math.max(0,down-q*.9);}if (mode==='gold') gold=Math.min(1,gold+q*.5);},
    draw(c,w,h) {
      const small=w<520,sea=h*(small?.32:.42);c.save();c.beginPath();c.rect(0,0,w,sea);c.clip();water(c,w,sea,t);
      const fish=[[.24,.34,.30,0],[.72,.30,.27,1],[.50,.68,.36,2]];for (const [x,y,s,i] of fish) {const xx=w*x+Math.sin(t*.5+i*2)*w*.025,yy=sea*y+Math.sin(t*.9+i)*4,ww=Math.min(w*s*1.05,sea*1.15*s*2.2),a=Math.sin(t*1.7+i)*.025;picture(c,'salmon-wild',xx,yy,ww,{angle:a});if (i===2&&gold>0) picture(c,'salmon-gold',xx,yy,ww,{angle:a,alpha:easeInOut(gold)});}c.restore();
      c.save();c.beginPath();c.rect(0,sea,w,h-sea);c.clip();c.translate(0,sea);const H=h-sea;backdrop(c,w,H,'#123a4a');c.fillStyle='#ffffff22';c.fillRect(0,0,w,1.5);
      const n=top.length,tile=Math.min((w-(small?10:36))/(small?12.5:17),H*.13),L=Math.min(tile*1.25,H*.17),x0=w/2-(from+len/2)*tile,y=H*.6,open=smooth(.55,1,down)*(1-smooth(0,.6,fix)),c1=from+len/2,lost=easeInOut(fix),gap=easeOut(cut)*tile*1.1*(1-lost);
      // The strands: cut in the middle of the target, with two pairs missing after repair.
      const Y=i=>{const v=clamp(1-Math.abs(i+.5-c1)/4.2);return easeInOut(v)*open*L*1.12;},X=i=>x0+i*tile+(i<c1?-gap:gap)+(i<c1?lost*tile:-lost*tile);
      const shown=i=>!(fix>0&&(i===c1-1||i===c1));
      for (let pass=0;pass<3;pass++) for (let i=0;i<n;i++) {const xx=X(i);if (xx<-tile||xx>w+tile) continue;const fade=shown(i)?1:1-smooth(0,.35,fix);if (fade<=0) continue;c.save();c.globalAlpha=fade;const lit=i>=from&&i<from+len;const drift=shown(i)?0:fix*60;
        if (pass===0) {c.fillStyle='#c7d6e2';c.fillRect(xx,y-L*2-Y(i)-9-drift,tile+1,9);c.fillRect(xx,y+drift,tile+1,9);}
        if (pass===1) {drawBase(c,top[i],xx+1.5,y-L*2-Y(i)-drift,tile-3,L,{});drawBase(c,low[i],xx+1.5,y+drift,tile-3,L,{up:true});}if (pass===2&&lit&&(mode==='guide'||mode==='ready')) {c.strokeStyle='#ffe08a';c.lineWidth=3;roundRect(c,xx+1.5,y-L*1.02,tile-3,L*1.02,5);c.stroke();}c.restore();}
      // The guide on its way down.
      const gu=mode==='guide'?0:easeInOut(down),gy=lerp(H*.02+L*.45,y-L*2,mode==='guide'||mode==='ready'?0:smooth(.4,1,gu)),cx=x0+c1*tile;
      if (mode!=='broken'&&fix<.02||mode==='broken') {
        if (mode!=='guide') picture(c,'cas9',cx,mode==='ready'?H*.24:lerp(H*.24,y-L*1.1,smooth(.4,1,gu)),Math.min(H*.98,w*.72)*1.0,{alpha:(.92-.5*open)*(1-smooth(0,.4,fix))});
        for (let i=0;i<len;i++) {const xx=x0+(from+i)*tile+(cut?(i<len/2?-gap:gap):0),b=guide[i];if (b) {c.fillStyle='#ff9f4a';c.fillRect(xx,gy-8,tile+1,8);drawBase(c,b,xx+1.5,gy,tile-3,L,{});}else {c.setLineDash([5,5]);c.strokeStyle='#ffe08a';c.lineWidth=2;roundRect(c,xx+3,gy,tile-6,L,5);c.stroke();c.setLineDash([]);}}
        label(c,'guide',x0+from*tile-(small?6:12),gy+L*.5,{size:small?12.5:15.5,weight:700,align:'right',color:'#ffc48a',alpha:1-smooth(.2,.6,down)});}
      if (cut>0&&cut<.6) glow(c,cx,y-L,H*.5,'#fff3b0',1-cut/.6);
      label(c,'DNA',small?20:26,y-L*2-24,{size:small?12.5:15.5,weight:700,color:'#c7d6e2',align:'left',alpha:open>.5&&small?0:1});c.restore();
    }};
}};

// ---------- 6. The cure ----------
const jobs=['Ta ut stamceller','Klipp i stamcellene med CRISPR','Fjern de syke stamcellene i kroppen','Sett cellene tilbake'];
export const cure={id:'kuren',nav:'Kuren',title:'Fri fra sigdcellene',mount(ctx) {
  const {stage}=ctx,vessel=new Vessel(8,26);load(stage,'rbc','sickle','hemoglobin');let move,task,well=false,t=0;const at={};
  ctx.describe('Sigdformede blodceller har satt seg fast i en trang blodåre. Under er det fire tomme trinn.');
  ctx.say('<p>Husker du sigdcellene? I 2023 ble den første behandlingen med CRISPR godkjent. Blodceller lages av <strong>stamceller</strong> i beinmargen. Derfor må stamcellene endres.</p>');
  const steps=(w,h)=>{const small=w<520,cols=small?2:4,W=w*.94,cw=W/cols,top=h*(small?.56:.68),ch=(h*.97-top)/(small?2:1);return i=>[w*.03+(i%cols)*cw+4,top+Math.floor(i/cols)*ch+4,cw-8,ch-8];};
  move=carry(ctx,{label:'Trinn i behandlingen',columns:1,chips:shuffled([0,1,2,3]).map(i=>({id:String(i),html:jobs[i]})),spots:jobs.map((_,i)=>({id:String(i),label:`Trinn ${i+1}`,rect:(w,h)=>steps(w,h)(i)})),
    onDrop(id,k){if (id!==k) {task.hint(['Først må legene ha noen celler å jobbe med.','Hva må gjøres med cellene mens de er utenfor kroppen?','De nye cellene trenger plass i beinmargen.','Helt til slutt skal cellene hjem igjen.'][k]);return false;}at[k]=0;move.done(k);task.hint('');if (Object.keys(at).length===4) {move.end();ctx.clear('controls','text');well=true;task.complete('Nå lages det runde blodceller.');ctx.describe('Blodcellene er runde og strømmer fritt.');
      ctx.explain('<p>CRISPR retter ikke feilen. Den skrur på igjen genet for hemoglobinet vi brukte før vi ble født. Det klumper seg ikke.</p>');
      ctx.task('Pasienten er frisk. Kan barna hans likevel arve sigdcellegenet?',{slot:'extra',choices:['Ja','Nei'],row:true,correct:0,wrong:'Hvilke celler ble endret? Hvilke celler blir barna til fra?',onRight(){ctx.explain('<p>Bare stamcellene for blod ble endret, ikke kjønnscellene. Å endre gener som går i arv til barn, er forbudt i Norge. Behandlingen er svært dyr: rundt 20 millioner kroner per pasient.</p>');ctx.finish();}});}return true;}});
  task=ctx.task('Sett behandlingen i riktig rekkefølge.');
  return {leave:()=>move.end(),resize:(w,h)=>move.place(w,h),step(dt){if (!stage.reduced) t+=dt;for (const k in at) at[k]=Math.min(1,at[k]+dt*3);vessel.step(dt,well?0:1,stage.reduced);},
    draw(c,w,h) {
      const small=w<520;backdrop(c,w,h,'#4a1420');vessel.draw(c,w,h,h*(small?.54:.66),{});const box=steps(w,h),size=small?12:14.5;
      jobs.forEach((text,i)=>{const [x,y,W,H]=box(i),is=at[i]!==undefined;roundRect(c,x,y,W,H,12);c.fillStyle=is?'#2f7d59':'#0b1f2ce0';c.fill();if (!is) {c.setLineDash([6,6]);c.strokeStyle='#ffffff66';c.lineWidth=2;c.stroke();c.setLineDash([]);}ball(c,x+18,y+18,12,is?'#e8fff2':'#5d7a88');label(c,String(i+1),x+18,y+19,{size:14,weight:800,color:'#12303a',halo:false});if (is) wrap(text,Math.floor((W-14)/(size*.56))).forEach((line,k,all)=>label(c,line,x+W/2,y+H*.6+(k-(all.length-1)/2)*size*1.25,{size,weight:700,alpha:at[i],color:'#fff',halo:false}));});
    }};
}};

// ---------- 7. Choosing an embryo ----------
const lump=(()=>{const r=seeded(11);return Array.from({length:26},(_,i)=>{const a=i*2.4,d=Math.sqrt(i/26)*.74;return [Math.cos(a)*d,Math.sin(a)*d,.2+r()*.05,r()];});})();
export function embryo(c,x,y,R,{t=0,tint='#e9b8c4',taken=0,alpha:a=1}={}) {c.save();c.globalAlpha*=a;c.beginPath();c.arc(x,y,R,0,tau);c.fillStyle='#ffffff18';c.fill();c.lineWidth=R*.06;c.strokeStyle='#ffffff66';c.stroke();lump.forEach(([X,Y,s,v],i)=>{if (i===25&&taken>.02) return;ball(c,x+X*R+Math.sin(t+v*6)*R*.012,y+Y*R,R*s,mix(tint,'#ffffff',v*.35));});c.restore();}
export const choosing={id:'embryo',nav:'Embryo',title:'Å velge før graviditeten',mount(ctx) {
  const {stage}=ctx;let genes,known=[],layer,task,t=0,mode='test',chosen=-1,probe=null;
  const family=shuffled(['AA','Aa','aA','aa',pick(['AA','Aa']),pick(['aa','Aa'])]);genes=family;
  ctx.describe('Seks embryoer i en skål. Hvert er en liten klump med celler.');
  ctx.say('<p>To foreldre er bærere av en alvorlig sykdom. Selv er de friske, men barna kan bli syke. Leger kan befrukte egg utenfor kroppen og teste én celle fra hvert <strong>embryo</strong> før det settes inn.</p><p><strong>A</strong> er friskt gen, <strong>a</strong> er sykt og recessivt.</p>');
  const at=(i,w,h)=>{const small=w<520,cols=3;return [w*(.2+.3*(i%cols)),h*(i<cols?.29:.72),Math.min(w*.115,h*.155)];};
  const start=()=>{layer?.end();layer=spots(ctx,genes.map((g,i)=>({id:String(i),round:true,label:`Embryo ${i+1}${known[i]?`: ${g}`:''}`,rect:(w,h)=>{const [x,y,r]=at(i,w,h);return [x-r*1.1,y-r*1.1,r*2.2,r*2.2];}})),(id,b)=>{const i=Number(id);stage.wake();
    if (mode==='test') {if (known[i]) return;known[i]=.01;probe={i,t:0};ctx.describe(`Embryo ${i+1} har genene ${genes[i][0]} og ${genes[i][1]}.`);if (known.filter(Boolean).length===6) {mode='pick';task.complete('Alle seks er testet.');task=ctx.task('Hvilket embryo kan legene sette inn? Trykk på et som gir et friskt barn.');}return;}
    if (genes[i]==='aa') {b.dataset.no='';setTimeout(()=>delete b.dataset.no,800);task.hint('Dette barnet får to syke gener og blir sykt.');return;}
    chosen=i;mode='done';layer.end();layer=null;const free=genes[i]==='AA';task.complete(free?'Barnet blir friskt og er ikke bærer.':'Barnet blir friskt, men er bærer.');ctx.clear('text');
    ctx.explain('<p>I Norge er dette bare lov når familien har en alvorlig arvelig sykdom. Alle gravide kan få en blodprøve og tidlig ultralyd. Det kalles <strong>fosterdiagnostikk</strong>.</p>');
    ctx.task('Et par vil bruke samme metode for å velge øyenfarge. Hva sier norsk lov?',{slot:'extra',choices:['Det er lov','Det er ikke lov'],correct:1,row:true,wrong:'Er øyenfarge en alvorlig sykdom?',onRight(){ctx.explain('<p>Loven heter <strong>bioteknologiloven</strong>. Den bestemmer hva som er lov med gener, fostre og befruktning i Norge.</p>');ctx.finish();}});});};
  start();task=ctx.task('Test alle embryoene. Trykk på dem ett for ett.');
  return {leave:()=>layer?.end(),resize:(w,h)=>layer?.place(w,h),step(dt){if (!stage.reduced) t+=dt;for (let i=0;i<6;i++) if (known[i]) known[i]=Math.min(1,known[i]+dt*(stage.reduced?9:1.3));},
    draw(c,w,h) {
      backdrop(c,w,h,'#3f3357');const small=w<520;c.save();c.beginPath();c.ellipse(w/2,h*.5,w*.47,h*.475,0,0,tau);c.fillStyle='#ffd9e214';c.fill();c.lineWidth=4;c.strokeStyle='#ffffff30';c.stroke();c.restore();
      genes.forEach((g,i)=>{const [x,y,r]=at(i,w,h),k=known[i]??0,sick=g==='aa',seen=k>=.8;if (chosen===i) glow(c,x,y,r*2,'#8dffc0',.55);embryo(c,x,y,r,{t:t+i,taken:k,tint:seen?sick?'#e7806f':'#e9b8c4':'#e9b8c4',alpha:chosen>=0&&chosen!==i?.4:1});
        if (k>0&&k<1) {const u=easeOut(k),px=x+r*lerp(.7,1.3,u),py=y+r*lerp(.4,1.12,u);ball(c,px,py,r*.22,'#f6d4dc');c.strokeStyle='#d5eef8cc';c.lineWidth=4;c.beginPath();c.moveTo(px+r*.2,py+r*.05);c.lineTo(px+r*1.0,py+r*.28);c.stroke();}
        label(c,String(i+1),x-r*.98,y-r*.9,{size:small?12:15,weight:700,color:muted});
        if (k>.55) {const u=easeOut((k-.55)/.45);for (let j=0;j<2;j++) {const bx=x+(j-.5)*r*.92,by=y+r*1.36;c.save();c.globalAlpha=u;roundRect(c,bx-r*.4,by-r*.27,r*.8,r*.54,7);c.fillStyle=g[j]==='a'?'#ff8d6b':'#9fe3b4';c.fill();c.restore();label(c,g[j],bx,by+1,{size:r*.46,weight:800,color:'#10242e',halo:false,alpha:u});}}});
    }};
}};

// ---------- 8. A copy of a sheep ----------
export const dolly={id:'kloning',nav:'Kloning',title:'En kopi av en sau',mount(ctx) {
  const {stage}=ctx;load(stage,'sheep-white','sheep-black','egg');let mode='move',u=0,grow=0,t=0,task,move,fill=null;
  ctx.describe('Sau A med hvitt hode, sau B med svart hode og en tom eggcelle.');
  ctx.say('<p>I 1996 ble sauen Dolly født. Hun hadde ingen far. Forskerne tok en celle fra juret på én sau og en eggcelle fra en annen. Kjernen i eggcellen var fjernet.</p>');
  const P=(w,h)=>({a:[w*.2,h*.25],b:[w*.2,h*.73],egg:[w*.55,h*.49],c:[w*.85,h*.25],lamb:[w*.85,h*.74],s:Math.min(w*.3,h*.4),r:Math.min(w*.105,h*.17)});
  move=carry(ctx,{label:'Cellekjerner',columns:2,chips:shuffled([['a','kjerne fra sau A'],['b','kjerne fra sau B']]).map(([id,html])=>({id,html})),spots:[{id:'egg',label:'Den tomme eggcellen',rect:(w,h)=>{const p=P(w,h);return [p.egg[0]-p.r,p.egg[1]-p.r,2*p.r,2*p.r];}}],
    onDrop(id){if (id==='b') {task.hint('Vi skal lage en kopi av sauen med hvitt hode.');return false;}move.end();ctx.clear('controls');fill=id;mode='guess';task.complete('Eggcellen har fått alle genene fra sau A.');ctx.describe('Eggcellen har kjernen fra sau A.');stage.wake();
      ctx.task('Egget vokser til et embryo og settes inn i sau C. Hvilket hode får lammet?',{slot:'extra',choices:['Hvitt, som sau A','Svart, som sau C','Litt av begge'],correct:0,wrong:'Hvilken sau kommer genene i kjernen fra?',onRight(){mode='grow';ctx.clear('text','task');ctx.describe('Et lam med hvitt hode er født.');ctx.explain('<p>Lammet er en <strong>klon</strong>: Det har de samme genene som sau A. Eneggede tvillinger er naturlige kloner.</p>');stage.wake();
        setTimeout(()=>ctx.task('Blir en klon helt lik originalen i alt?',{slot:'task',choices:['Ja, genene er like','Nei, miljøet er forskjellig'],correct:1,wrong:'Er eneggede tvillinger helt like i alt de gjør og liker?',onRight(){ctx.explain('<p>Dolly krevde 277 forsøk. Å klone mennesker er forbudt i Norge. Planter kloner vi hele tiden, for eksempel når vi setter en stikling i vann.</p>');ctx.finish();}}),stage.reduced?0:2300);}});return true;}});
  task=ctx.task('Lag en kopi av sau A. Hvilken kjerne skal inn i eggcellen?');
  return {leave:()=>move.end(),resize:(w,h)=>move.place(w,h),step(dt){if (!stage.reduced) t+=dt;const q=stage.reduced?9:dt;if (fill) u=Math.min(1,u+q*1.2);if (mode==='grow') grow=Math.min(1,grow+q*.42);},
    draw(c,w,h) {
      const small=w<520,p=P(w,h),size=small?12.5:16;backdrop(c,w,h,'#2d5a3c');const g=c.createLinearGradient(0,h*.4,0,h);g.addColorStop(0,'#0000');g.addColorStop(1,'#4f8f4a55');c.fillStyle=g;c.fillRect(0,0,w,h);
      picture(c,'sheep-white',...p.a,p.s);picture(c,'sheep-black',...p.b,p.s);label(c,'sau A',p.a[0],p.a[1]+p.s*.45,{size,weight:700});label(c,'sau B',p.b[0],p.b[1]+p.s*.45,{size,weight:700});
      const [ex,ey]=p.egg,r=p.r;arrow(c,p.b[0]+p.s*.52,p.b[1]-p.s*.1,ex-r*1.0,ey+r*.72,{color:'#b9d6c0',width:3,head:12});if (fill) arrow(c,p.a[0]+p.s*.52,p.a[1]+p.s*.1,ex-r*1.0,ey-r*.72,{color:'#b9d6c0',width:3,head:12});
      const cells=1+Math.floor(easeInOut(clamp(grow*2.6))*18);
      if (grow<.12) {picture(c,'egg',ex,ey,r*2.05);c.beginPath();c.arc(ex,ey,r*.42,0,tau);if (fill) {const k=easeOut(u);ball(c,lerp(p.a[0]+p.s*.5,ex,k),lerp(p.a[1],ey,k),r*.36,'#7f8fe8');}else {c.setLineDash([6,5]);c.lineWidth=2.5;c.strokeStyle='#33205577';c.stroke();c.setLineDash([]);}}else embryo(c,ex,ey,r,{t,tint:'#f0e2c4'});
      label(c,grow<.12?'eggcelle fra B':'embryo',ex,ey+r*1.35,{size,weight:700});const v=smooth(.45,.95,grow);
      if (mode!=='move') {const q=mode==='grow'?1:smooth(0,1,u)*.55;arrow(c,ex+r*1.0,ey-r*.6,p.c[0]-p.s*.46,p.c[1]+p.s*.12,{color:'#b9d6c0',width:3,head:12,alpha:q});picture(c,'sheep-black',p.c[0],p.c[1],p.s,{alpha:clamp(u),flip:true});label(c,'sau C',p.c[0],p.c[1]+p.s*.45,{size,weight:700,alpha:u});}
      if (grow>.3) {arrow(c,p.c[0],p.c[1]+p.s*.55,p.lamb[0],p.lamb[1]-p.s*.33,{color:'#b9d6c0',width:3,head:12,alpha:smooth(.3,.5,grow)});picture(c,'sheep-white',p.lamb[0],p.lamb[1]+p.s*.1*(1-v),p.s*.72*(.7+.3*v),{alpha:v});label(c,'lammet',p.lamb[0],p.lamb[1]+p.s*.40,{size,weight:700,alpha:v});}
      else if (mode!=='move') label(c,'?',p.lamb[0],p.lamb[1],{size:r*1.2,weight:800});
    }};
}};

// ---------- 9. Should we? ----------
const issues=[
  {name:'Gen-laks',icon:'🐟',q:'Laks i oppdrett med endrede gener, så den ikke kan få yngel',law:'Ikke godkjent for salg i Norge. Forskning er lov.',yes:'Rømt laks skader ikke villaksen.',no:'Vi vet ikke alt om hva som skjer i naturen.'},
  {name:'Medisin fra bakterier',icon:'💉',q:'Insulin fra genmodifiserte bakterier',law:'Lov, og brukes hver dag.',yes:'Mange får trygg medisin, uten dyr.',no:'Noen få firmaer eier metoden og setter prisen.'},
  {name:'Velge embryo',icon:'🧫',q:'Velge bort embryoer med en alvorlig sykdom',law:'Lov når familien har sykdommen.',yes:'Barnet slipper et liv med store smerter.',no:'Kan få noen til å føle seg uønsket.'},
  {name:'Velge kjønn',icon:'🚻',q:'Velge om barnet skal bli gutt eller jente',law:'Ikke lov i Norge, bortsett fra ved alvorlig sykdom.',yes:'Foreldrene kan selv bestemme.',no:'Kan føre til at det ene kjønnet blir valgt bort.'},
  {name:'Kur mot sigdceller',icon:'🩸',q:'Endre blodceller hos en syk pasient med CRISPR',law:'Lov.',yes:'En alvorlig syk person kan bli frisk.',no:'Prisen er så høy at mange land ikke har råd.'},
  {name:'Endre et embryo',icon:'👶',q:'Endre genene i et embryo, slik at endringen går i arv',law:'Ikke lov i Norge.',yes:'En sykdom kan forsvinne fra hele slekten.',no:'Feil går også i arv, og barnet kan ikke si nei.'}
];
const scene=(c,i,x,y,s,t)=>{
  if (i===0) picture(c,'salmon-gold',x,y+Math.sin(t*1.3)*4,s*1.7,{angle:Math.sin(t*1.6)*.03});
  if (i===1) {picture(c,'ecoli',x-s*.35,y,s*1.15,{color:'#8fc9c0',angle:-.25});for (let k=0;k<4;k++) picture(c,'insulin',x+s*(.42+.2*(k%2)),y+s*(-.36+.24*k),s*.24,{angle:k+t*.4});}
  if (i===2) for (let k=0;k<3;k++) embryo(c,x+(k-1)*s*.86,y,s*.36,{t:t+k,tint:k===1?'#e7806f':'#e9b8c4',alpha:k===1?.45:1});
  if (i===3) {for (const [k,a,b] of [[0,'X','X'],[1,'X','Y']]) {const xx=x+(k-.5)*s*1.3;roundRect(c,xx-s*.52,y-s*.42,s*1.04,s*.84,s*.14);c.fillStyle=k?'#3b6fae66':'#b85a7866';c.fill();label(c,a,xx-s*.22,y,{size:s*.5,weight:800,color:mother});label(c,b,xx+s*.22,y,{size:s*.5,weight:800,color:father});}}
  if (i===4) {picture(c,'sickle',x-s*.62,y,s*.72,{angle:.3});arrow(c,x-s*.16,y,x+s*.16,y,{color:'#ffe08a',width:5,head:18});picture(c,'rbc',x+s*.62,y,s*.72);}
  if (i===5) {embryo(c,x-s*.3,y,s*.46,{t,tint:'#e9b8c4'});picture(c,'cas9',x+s*.42,y,s*.7,{angle:Math.sin(t)*.08});}
};
export const should={id:'bør-vi',nav:'Bør vi?',title:'Vi kan. Bør vi?',mount(ctx) {
  const {stage}=ctx;load(stage,'salmon-gold','ecoli','insulin','rbc','sickle','cas9');let at=-1,mode='vote',field=null,t=0,since=0;const votes=[];
  ctx.describe('Seks saker om bioteknologi.');
  ctx.say('<p>Her er det ingen fasit. Du bestemmer hva du mener.</p>');
  let box;
  function ask() {at++;since=0;stage.wake();if (at>=issues.length) return map();const k=issues[at];ctx.clear('learn');ctx.describe(k.q);box=ctx.controls('<div class="g-ends" style="justify-items:stretch"><button type="button" class="secondary" data-vote="0">Bør være lov</button><button type="button" class="secondary" data-vote="1">Usikker</button><button type="button" class="secondary" data-vote="2">Bør ikke være lov</button></div>');
    on(box,'[data-vote]',b=>{votes[at]=Number(b.dataset.vote);since=0;stage.wake();ctx.describe(`${k.law} For: ${k.yes} Mot: ${k.no}`);for (const q of box.querySelectorAll('[data-vote]')) q.setAttribute('aria-pressed',String(q===b));if (!box.querySelector('[data-next]')) {const row=document.createElement('div');row.className='g-row';row.innerHTML=`<button type="button" data-next>${at<issues.length-1?'Neste sak':'Se alle svarene'}</button>`;box.append(row);row.firstElementChild.onclick=ask;}});}
  function map() {
    mode='map';ctx.heading('Fakta eller verdi?');ctx.clear('controls','learn');ctx.describe('Dine svar: '+issues.map((k,i)=>`${k.name}: ${['bør være lov','usikker','bør ikke være lov'][votes[i]]}`).join('. '));ctx.say('<p>Slik svarte du. I en diskusjon er det nyttig å skille mellom fakta, som kan undersøkes, og verdier, som handler om hva vi synes er riktig.</p>');
    on(ctx.controls('<div class="g-row"><button type="button" data-sort>Øv på å skille dem</button></div>'),'[data-sort]',()=>{mode='sort';ctx.clear('text','controls');field=sorting(ctx,{name:'Påstander',columns:1,groups:[['fakta','#5aa9ff'],['verdi','#ffb347']],items:[['1','Rømt laks kan få yngel med villaks',0,'Kan dette undersøkes?'],['2','Det er galt å velge kjønn på barnet sitt',1,'Kan en måling vise om noe er galt?'],['3','Embryoer med aa får sykdommen',0,'Kan dette undersøkes?'],['4','Alle bør ha råd til behandlingen',1,'Ordet «bør» forteller noe.'],['5','CRISPR klipper av og til på feil sted',0,'Kan dette undersøkes?']],onHint:text=>task.hint(text),onDone(){task.complete('Alle er på plass.');ctx.explain('<p>Et godt standpunkt trenger begge deler: riktige fakta og en verdi du kan forklare.</p>');ctx.finish();}});const task=ctx.task('Er påstanden fakta eller en verdi?');stage.wake();});stage.wake();
  }
  ask();
  return {leave:()=>field?.end(),resize:(w,h)=>field?.place(w,h),step(dt){if (!stage.reduced) t+=dt;since+=dt*(stage.reduced?9:1);field?.step?.(dt);},
    draw(c,w,h) {
      backdrop(c,w,h,'#3a3a5e');const small=w<520;if (field) return field.draw(c,w,h);
      const cols=['#4fbf86','#e8c04e','#ef7f6b'];
      if (mode==='map') {const heads=['bør være lov','usikker','bør ikke'],W=w/3;heads.forEach((text,i)=>{roundRect(c,i*W+6,h*.05,W-12,h*.9,14);c.fillStyle=alpha(cols[i],.16);c.fill();label(c,text,(i+.5)*W,h*.105,{size:small?12.5:16.5,weight:750,color:cols[i]});let k=0;issues.forEach((q,j)=>{if (votes[j]!==i) return;const y=h*(.23+.122*k++);label(c,q.icon,(i+.5)*W,y,{size:small?22:28,halo:false});label(c,q.name,(i+.5)*W,y+(small?20:26),{size:small?10:13.5,weight:650});});});return;}
      const k=issues[Math.min(at,issues.length-1)],u=easeOut(clamp(since*2.5)),voted=votes[at]!==undefined,y0=voted?h*.2:h*.36;
      scene(c,at,w/2,y0,Math.min(w*.7,h)*(voted?.24:.4),t);const size=small?16:23;wrap(k.q,small?32:38).forEach((line,i)=>label(c,line,w/2,(voted?h*.36:h*.6)+i*size*1.3,{size,weight:700}));
      if (voted) {const cw=w*.9/2-6,cy=h*.56,ch=h*.27,s2=small?12.5:15.5;[['For',k.yes,'#4fbf86'],['Mot',k.no,'#ef7f6b']].forEach(([head,text,color],i)=>{const x=w*.05+i*(cw+12);roundRect(c,x,cy,cw,ch,14);c.save();c.globalAlpha=u;c.fillStyle=alpha(color,.2);c.fill();c.lineWidth=2;c.strokeStyle=color;c.stroke();c.restore();label(c,head,x+16,cy+22,{size:s2*1.1,weight:800,align:'left',color,alpha:u});wrap(text,Math.floor((cw-28)/(s2*.53))).forEach((line,j)=>label(c,line,x+16,cy+22+(j+1)*s2*1.45+4,{size:s2,weight:600,align:'left',alpha:u}));});label(c,`Norge i dag: ${k.law}`,w/2,h*.9,{size:small?12:16,weight:700,color:'#ffe08a',alpha:u});}
      else label(c,`${at+1} av ${issues.length}`,w/2,h*.93,{size:small?12:14.5,weight:650,color:muted});
    }};
}};

// ---------- 10. Practice without an end ----------
const tools=[['PCR','kopierer DNA'],['DNA-profil','viser hvem DNA kommer fra'],['genmodifisering','setter inn et nytt gen'],['CRISPR','klipper i et bestemt gen'],['kloning','lager en genetisk kopi']];
const tasks=[[0,'Politiet har bare to hudceller fra et dørhåndtak og trenger mer DNA.','🔬'],[0,'Et sykehus vil finne ut om det er noen få virus i en prøve.','🦠'],[0,'Forskere fant litt DNA i en 10 000 år gammel tann.','🦷'],[1,'To familier krangler om hvem som er far til et barn.','👨‍👧'],[1,'En ulv har tatt sau i to fylker. Er det samme ulv?','🐺'],[1,'Blod på en genser skal sammenliknes med tre personer.','🧥'],[2,'Bakterier skal lage veksthormon fra mennesker.','🧪'],[2,'Mais skal få et gen fra en bakterie, så insekter ikke spiser den.','🌽'],[2,'Ris skal få et gen fra mais, så den lager A-vitamin.','🍚'],[3,'Et gen som gjør at sopp angriper hvete, skal slås av.','🌾'],[3,'Et bestemt gen i blodstamceller skal klippes over.','🩸'],[3,'Oppdrettslaks skal ikke kunne få yngel. Ett gen må slås av.','🐟'],[4,'En plante med perfekte bær skal bli til tusen helt like planter.','🍓'],[4,'En politihund var så flink at noen vil ha en til med de samme genene.','🐕‍🦺']];
export const biotechPractice={id:'ov-biotek',nav:'Øv',title:'Finn metoden',mount(ctx) {
  const {stage}=ctx;let q=null,layer=null,t=0,run=0,solved=0,bag=[],turn=0,task,reveal=false,last='';
  const frame=(w,h)=>[w*.04,h*(w<520?.1:.095),w*.92,h*.87];
  const again=()=>{solved++;on(ctx.controls('<div class="g-row"><button type="button" data-next>Ny oppgave</button></div>'),'[data-next]',next);if (solved>=5) ctx.finish();};
  function next() {
    ctx.clear('controls','learn','extra','text');layer?.end();layer=null;reveal=false;run=0;const kind=turn++%3;stage.wake();
    if (kind===0) {if (!bag.length) bag=shuffled(tasks);const [right,text,icon]=bag.pop();q={kind:'tool',text,icon};ctx.heading('Finn metoden');ctx.describe(text);const order=shuffled([0,1,2,3,4].filter(i=>i!==right)).slice(0,3).concat(right),list=shuffled(order);ctx.task('Hvilken metode passer?',{choices:list.map(i=>`${tools[i][0]}: ${tools[i][1]}`),correct:list.indexOf(right),wrong:'Hva er det de trenger: mer DNA, et mønster, et nytt gen, et gen slått av eller en kopi?',onRight:again});}
    else if (kind===1) {const n=5,crime=pattern(n),people=[0,1,2].map(()=>{const same=shuffled(crime).slice(0,2);return [...same,...pattern(n-2,crime)];}),answer=Math.floor(Math.random()*4);people.splice(answer,0,crime);q={kind:'gel',lanes:[{name:'prøven',bands:crime,color:'#ffe08a'},...people.map((bands,i)=>({name:'ABCD'[i],bands}))]};ctx.heading('Finn personen');ctx.describe(q.lanes.map(l=>`${l.name}: ${l.bands.slice().sort((a,b)=>b-a).map(b=>Math.round(b*100)).join(', ')}`).join('. '));task=ctx.task('Hvem kommer prøven fra? Trykk på kolonnen.');
      layer=spots(ctx,q.lanes.slice(1).map((l,i)=>({id:String(i),label:`Person ${l.name}`,rect:(w,h)=>laneRect(frame(w,h),5,i+1)})),(id,b)=>{if (Number(id)!==answer) {b.dataset.no='';setTimeout(()=>delete b.dataset.no,800);task.hint('Alle fem stripene må være like. Sjekk én om gangen.');return;}layer.end();layer=null;q.lanes[0].lit=q.lanes[answer+1].lit=true;reveal=true;task.complete('Alle fem er like.');again();stage.wake();});}
    else {const r=()=>pick([...'ATGC']),dna=Array.from({length:14},r).join(''),from=4,site=dna.slice(from,from+6),good=[...site].map(b=>rnaPair[b]).join(''),bad=new Set();while (bad.size<2) {const s=[...good],i=Math.floor(Math.random()*6);s[i]=pick([...'AUGC'].filter(b=>b!==s[i]));if (bad.size) {const j=Math.floor(Math.random()*6);s[j]=pick([...'AUGC'].filter(b=>b!==s[j]));}const text=s.join('');if (text!==good) bad.add(text);}
      q={kind:'guide',dna,from,good};const list=shuffled([good,...bad]);ctx.heading('Finn guiden');ctx.describe(`Tråden er ${dna}. Målet er ${site}.`);task=ctx.task('Hvilken guide finner de seks uthevede basene?');const box=ctx.controls(`<div class="g-ends">${list.map(s=>`<button type="button" class="secondary" data-guide="${s}" aria-label="Guide ${s}">${letters(s)}</button>`).join('')}</div>`);on(box,'[data-guide]',b=>{if (reveal) return;if (b.dataset.guide!==good) {const i=[...good].findIndex((x,k)=>x!==b.dataset.guide[k]);task.hint(`Base nummer ${i+1} passer ikke.`);return;}reveal=true;ctx.clear('controls');task.complete('Guiden passer i alle seks.');again();stage.wake();});}
  }
  next();
  return {leave:()=>layer?.end(),resize:(w,h)=>layer?.place(w,h),step(dt){if (!stage.reduced) t+=dt;run=Math.min(1,run+dt*(stage.reduced?9:q.kind==='gel'?1.1:1.8));},
    draw(c,w,h) {
      const small=w<520;
      if (q.kind==='tool') {backdrop(c,w,h,'#22485a');const u=easeOut(run);label(c,q.icon,w/2,h*.36+Math.sin(t*1.4)*4,{size:Math.min(w,h)*.3*(.7+.3*u),halo:false});const size=small?16:23;wrap(q.text,small?32:36).forEach((line,i)=>label(c,line,w/2,h*.66+i*size*1.3,{size,weight:700}));return;}
      if (q.kind==='gel') {backdrop(c,w,h,'#132a4f');drawGel(c,frame(w,h),q.lanes,{run:easeInOut(run),size:small?13:17,hint:reveal?q.lanes[0].bands:null});return;}
      backdrop(c,w,h,'#123a4a');const tile=Math.min(w/14.6,h*.12),L=tile*1.3,x=w/2-7*tile,y=h*.55;drawStrand(c,q.dna,x,y+L,{w:tile,h:L,up:true,back:'#c7d6e2',ends:false});c.strokeStyle='#ffe08a';c.lineWidth=3;roundRect(c,x+q.from*tile,y-2,6*tile,L+4,7);c.stroke();
      const u=reveal?easeOut(clamp(run)):0;for (let i=0;i<6;i++) {const xx=x+(q.from+i)*tile;if (reveal) {c.fillStyle='#ff9f4a';c.fillRect(xx,y-L-8,tile+1,8);drawBase(c,q.good[i],xx+1.5,y-L,tile-3,L,{});}else {c.setLineDash([5,5]);c.strokeStyle='#ffc48a88';c.lineWidth=2;roundRect(c,xx+3,y-L,tile-6,L-3,5);c.stroke();c.setLineDash([]);}}
      label(c,'guide',x+(q.from+3)*tile,y-L-26,{size:small?13:16,weight:700,color:'#ffc48a'});label(c,'DNA',x+tile*1.2,y+L+30,{size:small?13:16,weight:700,color:'#c7d6e2'});
    }};
}};
