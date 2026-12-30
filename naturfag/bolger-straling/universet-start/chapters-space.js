import {glow,label,clamp,lerp,smooth,easeOut,seeded} from '../nucleon-engine.js?v=20261230-bf1';
import {num,slider} from '../bolger-start/wave-kit.js?v=20261230-bf1';
import {tau,year,mix,starColor,drawStar,drawEarth,drawGalaxy,ball,makeSky,paintSky,art,years} from './star-kit.js?v=20261230-bf1';

// ---------- How far is a light-year? ----------
// `time` is how long the light travels from here, in seconds. `was` tells what happened here when it left.
export const places=[
  {id:'mane',name:'månen',time:1.282,at:-.6,was:'for et sekund siden'},
  {id:'sol',name:'sola',time:499,at:2.7,was:'for 8 minutter siden'},
  {id:'neptun',name:'Neptun',time:15000,at:.75,was:'for 4 timer siden'},
  {id:'proxima',name:'Proxima Centauri',time:4.24*year,at:2.2,kelvin:3000,was:'da du gikk på barneskolen'},
  {id:'sirius',name:'Sirius',time:8.6*year,at:-.45,kelvin:9900,was:'da du lærte å lese'},
  {id:'altair',name:'Altair',time:16.7*year,at:3.7,kelvin:7700,was:'da du var baby'},
  {id:'vega',name:'Vega',time:25*year,at:-1.75,kelvin:9600,was:'før du ble født'},
  {id:'betelgeuse',name:'Betelgeuse',time:600*year,at:.35,kelvin:3500,was:'i middelalderen'},
  {id:'sentrum',name:'midten av Melkeveien',time:26000*year,at:2.45,was:'da isen dekket Norge'},
  {id:'andromeda',name:'Andromedagalaksen',time:2.5e6*year,at:-.7,was:'da de første menneskene lagde steinredskaper'}
];
const span=Math.log10(3.6e6*year),timeAt=u=>10**(u*span),spot=t=>Math.log10(t)/span;
export function travel(t) {
  if (t<59.5) return num(t,t<10?1:0)+' s';if (t<3570) {const m=Math.floor(t/60),s=Math.round(t-m*60);return t<900&&s&&s<60?`${m} min ${s} s`:Math.round(t/60)+' minutter';}
  if (t<86400) return num(t/3600,t<36000?1:0)+' timer';if (t<30*86400) return num(t/86400,t<864000?1:0)+' døgn';if (t<.95*year) return num(t/86400/30.44,0)+' måneder';return years(t/year);
}
export const yearChapter={id:'lysar',nav:'Lysår',title:'Hvor langt er et lysår?',mount(ctx) {
  const {stage}=ctx,sky=makeSky(120,8);let value=.04,shown=value,step=0,task,held=0,drag=null;
  const goals=['sol','proxima',null,'altair'];
  ctx.describe('Jorda i midten. En ring viser hvor langt lyset har kommet på den tida som er valgt.');
  ctx.say('<p>Du slår på et lys på jorda. Ringen viser hvor langt lyset har kommet. Dra for å la tida gå.</p>');
  const input=ctx.controls(slider('light','Lyset har reist i',{min:0,max:1500,value:value*1500})).querySelector('input');
  input.addEventListener('input',()=>set(input.value/1500));
  task=ctx.task('La lyset reise helt til sola.');
  function set(v) {value=clamp(v);input.value=value*1500;input.setAttribute('aria-valuetext',travel(timeAt(value)));held=0;stage.wake();}
  function reached() {
    held=0;
    if (step===0) {step=1;task.complete('Lyset bruker litt over 8&nbsp;minutter. Vi sier at sola er 8&nbsp;<strong>lysminutter</strong> unna.');ctx.clear('text');task=ctx.task('Fortsett til den nærmeste stjerna utenfor solsystemet.',{slot:'extra'});}
    else if (step===1) {
      step=2;ctx.clear('task');ctx.task('').complete('Lyset bruker 4,2&nbsp;år. Proxima Centauri er 4,2&nbsp;<strong>lysår</strong> unna. Ett lysår er 9500&nbsp;milliarder&nbsp;km.');
      task=ctx.task('Betelgeuse kan eksplodere når som helst. Den er 600&nbsp;lysår unna. Tenk deg at den eksploderer i kveld. Når får vi se det?',{slot:'extra',choices:['I kveld','Om 8 minutter','Om 600 år'],correct:2,wrong:'Lyset fra eksplosjonen må reise hele veien hit først.',onRight(){
        step=3;ctx.clear('task');ctx.task('').complete('Lyset bruker 600&nbsp;år på veien. Kanskje har Betelgeuse eksplodert allerede.');task=ctx.task('Finn stjerna der lyset du ser i kveld, startet da du var baby.',{slot:'extra'});}});
    } else {step=4;task.complete('Altair er 16,7&nbsp;lysår unna. Du kan se den på himmelen om sommeren og høsten.');ctx.clear('task');ctx.explain('<p>Et <strong>lysår</strong> er en avstand: så langt lyset går på ett år.</p><p>Når du ser på en stjerne, ser du den slik den var da lyset startet. Du ser bakover i tid.</p>');ctx.finish();}
  }
  const near=()=>places.find(p=>Math.abs(spot(p.time)-shown)<.0065);
  return {
    pointer:{down(x,y,id){drag=[id,x,value];},move(x,y,id){if (drag?.[0]===id) set(drag[2]+(x-drag[1])/stage.width*.6);},up(){drag=null;},cancel(){drag=null;},wheel(event){set(value+Math.sign(event.deltaY)*.008);return true;}},
    key(event){const d={ArrowRight:.0067,ArrowUp:.0067,ArrowLeft:-.0067,ArrowDown:-.0067}[event.key];if (d) set(value+d);return Boolean(d);},
    step(dt) {shown+=(value-shown)*Math.min(1,dt*(stage.reduced?99:7));const goal=goals[step];if (!goal) return;const p=places.find(o=>o.id===goal);held=Math.abs(shown-spot(p.time))<.0075&&Math.abs(value-shown)<.003?held+dt:0;if (held>(stage.reduced?.25:.7)) reached();},
    draw(c,w,h) {
      paintSky(c,w,h,sky,{top:'#050a16',bottom:'#081221'});const T=timeAt(shown),R=Math.min(w*.4,h*.33),cx=w*.5,cy=h*.51,at=p=>[cx+Math.cos(p.at)*R*p.time/T,cy+Math.sin(p.at)*R*p.time/T],hit=near();
      const far=T/year,milky=smooth(1500,20000,far),mid=places[8],scale=R/far;
      if (milky>0) {const [gx,gy]=at(mid);drawGalaxy(c,gx,gy,52000*scale,{tilt:.62,turn:-.25,alpha:milky,seed:3,fine:true});}
      if (!stage.reduced) for (let i=0;i<3;i++) {const q=(stage.time*.33+i/3)%1;c.strokeStyle='#fff3b0';c.globalAlpha=.3*(1-q);c.lineWidth=2;c.beginPath();c.arc(cx,cy,R*q,0,tau);c.stroke();}
      c.globalAlpha=1;const light=c.createRadialGradient(cx,cy,R*.55,cx,cy,R);light.addColorStop(0,'#ffe89a00');light.addColorStop(1,'#ffe89a2e');c.fillStyle=light;c.beginPath();c.arc(cx,cy,R,0,tau);c.fill();c.strokeStyle='#ffe89a';c.lineWidth=hit?4:2.6;c.beginPath();c.arc(cx,cy,R,0,tau);c.stroke();
      for (const p of places) {
        const r=R*p.time/T,alpha=smooth(R*.09,R*.2,r)*(1-smooth(Math.max(w,h)*.55,Math.max(w,h)*.75,r));if (alpha<=0) continue;const [x,y]=at(p),big=clamp(r/R,.25,1.4);c.save();c.globalAlpha=alpha;let s=8;
        if (p.id==='mane') {s=8*big;ball(c,x,y,s,'#f4f4f0','#8d8d88');} else if (p.id==='sol') {s=15*big;drawStar(c,x,y,s,5800,{time:stage.reduced?0:stage.time});} else if (p.id==='neptun') {s=9*big;ball(c,x,y,s,'#a9c8ff','#2b4fb8');}
        else if (p.id==='sentrum') s=6;else if (p.id==='andromeda') {s=20;drawGalaxy(c,x,y,46*big+R*.18,{tilt:.34,turn:-.6,tint:'#c4b4ff',seed:12});} else {s=(p.id==='betelgeuse'?6.5:4.6)*(.6+.4*big);drawStar(c,x,y,s,p.kelvin);}
        c.restore();const right=Math.cos(p.at)<-.35?'right':Math.cos(p.at)>.35?'left':'center',dy=right==='center'?(Math.sin(p.at)>0?s+18:-s-16):0,tx=right==='center'?x:x+(right==='left'?s+11:-s-11);c.font='650 15px Inter,system-ui,sans-serif';const tw=c.measureText(p.name).width,px=right==='left'?Math.min(tx,w-tw-8):right==='right'?Math.max(tx,tw+8):clamp(tx,tw/2+8,w-tw/2-8);if (x>-4&&x<w+4&&y>12&&y<h-12) label(c,p.name,px,y+dy+(px!==tx&&right!=='center'?s+17:0),{size:15,align:right,alpha:alpha*smooth(R*.26,R*.42,r),color:hit===p?'#ffe89a':'#fff'});
      }
      const home=far>.02?0:1;if (home) drawEarth(c,cx,cy,clamp(15-3*Math.log10(T),4,15));else drawStar(c,cx,cy,4,5800);label(c,home?'jorda':'solsystemet',cx,cy+(home?27:20),{size:14});
      label(c,travel(T),cx,h*.065+6,{size:26,weight:780,color:'#ffe89a'});
      if (hit&&T>3) {const text=`Lyset vi ser herfra nå, startet ${hit.was}.`;c.font='650 15px Inter,system-ui,sans-serif';const long=c.measureText(text).width>w-24;label(c,long?'Lyset vi ser herfra nå, startet':text,cx,h*.95-(long?17:0),{size:15});if (long) label(c,hit.was+'.',cx,h*.95+3,{size:15});}
    }
  };
}};

// ---------- Choose the mass, and see the life ----------
const table=(rows,m)=>{const x=Math.log(m);let i=1;while (i<rows.length-1&&m>rows[i][0]) i++;const [[a,p],[b,q]]=[rows[i-1],rows[i]],u=clamp((x-Math.log(a))/(Math.log(b)-Math.log(a)));return Math.exp(lerp(Math.log(p),Math.log(q),u));};
export const lifetime=m=>table([[.1,8e12],[.2,1e12],[.5,1e11],[.8,2e10],[1,1e10],[1.5,2.7e9],[2,1.1e9],[3,3.5e8],[5,9.5e7],[8,3.5e7],[10,2.2e7],[15,1.2e7],[20,8.5e6],[25,6.7e6],[40,4.5e6]],m);
export const heat=m=>table([[.1,2800],[.2,3200],[.5,3800],[.8,5200],[1,5800],[1.5,7100],[2,8800],[3,11500],[5,17000],[8,22500],[40,25000]],m);
export const fate=m=>m<8?'dverg':m<25?'noytron':'hull';
const massAt=u=>.1*400**u,placeOf=m=>Math.log(m/.1)/Math.log(400),massText=m=>m>.95&&m<1.05?'1':num(m,m<3?1:0);

function stagesFor(m) {
  const life=lifetime(m),far=life>1.38e10;
  const list=[
    ['sky','En sky av gass og støv','Tyngdekraften trekker gassen sammen. Midten blir varmere og varmere.','Tenn stjerna'],
    ['main','Stjerna lyser',`Hydrogenkjerner smelter sammen til helium. Det kalles <strong>fusjon</strong>, og det gir lyset. Hydrogenet varer i ${years(life)}.${far&&m<.8?' Universet er bare 13,8&nbsp;milliarder år, så ingen slike stjerner har slukket ennå.':''}`,'Bruk opp hydrogenet']
  ];
  if (m<.5) list.push(['white','Hvit dverg','Så små stjerner blir aldri store og røde. De krymper sakte til en liten, varm kule.','']);
  else if (m<8) list.push(
    ['giant','Rød kjempe',m>.9&&m<1.15?'Stjerna sveller opp og blir rød. Når det skjer med sola, sluker den Merkur og Venus.':'Kjernen krymper, og resten av stjerna sveller opp. Overflaten blir kaldere og rødere.','Videre'],
    ['nebula','Gassen blåses bort','De ytre lagene driver ut i rommet og lyser. Det kalles en <strong>planetarisk tåke</strong>, men har ingenting med planeter å gjøre.','Videre'],
    ['white','Hvit dverg','Kjernen ligger igjen, like stor som jorda. En teskje av den veier flere tonn. Nå er det ikke mer fusjon, og den kjøles sakte ned.','']);
  else {list.push(
    ['super','Rød superkjempe','Stjerna blir så stor at den ville nådd forbi Mars. I midten lages stadig tyngre grunnstoffer, helt til jern.','Videre'],
    ['nova','Supernova','Kjernen faller sammen på under ett sekund. Resten eksploderer. I noen uker kan den lyse like sterkt som en hel galakse.','Videre']);
    list.push(m<25?['neutron','Nøytronstjerne','Det som er igjen, er tyngre enn sola, men bare 20&nbsp;km bredt. Mange av dem snurrer rundt flere ganger i sekundet.','']:['hole','Sort hull','Kjernen er så tung at ingenting kan stoppe den fra å falle sammen. Ikke engang lys slipper ut.','']);}
  return list;
}
export const lifeChapter={id:'livet',nav:'Stjernelivet',title:'Bestem livet til en stjerne',mount(ctx) {
  const {stage}=ctx,sky=makeSky(150,29),random=seeded(4),pictures={},picture=name=>pictures[name]??=art(name,()=>stage.wake()),dust=Array.from({length:150},()=>[random()*tau,.25+random(),random()]);let mass=1,list=null,at=0,since=0,step=0,task,goal=null,before=null;
  const quests=[
    ['Gi stjerna samme masse som sola, og se hvordan sola kommer til å ende.',m=>Math.abs(m-1)<.12,m=>`Den fikk ikke samme masse som sola. Prøv igjen.`,'Sola ender som en <strong>hvit dverg</strong>. Det skjer om omtrent 7&nbsp;milliarder år.'],
    ['Lag en stjerne som eksploderer.',m=>m>=8,()=>'Denne var for lett. Prøv med større masse.','Stjerner med mer enn omtrent 8&nbsp;ganger massen til sola ender i en <strong>supernova</strong>.'],
    ['Lag et sort hull.',m=>m>=25,m=>m<8?'Denne var altfor lett. Prøv med mye større masse.':'Det ble en nøytronstjerne. Prøv med enda større masse.','Bare de aller tyngste stjernene blir sorte hull.']
  ];
  ctx.describe('En stjerne. Massen kan endres, og størrelsen og fargen følger med.');
  for (const name of ['cloud','nebula','explosion','neutron','blackhole']) picture(name);
  function choose() {
    list=null;at=0;since=0;ctx.heading('Bestem livet til en stjerne');ctx.say(step?'':'<p>Alt som skjer med en stjerne, avhenger av massen den ble født med.</p>');
    const box=ctx.controls(`${slider('mass',`Masse: <output>${massText(mass)}</output> ganger sola`,{min:0,max:1000,value:placeOf(mass)*1000})}<div class="w2-row"><button type="button" class="w2-big" id="u2-born">La stjerna bli født</button></div>`),input=box.querySelector('input');
    input.addEventListener('input',()=>{mass=massAt(input.value/1000);box.querySelector('output').textContent=massText(mass);input.setAttribute('aria-valuetext',`${massText(mass)} ganger massen til sola`);stage.wake();});
    box.querySelector('#u2-born').addEventListener('click',()=>{list=stagesFor(mass);show(0);});stage.wake();
  }
  function show(i) {
    at=i;since=0;const [,name,text,next]=list[i],last=i===list.length-1;ctx.heading(name);ctx.say(`<p>${text}</p>`);
    ctx.controls(`<div class="w2-row"><button type="button" class="w2-big" id="u2-on">${last?'Lag en ny stjerne':next}</button></div>`).querySelector('button').addEventListener('click',()=>last?choose():show(i+1));
    ctx.describe(`${name}. Stjerna har ${massText(mass)} ganger massen til sola.`);if (last) ended();stage.wake();
  }
  function ended() {
    if (step>2) return;const [,ok,hint,right]=quests[step];if (!ok(mass)) return task.hint(hint(mass));
    task.complete(right);step++;
    if (step<3) task=pending(quests[step][0]);
    else task=ctx.task('Tunge stjerner har mest hydrogen. Likevel lever de kortest. Hvorfor?',{slot:'extra',choices:['De bruker opp hydrogenet mye fortere','De er lenger unna','De mangler hydrogen i kjernen'],correct:0,wrong:'Tenk på to biler: en med stor tank som bruker svært mye bensin, og en med liten tank som bruker lite.',onRight(){task.complete('I tunge stjerner er det varmere og høyere trykk i midten. Da går fusjonen mye raskere.');ctx.clear('task');ctx.explain('<p>Nesten alle atomene i kroppen din, bortsett fra hydrogen, er laget i stjerner som døde før sola ble født.</p>');step=4;ctx.finish();}});
  }
  // The next task waits below the solved one. It moves up when a new star is made.
  function pending(text) {const t=ctx.task(text,{slot:'extra'});before=()=>{before=null;ctx.clear('extra');task=ctx.task(text);};return t;}
  task=ctx.task(quests[0][0]);choose();const first=choose;choose=()=>{before?.();first();};
  // The drawn size grows with the mass, but far less than in reality.
  const size=m=>.3*Math.log10(1+m*1.7)+.1;
  return {
    step(dt){since+=dt;},
    draw(c,w,h) {
      paintSky(c,w,h,sky,{top:'#04070f',bottom:'#0a1424'});const time=stage.reduced?0:stage.time,cx=w*.5,cy=h*.5,H=Math.min(h,w*.86),R=H*size(mass)*.62,u=stage.reduced?1:clamp(since/1.6),k=heat(mass),pic=(name,s,alpha=1,turn=0,x=cx,y=cy)=>{const image=picture(name);if (!image.ready) return;c.save();c.globalAlpha=alpha;c.globalCompositeOperation='lighter';c.translate(x,y);c.rotate(turn);c.drawImage(image,-s/2,-s/2,s,s);c.restore();};
      if (!list) {
        drawStar(c,cx,cy,R,k,{time});const sun=H*size(1)*.62;if (mass>1.6||mass<.7) {drawStar(c,w*.13,h*.8,sun*.42,5800,{time,halo:.4});label(c,'sola',w*.13,h*.8+sun*.42+17,{size:14});}
        label(c,`${massText(mass)} ganger massen til sola`,cx,h*.075+4,{size:18,weight:730});return;
      }
      const id=list[at][0],caption=(text,color='#ffe89a')=>label(c,text,cx,h*.075+4,{size:21,weight:780,color});
      if (id==='sky') {
        const s=H*(1.15-.25*u);pic('cloud',s,1-.35*u,time*.02);for (const [a,r,q] of dust) {const rr=H*.52*r*(1-.72*u*(.6+.4*q)),aa=a+time*.12/(.3+r)+u*1.5;c.globalAlpha=.35+.5*q;c.fillStyle=q<.5?'#ffd9b0':'#bcd2ff';c.beginPath();c.arc(cx+Math.cos(aa)*rr,cy+Math.sin(aa)*rr*.8,.8+q*1.4,0,tau);c.fill();}c.globalAlpha=1;if (u>.3) glow(c,cx,cy,H*.2*u,'#ff9a5a',.9*(u-.3));
      } else if (id==='main') {
        const birth=easeOut(u);drawStar(c,cx,cy,R*(.4+.6*birth),k,{time,alpha:birth});if (birth<1) glow(c,cx,cy,H*.6*(1-birth)+R,'#ffffff',1-birth);
        const life=lifetime(mass),q=stage.reduced?.5:clamp((since-1)/5);caption(years(life*q));const bw=Math.min(w*.5,300),bx=cx-bw/2,by=h*.925;c.fillStyle='#ffffff22';c.beginPath();c.roundRect(bx,by,bw,12,6);c.fill();c.fillStyle='#7fd0f5';c.beginPath();c.roundRect(bx,by,Math.max(12,bw*(1-q*.94)),12,6);c.fill();label(c,'hydrogen igjen i kjernen',cx,by-14,{size:14});
      } else if (id==='giant'||id==='super') {
        const grow=easeOut(u),big=H*(id==='super'?.43:.37),r=lerp(R,big,grow),kk=lerp(k,3400,grow);if (id==='giant'&&mass>.8&&mass<1.3) for (const [d,color,name] of [[.2,'#b9b0a6',''],[.31,'#f1d9a3',''],[.46,'#6fb7ff','jorda']]) {const a=time*.3/d+d*9,x=cx+Math.cos(a)*H*d*1.05,y=cy+Math.sin(a)*H*d*.98;if (H*d>r*1.02||grow<.3) {ball(c,x,y,5,'#fff',color);if (name) label(c,name,x,y+17,{size:13});}}
        drawStar(c,cx,cy,r*(1+.012*Math.sin(time*2)),kk,{time,color:mix(starColor(kk),'#ff6a3c',.45*grow)});caption(list[at][1]);
      } else if (id==='nebula') {
        const out=easeOut(u);if (out<1) drawStar(c,cx,cy,H*.37*(1-.7*out),3400,{alpha:1-out,color:mix(starColor(3400),'#ff6a3c',.45)});pic('nebula',H*(.35+.7*out+(stage.reduced?0:.02*Math.min(6,since))),out,time*.01);glow(c,cx,cy,16,'#dff0ff',1);caption('Planetarisk tåke');
      } else if (id==='white') {
        const cool=clamp(since/9);drawStar(c,cx,cy,H*.045,lerp(24000,9000,cool),{time,halo:1.3});if (mass>=.5) pic('nebula',H*1.15,.32*(1-cool),time*.01);drawEarth(c,cx+H*.2,cy,H*.042);label(c,'jorda',cx+H*.2,cy+H*.042+17,{size:14});caption('Hvit dverg');
      } else if (id==='nova') {
        const fall=clamp(u/.25),bang=clamp((u-.25)/.75);if (fall<1) drawStar(c,cx,cy,H*.43*(1-.25*fall),3400,{color:mix(starColor(3400),'#ff6a3c',.45)});else {pic('explosion',H*(.25+.95*easeOut(bang))+(stage.reduced?0:Math.min(8,since)*H*.012),1,.2);glow(c,cx,cy,H*(1.3*(1-bang)+.14),'#ffffff',1);if (bang<.35) {c.fillStyle=`rgba(255,255,255,${.85*(1-bang/.35)})`;c.fillRect(0,0,w,h);}c.strokeStyle='#cfe6ff';c.lineWidth=3;c.globalAlpha=1-bang;c.beginPath();c.arc(cx,cy,H*.75*bang,0,tau);c.stroke();c.globalAlpha=1;}caption('Supernova');
      } else if (id==='neutron') {
        pic('explosion',H*1.3,.2,.2);const spin=time*2.6;c.save();c.translate(cx,cy);for (const d of [0,Math.PI]) {const a=.35+Math.sin(spin)*.95+d,wide=.075,L=H*.62,g=c.createRadialGradient(0,0,4,0,0,L);g.addColorStop(0,'#bcdcffee');g.addColorStop(1,'#5a8cff00');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,L,a-Math.PI/2-wide,a-Math.PI/2+wide);c.fill();}c.restore();drawStar(c,cx,cy,H*.05,25000,{time:time*20,halo:1.4});label(c,'20 km',cx,cy+H*.05+20,{size:14});caption('Nøytronstjerne');
      } else if (id==='hole') {pic('blackhole',H*(1.25+.02*Math.sin(time*.8)),easeOut(u),0);caption('Sort hull');}
    }
  };
}};
