import {glow,label,clamp,lerp,smooth,seeded} from '../nucleon-engine.js?v=20261230-bf1';
import {num,slider} from '../bolger-start/wave-kit.js?v=20261230-bf1';
import {hue} from '../atomer-start/atom-kit.js?v=20261230-bf1';
import {tau,mix,starColor,drawStar,drawGalaxy,ball,makeSky,paintSky,years} from './star-kit.js?v=20261230-bf1';

// ---------- Towards us or away from us ----------
export const starLines=[434,486,589,656];
const shiftOf=v=>1+v*.055;
function strip(c,x,y,w,h,shift,title) {
  const X=nm=>x+(nm-380)/(780-380)*w;for (let nm=380;nm<780;nm+=3) {c.fillStyle=hue(Math.min(779,nm+1.5),.03);c.fillRect(X(nm),y,X(nm+3)-X(nm)+.6,h);}
  c.fillStyle='#060a12';for (const nm of starLines) {const p=nm*shift;if (p>382&&p<778) c.fillRect(X(p)-1.7,y,3.4,h);}label(c,title,x,y-12,{size:14,align:'left'});return X;
}
export const motionChapter={id:'fart',nav:'Bevegelse',title:'Kommer stjerna mot oss?',mount(ctx) {
  const {stage}=ctx,sky=makeSky(110,63);let v=0,shown=0,phase=0,step=0,task,held=0,day=0,seen=0;
  ctx.describe('Et teleskop til venstre og en stjerne til høyre. Under er det to spektre med mørke linjer: ett fra laboratoriet og ett fra stjerna.');
  ctx.say('<p>Stoffene i stjerna lager mørke linjer i lyset. Vi vet hvor linjene ligger når ingenting beveger seg.</p>');
  ctx.controls(slider('speed','Farten til stjerna',{min:-100,max:100,value:0})).querySelector('input').addEventListener('input',event=>{v=event.target.value/100;event.target.setAttribute('aria-valuetext',v<0?'mot oss':v>0?'bort fra oss':'står stille');stage.wake();});
  task=ctx.task('La stjerna fare mot oss. Hvilken vei flytter linjene seg?',{row:true,choices:['Mot blått','Mot rødt'],correct:0,wrong:()=>seen<-.3?'Sammenlign de to spektrene.':'Dra farten mot venstre først.',onRight(){
    step=1;task.complete('Bølgene blir presset sammen, og linjene flytter seg mot blått. Det heter <strong>blåforskyvning</strong>.');ctx.clear('text');task=ctx.task('Flytt linjene mot rødt.',{slot:'extra'});}});
  function away() {
    step=2;held=0;ctx.clear('controls','extra');task.complete();ctx.task('').complete('Farer stjerna bort fra oss, blir bølgene lengre. Det heter <strong>rødforskyvning</strong>.');day=0;
    ctx.describe('Lyset fra stjerna 51 Pegasi. Linjene flytter seg fram og tilbake.');
    task=ctx.task('Dette er stjerna <strong>51 Pegasi</strong>. Linjene flytter seg fram og tilbake hver fjerde dag. Hva kan være grunnen?',{slot:'extra',choices:['Stjerna blir varmere og kaldere','En planet drar stjerna fram og tilbake','Jorda rister'],correct:1,wrong:i=>i?'Da ville linjene fra alle stjernene ristet likt.':'Temperaturen endrer fargen, men ikke hvor linjene ligger.',onRight(){
      step=3;task.complete('En stor planet går rundt stjerna på bare fire dager. Tyngdekraften fra den får stjerna til å vugge.');ctx.clear('task');ctx.describe('Stjerna 51 Pegasi og en planet går rundt et felles punkt. Linjene i spekteret flytter seg i takt.');
      ctx.explain('<p>Slik ble den første planeten rundt en annen sollignende stjerne funnet i 1995. Funnet fikk Nobelprisen i 2019.</p><p>I bildet er linjene flyttet mye mer enn i virkeligheten.</p>');ctx.finish();}});stage.wake();
  }
  return {
    step(dt) {
      if (step>=2) {day=(day+dt*(stage.reduced?.5:1))%4;shown=.75*Math.sin(day/4*tau);} else {shown+=(v-shown)*Math.min(1,dt*(stage.reduced?99:7));seen=Math.min(seen,v);}
      phase+=dt*(stage.reduced?0:2.6);if (step===1) {held=v>.35?held+dt:0;if (held>(stage.reduced?.25:.8)) away();}
    },
    draw(c,w,h) {
      paintSky(c,w,h*.62,sky);c.fillStyle='#0b1522';c.fillRect(0,h*.62,w,h*.38);const y=h*.3,time=stage.reduced?0:stage.time,small=w<480,tx=w*.12,r=Math.min(w*.075,h*.105),orbit=step>=2?-Math.cos(day/4*tau)*w*.022:0,sx=w*(step>=2?.72:.8)+(step<2&&!stage.reduced?shown*w*.035:0)+orbit;
      // Telescope on a small hill.
      c.fillStyle='#22402f';c.beginPath();c.moveTo(0,h*.62);c.lineTo(0,h*.5);c.quadraticCurveTo(w*.14,h*.44,w*.3,h*.62);c.fill();c.save();c.translate(tx,h*.43);c.fillStyle='#c9d6df';c.fillRect(-3,0,6,h*.075);c.rotate(-.42);c.fillStyle='#e9f0f4';c.beginPath();c.roundRect(-r*.75,-r*.23,r*1.5,r*.46,5);c.fill();c.fillStyle='#8fa5b4';c.fillRect(r*.68,-r*.28,r*.17,r*.56);c.restore();
      // The wave between the star and the telescope. Its length follows the speed.
      const x0=tx+r*.75,x1=sx-r*1.05,y0=h*.43-r*.5,yy=x=>lerp(y0,y,(x-x0)/(x1-x0)),L=(small?30:44)*(1+shown*.5);c.lineCap='round';for (const [lw,a] of [[8,.2],[3,1]]) {c.globalAlpha=a;c.lineWidth=lw;c.strokeStyle=shown<-.02?mix('#ffffff','#5a8dff',clamp(-shown*1.5)):mix('#ffffff','#ff5a48',clamp(shown*1.5));c.beginPath();for (let x=x0;x<=x1;x+=2) c[x===x0?'moveTo':'lineTo'](x,yy(x)+Math.sin((x1-x)/L*tau-phase*2)*h*.026);c.stroke();}c.globalAlpha=1;
      if (step===3) {const a=day/4*tau,px=w*.72+Math.cos(a)*w*.17,py=y+Math.sin(a)*h*.045,back=Math.sin(a)<0;c.strokeStyle='#ffffff44';c.lineWidth=1.3;c.setLineDash([4,6]);c.beginPath();c.ellipse(w*.72,y,w*.17,h*.045,0,0,tau);c.stroke();c.setLineDash([]);const planet=()=>ball(c,px,py,r*.36,'#ffd9a8','#a5562a');if (back) planet();drawStar(c,sx,y,r,5700,{time});if (!back) planet();} else drawStar(c,sx,y,r,5700,{time});
      if (Math.abs(shown)>.06&&step<2) {const d=Math.sign(shown),len=Math.abs(shown)*w*.1+8,ax=sx+d*(r*.2),ay=y+r+20;c.strokeStyle=c.fillStyle='#ffe89a';c.lineWidth=4;c.beginPath();c.moveTo(sx-d*len*.5,ay);c.lineTo(sx+d*len*.5,ay);c.stroke();c.beginPath();c.moveTo(sx+d*(len*.5+11),ay);c.lineTo(sx+d*len*.5,ay-8);c.lineTo(sx+d*len*.5,ay+8);c.fill();label(c,d<0?'mot oss':'bort fra oss',sx,ay+20,{size:14.5,color:'#ffe89a'});}
      if (step>=2) label(c,`dag ${Math.floor(day)+1}`,w*.5,h*.07,{size:20,weight:780,color:'#ffe89a'});
      const bx=w*.06,bw=w*.88,bh=h*.075,X=strip(c,bx,h*.7,bw,bh,1,'I laboratoriet');strip(c,bx,h*.86,bw,bh,shiftOf(shown),'Fra stjerna');
      c.strokeStyle='#ffffffb0';c.lineWidth=1.4;c.setLineDash([3,4]);for (const nm of starLines) {c.beginPath();c.moveTo(X(nm),h*.7+bh+2);c.lineTo(X(nm),h*.86-2);c.stroke();}c.setLineDash([]);
    }
  };
}};

// ---------- The universe expands ----------
export const galaxies=[[.5,.5],[.29,.36],[.68,.34],[.4,.73],[.66,.68],[.17,.58],[.84,.52],[.5,.22],[.24,.86],[.85,.83],[.09,.26],[.88,.17],[.31,.12],[.6,.9]].map(([x,y],i)=>({x,y,r:.05+.022*((i*7)%5)/4,tint:['#9db9ff','#ffd2a1','#c4b4ff','#a8e4ff'][i%4],turn:i*1.3,tilt:.42+.12*(i%5),seed:3+i%4}));
const scaleAt=u=>u<.5?lerp(.03,1,u*2):lerp(1,1.95,(u-.5)*2);
export const expansionChapter={id:'utvidelse',nav:'Utvidelsen',title:'Galaksene kommer lenger fra hverandre',mount(ctx) {
  const {stage}=ctx,sky=makeSky(60,91);let value=.5,shown=.5,home=0,from=[.5,.5],slide=1,step=0,task,focus=-1,moved=false,held=0;
  stage.canvas.dataset.tap='';
  ctx.describe('Fjorten galakser. Den ene er Melkeveien. Bruk piltastene for å bytte galakse og Enter for å velge.');
  ctx.say('<p>Prikkene viser hvor galaksene var. Dra for å la tida gå framover.</p>');
  const input=ctx.controls(slider('time','Tid',{min:0,max:1000,value:500})).querySelector('input');
  input.addEventListener('input',()=>{value=input.value/1000;moved||=value>.8;input.setAttribute('aria-valuetext',`Avstandene er ${num(scaleAt(value),2)} ganger så store som ved start`);held=0;stage.wake();});
  task=ctx.task('La tida gå, og trykk på galaksen som har flyttet seg lengst bort fra oss.');
  const reach=i=>Math.hypot((galaxies[i].x-galaxies[home].x)*1.5,galaxies[i].y-galaxies[home].y);
  function pick(i) {
    if (i<0) return;
    if (step===0) {
      if (!moved||value<.7) return task.hint('Dra glideren mot høyre først.');const far=Math.max(...galaxies.map((g,k)=>reach(k)));if (reach(i)<far*.93) return task.hint('Se på strekene. En annen galakse har en lengre strek.');
      step=1;task.complete('Galaksene som var lengst unna fra starten, har flyttet seg mest.');ctx.clear('text');task=ctx.task('Er Melkeveien midten av universet? Trykk på en annen galakse, og se det derfra.',{slot:'extra'});
    } else if (step===1||step===2) {
      if (i===home) return;from=origin();home=i;slide=0;if (step===1) {step=2;task.complete();ctx.clear('task');task=ctx.task('Hva ser de som bor i denne galaksen?',{slot:'extra',choices:['Alle de andre flytter seg bort fra dem også','Alle flytter seg mot dem','Bare Melkeveien flytter seg'],correct:0,wrong:'Dra i glideren, og se på strekene fra den nye galaksen.',onRight(){task.complete('Det ser likt ut fra alle galakser. Universet har ikke noe midtpunkt.');step=3;delete stage.canvas.dataset.tap;ctx.task('Spol tida bakover, så langt du kommer.');stage.wake();}});}
    }
    stage.wake();
  }
  function start() {
    step=4;held=0;from=origin();home=0;slide=0;ctx.clear('extra');ctx.task('').complete('Alt var tett og glovarmt for 13,8&nbsp;milliarder år siden. Den starten kaller vi <strong>Big Bang</strong>.');value=.5;input.value=500;
    task=ctx.task('Nå er det en lysbølge på vei mellom to galakser. La tida gå. Hva skjer med lyset?',{slot:'extra',choices:['Bølgene strekkes, og lyset blir rødere','Bølgene krymper, og lyset blir blåere','Ingenting'],correct:0,wrong:'Dra glideren mot høyre, og følg med på bølgen.',onRight(){task.complete('Rommet strekker lyset på veien. Derfor er lyset fra fjerne galakser <strong>rødforskjøvet</strong>.');ctx.clear('task');ctx.explain('<p>Det er avstanden mellom galaksene som vokser. Galaksene, sola og jorda blir ikke større. Tyngdekraften holder dem sammen.</p>');step=5;ctx.finish();}});stage.wake();
  }
  // The home galaxy stays in the middle of the picture.
  const origin=()=>{const g=galaxies[home],u=smooth(0,1,slide);return [lerp(from[0],g.x,u),lerp(from[1],g.y,u)];};
  const view=(w,h)=>{const [ox,oy]=origin(),a=scaleAt(shown);return (g,scale=a)=>[w*.5+(g.x-ox)*w*.52*scale,h*.48+(g.y-oy)*h*.52*scale];};
  return {
    pointer:{down(x,y){const {width:w,height:h}=stage,at=view(w,h);let best=-1,far=40;galaxies.forEach((g,i)=>{const [gx,gy]=at(g),d=Math.hypot(gx-x,gy-y);if (d<far) {far=d;best=i;}});focus=-1;pick(best);}},
    key(event){const n=galaxies.length,d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[event.key];if (d) {focus=(focus+d+n)%n;stage.wake();return true;}if ((event.key==='Enter'||event.key===' ')&&focus>=0) {pick(focus);return true;}return false;},
    step(dt) {shown+=(value-shown)*Math.min(1,dt*(stage.reduced?99:6));slide=Math.min(1,slide+dt*(stage.reduced?99:1.6));if (step===3) {held=value<.03&&shown<.05?held+dt:0;if (held>(stage.reduced?.25:1.1)) start();}},
    draw(c,w,h) {
      const a=scaleAt(shown),dense=1-smooth(.03,.4,a);paintSky(c,w,h,sky,{alpha:1-dense});const at=view(w,h);
      if (dense>0) {glow(c,w*.5,h*.5,Math.max(w,h)*(.25+.6*dense),'#ff9a4a',dense*.9);glow(c,w*.5,h*.5,h*(.1+.35*dense),'#fff2d0',dense);}
      if (a>1.01&&step<4) galaxies.forEach((g,i)=>{if (i===home) return;const [x0,y0]=at(g,1),[x1,y1]=at(g);c.strokeStyle='#ffe89a';c.globalAlpha=.75;c.lineWidth=2;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.fillStyle='#ffe89a';c.beginPath();c.arc(x0,y0,3.4,0,tau);c.fill();c.globalAlpha=1;});
      galaxies.forEach((g,i)=>{const [x,y]=at(g),r=Math.min(w,h*1.3)*g.r*.86*(1-.55*dense);if (x<-r||x>w+r||y<-r||y>h+r) return;drawGalaxy(c,x,y,r,{...g,alpha:1-.75*dense});if (focus===i) {c.strokeStyle='#ffe89a';c.lineWidth=2;c.beginPath();c.arc(x,y,r+7,0,tau);c.stroke();}if ((i===home||i===0)&&dense<.5) {if (i===home) {c.strokeStyle='#7fe0ff';c.lineWidth=2.4;c.beginPath();c.arc(x,y,r+5,0,tau);c.stroke();}label(c,i===0?'Melkeveien':'her bor du nå',x,y+r+(i===home?20:14),{size:14.5,color:i===home?'#a9ecff':'#fff'});}});
      if (step>=4) {
        // One light wave with a fixed number of tops between two galaxies.
        const [x0,y0]=at(galaxies[6]),[x1,y1]=at(galaxies[home]),L=Math.hypot(x1-x0,y1-y0),angle=Math.atan2(y1-y0,x1-x0),nm=clamp(430*a,400,700),color=a<1?hue(clamp(430*a+20,410,700)):hue(nm);c.save();c.translate(x0,y0);c.rotate(angle);for (const [lw,o] of [[12,.22],[4,1]]) {c.globalAlpha=o;c.lineWidth=lw;c.lineCap='round';c.strokeStyle=color;c.beginPath();for (let i=0;i<=160;i++) {const u=.1+.8*i/160;c[i?'lineTo':'moveTo'](u*L,Math.sin(u*tau*9-(stage.reduced?0:stage.time*3))*h*.035*Math.sin((u-.1)/.8*Math.PI)**.4);}c.stroke();}c.restore();
      }
    }
  };
}};

// ---------- The oldest light ----------
const today=2.725,release=3000,ageOf=k=>380000*(release/k)**1.5,coolAt=u=>u<.4?9000*(release/9000)**(u/.4):release*(today/release)**((u-.4)/.6);
const celsius=k=>{const t=k-273.15;return (Math.abs(t)>=400?num(Math.round(t/100)*100):num(t))+' °C';};
export const oldestChapter={id:'eldste-lys',nav:'Det eldste lyset',title:'Det eldste lyset vi kan se',mount(ctx) {
  const {stage}=ctx,random=seeded(12),cores=Array.from({length:28},(_,i)=>[(i%7+.18+.64*random())/7,(Math.floor(i/7)+.18+.64*random())/4,random()*tau]),free=Array.from({length:28},()=>({x:random(),y:random(),vx:(random()-.5)*.5,vy:(random()-.5)*.5})),rays=Array.from({length:15},()=>({x:random(),y:random(),a:random()*tau,wait:random()*.3}));let value=0,shown=0,step=0,task,held=0,map=null,snow=0;
  ctx.describe('Et lite stykke av det unge universet, fullt av atomkjerner, elektroner og fotoner.');
  ctx.say('<p>I starten var hele universet en glødende suppe. Fotonene traff frie elektroner hele tida og kom ingen vei.</p>');
  ctx.controls(slider('cool','La universet utvide seg og bli kaldere',{min:0,max:1000,value:0})).querySelector('input').addEventListener('input',event=>{value=event.target.value/1000;event.target.setAttribute('aria-valuetext',`${celsius(coolAt(value))}, ${years(Math.min(13.8e9,ageOf(coolAt(value))))} etter Big Bang`);held=0;stage.wake();});
  task=ctx.task('Kjøl ned universet til fotonene slipper fri.');
  function released() {step=1;held=0;task.complete('Ved omtrent 2700&nbsp;°C fanget atomkjernene elektronene. Da ble universet gjennomsiktig, 380&nbsp;000&nbsp;år etter Big Bang.');ctx.clear('text');task=ctx.task('Lyset har vært på vei siden. Fortsett helt til i dag.',{slot:'extra'});}
  function arrived() {
    step=2;held=0;ctx.clear('task');task=ctx.task('Bølgene er strukket 1100&nbsp;ganger og er nå omtrent 1&nbsp;mm lange. Hva slags stråling er det?',{slot:'extra',choices:['Synlig lys','Mikrobølger','Røntgenstråling'],correct:1,wrong:'Synlig lys er kortere enn en tusendels millimeter. Disse bølgene er mye lengre.',onRight(){
      task.complete('Mikrobølger. De kommer fra alle kanter av himmelen, og heter <strong>kosmisk bakgrunnsstråling</strong>.');ctx.clear('controls');step=3;map=new Image();map.onload=()=>stage.wake();map.src=new URL('../planck-cmb.webp',import.meta.url).href;ctx.describe('Kart over hele himmelen i mikrobølger. Fargene viser ørsmå forskjeller i temperatur.');
      ctx.explain('<p>Slik ser hele himmelen ut i mikrobølger. Fargene viser ørsmå forskjeller i temperatur. Der det var litt tettere, vokste galaksene fram.</p><p>Gamle TV-er viste «snø» når de ikke fant noen kanal. Omtrent én prosent av snøen kom fra dette lyset.</p>');ctx.finish();}});stage.wake();
  }
  return {
    step(dt) {
      shown+=(value-shown)*Math.min(1,dt*(stage.reduced?99:5));const k=coolAt(shown),bound=smooth(3500,3000,k),speed=stage.reduced?.3:1;if (step===3) {snow=Math.min(1,snow+dt*(stage.reduced?9:.7));return;}
      for (const e of free) {e.vx+=(Math.random()-.5)*dt*4;e.vy+=(Math.random()-.5)*dt*4;const v=Math.hypot(e.vx,e.vy)||1,m=.32*speed;if (v>m) {e.vx*=m/v;e.vy*=m/v;}e.x=(e.x+e.vx*dt+1)%1;e.y=(e.y+e.vy*dt+1)%1;}
      for (const r of rays) {r.x=(r.x+Math.cos(r.a)*dt*.32*speed+1)%1;r.y=(r.y+Math.sin(r.a)*dt*.46*speed+1)%1;r.wait-=dt;if (r.wait<0) {r.wait=.16+Math.random()*.34;if (bound<.98) {r.a+=(Math.random()-.5)*4.6*(1-bound);r.hit=.25*(1-bound);}}if (r.hit) r.hit=Math.max(0,r.hit-dt);}
      if (step===0) {held=k<3060?held+dt:0;if (held>(stage.reduced?.25:1.2)) released();} else if (step===1) {held=value>.985&&shown>.97?held+dt:0;if (held>(stage.reduced?.25:.9)) arrived();}
    },
    draw(c,w,h) {
      const k=coolAt(shown),bound=smooth(3500,3000,k),hot=smooth(700,3200,k),stretch=k>release?1:lerp(1,6.4,clamp(Math.log(release/k)/Math.log(1100))),small=1-.72*smooth(2600,40,k);
      const tone=mix('#04070f',starColor(Math.max(k,1200)),.16+.62*hot*(1-.5*bound));const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,mix('#060a14',tone,hot));g.addColorStop(1,mix('#04070f',mix(tone,'#2a0a04',.45),hot));c.fillStyle=g;c.fillRect(0,0,w,h);
      const s=Math.min(w/620,h/430)*1.1,spot=i=>[cores[i][0]*w,(.12+.76*cores[i][1])*h];
      cores.forEach((core,i)=>{const [x,y]=spot(i),R=17*s*small;if (bound>.05) {c.strokeStyle='#9fd4ff';c.globalAlpha=.55*bound;c.lineWidth=1.5;c.beginPath();c.arc(x,y,R,0,tau);c.stroke();c.globalAlpha=1;}ball(c,x,y,6.6*s*small,'#ffd0ab','#c4551b');const a=core[2]+(stage.reduced?0:stage.time*3),e=free[i],ex=lerp(e.x*w,x+Math.cos(a)*R,bound),ey=lerp((.08+.84*e.y)*h,y+Math.sin(a)*R,bound);ball(c,ex,ey,4.6*s*small,'#d2ecff','#2a7fc4');});
      const nm=k>release?590:590*(release/k),color=nm<780?hue(clamp(nm,560,700)):mix('#e06a4a','#4fd0be',clamp((Math.log(nm)-Math.log(780))/(Math.log(600000)-Math.log(780))));
      for (const r of rays) {const x=r.x*w,y=(.06+.88*r.y)*h,L=21*s*stretch;c.save();c.translate(x,y);c.rotate(r.a);c.strokeStyle=color;for (const [lw,o] of [[8*s,.25],[3*s,1]]) {c.globalAlpha=o;c.lineWidth=lw;c.lineCap='round';c.beginPath();for (let i=0;i<=40;i++) {const u=i/40;c[i?'lineTo':'moveTo']((u-1)*L*2,Math.sin(u*tau*2.5)*8*s*Math.sin(Math.PI*u));}c.stroke();}c.restore();if (r.hit>0) glow(c,x,y,20*s,'#fff6c0',r.hit*3);}
      if (step<3) {const age=Math.min(13.8e9,ageOf(k));label(c,celsius(k),w/2,h*.075+3,{size:25,weight:780,color:'#ffe89a'});label(c,shown>.985?'i dag':years(k>release*1.02?Math.round(age/1e4)*1e4:age>1e6?Number(age.toPrecision(2)):Math.round(age/1e4)*1e4)+' etter Big Bang',w/2,h*.95,{size:16});}
      else {c.save();c.globalAlpha=snow;c.fillStyle='#04070f';c.fillRect(0,0,w,h);if (map?.complete&&map.naturalWidth) {const k2=Math.min(w*.94/map.naturalWidth,h*.8/map.naturalHeight),mw=map.naturalWidth*k2,mh=map.naturalHeight*k2;c.save();c.beginPath();c.ellipse(w/2,h/2,mw/2-2,mh/2-2,0,0,tau);c.clip();c.drawImage(map,(w-mw)/2,(h-mh)/2,mw,mh);c.restore();}label(c,'Hele himmelen i mikrobølger',w/2,h*.065+4,{size:16,weight:730});label(c,'Bilde: ESA og Planck Collaboration',w-12,h*.965,{size:12,align:'right',color:'#b9c9d6'});c.restore();}
      if (step<3&&w>420) {const lx=14,ly=h*.89;[['#c4551b','#ffd0ab','atomkjerne'],['#2a7fc4','#d2ecff','elektron']].forEach(([b,a,t],i)=>{ball(c,lx+7,ly+i*22,6,a,b);label(c,t,lx+20,ly+i*22,{size:13.5,align:'left'});});}
    }
  };
}};
