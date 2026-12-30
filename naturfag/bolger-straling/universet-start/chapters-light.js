import {glow,label,clamp,lerp,smooth,seeded} from '../nucleon-engine.js?v=20261230-ko1';
import {num,slider} from '../bolger-start/wave-kit.js?v=20261230-ko1';
import {hue} from '../atomer-start/atom-kit.js?v=20261230-ko1';
import {tau,hex,mix,starColor,drawStar,makeSky,paintSky,curve,peakOf} from './star-kit.js?v=20261230-ko1';

// ---------- The colours in Orion ----------
// Positions from the HYG catalogue, the same as on the maps in the main lesson.
export const orion=[
  {name:'Betelgeuse',x:89.5,y:31.7,r:4.6,kelvin:3500},{name:'Rigel',x:166.7,y:150.3,r:4.8,kelvin:12100},{name:'Bellatrix',x:146.6,y:39.7,r:3.3,kelvin:21750},{name:'Saiph',x:103.6,y:161.5,r:3,kelvin:26000},
  {name:'Alnitak',x:116.9,y:102.8,r:3.3,kelvin:29000},{name:'Alnilam',x:125.5,y:97.1,r:3.4,kelvin:27000},{name:'Mintaka',x:133.5,y:90.3,r:3,kelvin:29500},{name:'Meissa',x:127.5,y:12.5,r:2.2,kelvin:35000}
];
const lines=[[7,0],[0,2],[2,7],[0,4],[4,3],[3,1],[1,6],[6,2],[4,5],[5,6]];
const warm=u=>873*(22000/873)**u,warmAt=k=>Math.log(k/873)/Math.log(22000/873);
const celsius=k=>num(Math.round((k-273)/100)*100)+' °C';
function winter(w,h) {
  const canvas=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);canvas.width=w*d;canvas.height=h*d;const c=canvas.getContext('2d');c.scale(d,d);const random=seeded(5);
  for (const [color,base,tall,rough] of [['#22344e',.79,.13,1],['#16243a',.86,.08,2]]) {c.fillStyle=color;c.beginPath();c.moveTo(0,h);for (let x=0;x<=w+8;x+=8) {const u=x/w*rough;c.lineTo(x,h*(base-tall*(.55+.45*Math.sin(u*5.1+rough))*(.7+.3*Math.sin(u*13+rough*2))-.012*random()));}c.lineTo(w+8,h);c.fill();}
  const snow=c.createLinearGradient(0,h*.86,0,h);snow.addColorStop(0,'#5b7597');snow.addColorStop(1,'#2d4260');c.fillStyle=snow;c.beginPath();c.moveTo(0,h);for (let x=0;x<=w+8;x+=8) c.lineTo(x,h*(.895+.018*Math.sin(x/w*7+1)));c.lineTo(w+8,h);c.fill();
  c.fillStyle='#0d1826';for (let i=0;i<26;i++) {const x=random()*w,tall=h*(.05+.07*random()),y=h*(.905+.018*Math.sin(x/w*7+1));if (Math.abs(x-w*.16)<w*.09) continue;for (let k=0;k<3;k++) {const half=tall*(.13+.085*k),top=y-tall+k*tall*.25;c.beginPath();c.moveTo(x,top);c.lineTo(x+half,top+tall*.42);c.lineTo(x-half,top+tall*.42);c.fill();}}
  const s=h*.075,x=w*.16-s,y=h*.915;c.fillStyle='#3a2620';c.fillRect(x,y-s,s*2,s);c.fillStyle='#dce8f4';c.beginPath();c.moveTo(x-s*.25,y-s);c.lineTo(x+s,y-s*1.75);c.lineTo(x+s*2.25,y-s);c.lineTo(x+s*2.1,y-s*.85);c.lineTo(x+s,y-s*1.52);c.lineTo(x-s*.1,y-s*.85);c.fill();c.fillStyle='#ffd277';c.fillRect(x+s*.35,y-s*.72,s*.36,s*.38);c.fillRect(x+s*1.25,y-s*.72,s*.36,s*.38);
  for (const wx of [.53,1.43]) {const g=c.createRadialGradient(x+s*wx,y-s*.53,0,x+s*wx,y-s*.53,s*1.6);g.addColorStop(0,'#ffcf7055');g.addColorStop(1,'#ffcf7000');c.fillStyle=g;c.fillRect(x-s*2,y-s*3,s*6,s*5);}
  return canvas;
}
export const orionChapter={id:'orion',nav:'Orion',title:'Stjernene har farger',mount(ctx) {
  const {stage}=ctx,sky=makeSky(170,17);let ground,step=0,task,near=0,focus=-1,value=.12,held=0;
  stage.canvas.dataset.tap='';
  ctx.describe('Vinterhimmel over fjell og en hytte. Stjernebildet Orion står midt på himmelen. Bruk piltastene for å bytte stjerne og Enter for å velge.');
  ctx.say('<p>Vinterkveld i Norge. Se mot sør, og du finner stjernebildet <strong>Orion</strong>. Tre stjerner på rekke lager beltet.</p>');
  task=ctx.task('Én av stjernene har en annen farge enn de andre. Trykk på den.');
  const place=(s,w,h)=>{const k=Math.min(w*.62/110,h*.66/160);return [w*.5+(s.x-128)*k,h*.41+(s.y-88)*k,k];};
  function choose(i) {
    if (step||i<0) return;if (i) {task.hint('Denne er blåhvit. Let etter en stjerne med en varmere farge.');return;}
    task.complete('Dette er <strong>Betelgeuse</strong>. Den er oransje. De andre er blåhvite, som <strong>Rigel</strong> nederst til høyre.');step=1;delete stage.canvas.dataset.tap;
    setTimeout(()=>{if (gone) return;ctx.clear('text');near=near||.001;ctx.describe('To stjerner sett i kikkert, Betelgeuse og Rigel. Mellom dem står en kule som kan varmes opp.');
      ctx.controls(slider('heat','Varm opp kula',{min:0,max:1000,value:value*1000})).querySelector('input').addEventListener('input',event=>{value=event.target.value/1000;event.target.setAttribute('aria-valuetext',celsius(warm(value)));stage.wake();});
      task=ctx.task('Hvor varm er Betelgeuse? Varm opp kula til den får samme farge.');stage.wake();},stage.reduced?250:2300);
  }
  let gone=false;
  function matched() {
    held=0;
    if (step===1) {step=2;task.complete('Betelgeuse er omtrent 3200&nbsp;°C på overflaten.');task=ctx.task('Hvor varm er Rigel? Finn fargen på nytt.',{slot:'extra'});}
    else {step=3;task.complete('Rigel er nesten 12&nbsp;000&nbsp;°C på overflaten.');ctx.clear('task');task=ctx.task('På en vannkran betyr rødt varmt og blått kaldt. Hvordan er det med stjerner?',{choices:['Likt: De røde er varmest','Motsatt: De blå er varmest','Fargen sier ikke noe om temperaturen'],correct:1,wrong:'Varm opp kula en gang til, og følg med på fargen.',onRight(){task.complete('De blå stjernene er varmest.');ctx.clear('extra');ctx.explain('<p>Alt som er varmt nok, gløder. Først rødt, så oransje, hvitt og til slutt blåhvitt.</p><p>Fargen viser altså hvor varm en stjerne er på overflaten. Vi trenger ikke reise dit for å måle.</p>');step=4;ctx.finish();}});}
  }
  return {
    leave(){gone=true;},
    resize(w,h){ground=winter(w,h);},
    pointer:{down(x,y){if (step) return;const {width:w,height:h}=stage;let best=-1,far=44;orion.forEach((s,i)=>{const [sx,sy]=place(s,w,h),d=Math.hypot(sx-x,sy-y);if (d<far) {far=d;best=i;}});focus=-1;choose(best);}},
    key(event){if (step) return false;const n=orion.length,d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[event.key];if (d) {focus=(Math.max(focus,d>0?-1:0)+d+n)%n;stage.wake();return true;}if ((event.key==='Enter'||event.key===' ')&&focus>=0) {choose(focus);return true;}return false;},
    step(dt) {if (near) near=Math.min(1,near+dt*(stage.reduced?9:.8));const goal=step===1&&near===1?3500:step===2?12100:0,k=warm(value);if (!goal) return;const ok=goal<5000?Math.abs(k/goal-1)<.09:k>10300&&k<14300;held=ok?held+dt:0;if (held>(stage.reduced?.25:.8)) matched();},
    draw(c,w,h) {
      paintSky(c,w,h,sky,{top:'#050a1a',bottom:'#1d3152'});const time=stage.reduced?0:stage.time,away=smooth(0,1,near);
      if (away<1) {
        c.save();c.globalAlpha=1-away;if (ground) c.drawImage(ground,0,0,w,h);
        c.strokeStyle='#8fb0cc';c.globalAlpha=(1-away)*.3;c.lineWidth=1.3;c.beginPath();for (const [a,b] of lines) {const [x1,y1]=place(orion[a],w,h),[x2,y2]=place(orion[b],w,h);c.moveTo(x1,y1);c.lineTo(x2,y2);}c.stroke();c.globalAlpha=1-away;
        orion.forEach((s,i)=>{const [x,y]=place(s,w,h),beat=1+.08*Math.sin(time*(3+i*.37)+i*2);drawStar(c,x,y,s.r*beat,Math.min(s.kelvin,25000));if (focus===i&&!step) {c.strokeStyle='#ffe08a';c.lineWidth=2;c.beginPath();c.arc(x,y,17,0,tau);c.stroke();}if (step&&i<2) label(c,s.name,x+(i?16:-16),y+1,{size:15,align:i?'left':'right'});});
        label(c,'sør',w*.5,h*.965,{size:15,color:'#d5e2f0'});c.restore();
      }
      if (away>0) {
        const R=Math.min(w*.15,h*.215),cy=h*.31,k=warm(value),u=clamp((k-820)/2100),tone=mix('#3a2f30',starColor(Math.max(k,1000)),u**.6);c.save();c.globalAlpha=away;
        c.fillStyle='#060d18';c.fillRect(0,0,w,h);for (const s of sky) {c.globalAlpha=away*s.a*.7;c.fillStyle=s.color;c.fillRect(s.x*w,s.y*h,1.2,1.2);}c.globalAlpha=away;
        [[orion[0],w*.2],[orion[1],w*.8]].forEach(([s,x],i)=>{const from=place(s,w,h),px=lerp(from[0],x,away),py=lerp(from[1],cy,away);drawStar(c,px,py,R*away,s.kelvin,{time,halo:.8});label(c,s.name,px,py+R+(w<480?17:26),{size:w<480?14:17,weight:730});if (step>i+1) label(c,i?'nesten 12 000 °C':'3200 °C',px,py+R+(w<480?35:48),{size:w<480?12.5:15,color:'#ffe08a'});});
        const bx=w*.5,by=h*.56,r=R*1.02;c.strokeStyle='#5d6d7c';c.lineWidth=Math.max(5,r*.11);c.lineCap='round';c.beginPath();c.moveTo(bx,by+r*.95);c.lineTo(bx,by+r*1.5);c.moveTo(bx-r*.7,by+r*1.55);c.lineTo(bx+r*.7,by+r*1.55);c.stroke();
        if (u>0) glow(c,bx,by,r*(1.3+1.3*u),tone,.75*u);const g=c.createRadialGradient(bx-r*.25,by-r*.3,r*.05,bx,by,r);g.addColorStop(0,mix(tone,'#ffffff',.12+.5*u));g.addColorStop(.72,tone);g.addColorStop(1,mix(tone,'#200804',.32));c.fillStyle=g;c.beginPath();c.arc(bx,by,r,0,tau);c.fill();
        label(c,celsius(k),bx,by+r*1.55+27,{size:21,weight:780});c.restore();
      }
    }
  };
}};

// ---------- From colour to curve ----------
const low=200,high=1500,hot=u=>2600*(15000/2600)**u,hotAt=k=>Math.log(k/2600)/Math.log(15000/2600),mystery=9900;
export const curveChapter={id:'kurve',nav:'Lyskurven',title:'Hvorfor er ingen stjerner grønne?',mount(ctx) {
  const {stage}=ctx,sky=makeSky(90,41);let value=hotAt(3500),shown=value,step=0,task,held=0,moved=0;
  ctx.describe('En stjerne, og under den en kurve som viser hvor mye lys stjerna sender ut ved hver bølgelengde.');
  ctx.say('<p>Lyset fra en stjerne er en blanding av mange farger. Kurven viser hvor mye det er av hver.</p>');
  ctx.controls(slider('star','Temperatur på stjerna',{min:0,max:1000,value:value*1000})).querySelector('input').addEventListener('input',event=>{value=event.target.value/1000;moved=Math.max(moved,value);event.target.setAttribute('aria-valuetext',celsius(hot(value)));held=0;stage.wake();});
  task=ctx.task('Gjør stjerna varmere. Hvilken vei flytter toppen på kurven seg?',{row:true,choices:['Mot blått','Mot rødt'],correct:0,wrong:()=>moved>.4?'Følg det hvite punktet på toppen mens du drar.':'Dra i glideren først.',onRight(){step=1;ctx.clear('text');task.complete('Varme stjerner har toppen nær blått eller ultrafiolett.');task=ctx.task('Klarer du å lage en grønn stjerne? Flytt toppen til det grønne.',{slot:'extra'});}});
  function green() {
    step=2;held=0;ctx.clear('task');task=ctx.task('Toppen er grønn. Hvorfor blir ikke stjerna grønn?',{slot:'extra',choices:['Stjerna er for varm','Den sender ut rødt og blått også, og alt blandes','Øyet kan ikke se grønt lys'],correct:1,wrong:'Se på fargene under kurven. Hvilke av dem sender stjerna ut?',onRight(){task.complete('Når øyet får alle fargene samtidig, ser vi <strong>hvitt</strong>. Slik er sola. Den er hvit sett fra rommet.');step=3;ctx.task('Den stiplede kurven er målt fra en ekte stjerne. Finn temperaturen.');stage.wake();}});
    stage.wake();
  }
  function found() {step=4;ctx.clear('extra','controls');ctx.task('').complete('Omtrent 9600&nbsp;°C. Dette er <strong>Sirius</strong>, den mest lyssterke stjerna på nattehimmelen.');ctx.explain('<p>Kurven heter <strong>utstrålingskurve</strong>. Astronomene måler den med teleskop og finner temperaturen til stjerner som ingen har reist til.</p>');ctx.finish();}
  return {
    step(dt) {shown+=(value-shown)*Math.min(1,dt*(stage.reduced?99:9));const k=hot(value),nm=peakOf(k),ok=step===1?nm>498&&nm<560:step===3&&Math.abs(k/mystery-1)<.035;held=ok?held+dt:0;if (held>(stage.reduced?.25:.8)) (step===1?green:found)();},
    draw(c,w,h) {
      paintSky(c,w,h,sky);const k=hot(shown),R=Math.min(w*.11,h*.145),sx=w*.5,time=stage.reduced?0:stage.time;drawStar(c,sx,h*.21,R,k,{time});label(c,celsius(k),sx+R+24,h*.21,{size:21,weight:780,align:'left'});
      const x0=w*.06,x1=w*.95,top=h*.47,base=h*.83,X=nm=>x0+(nm-low)/(high-low)*(x1-x0),Y=v=>base-v*(base-top);
      // The colours light up as strongly as the star shines in them.
      for (let nm=380;nm<780;nm+=4) {const v=curve(nm+2,k);c.globalAlpha=.95;c.fillStyle=hue(nm+2,.02);c.fillRect(X(nm),Y(v),X(nm+4)-X(nm)+.6,base-Y(v));}
      c.globalAlpha=1;c.fillStyle='#8b7bd644';c.beginPath();c.moveTo(X(low),base);for (let nm=low;nm<=380;nm+=5) c.lineTo(X(nm),Y(curve(nm,k)));c.lineTo(X(380),base);c.fill();c.fillStyle='#c4604a3d';c.beginPath();c.moveTo(X(780),base);for (let nm=780;nm<=high;nm+=10) c.lineTo(X(nm),Y(curve(nm,k)));c.lineTo(X(high),base);c.fill();
      c.strokeStyle='#7f93a6';c.lineWidth=1.5;c.beginPath();c.moveTo(x0,base);c.lineTo(x1,base);c.stroke();
      const trace=(kelvin,color,width,dash=[])=>{c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.lineJoin='round';c.beginPath();for (let nm=low;nm<=high;nm+=5) c[nm===low?'moveTo':'lineTo'](X(nm),Y(curve(nm,kelvin)));c.stroke();c.setLineDash([]);};
      if (step>=3) trace(mystery,'#ffe08a',3,[8,7]);trace(k,'#fff',3);
      const nm=peakOf(k);if (nm>low&&nm<high) {c.setLineDash([3,5]);c.strokeStyle='#ffffff88';c.lineWidth=1.5;c.beginPath();c.moveTo(X(nm),top);c.lineTo(X(nm),base);c.stroke();c.setLineDash([]);c.fillStyle='#fff';c.strokeStyle='#0a1b27';c.lineWidth=2.5;c.beginPath();c.arc(X(nm),top,7.5,0,tau);c.fill();c.stroke();}
      label(c,'ultrafiolett',(X(low)+X(380))/2,base+18,{size:clamp(w*.024,11.5,14.5),color:'#cbbcff'});label(c,'synlig lys',(X(380)+X(780))/2,base+18,{size:clamp(w*.024,12.5,14.5)});label(c,'infrarødt',(X(780)+X(high))/2,base+18,{size:clamp(w*.024,11.5,14.5),color:'#ffb39e'});label(c,'bølgelengde →',x1,h*.955,{size:13.5,align:'right',color:'#b9c9d6'});c.save();c.translate(x0-12,(top+base)/2);c.rotate(-Math.PI/2);label(c,'lys',0,0,{size:13.5,color:'#b9c9d6'});c.restore();
    }
  };
}};
