import {backdrop,glow,label,clamp,lerp,smooth,seeded} from '../nucleon-engine.js?v=20261230-em1';
import {tau,num,slider,span,setTask} from '../bolger-start/wave-kit.js?v=20261230-em1';
import {bands,bandAt,spectrumStrip,place,lengthAt,rainbow} from './em-kit.js?v=20261230-em1';

// ---------- How long is the wave? ----------
const ball=(c,x,y,r,a,b)=>{const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill();};
// Each thing is drawn with the width 1 around the origin.
export const things=[
  {name:'fotballbane',size:105,text:'105 m',low:.36,draw(c){c.fillStyle='#3f9a4e';c.fillRect(-.5,-.32,1,.64);c.fillStyle='#4cab5b';for (let i=0;i<5;i++) c.fillRect(-.5+i*.2,-.32,.1,.64);c.strokeStyle='#fff';c.lineWidth=.008;c.strokeRect(-.48,-.3,.96,.6);c.beginPath();c.moveTo(0,-.3);c.lineTo(0,.3);c.moveTo(.09,0);c.arc(0,0,.09,0,tau);c.stroke();for (const d of [-1,1]) c.strokeRect(d>0?.33:-.48,-.17,.15,.34);}},
  {name:'menneske',size:1.7,text:'1,7 m',low:.48,draw(c){c.lineCap=c.lineJoin='round';c.strokeStyle='#34507a';c.lineWidth=.095;c.beginPath();c.moveTo(-.05,.05);c.lineTo(-.07,.45);c.moveTo(.05,.05);c.lineTo(.07,.45);c.stroke();c.strokeStyle='#e2574c';c.lineWidth=.17;c.beginPath();c.moveTo(0,-.2);c.lineTo(0,.02);c.stroke();c.lineWidth=.06;c.beginPath();c.moveTo(-.09,-.24);c.lineTo(-.17,.05);c.moveTo(.09,-.24);c.lineTo(.17,.05);c.stroke();c.fillStyle='#e8b48c';c.beginPath();c.arc(0,-.4,.085,0,tau);c.fill();c.fillStyle='#5a3a26';c.beginPath();c.arc(0,-.42,.09,Math.PI,tau);c.fill();}},
  {name:'bie',size:.015,text:'1,5 cm',low:.27,draw(c,time){const f=.1*Math.sin(time*40);c.fillStyle='#d8efff';c.strokeStyle='#8fb4c6';c.lineWidth=.01;for (const [x,a] of [[-.02,-.95],[.1,-.5]]) {c.save();c.translate(x,-.1);c.rotate(a+f);c.beginPath();c.ellipse(.17,0,.2,.075,0,0,tau);c.fill();c.stroke();c.restore();}c.fillStyle='#f2b51d';c.beginPath();c.ellipse(-.15,.03,.3,.17,.08,0,tau);c.fill();c.save();c.clip();c.fillStyle='#33261a';for (const x of [-.36,-.24,-.12]) c.fillRect(x,-.2,.055,.5);c.restore();c.fillStyle='#8a6320';c.beginPath();c.arc(.17,-.01,.14,0,tau);c.fill();c.fillStyle='#33261a';c.beginPath();c.arc(.37,.03,.105,0,tau);c.fill();c.strokeStyle='#33261a';c.lineWidth=.02;c.lineCap='round';c.beginPath();for (const x of [.05,.14,.22]) {c.moveTo(x,.1);c.lineTo(x+.03,.25);}c.moveTo(.42,-.05);c.lineTo(.49,-.16);c.stroke();}},
  {name:'hårstrå',size:8e-5,text:'0,08 mm',low:.3,draw(c){const g=c.createLinearGradient(-.5,0,.5,0);g.addColorStop(0,'#4d2f1a');g.addColorStop(.35,'#a8754a');g.addColorStop(1,'#3b2412');c.fillStyle=g;c.fillRect(-.5,-3,1,6);c.strokeStyle='#2c1a0c88';c.lineWidth=.018;for (let i=-12;i<13;i++) {c.beginPath();c.moveTo(-.5,i*.24);c.quadraticCurveTo(-.1,i*.24+.13,.08,i*.24+.02);c.quadraticCurveTo(.3,i*.24-.08,.5,i*.24+.07);c.stroke();}}},
  {name:'bakterie',size:2e-6,text:'0,002 mm',low:.24,draw(c,time){c.strokeStyle='#5fa776';c.lineWidth=.018;c.lineCap='round';for (const y of [-.08,.02,.12]) {c.beginPath();for (let i=0;i<=14;i++) c[i?'lineTo':'moveTo'](-.42-i*.035,y+Math.sin(i*.8+time*5+y*20)*.035);c.stroke();}const g=c.createLinearGradient(0,-.2,0,.22);g.addColorStop(0,'#a9e2b4');g.addColorStop(1,'#3c8a58');c.fillStyle=g;c.beginPath();c.roundRect(-.5,-.2,1,.42,.21);c.fill();c.strokeStyle='#2b6a42';c.lineWidth=.02;c.stroke();c.strokeStyle='#e8ffec';c.lineWidth=.022;c.beginPath();for (let i=0;i<=200;i++) c[i?'lineTo':'moveTo'](-.27+i*.0027,.01+Math.sin(i*.22)*.075);c.stroke();}},
  {name:'virus',size:1e-7,text:'100 nanometer',low:.5,draw(c){c.strokeStyle='#c94f6a';c.lineWidth=.022;for (let i=0;i<20;i++) {const a=i/20*tau;c.beginPath();c.moveTo(Math.cos(a)*.34,Math.sin(a)*.34);c.lineTo(Math.cos(a)*.45,Math.sin(a)*.45);c.stroke();c.fillStyle='#e8718a';c.beginPath();c.arc(Math.cos(a)*.465,Math.sin(a)*.465,.036,0,tau);c.fill();}ball(c,0,0,.36,'#b3bfd6','#4f6087');for (let i=0;i<9;i++) {const a=i*2.4,r=.09*Math.sqrt(i);c.fillStyle='#e8718a';c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,.028,0,tau);c.fill();}}},
  {name:'atom',size:2e-10,text:'0,2 nanometer',low:.36,draw(c){const g=c.createRadialGradient(0,0,0,0,0,.5);g.addColorStop(0,'#9fdcffcc');g.addColorStop(.45,'#5aa9e680');g.addColorStop(1,'#5aa9e600');c.fillStyle=g;c.beginPath();c.arc(0,0,.5,0,tau);c.fill();c.strokeStyle='#bfe6ff77';c.lineWidth=.007;c.beginPath();c.arc(0,0,.42,0,tau);c.stroke();c.fillStyle='#ffd8b8';c.beginPath();c.arc(0,0,.006,0,tau);c.fill();}},
  {name:'atomkjerne',size:1e-14,text:'0,000 01 nanometer',low:.5,draw(c){const list=[];for (let i=0;i<34;i++) {const y=1-(i+.5)/17,a=i*2.4,r=Math.sqrt(1-y*y);list.push([Math.cos(a)*r*.36,y*.36,Math.sin(a)*r]);}list.sort((a,b)=>a[2]-b[2]).forEach(([x,y],i)=>ball(c,x,y,.135,i%2?'#ffd0ab':'#cbe7ff',i%2?'#c4551b':'#1f6fae'));}}
];
const waveColor=length=>{const b=bandAt(length);if (b.id!=='synlig') return b.color;const u=clamp((length-380e-9)/400e-9)*(rainbow.length-1);return rainbow[Math.round(u)];};
export const sizeChapter={id:'storrelse',nav:'Bølgelengden',title:'Så lange er bølgene',mount(ctx) {
  const {stage}=ctx,quests=[
    ['Finn en bølge som er like lang som en <strong>bie</strong>.',.015,'Dette er <strong>mikrobølger</strong>. De finnes i mikrobølgeovnen, i mobilen og i trådløse nett.'],
    ['Finn en bølge som er like lang som et <strong>atom</strong>.',2e-10,'Dette er <strong>røntgenstråling</strong>. Så korte bølger slipper lett gjennom kroppen.'],
    ['Finn bølgene øyet kan se.',null,'<strong>Synlig lys</strong> er bare en smal stripe. Bølgene er kortere enn en bakterie, men lengre enn et virus.']
  ];
  let value=.125,shown=.125,step=0,held=0,task,drag=null,phase=0;
  ctx.describe('En bølge og en ting som er omtrent like stor. Under er det en skala fra lange radiobølger til kort gammastråling.');
  ctx.say('<p>Elektromagnetiske bølger kan være lange som en fotballbane eller kortere enn et atom. Dra for å zoome innover.</p>');
  const input=ctx.controls(slider('zoom','Bølgelengde, fra lang til kort',{min:0,max:1000,value:value*1000})).querySelector('input');
  input.addEventListener('input',()=>set(input.value/1000));
  task=ctx.task(quests[0][0]);
  ctx.lesson('<p>Fra lange til korte bølger: radiobølger, mikrobølger, infrarød stråling, synlig lys, ultrafiolett stråling, røntgenstråling og gammastråling.</p><p>Hele rekka heter <strong>det elektromagnetiske spekteret</strong>. Kort bølgelengde betyr høy frekvens.</p>');
  function set(v) {value=clamp(v);input.value=value*1000;const length=lengthAt(value),near=things.reduce((a,b)=>Math.abs(Math.log(b.size/length))<Math.abs(Math.log(a.size/length))?b:a);input.setAttribute('aria-valuetext',`${bandAt(length).name}, omtrent så lang som ${near.name==='atomkjerne'?'en atomkjerne':near.name}`);held=0;stage.wake();}
  function reached() {
    held=0;const [,,right]=quests[step++];task.complete(right);
    if (step<3) {ctx.clear('text','learn');task=ctx.task(quests[step][0],{slot:'extra'});if (step>1) ctx.clear('task');}
    else {ctx.clear('task');ctx.reveal();ctx.finish();}
  }
  set(value);
  return {
    pointer:{down(x,y,id){drag=[id,x,value,y>stage.height*.8];if (drag[3]) this.move(x,y,id);stage.canvas.dataset.hold='';},move(x,y,id){if (drag?.[0]!==id) return;const {width:w}=stage;set(drag[3]?(x-24)/(w-48):drag[2]+(drag[1]-x)/w*.32);},up(){drag=null;delete stage.canvas.dataset.hold;},cancel(){drag=null;},wheel(event){set(value+Math.sign(event.deltaY)*.008);return true;}},
    key(event){const d={ArrowRight:.006,ArrowLeft:-.006,ArrowUp:-.006,ArrowDown:.006}[event.key];if (d) set(value+d);return Boolean(d);},
    step(dt) {
      phase+=dt*2.2;shown+=(value-shown)*Math.min(1,dt*(stage.reduced?99:8));if (step>2) return;const length=lengthAt(value),goal=quests[step][1],ok=goal?Math.abs(Math.log10(length/goal))<.21:length>380e-9&&length<780e-9;held=ok&&Math.abs(value-shown)<.002?held+dt:0;if (held>(stage.reduced?.25:.75)) reached();
    },
    draw(c,w,h) {
      backdrop(c,w,h,'#1f4460');const length=lengthAt(shown),W=Math.min(w*.56,h*.58),cx=w/2,cy=h*.545,b=bandAt(length),color=waveColor(length);
      for (const t of things) {
        const r=t.size/length,alpha=smooth(.035,.12,r)*(1-smooth(1.9,t.name==='atom'?90:3.7,r));if (alpha<=0) continue;
        c.save();c.globalAlpha=alpha;c.translate(cx,cy);c.beginPath();c.rect(-w/2,-h*.29,w,h*.545);c.clip();c.scale(r*W,r*W);t.draw(c,stage.reduced?0:stage.time);c.restore();
        if (r<2.2&&r>.09) {const ly=clamp(cy+Math.max(.06,r*t.low)*W+18,cy+30,h*.8-26);label(c,t.name,cx,ly,{size:16,alpha:alpha*(1-smooth(1.5,2.2,r))});label(c,t.text,cx,ly+19,{size:13.5,alpha:alpha*(1-smooth(1.5,2.2,r)),color:'#c9dce6'});}
      }
      const y=h*.165,A=h*.06;for (const [lw,a] of [[11,.2],[4,1]]) {c.save();c.globalAlpha=a;c.strokeStyle=color;c.lineWidth=lw;c.lineCap='round';c.beginPath();for (let x=0;x<=w+3;x+=3) c[x?'lineTo':'moveTo'](x,y-A*Math.cos((x-cx+W/2)/W*tau));c.stroke();c.restore();}
      span(c,cx-W/2,y-A-13,cx+W/2,y-A-13,'#0b3a55');c.strokeStyle='#ffffff40';c.lineWidth=1.4;c.setLineDash([4,6]);for (const d of [-1,1]) {c.beginPath();c.moveTo(cx+d*W/2,y-A-4);c.lineTo(cx+d*W/2,h*.79);c.stroke();}c.setLineDash([]);
      label(c,b.name,cx,h*.845,{size:clamp(w*.034,17,22),weight:760,color:b.id==='synlig'?'#fff':color});
      spectrumStrip(c,24,h*.9,w-48,13,{active:b.id});const mx=24+shown*(w-48);c.fillStyle='#fff';c.strokeStyle='#0a1b27';c.lineWidth=2.4;c.beginPath();c.arc(mx,h*.9+6.5,10,0,tau);c.fill();c.stroke();
    }
  };
}};

// ---------- The speed of light ----------
const toMoon=1.282,toSun=499;
export const speedChapter={id:'lysfart',nav:'Lysfarten',title:'Alle går like fort',mount(ctx) {
  const {stage}=ctx,random=seeded(31),stars=Array.from({length:110},()=>[random(),random(),random()]);let run=-1,sent=0,mode='race',step=0,task,sun=0,dark=0;
  const colors=['#8fc3e6','#fff3b0','#c6e05a'],names=['radio','lys','gamma'];
  ctx.describe('Jorda til venstre og månen til høyre. Avstanden er tegnet i riktig målestokk.');
  ctx.say('<p>Det er 384&nbsp;400&nbsp;km til månen. Bildet viser avstanden i riktig målestokk. Tida går som i virkeligheten.</p>');
  const button=(id,text)=>ctx.controls(`<div class="w2-row"><button type="button" class="w2-big" id="${id}">${text}</button></div>`).addEventListener('click',event=>{if (!event.target.closest('#'+id)||run>=0) return;run=0;sent=0;dark=0;stage.wake();});
  const seenFirst=text=>()=>sent?text:'Prøv først med knappen.';
  button('e2-send','Send signalene');
  task=ctx.task('Du sender en radiobølge, et lysglimt og gammastråling til månen. Hvilket signal kommer først fram?',{choices:['Radiobølgen','Lysglimtet','Gammastrålingen','De kommer samtidig'],correct:3,wrong:seenFirst('Send dem en gang til, og se på ankomsten.'),onRight(){
    task.complete('De kommer samtidig. Turen til månen tar 1,3&nbsp;sekunder.');ctx.clear('text');mode='talk';step=1;run=-1;sent=0;button('e2-talk','Si «Hallo!»');
    task=ctx.task('Du ringer en astronaut på månen. Hvor lenge må du vente på svar?',{slot:'extra',choices:['Det kommer med en gang','2,6 sekunder','1 minutt'],correct:1,wrong:seenFirst('Se på klokka når svaret kommer.'),onRight(){
      task.complete('Signalet må fram <strong>og</strong> tilbake. Det tar 2 · 1,3&nbsp;s = 2,6&nbsp;s.');ctx.clear('task');mode='sun';step=2;run=-1;sent=0;sun=0;button('e2-sun','Slukk sola');ctx.describe('Sola til venstre og jorda til høyre. Lys er på vei fra sola til jorda.');
      ctx.clear('extra');ctx.task('Signalet må fram <strong>og</strong> tilbake. Det tar 2 · 1,3&nbsp;s = 2,6&nbsp;s.').complete();
      task=ctx.task('Tenk deg at sola slukker. Hvor lenge er det lyst på jorda?',{slot:'extra',choices:['Det blir mørkt med en gang','Litt over 8 minutter','Et helt døgn'],correct:1,wrong:seenFirst('Se når det siste lyset når jorda.'),onRight(){
        task.complete('Det siste lyset bruker 8&nbsp;minutter og 19&nbsp;sekunder på 150&nbsp;millioner&nbsp;km.');ctx.clear('task');
        ctx.explain('<p>I tomt rom går alle elektromagnetiske bølger like fort. <strong>Lysfarten</strong> er 300&nbsp;000&nbsp;km på ett sekund. Ingenting går fortere.</p>');ctx.finish();
      }});stage.wake();
    }});stage.wake();
  }});
  const total=()=>mode==='race'?toMoon:mode==='talk'?2*toMoon:toSun/60;
  return {
    key(event){if (event.key!==' '||run>=0) return false;run=0;sent=0;dark=0;return true;},
    step(dt) {if (run>=0) {run+=dt;if (run>=total()) {run=-1;sent=1;}}dark=mode==='sun'&&sent?Math.min(1,dark+dt*2):0;},
    draw(c,w,h) {
      c.fillStyle='#050b16';c.fillRect(0,0,w,h);for (const [x,y,q] of stars) {c.fillStyle=`rgba(255,255,255,${.15+.5*q*q})`;c.fillRect(x*w,y*h,1+q,1+q);}
      const y=h*.5,u=run>=0?run/total():sent?1:0;
      if (mode!=='sun') {
        const x0=Math.max(w*.13,78),x1=w*.88,d=x1-x0,R=d/60.3,r=d/221;
        c.strokeStyle='#ffffff2e';c.setLineDash([3,7]);c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();c.setLineDash([]);
        glow(c,x0,y,R*4,'#62b6ff',.55);ball(c,x0,y,Math.max(R,6),'#8fd0ff','#1b5fa8');c.fillStyle='#5fb36a';c.beginPath();c.arc(x0-R*.2,y-R*.15,R*.38,0,tau);c.arc(x0+R*.3,y+R*.4,R*.28,0,tau);c.fill();ball(c,x1,y,Math.max(r,2.6),'#f4f4f0','#9a9a94');
        label(c,'jorda',x0,y+R+24,{size:15});label(c,'månen',x1,y+R+24,{size:15});span(c,x0,h*.79,x1,h*.79,'#12384d');label(c,'384 400 km',(x0+x1)/2,h*.79+20,{size:15});
        // A short stretch of each wave. The three waves differ in length, not in speed.
        const packet=(x,yy,color,n,dir=1)=>{c.strokeStyle=color;c.lineWidth=3;c.lineCap='round';c.beginPath();for (let i=0;i<=48;i++) {const q=i/48,px=x-dir*q*46;c[i?'lineTo':'moveTo'](px,yy-Math.sin(q*n*tau)*9*Math.sin(Math.PI*q));}c.stroke();glow(c,x,yy,17,color,.9);};
        if (mode==='race') for (let i=0;i<3;i++) {const yy=y+(i-1)*h*.13;label(c,names[i],x0-R-13,yy+(i===1?0:0),{size:14.5,align:'right',color:colors[i]});if (run>=0||sent) packet(lerp(x0,x1,u),yy,colors[i],[1.5,4,9][i]);}
        else if (run>=0||sent) {const out=u<.5,x=out?lerp(x0,x1,u*2):lerp(x1,x0,u*2-1);packet(x,y-h*.09,out?colors[0]:'#ffb3c1',3,out?1:-1);const bubble=(x,text,on)=>{if (!on) return;c.font='700 16px Inter,system-ui,sans-serif';const bw=c.measureText(text).width+26,bx=clamp(x-bw/2,8,w-bw-8);c.fillStyle='#fff';c.beginPath();c.roundRect(bx,h*.17,bw,36,11);c.fill();c.beginPath();c.moveTo(x-8,h*.17+34);c.lineTo(x,h*.17+49);c.lineTo(x+8,h*.17+34);c.fill();label(c,text,bx+bw/2,h*.17+19,{size:16,halo:false,color:'#14323f'});};bubble(x0+20,'Hallo!',true);bubble(x1-14,'Hei, jorda!',u>.5);}
        const s=run>=0?run:sent?total():0;label(c,num(s,1)+' s',w/2,h*.1,{size:26,weight:780,color:sent?'#ffe08a':'#fff'});
      } else {
        const x0=w*.02,x1=w*.86,R=h*.27,edge=run>=0||sent?lerp(x0+R*.75,x1,u):0,off=run>=0||sent;
        // Light is on its way all the time. When the sun goes out, the last light still has to travel.
        const a=Math.max(off?edge:x0,x0);if (a<x1-2) {const beam=c.createLinearGradient(x0,0,x1,0);beam.addColorStop(0,'#ffe27a');beam.addColorStop(1,'#ffe9a0');c.save();c.globalAlpha=.32;c.fillStyle=beam;c.beginPath();c.moveTo(a,y-lerp(R*.8,12,clamp((a-x0)/(x1-x0))));c.lineTo(x1,y-12);c.lineTo(x1,y+12);c.lineTo(a,y+lerp(R*.8,12,clamp((a-x0)/(x1-x0))));c.fill();c.globalAlpha=.85;c.strokeStyle='#fff0b8';c.lineWidth=2.4;for (let i=0;i<9;i++) {const q=((stage.reduced?.3:stage.time*.12)+i/9)%1,x=lerp(x0,x1,q);if (x<a+8) continue;const v=(i%3-1)*lerp(R*.42,5,q);c.beginPath();c.moveTo(x-18,y+v);c.lineTo(x,y+v);c.stroke();}c.restore();}
        if (off) {ball(c,x0,y,R,'#5a4a44','#241c1b');} else {glow(c,x0,y,R*1.9,'#ffb92e',.9);ball(c,x0,y,R,'#fff6c9','#f7a51c');}
        const lit=1-dark;if (lit>.02) glow(c,x1,y,34,'#7cc4ff',.7*lit);ball(c,x1,y,13,'#8fd0ff','#1b5fa8');c.fillStyle='#5fb36a';c.beginPath();c.arc(x1-4,y-2,5,0,tau);c.fill();if (dark>0) {c.fillStyle=`rgba(3,7,15,${.8*dark})`;c.beginPath();c.arc(x1,y,13.6,0,tau);c.fill();}
        label(c,'sola',Math.max(30,x0+R*.45),y+R+20,{size:15});label(c,'jorda',x1,y+36,{size:15});if (dark>.5) label(c,'mørkt',x1,y-30,{size:15,color:'#ffe08a'});span(c,x0+R*.2,h*.89,x1,h*.89,'#12384d');label(c,'150 millioner km',(x0+x1)/2+20,h*.89+18,{size:15});
        const seconds=Math.round(u*toSun),text=`${Math.floor(seconds/60)} min ${String(seconds%60).padStart(2,'0')} s`;if (off) {label(c,text,w*.55,h*.12,{size:26,weight:780,color:sent?'#ffe08a':'#fff'});label(c,'60 ganger raskere enn i virkeligheten',w*.55,h*.12+25,{size:13,color:'#c2d3dd'});}
      }
    }
  };
}};
