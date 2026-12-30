import {load,picture,has,art,label,chip,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,near,alpha,ink,muted,ball,mix,light,dark,shuffled,pick,nb,roundRect,arrow} from '../kit/paint.js?v=20261230-ga1';
import {on} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';

// Fills the stage with a picture without stretching it.
export function cover(c,name,w,h) {if (!has(name)) return;const img=art(name),k=Math.max(w/img.naturalWidth,h/img.naturalHeight),W=img.naturalWidth*k,H=img.naturalHeight*k;c.drawImage(img,(w-W)/2,(h-H)/2,W,H);}
export function scatter(n,gap,random=Math.random,top=.1,bottom=.93) {const out=[];for (let k=0,g=gap;out.length<n&&k<6000;k++) {if (k%400===399) g*=.93;const p={x:.07+random()*.86,y:top+random()*(bottom-top)};if (!out.some(q=>Math.hypot((q.x-p.x)*1.2,q.y-p.y)<g)) out.push(p);}return out;}

// ---------- 1. The bird and the moths ----------
export const moths={id:'fuglen',nav:'Fuglen',title:'Du er en sulten fugl',mount(ctx) {
  const {stage}=ctx;load(stage,'moth-light','moth-dark','bark-dark','bark-light');const n=20,eat=10;
  let list=[],round=0,eaten=0,bark='bark-dark',other='bark-dark',blend=1,history=[],mode='hunt',layer=null,task,t=0,since=0,out=null;
  ctx.describe('En svart trestamme med lyse og mørke målere.');
  ctx.say('<p>På 1800-tallet ble trestammene i engelske byer svarte av sot fra fabrikkene. På stammene satt <strong>bjørkemåleren</strong>, en sommerfugl som finnes i en lys og en mørk utgave.</p>');
  const spawn=darks=>{const at=scatter(n,.19);list=at.map((p,i)=>({...p,dark:i<darks,a:(Math.random()-.5)*1.9,s:.9+Math.random()*.2,born:Math.random()*.4,gone:0}));list=shuffled(list);eaten=0;since=0;fields();};
  const share=()=>list.filter(m=>m.dark).length/n;
  const size=(w,h)=>Math.min(w,h*1.1)*.135;
  function fields() {
    layer?.end();layer=spots(ctx,list.map((m,i)=>({id:String(i),round:true,label:`Måler ${i+1}`,rect:(w,h)=>{const s=size(w,h)*m.s;return m.gone?null:[m.x*w-s*.5,m.y*h-s*.42,s,s*.84];}})),id=>{
      const m=list[id];if (mode!=='hunt'||m.gone) return;m.gone=.01;eaten++;stage.wake();layer.again();box.querySelector('output').textContent=`${eaten} av ${eat}`;if (eaten===eat) after();});
  }
  let box;
  const panel=()=>{box=ctx.controls(`<p style="margin:0">Fanget: <output><strong>0 av ${eat}</strong></output></p><div class="g-row"><button type="button" class="secondary" data-rest>La en annen fugl fange resten</button></div>`);
    on(box,'[data-rest]',()=>{const seen=m=>(bark==='bark-dark')!==m.dark,left=list.filter(m=>!m.gone).sort((a,b)=>(seen(b)-seen(a))*.75+(Math.random()-.5));for (const m of left.slice(0,eat-eaten)) {m.gone=.01;eaten++;}layer.again();stage.wake();after();});};
  const element=html=>{const d=document.createElement('div');d.innerHTML=html;return d;};
  const bars=()=>`<div class="g-bars" role="img" aria-label="Andel mørke målere: ${history.map(v=>Math.round(v*100)+' prosent').join(', ')}">${history.map((v,i)=>`<span><i style="--v:${v}"></i><b>${Math.round(v*100)} %</b></span>`).join('')}</div>`;
  function after() {
    mode='grow';const alive=list.filter(m=>!m.gone),darks=Math.min(n,alive.filter(m=>m.dark).length*2);round++;
    ctx.clear('controls');ctx.describe(`${alive.length} målere er igjen, og ${alive.filter(m=>m.dark).length} av dem er mørke.`);
    setTimeout(()=>{if (mode==='gone') return;
      if (bark==='bark-light') {history.push(darks/n);spawn(darks);mode='done';layer.end();layer=null;ctx.explain(`<p>Da lufta ble renere på 1900-tallet, ble stammene lyse igjen. Nå er den mørke utgaven sjelden i England.</p>`);ctx.extra(element(bars()));stage.wake();return;}
      history.push(darks/n);spawn(darks);mode='hunt';ctx.extra(element(`<p style="margin:0 0 4px;font-weight:650;font-size:14px">Andel mørke målere</p>${bars()}`));
      if (round===1) {ctx.say('<p>De som overlevde, har fått unger. Ungene har samme farge som foreldrene. Nå er det en ny generasjon.</p>');panel();task=ctx.task(`Fang ${eat} til.`);}
      else if (round===2) {ctx.say('<p>Dette er barnebarna til de første.</p>');panel();task=ctx.task(`Fang ${eat} til.`);}
      else {mode='done';layer.end();layer=null;ctx.say('');ctx.clear('task');ctx.task('Hvorfor ble det flere mørke målere?',{choices:['De lyse gjorde seg mørke for å overleve','De mørke overlevde oftere og fikk flere unger','Sotet farget vingene deres'],correct:1,wrong:i=>i===0?'Endret noen av målerne farge mens du jaktet?':'Fargen kommer fra genene, ikke fra stammen.',onRight(){
        ctx.explain('<p>Dette er <strong>naturlig utvalg</strong>. I 1848 så noen den første mørke måleren i Manchester. I 1895 var 98 av 100 mørke.</p>');ctx.finish();
        on(ctx.controls('<div class="g-row"><button type="button" class="secondary" data-clean>Jakt på en ren stamme</button></div>'),'[data-clean]',()=>{other=bark;bark='bark-light';blend=0;ctx.clear('learn','task');ctx.describe('En lys trestamme dekket av lav.');spawn(Math.min(17,Math.round(history.at(-1)*n)));mode='hunt';panel();task=ctx.task(`Fang ${eat} målere.`);stage.wake();});}});}
      stage.wake();
    },stage.reduced?100:900);
  }
  spawn(5);history=[.25];panel();task=ctx.task(`Fang ${eat} målere. Ta dem du ser først.`);
  return {
    leave(){mode='gone';layer?.end();},resize:(w,h)=>layer?.place(w,h),
    step(dt){if (!stage.reduced) t+=dt;since+=dt*(stage.reduced?9:1);blend=Math.min(1,blend+dt*(stage.reduced?9:1.2));for (const m of list) if (m.gone) m.gone=Math.min(1,m.gone+dt*(stage.reduced?9:2.6));},
    draw(c,w,h) {
      c.fillStyle='#1b1816';c.fillRect(0,0,w,h);if (blend<1) cover(c,other,w,h);c.save();c.globalAlpha=blend;cover(c,bark,w,h);c.restore();
      const s=size(w,h);for (const m of list) {const u=easeOut(clamp((since-m.born)*2.4)),g=m.gone;if (u<=0||g>=1) continue;const x=m.x*w,y=m.y*h-g*g*h*.25,k=s*m.s*u*(1+g*.5);
        c.save();c.globalAlpha=(1-g)*.32*u;c.fillStyle='#000';c.beginPath();c.ellipse(x+k*.03,y+k*.05,k*.42,k*.3,m.a,0,tau);c.fill();c.restore();
        picture(c,m.dark?'moth-dark':'moth-light',x,y,k,{angle:m.a+g*2,alpha:1-g,h:k*177/230*(g?Math.abs(Math.cos(g*22))*.7+.3:1)});}
      const v=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.45,w/2,h/2,Math.max(w,h)*.75);v.addColorStop(0,'#0000');v.addColorStop(1,'#0008');c.fillStyle=v;c.fillRect(0,0,w,h);
    }
  };
}};

// ---------- 2. What evolution needs ----------
const leafArt=(()=>{let cache=null;return (c,w,h,tone='#3f7d3a')=>{const key=[Math.round(w),Math.round(h),tone].join();if (cache?.key!==key) {const canvas=document.createElement('canvas');canvas.width=Math.ceil(w);canvas.height=Math.ceil(h);const q=canvas.getContext('2d'),r=seeded(6),g=q.createLinearGradient(0,0,w,h);g.addColorStop(0,light(tone,.1));g.addColorStop(1,dark(tone,.25));q.fillStyle=g;q.fillRect(0,0,w,h);
  for (let i=0;i<900;i++) {q.fillStyle=alpha(r()<.5?light(tone,.3):dark(tone,.4),.10);q.beginPath();q.ellipse(r()*w,r()*h,3+r()*20,2+r()*9,r()*3,0,tau);q.fill();}
  const vein=(pts,width)=>{q.lineCap='round';q.strokeStyle=alpha(dark(tone,.45),.5);q.lineWidth=width+3;q.beginPath();pts.forEach(p=>q.lineTo(...p));q.stroke();q.strokeStyle=alpha(light(tone,.42),.75);q.lineWidth=width;q.beginPath();pts.forEach(p=>q.lineTo(...p));q.stroke();};
  for (let i=-1;i<9;i++) for (const d of [-1,1]) {const x=w*(i+.2)/7,pts=[];for (let k=0;k<=12;k++) {const u=k/12;pts.push([x+u*w*.17+u*u*w*.05,h*.52-(x+u*w*.17)*.03+d*u*h*.6]);}vein(pts,3);}
  vein(Array.from({length:20},(_,k)=>[w*k/19,h*.52-w*k/19*.03]),8);cache={key,canvas};}
  c.drawImage(cache.canvas,0,0,w,h);};})();
export {leafArt};
export const beetleColor=v=>v<.5?mix('#8a4a22','#a88a2e',v*2):mix('#a88a2e','#56a53c',(v-.5)*2);
export const beetle=(c,x,y,s,v,{angle=0,alpha:a=1}={})=>{const color=typeof v==='string'?v:beetleColor(Math.round(clamp(v)*14)/14);c.save();c.globalAlpha*=.3*a;c.fillStyle='#000';c.beginPath();c.ellipse(x+s*.04,y+s*.06,s*.26,s*.36,angle,0,tau);c.fill();c.restore();picture(c,'beetle',x,y,s,{color,angle,alpha:a});};
export const recipe={id:'oppskriften',nav:'Oppskriften',title:'Hva må til for at noe utvikler seg?',mount(ctx) {
  const {stage}=ctx;load(stage,'beetle');const n=36,on3={variasjon:true,arv:true,fare:true},tried=new Set();
  let list=[],gen=0,run=0,next=0,line=[],task,t=0,phase='all',box;
  ctx.describe('Et grønt blad med 36 biller i brunt, gult og grønt.');
  ctx.say('<p>Billene lever på et grønt blad. Fugler spiser dem de ser først. Følg billene gjennom 12 generasjoner.</p>');
  const spots0=scatter(n,.15,seeded(17),.09,.74),start=()=>{const r=seeded(23);return spots0.map((p,i)=>({...p,v:on3.variasjon?clamp(.04+.62*Math.pow(r(),1.5)):.18,a:r()*tau,born:0,k:1,s:.9+.2*r()}));};
  const mean=()=>list.reduce((a,b)=>a+b.v,0)/n;
  function reset() {list=start();gen=0;line=[mean()];stage.wake();}
  const names={variasjon:'Variasjon',arv:'Arv',fare:'Fare'};
  function panel() {
    box=ctx.controls(`${phase==='all'?'':`<div class="g-grid three" role="group" aria-label="Hva som er på">${Object.keys(names).map(k=>`<button type="button" class="secondary" data-key="${k}" aria-pressed="${on3[k]}">${names[k]}</button>`).join('')}</div>`}<div class="g-row"><button type="button" data-run>Kjør 12 generasjoner</button></div>`);
    on(box,'[data-key]',b=>{if (run) return;const k=b.dataset.key,off=!on3[k];for (const q in on3) on3[q]=true;on3[k]=off;for (const q of box.querySelectorAll('[data-key]')) q.setAttribute('aria-pressed',String(on3[q.dataset.key]));reset();
      const text={variasjon:'Uten variasjon er alle billene like.',arv:'Uten arv får ungene en tilfeldig farge, ikke foreldrenes.',fare:'Uten fare blir ingen spist på grunn av fargen.'}[k];ctx.explain(off?'<p>Alt er på.</p>':`<p>${text}</p>`);});
    on(box,'[data-run]',()=>{if (run) return;reset();run=12;next=stage.reduced?0:.35;for (const b of box.querySelectorAll('button')) b.disabled=true;stage.wake();});
  }
  function generation() {
    const order=[...list].sort((a,b)=>on3.fare?(a.v-b.v)+(Math.random()-.5)*.34:Math.random()-.5),dead=order.slice(0,n/2),alive=order.slice(n/2);
    dead.forEach((d,i)=>{const p=alive[i];d.v=on3.arv?clamp(p.v+(on3.variasjon?(Math.random()-.5)*.16:0)):on3.variasjon?clamp(.04+.62*Math.pow(Math.random(),1.5)):.18;d.born=.001;d.k=0;d.a=Math.random()*tau;});gen++;line.push(mean());
  }
  function finished() {
    for (const b of box.querySelectorAll('button')) b.disabled=false;const key=Object.keys(on3).find(k=>!on3[k]);
    ctx.describe(`Etter 12 generasjoner er billene ${mean()>.75?'grønne':mean()>.45?'gulgrønne':'fortsatt brune og gule'}.`);
    if (phase==='all') {task.complete('Billene er blitt grønne.');phase='test';ctx.say('<p>Tre ting var på: <strong>variasjon</strong> (billene er ulike), <strong>arv</strong> (unger likner foreldrene) og <strong>fare</strong> (noen overlever oftere).</p>');panel();task=ctx.task('Slå av én om gangen, og kjør på nytt. Prøv alle tre.');return;}
    if (key) {tried.add(key);ctx.explain(`<p>${{variasjon:'Alle er like synlige. Da er det ingen forskjell å velge mellom.',arv:'De som overlevde, var grønne. Men ungene fikk ikke fargen deres.',fare:'Fargen svinger litt tilfeldig, men går ikke i noen bestemt retning.'}[key]}</p>`);}
    if (tried.size===3&&phase==='test') {phase='done';task.complete('Uten én av dem blir ikke billene grønne.');ctx.clear('controls','learn');ctx.say('');ctx.task('Hva er naturlig utvalg?',{slot:'extra',choices:['De som passer best til miljøet, får flest unger som vokser opp','De sterkeste dreper de svakeste','Dyr endrer seg når de trenger det'],correct:0,wrong:i=>i===1?'Billene sloss ikke. Hva avgjorde hvem som fikk unger?':'Ingen bille skiftet farge. Hva var det som endret seg fra generasjon til generasjon?',onRight(){
      ctx.explain('<p>Når dette skjer i mange generasjoner, endrer en hel art seg. Det kalles <strong>evolusjon</strong>. Charles Darwin beskrev det i 1859.</p>');ctx.finish();}});}
  }
  reset();panel();task=ctx.task('Hvilken farge får billene?');
  return {
    step(dt){if (!stage.reduced) t+=dt;for (const b of list) if (b.k<1) b.k=Math.min(1,b.k+dt*(stage.reduced?99:4.5));if (run) {next-=dt;if (next<=0) {generation();run--;next=stage.reduced?.02:.42;if (!run) finished();}}},
    draw(c,w,h) {
      leafArt(c,w,h);const small=w<520,s=Math.min(w*.105,h*.15);for (const b of list) beetle(c,b.x*w,b.y*h,s*b.s*easeOut(b.k),b.v,{angle:b.a+Math.sin(t*.7+b.x*20)*.05});
      const gh=h*.17,gy=h-gh-(small?6:12),gx=small?10:18,gw=w-2*gx;roundRect(c,gx,gy,gw,gh,12);c.fillStyle='#0b1f2ce6';c.fill();const px=i=>gx+gw*.13+(gw*.82)*i/12,py=v=>gy+gh*.86-v*gh*.52,size=small?10.5:13;
      for (let i=0;i<20;i++) {c.fillStyle=beetleColor(i/19);c.fillRect(gx+gw*.1,gy+gh*.86-(i+1)/20*gh*.52,5,gh*.52/20+1);}
      c.strokeStyle='#ffe08a';c.lineWidth=3;c.lineJoin='round';c.beginPath();line.forEach((v,i)=>c.lineTo(px(i),py(v)));c.stroke();ball(c,px(line.length-1),py(line.at(-1)),5,'#ffe08a');
      if (!small) label(c,'farge',gx+10,gy+gh*.6,{size,align:'left',weight:650});label(c,`generasjon ${gen}`,gx+gw-10,gy+gh*.2,{size,align:'right',weight:650});
    }
  };
}};

// ---------- 3. Bacteria against antibiotics ----------
export class Plate {
  constructor(w=160,h=100) {this.w=w;this.h=h;this.cell=new Uint8Array(w*h);this.strain=new Uint16Array(w*h);this.edge=[];this.levels=[0];this.colors=['#e9dfb8'];this.canvas=document.createElement('canvas');this.canvas.width=w;this.canvas.height=h;this.c=this.canvas.getContext('2d');this.image=this.c.createImageData(w,h);this.count=0;this.reached=0;this.born=[];this.mutate=false;}
  zone(x) {return Math.min(3,Math.floor(x/this.w*4));}
  seed(x,y) {for (let j=-2;j<=2;j++) for (let i=-2;i<=2;i++) if (i*i+j*j<6) this.put(x+i,y+j,0);}
  put(x,y,strain) {if (x<0||y<0||x>=this.w||y>=this.h) return false;const i=y*this.w+x;if (this.cell[i]) return false;this.cell[i]=1;this.strain[i]=strain;this.edge.push(i);this.count++;this.reached=Math.max(this.reached,this.zone(x));const [r,g,b]=this.rgb(strain),k=.82+Math.random()*.18,d=this.image.data;d[i*4]=r*k;d[i*4+1]=g*k;d[i*4+2]=b*k;d[i*4+3]=235;return true;}
  rgb(s) {const v=parseInt(this.colors[s].slice(1),16);return [v>>16,v>>8&255,v&255];}
  grow(rounds=1) {
    const tints=[['#e9dfb8'],['#f6c65a','#e79a3c','#cfd36a','#f2a96b'],['#ef8a58','#d9604f','#e8b04e','#c97a9a'],['#e05a7e','#b9489a','#f08aa0','#8f62c8']];
    for (let n=0;n<rounds;n++) {const old=this.edge;this.edge=[];
      for (const i of old) {const x=i%this.w,y=(i/this.w)|0;let s=this.strain[i],open=false;
        for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {const X=x+dx,Y=y+dy;if (X<0||Y<0||X>=this.w||Y>=this.h||this.cell[Y*this.w+X]) continue;open=true;
          const L=this.levels[s],need=this.zone(X);if (need>L) {if (this.mutate&&need===L+1&&Math.random()<.00034) {this.levels.push(L+1);this.colors.push(pick(tints[L+1]));const m=this.levels.length-1;this.born.push([X,Y,0]);this.put(X,Y,m);}continue;}
          if (Math.random()<.33) this.put(X,Y,s);}
        if (open) this.edge.push(i);}
    }
    this.c.putImageData(this.image,0,0);
  }
}
export const antibiotic={id:'antibiotika',nav:'Antibiotika',title:'Når medisinen slutter å virke',mount(ctx) {
  const {stage}=ctx;let plate=new Plate(),t=0,day=0,mode='seed',task,asked=0,full=0;
  ctx.describe('En stor skål delt i fire felt. Fra venstre: ingen antibiotika, litt, ti ganger mer og hundre ganger mer.');
  ctx.say('<p><strong>Antibiotika</strong> er medisin som dreper bakterier. Denne skålen har fire felt med stadig mer antibiotika.</p>');
  const frame=(w,h)=>{const small=w<520,W=Math.min(w*.95,h*.8*1.6),H=W/1.6;return [(w-W)/2,(h-H)/2+(small?6:10),W,H];};
  const sow=(fx,fy)=>{if (mode!=='seed') return;if (fx>.235) {task.hint('Bakteriene tåler ikke antibiotika ennå. Bruk feltet helt til venstre.');return;}plate.seed(Math.round(clamp(fx,.03,.22)*plate.w),Math.round(clamp(fy,.05,.95)*plate.h));plate.grow(0);mode='grow';ctx.clear('controls');task.complete('Bakteriene deler seg omtrent hvert 20. minutt.');ctx.describe('Bakteriene brer seg utover feltet uten antibiotika.');stage.wake();};
  task=ctx.task('Trykk på feltet uten antibiotika for å sette en dråpe bakterier der.');stage.canvas.dataset.tap='';
  on(ctx.controls('<div class="g-row"><button type="button" class="secondary" data-seed>Sett en dråpe</button></div>'),'[data-seed]',()=>sow(.1,.5));
  function watch() {
    if (asked===0&&plate.count>plate.cell.length*.246) {asked=1;mode='wait';ctx.task('Bakteriene stopper ved kanten. Hva tror du skjer nå?',{slot:'task',choices:['De blir stående','De lærer seg å tåle antibiotika','Noen få klarer seg og vokser videre'],correct:2,wide:true,wrong:i=>i?'En bakterie kan ikke øve seg. Prøv et annet svar.':'Vent og se. Det finnes milliarder av bakterier her.',onRight(){mode='grow';plate.mutate=true;ctx.say('');ctx.explain('<p>Når bakterier deler seg, skjer det av og til en mutasjon. De fleste hjelper ikke. Men én av milliarder kan gjøre at bakterien tåler litt mer.</p>');stage.wake();}});}
    if (asked===1&&plate.reached===3) {asked=2;}
  }
  function over() {
    mode='done';stage.canvas.removeAttribute('data-tap');ctx.clear('task');ctx.describe('Bakteriene har dekket hele skålen, også feltet med mest antibiotika. Hver farge er etterkommerne til én mutant.');
    ctx.explain('<p>Hver farge er etterkommere etter én bakterie med en ny mutasjon. Et slikt forsøk er gjort på ekte. Det tok bakteriene elleve dager å tåle tusen ganger mer.</p>');
    ctx.task('Bakterier som tåler antibiotika, er <strong>resistente</strong>. Når får de størst fordel?',{slot:'extra',choices:['Når det brukes mye antibiotika','Når det ikke brukes antibiotika'],correct:0,wrong:'Uten antibiotika er alle bakteriene like gode til å vokse.',onRight(){ctx.explain('<p>Derfor skal vi bare bruke antibiotika når det trengs. De virker heller ikke mot virus, som forkjølelse. Norge er blant landene i Europa med minst resistens.</p>');ctx.finish();}});
  }
  return {
    pointer:{down(x,y){const [a,b,W,H]=frame(stage.width,stage.height);if (x>a&&x<a+W&&y>b&&y<b+H) sow((x-a)/W,(y-b)/H);}},
    step(dt){if (!stage.reduced) t+=dt;for (const b of plate.born) b[2]+=dt;if (mode==='grow') {const stuck=plate.count/plate.cell.length;day+=dt*.6;plate.grow(stage.reduced?14:Math.max(1,Math.round(dt*(asked?30:46))));watch();if (stuck>.985) {full+=dt;if (full>.4) over();}}},
    draw(c,w,h) {
      backdrop(c,w,h,'#22303a');const [x,y,W,H]=frame(w,h),small=w<520;roundRect(c,x-7,y-7,W+14,H+14,16);c.fillStyle='#93a7b3';c.fill();c.save();roundRect(c,x,y,W,H,10);c.clip();
      ['#17191c','#141a26','#121c33','#101d42'].forEach((color,i)=>{c.fillStyle=color;c.fillRect(x+W*i/4,y,W/4+1,H);});c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(plate.canvas,x,y,W,H);
      for (let i=1;i<4;i++) {c.fillStyle='#ffffff40';c.fillRect(x+W*i/4-.75,y,1.5,H);}
      for (const [bx,by,age] of plate.born) if (age<1.4) {c.strokeStyle=alpha('#fff',1-age/1.4);c.lineWidth=3;c.beginPath();c.arc(x+(bx+.5)/plate.w*W,y+(by+.5)/plate.h*H,6+age*30,0,tau);c.stroke();}
      c.restore();const size=small?11.5:15.5;['ingen','litt','10 × mer','100 × mer'].forEach((text,i)=>label(c,text,x+W*(i+.5)/4,y-(small?17:24),{size,weight:700,color:mix('#eaf4f6','#8fb8ff',i/3)}));
      if (mode!=='seed') label(c,`dag ${Math.min(11,Math.floor(day)+1)}`,x+W,y+H+(small?20:27),{size:size*1.05,weight:700,align:'right'});
      if (mode==='seed') {const k=.5+.5*Math.sin(t*4);c.strokeStyle=alpha('#ffe08a',.4+.6*k);c.lineWidth=3;c.setLineDash([8,7]);roundRect(c,x+5,y+5,W/4-10,H-10,8);c.stroke();c.setLineDash([]);}
    }
  };
}};
