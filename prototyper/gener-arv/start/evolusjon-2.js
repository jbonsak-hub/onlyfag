import {load,picture,artUrl,label,chip,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,near,alpha,ink,muted,ball,mix,light,dark,shuffled,pick,nb,roundRect,arrow} from '../kit/paint.js?v=20261230-ga1';
import {on} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {carry} from '../kit/carry.js?v=20261230-ga1';
import {cover,beetle,leafArt} from './evolusjon-1.js?v=20261230-ga1';

// ---------- 4. The hare and the snow ----------
const months=['sep','okt','nov','des','jan','feb','mar','apr','mai'];
const flakes=(()=>{const r=seeded(3);return Array.from({length:70},()=>[r(),r(),.4+r()*.8]);})(),trees=(()=>{const r=seeded(14);return Array.from({length:26},()=>[r(),r()]).sort((a,b)=>a[1]-b[1]);})();
export function winter(c,w,h,snow,{t=0,falling=false}={}) {
  const g=c.createLinearGradient(0,0,0,h*.6);g.addColorStop(0,mix('#5d8fb5','#8fa6b8',snow));g.addColorStop(1,mix('#c9d9d6','#dfe7ec',snow));c.fillStyle=g;c.fillRect(0,0,w,h);
  const hill=(y,a,f,p,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(0,h);for (let i=0;i<=40;i++) c.lineTo(w*i/40,y+Math.sin(i/40*f+p)*a);c.lineTo(w,h);c.closePath();c.fill();};
  hill(h*.34,h*.07,5,1,mix('#7f98a0','#e4ebef',snow*.9));hill(h*.44,h*.04,7,3,mix('#5d7a55','#d5e0e6',snow*.9));
  for (const [x,d] of trees) {const s=h*(.09+.11*d),X=x*w,Y=h*(.45+.13*d);for (let k=0;k<3;k++) {const yy=Y-s*.32*k,ww=s*(.34-.08*k);c.fillStyle=mix('#1f3d2c','#2b4a3b',d);c.beginPath();c.moveTo(X-ww,yy);c.lineTo(X,yy-s*.48);c.lineTo(X+ww,yy);c.closePath();c.fill();if (snow>.02) {c.fillStyle=alpha('#f4f8fa',snow*.92);c.beginPath();c.moveTo(X-ww*.62,yy-s*.15);c.lineTo(X,yy-s*.48);c.lineTo(X+ww*.62,yy-s*.15);c.quadraticCurveTo(X,yy-s*.24,X-ww*.62,yy-s*.15);c.fill();}}}
  const m=c.createLinearGradient(0,h*.56,0,h);m.addColorStop(0,mix('#8a7a4a','#eef3f6',snow));m.addColorStop(1,mix('#5d4a2c','#cfdbe3',snow));hill(h*.6,h*.015,4,2,m);
  const r=seeded(8);for (let i=0;i<130;i++) {const x=r()*w,y=h*(.64+.36*r()),s=5+r()*12;c.strokeStyle=alpha(mix('#a8924e','#6e5a34',r()),(1-snow)*.8);c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+2,y-s*.6,x+(r()-.5)*s,y-s);c.stroke();}
  if (falling&&snow>.3) for (const [x,y,s] of flakes) {c.fillStyle='#ffffffcc';c.beginPath();c.arc(((x+t*.02*s)%1)*w,((y+t*.09*s)%1)*h,1.2+s*1.7,0,tau);c.fill();}
}
const fur=m=>smooth(1.5,2.5,m)*(1-smooth(6.6,7.6,m)),snowOf=(m,warm)=>warm?smooth(3.55,3.9,m)*(1-smooth(5.6,6,m)):smooth(1.9,2.3,m)*(1-smooth(7.1,7.5,m));
const gap=(m,warm)=>Math.abs(fur(m)-snowOf(m,warm))>.5;
export const hare={id:'haren',nav:'Haren',title:'Hvit hare uten snø',mount(ctx) {
  const {stage}=ctx;load(stage,'hare-brown','hare-white');let month=.4,warm=false,w2=0,t=0,task,phase=0,seen=false,box;
  ctx.describe('En brun hare i et høstlandskap uten snø.');
  ctx.say('<p>Fjellharen er brun om sommeren og hvit om vinteren. Da er den vanskelig å se for rev og ørn.</p>');
  function panel() {
    box=ctx.controls(`<label class="w2-range"><span>Måned: <output>september</output></span><input type="range" min="0" max="8.9" step="0.05" value="${month}" aria-label="Måned"></label>${phase?`<div class="g-grid"><button type="button" class="secondary" data-warm="0" aria-pressed="${!warm}">Før</button><button type="button" class="secondary" data-warm="1" aria-pressed="${warm}">Varmere klima</button></div>`:''}`);
    const input=box.querySelector('input'),out=box.querySelector('output'),full=['september','oktober','november','desember','januar','februar','mars','april','mai'];out.textContent=full[Math.floor(month)];
    input.addEventListener('input',()=>{month=Number(input.value);out.textContent=full[Math.floor(month)];stage.wake();ctx.describe(`${full[Math.floor(month)]}: Haren er ${fur(month)>.5?'hvit':'brun'}, og det er ${snowOf(month,warm)>.5?'snø':'ikke snø'}.`);
      if (month>8.4&&phase===0) {phase=1;task.complete('Pelsen skifter omtrent samtidig med snøen.');ctx.task('Haren skifter pels på samme dato hvert år, også når det ikke har snødd. Hva styrer pelsskiftet?',{slot:'extra',choices:['Hvor lange dagene er','Hvor mye snø det er','Hva haren har lyst til'],correct:0,wrong:'Hva i naturen er helt likt på samme dato hvert år?',onRight(){ctx.clear('task');ctx.explain('<p>Gener styrer pelsskiftet etter lengden på dagen. Den endrer seg ikke når klimaet blir varmere.</p>');month=.4;panel();task=ctx.task('Slå på varmere klima. Finn en måned der haren er lett å se.',{slot:'extra'});stage.wake();}});}
      check();});
    on(box,'[data-warm]',b=>{warm=b.dataset.warm==='1';for (const q of box.querySelectorAll('[data-warm]')) q.setAttribute('aria-pressed',String(q===b));stage.wake();check();});
  }
  function check() {
    if (phase!==1||!warm||!gap(month,warm)||seen||!task||task.done) return;if (fur(month)<.5) return;seen=true;phase=2;task.complete('Haren er hvit, men bakken er bar.');
    ctx.clear('text');ctx.explain('<p>Når snøen kommer senere og går tidligere, er haren hvit i mange uker uten snø. Da blir flere tatt.</p>');
    setTimeout(()=>ctx.task('Noen harer på Vestlandet blir gråblå i stedet for hvite om vinteren. Hva skjer trolig med de genene når vintrene blir mildere?',{slot:'extra',choices:['De blir vanligere','De blir sjeldnere','Ingenting'],correct:0,wrong:'Hvilke harer er lettest å se på bar bakke? Hvem får da flest unger?',onRight(){ctx.explain('<p>Naturlig utvalg virker hele tiden. Men det går over mange generasjoner. Hvis klimaet endrer seg raskere enn arten rekker å tilpasse seg, kan den forsvinne.</p>');ctx.finish();}}),stage.reduced?0:1300);
  }
  panel();task=ctx.task('Dra gjennom vinteren, helt til mai. Følg med på pelsen og snøen.');
  return {step(dt){if (!stage.reduced) t+=dt;w2=near(w2,warm?1:0,stage.reduced?9:dt,4);},
    draw(c,w,h) {
      const s0=lerp(snowOf(month,false),snowOf(month,true),w2),f=fur(month),small=w<520;winter(c,w,h,s0,{t,falling:month>1&&month<7});
      const s=Math.min(w*.4,h*.5),x=w*.5,y=h*.6,bad=gap(month,warm)&&Math.abs(w2-(warm?1:0))<.4;
      c.save();c.globalAlpha=.3;c.fillStyle='#1b2a33';c.beginPath();c.ellipse(x+s*.03,y+s*.5,s*.42,s*.05,0,0,tau);c.fill();c.restore();
      if (f<1) picture(c,'hare-brown',x,y,s);if (f>0) picture(c,'hare-white',x,y,s,{alpha:f});
      if (bad) {const k=.5+.5*Math.sin(t*5);c.strokeStyle=alpha('#ff5d5d',.6+.4*k);c.lineWidth=4;c.beginPath();c.arc(x,y,s*.68,0,tau);c.stroke();}
      // The calendar: when the fur is white and when there is snow.
      const cx=small?56:84,cw=w-cx-(small?12:24),cy=small?12:18,row=small?15:21,size=small?11.5:14;roundRect(c,small?4:10,cy-8,w-(small?8:20),row*3+20,12);c.fillStyle='#0b1f2cdd';c.fill();
      for (const [j,name,fn,color] of [[0,'hvit pels',fur,'#ffffff'],[1,'snø',m=>lerp(snowOf(m,false),snowOf(m,true),w2),'#8fd0ff']]) {const yy=cy+j*row;label(c,name,small?10:20,yy+row*.42,{size,align:'left',weight:650});for (let i=0;i<90;i++) {const m=i/10+.05,v=fn(m);c.fillStyle=mix('#27404f',color,v);c.fillRect(cx+cw*i/90,yy,cw/90+.6,row*.72);}}
      for (let i=0;i<90;i++) {const m=i/10+.05,v=fur(m)-lerp(snowOf(m,false),snowOf(m,true),w2);if (v>.5) {c.fillStyle='#ff5d5d';c.fillRect(cx+cw*i/90,cy+row*1.72,cw/90+.6,row*.28);}}
      months.forEach((name,i)=>label(c,name,cx+cw*(i+.5)/9,cy+row*2.5,{size:size*.86,weight:600,color:muted}));const mx=cx+cw*month/9;c.fillStyle='#ffe08a';c.fillRect(mx-1.5,cy-4,3,row*2.1);
    }};
}};

// ---------- 5. New species ----------
const birds=[['finch-thick','tykt nebb'],['finch-thin','spisst, tynt nebb'],['finch-mid','lite, kort nebb']];
export function food(c,kind,x,y,s) {
  const r=seeded(kind+4);
  if (kind===0) for (let i=0;i<5;i++) {const px=x+(i-2)*s*.34,py=y+(i%2?-.12:.1)*s;ball(c,px,py,s*.17,'#8a5a2c');c.strokeStyle='#5b3716';c.lineWidth=2;c.beginPath();c.arc(px,py,s*.17,.4,2.6);c.stroke();}
  if (kind===1) {roundRect(c,x-s*.85,y-s*.2,s*1.7,s*.4,s*.2);c.fillStyle='#6b4a2f';c.fill();for (let i=0;i<4;i++) {const px=x+(i-1.5)*s*.4;c.fillStyle='#1d120a';c.beginPath();c.ellipse(px,y,s*.075,s*.13,0,0,tau);c.fill();ball(c,px+s*.02,y+s*.02,s*.055,'#f0e2b8');ball(c,px+s*.02,y-s*.05,s*.05,'#f7edcf');}}
  if (kind===2) for (let i=0;i<34;i++) ball(c,x+(r()-.5)*s*1.7,y+(r()-.5)*s*.5,s*.042,r()<.5?'#e0c070':'#c9a455');
}
export const species={id:'nye-arter',nav:'Nye arter',title:'Slik blir én art til flere',mount(ctx) {
  const {stage}=ctx;load(stage,...birds.map(b=>b[0]));let t=0,time=1,mode='food',move,task,sea=0;const home={};
  const isle=(k,w,h)=>{const small=w<520;return [w*[.24,.76,.5][k],h*[.31,.31,.79][k],Math.min(w*.22,h*.31),small];};
  ctx.describe('Tre øyer med ulik mat: harde nøtter, larver i trange hull og små frø.');
  ctx.say('<p>På Galápagosøyene lever 17 arter finker. De likner hverandre, men nebbene er ulike. På hver øy er det forskjellig mat.</p>');
  move=carry(ctx,{label:'Finker',columns:3,chips:shuffled(birds.map(([art,name],i)=>({id:String(i),html:`<img src="${artUrl(art)}" alt="Finke med ${name}" draggable="false">`}))),
    spots:['harde nøtter','larver i trange hull','små frø'].map((name,k)=>({id:String(k),label:`Øya med ${name}`,rect:(w,h)=>{const [x,y,r]=isle(k,w,h);return [x-r,y-r*.95,2*r,r*1.7];}})),
    onDrop(id,k){if (id!==k) {task.hint(['Harde nøtter må knuses.','Larvene sitter dypt i trange hull.','Små frø plukkes ett for ett. Et kort nebb holder.'][k]);return false;}home[k]=1;move.done(k);task.hint('');if (Object.keys(home).length===3) {move.end();back();}return true;}});
  task=ctx.task('Hvilken finke passer til hver øy?');
  function back() {
    task.complete('Nebbet passer til maten.');mode='time';ctx.explain('<p>DNA viser at alle finkene kommer fra én art. Den fløy hit for omtrent to millioner år siden.</p>');
    const box=ctx.controls('<label class="w2-range"><span><output>i dag</output></span><input type="range" min="0" max="1" step="0.01" value="1" aria-label="Gå bakover i tid"></label>'),input=box.querySelector('input'),out=box.querySelector('output');let low=false;
    const go=ctx.task('Dra bakover i tid, og så fram igjen.',{slot:'extra'});
    input.addEventListener('input',()=>{time=Number(input.value);const y=Math.round((1-time)*20)*100000;out.textContent=y?`${nb(y)} år siden`:'i dag';ctx.describe(time<.1?'Finkene på de tre øyene er helt like.':time>.9?'Finkene har tre ulike nebb.':'Nebbene er litt ulike.');stage.wake();if (time<.06) low=true;
      if (low&&time>.95&&!go.done) {go.complete('Fra én art til tre.');ctx.clear('controls','task');ctx.explain('<p>Havet skilte dem, så de kunne ikke få unger med hverandre. På hver øy overlevde de med best nebb til maten der. Forskjellene ble større og større.</p>');
        ctx.task('Når regner vi to grupper som <strong>ulike arter</strong>?',{slot:'extra',choices:['Når de ser forskjellige ut','Når de ikke lenger kan få fruktbare unger sammen','Når de bor på hver sin øy'],correct:1,wrong:i=>i?'En hund i Norge og en hund i Japan er samme art.':'Tenk på hunder. En puddel og en schæfer ser ulike ut, men kan få valper.',onRight(){ctx.explain('<p>Slik har alle arter blitt til: grupper skilles, endrer seg hver for seg og blir til slutt for ulike.</p>');ctx.finish();}});}});
    stage.wake();
  }
  return {leave:()=>move.end(),resize:(w,h)=>move.place(w,h),step(dt){if (!stage.reduced) t+=dt;for (const k in home) home[k]=Math.min(2,home[k]+dt*2);},
    draw(c,w,h) {
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1f6d93');g.addColorStop(1,'#0f4668');c.fillStyle=g;c.fillRect(0,0,w,h);const r=seeded(5);c.lineWidth=2;for (let i=0;i<60;i++) {const x=r()*w,y=r()*h;c.strokeStyle=alpha('#a9e0f5',.12+.14*Math.sin(t*1.2+i));c.beginPath();c.moveTo(x-14,y);c.quadraticCurveTo(x-7,y-5,x,y);c.quadraticCurveTo(x+7,y+5,x+14,y);c.stroke();}
      for (const k of [0,1,2]) {const [x,y,q]=isle(k,w,h),blob=(m,color)=>{c.fillStyle=color;c.beginPath();for (let i=0;i<=36;i++) {const a=i/36*tau,d=1+.07*Math.sin(a*3+k*2)+.05*Math.sin(a*5+k);c.lineTo(x+Math.cos(a)*q*1.02*d*m,y+q*.32+Math.sin(a)*q*.52*d*m);}c.closePath();c.fill();};
        blob(1.12,'#8fd3dc55');blob(1,'#e2c98e');blob(.88,k===1?'#5e8f4a':'#7ba352');food(c,k,x,y+q*.55,q*.62);
        if (home[k]) {const s=q*1.05,u=easeOut(home[k]-1),yy=y-q*.12-(1-u)*30,m=smooth(.05,.95,time),name=birds[k][0];if (name==='finch-mid') picture(c,'finch-mid',x,yy,s,{alpha:u});else {picture(c,'finch-mid',x,yy,s,{alpha:u*(1-smooth(.35,.65,m))});picture(c,name,x,yy,s,{alpha:u*smooth(.3,.6,m)});}}
        else if (mode==='food') {const k2=.5+.5*Math.sin(t*3);c.setLineDash([6,6]);c.strokeStyle=alpha('#fff',.35+.4*k2);c.lineWidth=2;c.beginPath();c.ellipse(x,y-q*.1,q*.44,q*.36,0,0,tau);c.stroke();c.setLineDash([]);label(c,'?',x,y-q*.1,{size:q*.4,weight:800});}}
      if (mode==='time'&&time<.12) label(c,'samme art',w/2,h*.52,{size:w<520?15:20,weight:750,color:'#ffe9a8'});
    }};
}};

// ---------- 6. Related: the same protein in seven animals ----------
const animals=[['frosk','🐸',67],['høne','🐔',45],['mus','🐁',27],['hund','🐕',15],['rhesusape','🐒',8],['gorilla','🦍',1],['menneske','🧍',0]];
export const kinship={id:'slektskap',nav:'Slektskap',title:'Hvem er vi i slekt med?',mount(ctx) {
  const {stage}=ctx;let now=null,shown=0,mode='count',t=0,move,task,seen=new Set();const placed={};
  ctx.describe('146 kuler i rader. Hver kule er en aminosyre i hemoglobin.');
  ctx.say('<p>Alle dyr med ryggrad har hemoglobin i blodet. Hver kule er én av de 146 aminosyrene i en av kjedene. Oransje betyr at dyret har en annen enn vi har.</p>');
  const list=[5,2,1,0].map(i=>animals[i]);
  const box=ctx.controls(`<div class="g-grid">${shuffled(list).map(([name,icon])=>`<button type="button" class="secondary" data-animal="${name}" aria-pressed="false"><span style="font-size:22px" aria-hidden="true">${icon}</span> ${name}</button>`).join('')}</div>`);
  task=ctx.task('Sammenlikn oss med alle fire dyrene.');
  on(box,'[data-animal]',b=>{now=animals.find(a=>a[0]===b.dataset.animal);seen.add(now[0]);for (const q of box.querySelectorAll('button')) q.setAttribute('aria-pressed',String(q===b));ctx.describe(`${now[0]}: ${now[2]} av 146 er ulike.`);stage.wake();
    if (seen.size===4&&!task.done) {task.complete('Gorilla 1, mus 27, høne 45 og frosk 67.');ctx.task('Hva betyr det at to arter har få forskjeller?',{slot:'extra',choices:['De har en felles stamfar som levde for kort tid siden','De spiser det samme','Den ene har utviklet seg fra den andre'],correct:0,wrong:i=>i===1?'Kua og haren spiser gress begge to, men er ikke nære slektninger.':'Vi kommer ikke fra gorillaen. Vi og gorillaen kommer fra den samme stamfaren.',onRight(){ctx.explain('<p>Mutasjoner hoper seg opp med tiden. Jo lenger siden to arter skilte lag, jo flere forskjeller.</p>');const row=document.createElement('div');row.className='g-row';row.innerHTML='<button type="button">Tegn slektstreet</button>';row.firstElementChild.onclick=tree;ctx.extra(row);}});}});
  const tip=(i,w,h)=>[w*(.075+.85*i/6),h*.17];
  function tree() {
    mode='tree';ctx.clear('controls','task','learn','extra');ctx.heading('Livets slektstre');ctx.describe('Et slektstre som starter nederst og deler seg oppover. Menneske, hund og rhesusape er på plass. Fire plasser er tomme.');ctx.say('<p>Hvert sted der linjene møtes, er en felles stamfar. Tallene viser hvor mange aminosyrer som er ulike fra våre.</p>');
    const open=[0,1,2,5];move=carry(ctx,{label:'Dyr',columns:4,chips:shuffled(open).map(i=>({id:String(i),html:`<span style="font-size:28px" aria-hidden="true">${animals[i][1]}</span>${animals[i][0]}`})),
      spots:open.map(i=>({id:String(i),label:`Tom plass, ${animals[i][2]} forskjeller`,rect:(w,h)=>{const [x,y]=tip(i,w,h),r=Math.min(w*.068,44);return [x-r,y-r,2*r,2*r];}})),
      onDrop(id,k){if (id!==k) {task.hint(`Denne plassen har ${animals[k][2]} ${animals[k][2]===1?'forskjell':'forskjeller'}. Sammenlikn med tallene du fant.`);return false;}placed[k]=0;move.done(k);task.hint('');if (Object.keys(placed).length===4) {move.end();ctx.clear('controls');task.complete('Treet er ferdig.');ctx.explain('<p>Vår felles stamfar med gorillaen levde for omtrent 10 millioner år siden. Med frosken må vi 350 millioner år tilbake. Alt liv på jorda bruker den samme genetiske koden og har samme opphav.</p>');ctx.finish();}return true;}});
    task=ctx.task(`Sett dyrene på riktig plass: ${open.map(i=>`${animals[i][0]} ${animals[i][2]}`).sort().join(', ')}.`);stage.wake();
  }
  return {leave:()=>move?.end(),resize:(w,h)=>move?.place(w,h),step(dt){if (!stage.reduced) t+=dt;shown=near(shown,now?now[2]:0,stage.reduced?9:dt,6);for (const k in placed) placed[k]=Math.min(1,placed[k]+dt*3);},
    draw(c,w,h) {
      const small=w<520;
      if (mode==='count') {
        backdrop(c,w,h,'#4a1f2a');const cols=w>h?16:14,lines=Math.ceil(146/cols),s=Math.min((w-(small?14:40))/cols,h*.78/lines),x0=(w-cols*s)/2,y0=h*.04;
        for (let i=0;i<146;i++) {const on=clamp(shown-i);ball(c,x0+(i%cols+.5)*s,y0+(Math.floor(i/cols)+.5)*s,s*(.36+.07*on),mix('#7f97ab','#ff8a3c',on));}
        label(c,now?`${now[1]} ${now[0]}: ${Math.round(shown)} av 146 er ulike`:'menneske: 146 aminosyrer',w/2,h*.915,{size:small?15:21,weight:750,color:now?'#ffc48a':ink});return;
      }
      backdrop(c,w,h,'#173f35');c.save();c.lineCap='round';c.lineJoin='round';const my=h*.93,top=h*.17+Math.min(w*.068,44)+4,join=i=>lerp(my-h*.06,top+h*.05,i/5.4),x=i=>tip(i,w,h)[0];
      let trunk=x(6);const nodes=[];let px=w*.5;const base=[w*.5,my];
      // From below: one branch leaves for each animal, in the order they split off.
      let from=base;for (let i=0;i<6;i++) {const y=join(i),nx=lerp(w*.5,x(6)-w*.02,i/5.6);nodes.push([nx,y]);c.strokeStyle=mix('#8a6a42','#7fae5c',i/6);c.lineWidth=(small?8:14)*(1-i*.11);c.beginPath();c.moveTo(...from);c.quadraticCurveTo(nx,lerp(from[1],y,.5),nx,y);c.stroke();c.lineWidth*=.72;c.beginPath();c.moveTo(nx,y);c.quadraticCurveTo(x(i),y-(y-top)*.25,x(i),top);c.stroke();from=[nx,y];}
      c.beginPath();c.moveTo(...from);c.quadraticCurveTo(x(6),from[1]-(from[1]-top)*.3,x(6),top);c.stroke();for (const [nx,ny] of nodes) ball(c,nx,ny,small?5:8,'#ffe08a');c.restore();
      animals.forEach(([name,icon,n],i)=>{const [X,Y]=tip(i,w,h),r=Math.min(w*.066,42),is=![0,1,2,5].includes(i)||placed[i]!==undefined,u=placed[i]===undefined?1:easeOut(placed[i]);c.beginPath();c.arc(X,Y,r,0,tau);c.fillStyle=is?'#eef5ee':'#0d2a22';c.fill();c.lineWidth=2.5;c.strokeStyle=is?'#b9e0a0':'#7fae5c';if (!is) c.setLineDash([5,5]);c.stroke();c.setLineDash([]);if (is) {label(c,icon,X,Y+2,{size:r*1.15*u,halo:false});label(c,name,X,Y-r-(small?8:13),{size:small?10:14,weight:700});}else label(c,'?',X,Y+1,{size:r*.9,weight:800});label(c,n?String(n):'',X+r*(small?.85:.72),Y+r+(small?6:11),{size:small?11:14.5,weight:750,color:'#ffc48a'});});
    }};
}};

// ---------- 7. Practice without an end ----------
const slope=(c,w,h)=>{c.fillStyle='#6b4a2c';c.fillRect(0,0,w,h);const r=seeded(9);for (let i=0;i<1400;i++) {c.fillStyle=alpha(r()<.5?'#8a6440':'#3f2916',.5);c.beginPath();c.ellipse(r()*w,r()*h,1+r()*7,1+r()*4,r()*3,0,tau);c.fill();}};
const cached=draw=>{let key='',canvas=null;return (c,w,h)=>{const k=Math.round(w)+'x'+Math.round(h);if (k!==key) {canvas=document.createElement('canvas');canvas.width=Math.ceil(w);canvas.height=Math.ceil(h);draw(canvas.getContext('2d'),w,h);key=k;}c.drawImage(canvas,0,0,w,h);};};
const soil=cached(slope);
const why={see:['Fuglene ser dem dårligere, så flere overlever og får unger','De endrer farge når de merker faren','Bakken farger dem']};
const scenes=[
  {id:'sot',place:'svart stamme',text:'Fugler jakter på målere på en svart trestamme.',bg:(c,w,h)=>cover(c,'bark-dark',w,h),a:['mørk måler',(c,x,y,s)=>picture(c,'moth-dark',x,y,s)],b:['lys måler',(c,x,y,s)=>picture(c,'moth-light',x,y,s)],why:why.see},
  {id:'lav',place:'lys stamme',text:'Fugler jakter på målere på en lys trestamme.',bg:(c,w,h)=>cover(c,'bark-light',w,h),a:['lys måler',(c,x,y,s)=>picture(c,'moth-light',x,y,s)],b:['mørk måler',(c,x,y,s)=>picture(c,'moth-dark',x,y,s)],why:why.see},
  {id:'blad',place:'grønt blad',text:'Fugler jakter på biller på et grønt blad.',bg:(c,w,h)=>leafArt(c,w,h),a:['grønn bille',(c,x,y,s)=>beetle(c,x,y,s,1)],b:['brun bille',(c,x,y,s)=>beetle(c,x,y,s,0)],why:why.see},
  {id:'jord',place:'brun jord',text:'Fugler jakter på biller på brun jord.',bg:soil,a:['brun bille',(c,x,y,s)=>beetle(c,x,y,s,0)],b:['grønn bille',(c,x,y,s)=>beetle(c,x,y,s,1)],why:why.see},
  {id:'snø',place:'snø',text:'Reven jakter på harer der snøen ligger hele vinteren.',bg:(c,w,h)=>winter(c,w,h,1),a:['hvit hare',(c,x,y,s)=>picture(c,'hare-white',x,y,s)],b:['brun hare',(c,x,y,s)=>picture(c,'hare-brown',x,y,s)],why:['Reven ser dem dårligere, så flere overlever og får unger','De blir hvite fordi de trenger det','Snøen gjør genene deres hvite']},
  {id:'bart',place:'bar bakke',text:'Reven jakter på harer der vintrene er blitt snøfrie.',bg:(c,w,h)=>winter(c,w,h,0),a:['brun hare',(c,x,y,s)=>picture(c,'hare-brown',x,y,s)],b:['hvit hare',(c,x,y,s)=>picture(c,'hare-white',x,y,s)],why:['Reven ser dem dårligere, så flere overlever og får unger','De blir brune fordi de trenger det','Varmen gjør genene deres brune']},
  {id:'nøtter',place:'harde nøtter',text:'Etter en tørke er det bare harde nøtter igjen på øya.',bg(c,w,h){c.fillStyle='#c9a86a';c.fillRect(0,0,w,h);for (let i=0;i<6;i++) food(c,0,w*(.1+.16*i),h*(.13+.76*(i%2)),h*.17);},a:['tykt nebb',(c,x,y,s)=>picture(c,'finch-thick',x,y,s)],b:['tynt nebb',(c,x,y,s)=>picture(c,'finch-thin',x,y,s)],why:['De får nok mat, så flere overlever og får unger','Nebbet vokser når de trener på nøtter','Nøttene gir dem nye gener']},
  {id:'larver',place:'larver i trange hull',text:'På denne øya lever de fleste insektene dypt i trange hull.',bg(c,w,h){c.fillStyle='#5f8a4e';c.fillRect(0,0,w,h);for (let i=0;i<5;i++) food(c,1,w*(.12+.19*i),h*(.12+.77*(i%2)),h*.17);},a:['tynt nebb',(c,x,y,s)=>picture(c,'finch-thin',x,y,s)],b:['tykt nebb',(c,x,y,s)=>picture(c,'finch-thick',x,y,s)],why:['De får nok mat, så flere overlever og får unger','Nebbet blir spisst når de strekker seg','Larvene velger hvem som spiser dem']},
  {id:'kur',place:'antibiotika',text:'En pasient tar antibiotika. To typer av samme bakterie finnes i kroppen.',bg:(c,w,h)=>backdrop(c,w,h,'#152a66'),a:['tåler antibiotika',(c,x,y,s)=>picture(c,'ecoli',x,y,s,{color:'#ff9a5c',angle:-.3})],b:['tåler ikke antibiotika',(c,x,y,s)=>picture(c,'ecoli',x,y,s,{color:'#7fd0e8',angle:.25})],why:['De andre dør, så disse kan dele seg fritt','De lærer seg å tåle medisinen','Medisinen lager mutasjonen de trenger']}
];
export const evolutionPractice={id:'ov-evolusjon',nav:'Øv',title:'Hvem blir det flest av?',mount(ctx) {
  const {stage}=ctx;load(stage,'moth-light','moth-dark','bark-light','bark-dark','beetle','hare-white','hare-brown','finch-thick','finch-thin','ecoli');let q,flip=false,t=0,solved=0,layer,task,bag=[],won=0,right=false;
  const place=(i,w,h)=>[w*(i?.73:.27),h*.5,Math.min(w*.36,h*.52)];
  function next() {
    if (!bag.length) {const last=q?.id;bag=shuffled(scenes);if (bag.at(-1).id===last) bag.unshift(bag.pop());}q=bag.pop();flip=Math.random()<.5;right=false;won=0;ctx.clear('controls','learn','extra');layer?.end();const [l,r]=flip?[q.b,q.a]:[q.a,q.b];ctx.say(`<p>${q.text}</p>`);ctx.describe(`Til venstre: ${l[0]}. Til høyre: ${r[0]}. Bakgrunn: ${q.place}.`);
    task=ctx.task('Trykk på den typen det blir flest av etter mange generasjoner.');
    layer=spots(ctx,[l,r].map((v,i)=>({id:String(i),label:v[0],rect:(w,h)=>{const [x,y,s]=place(i,w,h);return [x-s*.56,y-s*.56,s*1.12,s*1.12];}})),(id,b)=>{
      if ((id==='0')===flip) {b.dataset.no='';setTimeout(()=>delete b.dataset.no,700);task.hint('Hvem av dem overlever lengst her?');return;}
      layer.end();layer=null;right=true;task.complete(`${q.a[0][0].toUpperCase()+q.a[0].slice(1)}.`);const order=shuffled([0,1,2]);
      ctx.task('Hvorfor?',{slot:'extra',choices:order.map(i=>q.why[i]),correct:order.indexOf(0),wrong:'Enkeltdyrene endrer seg ikke. Hvem får flest etterkommere?',onRight(){solved++;on(ctx.controls('<div class="g-row"><button type="button" data-next>Ny oppgave</button></div>'),'[data-next]',next);if (solved>=4) ctx.finish();}});stage.wake();});stage.wake();
  }
  next();
  return {leave:()=>layer?.end(),resize:(w,h)=>layer?.place(w,h),step(dt){if (!stage.reduced) t+=dt;won=near(won,right?1:0,stage.reduced?9:dt,3);},
    draw(c,w,h) {
      q.bg(c,w,h);const small=w<520;for (const i of [0,1]) {const good=(i===0)!==flip,[x,y,s]=place(i,w,h),v=good?q.a:q.b;
        if (won>.02) {if (good) {const n=6;for (let k=0;k<n;k++) {const a=k/n*tau+.4;v[1](c,x+Math.cos(a)*s*.4*won,y+Math.sin(a)*s*.62*won,s*lerp(.9,.46,won));}v[1](c,x,y,s*lerp(1,.5,won));}else {c.save();c.globalAlpha=1-.75*won;v[1](c,x,y,s*lerp(1,.5,won));c.restore();}}
        else v[1](c,x,y+Math.sin(t*1.3+i)*3,s);
        chip(c,v[0],x,h*.93,{size:small?12.5:16});}
    }};
}};
