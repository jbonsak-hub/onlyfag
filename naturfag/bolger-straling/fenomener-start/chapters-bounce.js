import {glow,label,clamp,lerp,smooth,seeded} from '../nucleon-engine.js?v=20261230-bf1';
import {tau,num,Tone,slider} from '../bolger-start/wave-kit.js?v=20261230-bf1';
import {soundSpeed} from '../phenomena-kit.js?v=20261230-bf1';
import {line,hintRing,beam,arrowHead,angleMark,sun} from './parts.js?v=20261230-bf1';

// ---------- An echo, and echoes used at sea ----------
export const cliff=510,waterSound=1500;
// The sea bed in metres below the surface, with a round hill and a wreck.
export const hill=128;
export const seaBed=(x,wreck)=>{
  const ground=at=>80+7*Math.sin(at/47)+4*Math.sin(at/19+1),u=x-wreck,flat=smooth(44,27,Math.abs(u));
  const ship=Math.abs(u)>26?0:u<-13?8:u<5?17:u<17?9:9+(u-17)*.45;
  return lerp(ground(x),ground(wreck),flat)-17*Math.exp(-(((x-hill)/19)**2))-ship;
};
export const echoTime=depth=>2*depth/waterSound;
const seaWide=400,bins=200,west=36,east=364;

export const echoChapter={id:'ekko',nav:'Ekko',title:'Rop mot fjellet',mount(ctx) {
  const {stage}=ctx,cross=cliff/soundSpeed,voice=new Tone(),random=seeded(21),wreck=[232,286,334][Math.floor(Math.random()*3)];
  const stars=Array.from({length:26},()=>[random(),random(),random()]),grit=Array.from({length:260},()=>[random(),random()]);
  let t=-1,heard=false,loud=false,sea=0,mode=0,boat=west,goal=west,held=null,still=0,since=0,moved=false,found=0,task;
  const seen=new Float32Array(bins),pings=[];
  ctx.describe('Du sitter i en båt på et vann. Rett fram er det en høy fjellvegg.');
  ctx.say('<p>Rop mot fjellet, og fjellet svarer. Lyden går 340 meter i sekundet.</p>');
  const box=ctx.controls('<div class="w2-row"><button type="button" class="w2-big" id="f2-shout">Rop!</button><button type="button" id="f2-sound" aria-pressed="false">Med lyd</button></div>');
  box.addEventListener('click',event=>{
    if (event.target.closest('#f2-shout')) shout();
    const b=event.target.closest('#f2-sound');if (b) {loud=!loud;b.setAttribute('aria-pressed',String(loud));if (loud) voice.open()?.resume?.();}
  });
  task=ctx.task('Rop, og ta tida til ekkoet kommer.');
  function call(delay,level) {
    const audio=voice.open();if (!audio) return;
    const now=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain(),f=audio.createBiquadFilter();
    o.type='sawtooth';f.type='bandpass';f.frequency.value=900;f.Q.value=.9;o.frequency.setValueAtTime(300,now);o.frequency.linearRampToValueAtTime(420,now+.12);o.frequency.linearRampToValueAtTime(330,now+.42);
    g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(level,now+.05);g.gain.setValueAtTime(level,now+.3);g.gain.linearRampToValueAtTime(0,now+.45);o.connect(f).connect(g).connect(audio.destination);o.start(now);o.stop(now+.5);
  }
  function shout() {
    if (mode||t>=0&&t<2*cross) return;
    t=0;if (loud) {call(0,.12);call(2*cross,.035);}stage.wake();
  }
  function ask() {
    heard=true;
    task=ctx.task('Ekkoet kom etter 3 sekunder. Hvor langt er det til fjellet?',{choices:['1020 meter','510 meter','113 meter'],correct:1,
      wrong:i=>i?'Lyden går 340 meter hvert sekund. Hvor langt går den på 3 sekunder?':'Så langt gikk lyden til sammen, både fram og tilbake.',
      onRight(){
        task.complete('Lyden gikk 1020 meter fram og tilbake. Halvparten er 510 meter.');ctx.clear('text');
        ctx.explain('<p>Når en bølge treffer noe og blir sendt tilbake, heter det <strong>refleksjon</strong>. Et ekko er reflektert lyd.</p>');
        ctx.controls('<div class="w2-row"><button type="button" id="f2-sea">Let etter et vrak med ekko</button></div>').addEventListener('click',event=>{if (event.target.closest('#f2-sea')) dive();});
      }});
  }
  function dive() {
    mode=1;ctx.heading('Let med ekko under vann');ctx.clear('task','learn');stage.canvas.dataset.grab='';
    ctx.describe('En båt på havet sett fra siden. Havbunnen er skjult i mørket. Båten sender lyd ned i vannet og måler tida til ekkoet kommer.');
    ctx.say('<p>Ekkoloddet sender lyd ned i vannet og måler tida til ekkoet kommer. I vann går lyden 1500 meter i sekundet.</p>');
    const input=ctx.controls(slider('boat','Kjør båten',{min:west,max:east,value:west})).querySelector('input');
    input.addEventListener('input',()=>{goal=Number(input.value);moved=true;stage.wake();});sail.input=input;
    task=ctx.task('Det ligger et vrak på bunnen. Finn det, og stopp båten rett over.',{slot:'extra'});stage.wake();
  }
  const sail=x=>{goal=clamp(x,west,east);moved=true;if (sail.input) sail.input.value=goal;stage.wake();};
  function wreckFound() {
    found=.001;task.complete('Over vraket kom ekkoet raskere tilbake, fordi lyden hadde kortere vei.');ctx.clear('text');
    ctx.explain('<p>Flaggermus og delfiner finner mat med ekko. På sykehuset lager ekko av <strong>ultralyd</strong> bilder av fosteret i magen.</p>');ctx.finish();
  }
  const lake=(c,w,h)=>{
    const s=Math.min(w/640,h/430),y=h*.76,bx=w*.15,cx=w*.87,D=cx-bx-20*s,mx=bx+20*s,my=y-39*s;
    const sky=c.createLinearGradient(0,0,0,y);sky.addColorStop(0,'#274b7c');sky.addColorStop(.6,'#7f9cc4');sky.addColorStop(1,'#f3cfae');c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.fillStyle='#fff';for (const [a,b,k] of stars) {c.globalAlpha=.2+.5*k;c.fillRect(a*w,b*h*.25,1.6,1.6);}c.globalAlpha=1;
    for (const [color,base,wave,p] of [['#8094b5',.2,.07,2.2],['#5c7698',.11,.05,3.9]]) {c.fillStyle=color;c.beginPath();c.moveTo(0,y);for (let x=0;x<=w;x+=6) c.lineTo(x,y-h*(base+wave*Math.sin(x/w*p*4+p)+wave*.45*Math.sin(x/w*p*11)));c.lineTo(w,y);c.fill();}
    // The cliff.
    const top=h*.07,g=c.createLinearGradient(cx,0,w,0);g.addColorStop(0,'#8b8f98');g.addColorStop(.25,'#6a6f7b');g.addColorStop(1,'#454a57');c.fillStyle=g;c.beginPath();c.moveTo(cx+3*s,y);c.lineTo(cx-1*s,h*.55);c.lineTo(cx+5*s,h*.33);c.lineTo(cx+1*s,h*.2);c.lineTo(cx+14*s,top);c.lineTo(w,top-9*s);c.lineTo(w,y);c.fill();
    c.strokeStyle='#2f343f66';c.lineWidth=2;for (const [a,b,d,e] of [[8,.2,22,.36],[10,.4,26,.52],[9,.58,20,.72],[40,.16,52,.4],[36,.5,58,.68]]) {line(c,[cx+a*s,h*b],[cx+(a+d)/2*s+5*s,h*(b+e)/2],[cx+d*s,h*e]);c.stroke();}
    c.fillStyle='#4e7a56';c.beginPath();c.moveTo(cx+10*s,top+3*s);for (let x=cx+10*s;x<=w+10;x+=9*s) c.lineTo(x,top-(9+5*Math.sin(x*.4))*s);c.lineTo(w+10,top+6*s);c.fill();
    const water=c.createLinearGradient(0,y,0,h);water.addColorStop(0,'#c99f92');water.addColorStop(.18,'#5d7fa5');water.addColorStop(1,'#16324f');c.fillStyle=water;c.fillRect(0,y,w,h-y);
    c.fillStyle='#39404d66';c.fillRect(cx,y,w-cx,h-y);c.strokeStyle='#ffffff2a';c.lineWidth=1.4;for (let i=0;i<9;i++) {const yy=y+(i+.7)*(h-y)/9,o=12*Math.sin(stage.time*.8+i*2);line(c,[w*((i*.37)%.8)+o,yy],[w*((i*.37)%.8)+o+(26+i*9)*s,yy]);c.stroke();}
    // Sound goes out, meets the cliff and turns back.
    c.save();c.beginPath();c.rect(0,0,cx+2*s,y);c.clip();
    if (t>=0) for (let k=0;k<4;k++) {
      const r=(t-k*.085)/cross*D;if (r<=0) continue;
      const fade=1-.45*Math.min(1,r/D/2);c.lineWidth=(4.4-k*.55)*Math.max(.8,s);
      if (r<D*1.35) {c.strokeStyle='#fff3b8';c.globalAlpha=fade*(1-k*.18)*clamp((1.35-r/D)*3);c.beginPath();c.arc(mx,my,r,-.95,.55);c.stroke();}
      if (r>D) {c.strokeStyle='#ffb27a';c.globalAlpha=fade*(1-k*.18)*clamp((2.12-r/D)*3);c.beginPath();c.arc(mx+2*D,my,r,Math.PI-.42,Math.PI+.42);c.stroke();}
    }
    c.restore();
    // Boat and person.
    const bob=1.6*s*Math.sin(stage.time*1.4);c.save();c.translate(bx,y+bob);c.rotate(.012*Math.sin(stage.time*1.1));c.scale(s,s);c.lineCap=c.lineJoin='round';
    c.fillStyle='#142c4466';c.beginPath();c.ellipse(0,9,58,6,0,0,tau);c.fill();c.strokeStyle='#2f4c74';c.lineWidth=11;line(c,[-8,-8],[8,-9],[11,1]);c.stroke();
    c.strokeStyle='#d9503f';c.lineWidth=19;line(c,[-8,-13],[-5,-29]);c.stroke();c.strokeStyle='#c1442f';c.lineWidth=7;const up=t>=0&&t<.7;line(c,[-3,-30],up?[9,-24]:[4,-17],up?[14,-37]:[13,-12]);c.stroke();line(c,[-9,-30],up?[-2,-22]:[-4,-18],up?[12,-35]:[9,-11]);c.stroke();
    c.fillStyle='#e8b48c';c.beginPath();c.arc(1,-46,11.5,0,tau);c.fill();c.fillStyle='#3b2a22';c.beginPath();c.arc(-.5,-48.5,11.8,Math.PI*.8,Math.PI*1.92);c.closePath();c.fill();c.fillStyle='#221c1a';c.beginPath();c.arc(6.5,-46.5,1.4,0,tau);c.fill();if (up) {c.fillStyle='#7c2f2a';c.beginPath();c.ellipse(9.5,-40.5,2.6,3.4,0,0,tau);c.fill();}
    c.fillStyle='#8a5a34';c.beginPath();c.moveTo(-54,-13);c.quadraticCurveTo(0,-1,58,-19);c.quadraticCurveTo(44,10,26,11);c.lineTo(-38,11);c.quadraticCurveTo(-50,7,-54,-13);c.fill();c.strokeStyle='#c88d58';c.lineWidth=3;c.beginPath();c.moveTo(-54,-13);c.quadraticCurveTo(0,-1,58,-19);c.stroke();c.restore();
    if (t<0) hintRing(c,stage,mx,my,15*s);
    if (t>=0&&t<.85) label(c,'Hei!',mx+10*s,my-30*s,{size:Math.max(17,24*s),weight:800,alpha:clamp((.85-t)*4)});
    const back=t-2*cross;if (back>-.08&&back<1.6) label(c,'hei!',mx+24*s,my-28*s,{size:Math.max(15,19*s),weight:750,color:'#ffcfa6',alpha:clamp((1.6-back)*3)});
    const shown=clamp(t,0,2*cross);label(c,`${num(shown,1)} s`,w*.5,Math.max(34,h*.13),{size:clamp(w*.052,28,44),weight:780,color:heard||t>=0?'#fff':'#ffffffb0'});
  };
  const ocean=(c,w,h)=>{
    const top=h*.22,k=(h*.985-top)/100,X=x=>x/seaWide*w,Y=d=>top+d*k,s=Math.min(w/640,h/430);
    const sky=c.createLinearGradient(0,0,0,top);sky.addColorStop(0,'#5d93bf');sky.addColorStop(1,'#d6e8ea');c.fillStyle=sky;c.fillRect(0,0,w,top+4);
    const deep=c.createLinearGradient(0,top,0,h);deep.addColorStop(0,'#1f6b8c');deep.addColorStop(.3,'#0d3b55');deep.addColorStop(1,'#04131f');c.fillStyle=deep;c.fillRect(0,top,w,h-top);
    // Only the parts that have been measured are drawn.
    const wide=w/bins;for (let i=0;i<bins;i++) {
      if (!seen[i]) continue;const y=Y(seaBed((i+.5)/bins*seaWide,wreck)),a=clamp(seen[i]*3),left=i*wide-.4,right=left+wide+.8,yl=Y(seaBed(i/bins*seaWide,wreck)),yr=Y(seaBed((i+1)/bins*seaWide,wreck));
      const g=c.createLinearGradient(0,y,0,y+70*s);g.addColorStop(0,'#e2c98c');g.addColorStop(.16,'#a98d5a');g.addColorStop(1,'#3d3626');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.moveTo(left,yl);c.lineTo(right,yr);c.lineTo(right,h);c.lineTo(left,h);c.fill();c.fillStyle='#fff3c4';c.beginPath();c.moveTo(left,yl-1);c.lineTo(right,yr-1);c.lineTo(right,yr+1.6);c.lineTo(left,yl+1.6);c.fill();
    }
    c.globalAlpha=1;
    if (found) {
      const a=clamp(found*1.4),base=Y(seaBed(wreck,wreck)+17),m=w/seaWide,H=k;c.save();c.globalAlpha=a;c.translate(X(wreck),base+1);
      c.fillStyle='#5a3a35';c.beginPath();c.moveTo(-26*m,-8*H);c.lineTo(17*m,-8*H);c.lineTo(26*m,-13*H);c.lineTo(21*m,3*H);c.lineTo(-22*m,3*H);c.fill();c.fillStyle='#8c4f3e';c.fillRect(-25*m,-4*H,46*m,2.4*H);
      c.fillStyle='#93a3a2';c.fillRect(-13*m,-17*H,18*m,9*H);c.fillStyle='#6b7a7c';c.fillRect(-8*m,-17*H,4*m,-5*H);c.fillStyle='#122430';for (let i=0;i<4;i++) c.fillRect((-11.4+i*4.2)*m,-15*H,2.4*m,2.6*H);c.fillStyle='#4f8b6a';for (let i=0;i<7;i++) {c.beginPath();c.arc((-22+i*7.2)*m,-7.6*H,(1.2+i%3*.5)*m,0,tau);c.fill();}c.restore();
    }
    for (const p of pings) {
      const depth=seaBed(p.x,wreck),u=p.t/.36,x=X(p.x);for (let i=0;i<3;i++) {const v=u-i*.09;if (v<=0||v>=2) continue;const down=v<1,d=(down?v:2-v)*depth;c.globalAlpha=(1-i*.28)*.85;c.strokeStyle=down?'#9fe8ff':'#ffd27a';c.lineWidth=2.4;c.beginPath();const r=(6+d*.22)*k;if (down) c.arc(x,Y(d)-r,r,Math.PI*.5-.55,Math.PI*.5+.55);else c.arc(x,Y(d)+r,r,-Math.PI*.5-.45,-Math.PI*.5+.45);c.stroke();}
    }
    c.globalAlpha=1;c.strokeStyle='#d7f1f3';c.lineWidth=2.4;c.beginPath();for (let x=0;x<=w;x+=6) c[x?'lineTo':'moveTo'](x,top+1.8*Math.sin(x*.05+stage.time*1.6));c.stroke();
    const bx=X(boat),way=Math.abs(goal-boat)>1?Math.sign(goal-boat):0;c.save();c.translate(bx,top+1.2*Math.sin(stage.time*1.6));c.rotate(-way*.03);c.scale(s*1.1,s*1.1);c.fillStyle='#1c3d55';c.beginPath();c.moveTo(-42,-8);c.lineTo(46,-12);c.lineTo(34,10);c.lineTo(-36,10);c.fill();c.fillStyle='#e4574a';c.fillRect(-38,2,76,3.4);c.fillStyle='#f5f8f8';c.beginPath();c.moveTo(-20,-9);c.lineTo(-20,-31);c.lineTo(8,-31);c.lineTo(17,-10);c.fill();c.fillStyle='#5ba4c4';c.fillRect(-15,-26,9,9);c.beginPath();c.moveTo(-2,-26);c.lineTo(6,-26);c.lineTo(10.5,-17);c.lineTo(-2,-17);c.fill();c.strokeStyle='#33505f';c.lineWidth=2.4;line(c,[-10,-31],[-10,-46]);c.stroke();c.fillStyle='#ffd27a';c.fillRect(-5,9,10,4);c.restore();
    if (!moved) hintRing(c,stage,bx,top-8*s,24*s);
    const i=clamp(Math.floor(boat/seaWide*bins),0,bins-1);if (seen[i]) label(c,`Ekko etter ${num(echoTime(seaBed(boat,wreck)),3)} s`,clamp(bx,92,w-92),h*.055,{size:clamp(w*.024,14.5,18),weight:720});
  };
  return {
    leave(){voice.close();},
    pointer:{down(x,y,id){if (!mode) {const {width:w,height:h}=stage;if (x<w*.4&&y>h*.4) shout();return;}held=id;sail(x/stage.width*seaWide);},move(x,y,id){if (id===held) sail(x/stage.width*seaWide);},up(){held=null;},cancel(){held=null;}},
    key(event){if (!mode) {if (event.key===' '||event.key==='Enter') {shout();return true;}return false;}const d={ArrowLeft:-6,ArrowRight:6}[event.key];if (d) sail(goal+d);return Boolean(d);},
    step(dt) {
      if (t>=0) {t+=dt;if (t>=2*cross&&!heard) ask();}
      sea=clamp(sea+(mode?dt*(stage.reduced?99:1.6):0));if (!mode) return;
      if (found) found+=dt;
      const reach=Math.min(Math.abs(goal-boat),dt*(stage.reduced?600:125)),from=boat;boat+=Math.sign(goal-boat)*reach;still=reach<.05?still+dt:0;since+=dt;
      if (since>.13&&pings.length<9) {since=0;pings.push({x:boat,t:0});}
      for (const p of pings) p.t+=dt;while (pings[0]?.t>.8) pings.shift();
      const reachWest=Math.min(from,boat)-4,reachEast=Math.max(from,boat)+4,lo=reachWest<west?0:Math.floor(reachWest/seaWide*bins),hi=reachEast>east?bins-1:Math.floor(reachEast/seaWide*bins);for (let i=Math.max(0,lo);i<=Math.min(bins-1,hi);i++) seen[i]=seen[i]||.001;
      for (let i=0;i<bins;i++) if (seen[i]) seen[i]+=dt;
      if (found||!moved||held!==null||still<.9) return;
      const off=Math.abs(boat-wreck),known=Array.from({length:21},(_,i)=>seen[Math.round((wreck-20+i*2)/seaWide*bins)]).filter(Boolean).length;
      if (off<12&&known>10) wreckFound();else if (off<34) task.hint('Du er nær. Stopp der ekkoet kommer raskest.');else if (Math.abs(boat-hill)<24) task.hint('Dette er en rund haug. Et vrak har skarpe kanter.');else task.hint('');
    },
    draw(c,w,h) {if (sea<1) lake(c,w,h);if (sea>0) {c.save();c.globalAlpha=1;if (sea<1) {c.beginPath();c.rect(0,h*(1-smooth(0,1,sea)),w,h);c.clip();}ocean(c,w,h);c.restore();}}
  };
}};

// ---------- A mirror and a cat ----------
const deg=Math.PI/180,sunAngle=50;
// All angles are measured from straight up. The light comes in from the left.
export const reflected=tilt=>sunAngle+2*tilt;
const guesses=[4,16];
export const mirrorChapter={id:'speil',nav:'Speil',title:'Katten som jager lys',mount(ctx) {
  const {stage}=ctx;let tilt=22,wanted=22,step=0,at=0,from=0,jump=1,wait=0,held=null,moved=false,round=0,mark=72,open=1,cover=0,shownFor=0,tail=0,task,knob;
  ctx.describe('Et rom med et vindu til venstre. Sola treffer et speil på et bord og lager en lysflekk på veggen til høyre. En katt følger med på lysflekken.');
  ctx.say('<p>Sola skinner inn på et speil. Speilet lager en lysflekk på veggen, og katten vil fange den.</p>');
  const turn=v=>{wanted=clamp(v,-9,24);moved=true;if (knob) knob.value=24-wanted;stage.wake();},aim=v=>{mark=clamp(v,24,104);if (knob) knob.value=104-mark;moved=true;stage.wake();};
  knob=ctx.controls(slider('turn','Vri speilet',{min:0,max:33,step:.25,value:2})).querySelector('input');knob.addEventListener('input',()=>turn(24-Number(knob.value)));
  stage.canvas.dataset.grab='';task=ctx.task('Lokk katten helt opp på den øverste hylla.');
  function top() {
    step=1;task.complete('Du vred speilet litt, og lysflekken flyttet seg langt.');ctx.clear('text');
    ctx.controls('<div class="w2-row"><button type="button" id="f2-cloth">Legg en klut over speilet</button></div>').addEventListener('click',event=>{if (event.target.closest('#f2-cloth')) guess();});
  }
  function guess() {
    step=2;ctx.clear('task');wanted=guesses[round];cover=1;open=0;
    ctx.say('<p>Den stiplede linja står rett ut fra speilet. Den heter <strong>innfallsloddet</strong>, og vinklene måles fra den.</p>');
    const box=ctx.controls(slider('mark','Flytt merket',{min:0,max:80,step:.5,value:104-mark})+'<div class="w2-row"><button type="button" id="f2-open">Ta bort kluten</button></div>');knob=box.querySelector('input');knob.addEventListener('input',()=>aim(104-Number(knob.value)));
    box.querySelector('button').addEventListener('click',()=>{if (cover) {cover=0;shownFor=.001;stage.wake();}});
    task=ctx.task('Hvor kommer lysflekken når kluten er borte? Dra merket dit.');stage.wake();
  }
  const good=()=>Math.abs(mark-reflected(guesses[round]))<=4;
  function judged() {
    if (!good()) {task.hint(`Lysflekken kom ${mark>reflected(guesses[round])?'høyere':'lavere'}. Sammenlign de to vinklene, og prøv igjen.`);return;}
    if (round===0) {
      task.complete('Riktig!');task=ctx.task('Speilet blir vridd. Hvor kommer lysflekken nå?',{slot:'extra'});round=1;wanted=guesses[1];cover=1;shownFor=0;mark=58;aim(mark);
    } else {
      step=3;ctx.clear('text','task','controls','extra');
      ctx.explain('<p>Riktig! Lyset går ut fra speilet med den samme vinkelen som det kom inn. Dette er <strong>refleksjonsloven</strong>, og den gjelder for alle bølger.</p><p>Veggen reflekterer også lys. Den er ru, så lyset spretter i alle retninger. Derfor kan alle i rommet se lysflekken.</p>');ctx.finish();
    }
  }
  const place=()=>{const {width:w,height:h}=stage,s=Math.min(w/640,h/430);return {w,h,s,mx:w*.35,my:h*.72,wall:w*.93,ceil:h*.05,floor:h*.9,shelves:[h*.9,h*.665,h*.46,h*.265]};};
  // Where a ray from the mirror meets the wall or the ceiling.
  const land=angle=>{const p=place(),dx=p.wall-p.mx,y=p.my-dx/Math.tan(angle*deg);if (angle<89.9&&y<p.ceil) return [p.mx+(p.my-p.ceil)*Math.tan(angle*deg),p.ceil,'ceil'];return [p.wall,Math.min(y,p.floor),'wall'];};
  const level=()=>{const [,y,on]=land(reflected(tilt)),{shelves}=place();return on==='ceil'?-1:y<shelves[3]?3:y<shelves[2]?2:y<shelves[1]?1:0;};
  const pull=(x,y)=>{const p=place(),a=Math.atan2(x-p.mx,p.my-y)/deg;if (step===2) aim(a);else turn((clamp(a,20,110)-sunAngle)/2);};
  return {
    pointer:{down(x,y,id){const p=place();if (step===1||step===3||x<p.mx+10) return;held=id;pull(x,y);stage.canvas.dataset.hold='';},move(x,y,id){if (id===held) pull(x,y);},up(){held=null;delete stage.canvas.dataset.hold;},cancel(){held=null;}},
    key(event){const d={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[event.key];if (d&&step===0) turn(wanted+d*.6);else if (d&&step===2) aim(mark+d*1.5);return Boolean(d);},
    step(dt) {
      tilt+=(wanted-tilt)*(1-Math.exp(-dt*(held!==null?30:9)));tail+=dt;
      open=clamp(open+(cover?-1:1)*dt*2.6);if (jump<1) jump=Math.min(1,jump+dt*(stage.reduced?9:2.5));
      if (step===0) {
        const l=level();wait=l>=0&&l!==at&&jump>=1?wait+dt:0;
        if (wait>.22) {if (Math.abs(l-at)===1) {from=at;at=l;jump=0;wait=0;task.hint('');} else if (wait>.8&&moved) task.hint('Katten klarer bare én hylle om gangen. Flytt lyset litt saktere.');}
        if (at===3&&jump>=1) top();
      }
      if (shownFor&&!cover) {shownFor+=dt;if (shownFor>1.1&&shownFor<90) {shownFor=99;judged();}else if (shownFor>99+2.6&&step===2) {cover=1;shownFor=0;}}
    },
    draw(c,w,h) {
      const p=place(),{s,mx,my,wall,ceil,floor,shelves}=p;
      const back=c.createLinearGradient(0,0,w,0);back.addColorStop(0,'#5b6b86');back.addColorStop(1,'#3f4c66');c.fillStyle=back;c.fillRect(0,0,w,h);
      c.fillStyle='#ffffff0a';for (let x=0;x<wall;x+=38*s) c.fillRect(x,ceil,18*s,floor-ceil);
      c.fillStyle='#6f7c97';c.fillRect(wall,0,w-wall,h);c.fillStyle='#8792aa';c.fillRect(0,0,w,ceil);const wood=c.createLinearGradient(0,floor,0,h);wood.addColorStop(0,'#8d6748');wood.addColorStop(1,'#57402f');c.fillStyle=wood;c.fillRect(0,floor,w,h-floor);c.fillStyle='#d9dfe9';c.fillRect(0,floor-6*s,wall,6*s);
      // Window and sun.
      const wx=w*.02,wy=h*.11,ww=w*.2,wh=h*.36;c.fillStyle='#e9eef4';c.fillRect(wx-6*s,wy-6*s,ww+12*s,wh+12*s);const sky=c.createLinearGradient(0,wy,0,wy+wh);sky.addColorStop(0,'#58b0e8');sky.addColorStop(1,'#d3effb');c.fillStyle=sky;c.fillRect(wx,wy,ww,wh);
      const up=(my-wy-wh*.26)*Math.tan(sunAngle*deg),sx=Math.max(wx+ww*.32,mx-up),sy=my-(mx-sx)/Math.tan(sunAngle*deg);c.save();c.beginPath();c.rect(wx,wy,ww,wh);c.clip();sun(c,sx,sy,15*s);c.restore();c.fillStyle='#e9eef4';c.fillRect(wx+ww/2-2*s,wy,4*s,wh);c.fillRect(wx,wy+wh/2-2*s,ww,4*s);
      // Table.
      c.fillStyle='#a87950';c.beginPath();c.roundRect(mx-74*s,my+13*s,148*s,9*s,3);c.fill();c.fillStyle='#7c5638';c.fillRect(mx-62*s,my+22*s,8*s,floor-my-22*s);c.fillRect(mx+54*s,my+22*s,8*s,floor-my-22*s);
      // Shelves for the cat.
      const cx=wall-41*s;c.fillStyle='#4d3a2c';c.fillRect(wall-9*s,shelves[3],9*s,floor-shelves[3]);for (const y of shelves.slice(1)) {c.fillStyle='#d2b48a';c.beginPath();c.roundRect(wall-78*s,y,78*s,9*s,4);c.fill();c.fillStyle='#0003';c.fillRect(wall-76*s,y+7*s,76*s,3*s);}
      const lit=clamp(open*2-1),out=reflected(tilt),[lx,ly]=land(out);
      beam(c,[[sx,sy],[mx,my]],'#ffe89a',3.4*Math.max(.8,s),.95);
      if (lit>0) {beam(c,[[mx,my],[lx,ly]],'#ffe89a',3.4*Math.max(.8,s),.95*lit);glow(c,lx,ly,46*s,'#fff0b0',lit);c.fillStyle='#fffbe6';c.globalAlpha=lit;c.beginPath();c.ellipse(lx,ly,(ly<=ceil+1?17:5)*s,(ly<=ceil+1?5:17)*s,0,0,tau);c.fill();c.globalAlpha=1;}
      const n=tilt*deg;
      if (step>=2) {
        const R=clamp(h*.2,62,110);c.save();c.setLineDash([7,6]);c.strokeStyle='#fff';c.lineWidth=2.2;line(c,[mx,my],[mx+Math.sin(n)*R*1.45,my-Math.cos(n)*R*1.45]);c.stroke();c.restore();
        const into=sunAngle+tilt,mid=n-into*deg/2;angleMark(c,mx,my,R*.72,n-into*deg,n,'#8fe0ff');label(c,`${Math.round(into)}°`,mx+Math.sin(mid)*R*1.02,my-Math.cos(mid)*R*1.02,{size:15.5,color:'#bdeeff',weight:750});
        const show=step===3?out:mark,[ax,ay]=land(show),own=Math.round(show-tilt),half=n+(show-tilt)*deg/2;angleMark(c,mx,my,R*.6,n,show*deg,'#ffc07a');label(c,`${own}°`,mx+Math.sin(half)*R*.92,my-Math.cos(half)*R*.92,{size:15.5,color:'#ffd6a6',weight:750});
        if (step===2) {c.save();c.setLineDash([3,7]);c.strokeStyle='#ffc07a';c.lineWidth=2.6;line(c,[mx,my],[ax,ay]);c.stroke();c.restore();c.fillStyle='#ff9a3c';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(ax,ay,12*Math.max(.85,s),0,tau);c.fill();c.stroke();if (!moved||held===null&&cover&&!shownFor&&mark===72) hintRing(c,stage,ax,ay,15*s);}
      }
      c.save();c.translate(mx,my);c.rotate(n);c.fillStyle='#5a6675';c.beginPath();c.roundRect(-39*s,0,78*s,8*s,4);c.fill();const glass=c.createLinearGradient(-36*s,0,36*s,0);glass.addColorStop(0,'#dff3fb');glass.addColorStop(.5,'#ffffff');glass.addColorStop(1,'#a9cfe0');c.fillStyle=glass;c.fillRect(-36*s,-3*s,72*s,5*s);
      if (open<1) {const k=smooth(1,0,open);c.globalAlpha=clamp(k*2);c.translate(0,-(1-k)*46*s);c.fillStyle='#b9557e';c.beginPath();c.moveTo(-46*s,10*s);c.quadraticCurveTo(-42*s,-12*s,-20*s,-11*s);c.quadraticCurveTo(0,-17*s,22*s,-11*s);c.quadraticCurveTo(43*s,-11*s,47*s,11*s);c.quadraticCurveTo(24*s,5*s,0,10*s);c.quadraticCurveTo(-24*s,14*s,-46*s,10*s);c.fill();c.strokeStyle='#e79bb8';c.lineWidth=2.2;c.beginPath();c.moveTo(-28*s,-6*s);c.quadraticCurveTo(-5*s,-12*s,27*s,-5*s);c.stroke();}c.restore();
      if (step===0) {const px=mx+Math.sin(out*deg)*88*s,py=my-Math.cos(out*deg)*88*s;if (!moved) hintRing(c,stage,px,py,14*s);arrowHead(c,px,py,out*deg-Math.PI/2,11*Math.max(.9,s),'#fff3c0');}
      // The cat jumps from shelf to shelf.
      const u=smooth(0,1,jump),y0=shelves[from],y1=shelves[at],cy=lerp(y0,y1,u)-Math.sin(Math.PI*u)*(y1<y0?34:14)*s*(jump<1?1:0);
      const look=Math.atan2(ly-(cy-44*s),lx-cx+6*s);drawCat(c,cx-Math.sin(Math.PI*u)*17*s*(jump<1?1:0),cy,s*.93,{look:lit>0||step<2?look:-.2,tail,stretch:jump<1?Math.sin(Math.PI*u):0,blink:(stage.time%4.1)<.13});
    }
  };
}};
export function drawCat(c,x,y,s,{look=0,tail=0,stretch=0,blink=false,fur='#e0913f',dark='#b9692a'}={}) {
  c.save();c.translate(x,y);c.scale(s*(1-.12*stretch),s*(1+.2*stretch));c.lineCap=c.lineJoin='round';
  const wag=Math.sin(tail*2.6);c.strokeStyle=dark;c.lineWidth=8;c.beginPath();c.moveTo(-17,-6);c.bezierCurveTo(-36,-2,-44,-12-4*wag,-38+5*wag,-27-6*wag);c.stroke();
  c.fillStyle=fur;c.beginPath();c.moveTo(-23,0);c.bezierCurveTo(-34,-26,-15,-49,3,-50);c.lineTo(15,-44);c.bezierCurveTo(21,-30,14,-14,18,0);c.closePath();c.fill();
  c.strokeStyle=dark;c.lineWidth=3;for (const [a,b] of [[-21,-25],[-16,-34],[-9,-41]]) {c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+7,b+3,a+10,b+9);c.stroke();}
  c.fillStyle='#fff3df';c.beginPath();c.ellipse(11,-30,5.5,12,-.15,0,tau);c.fill();c.strokeStyle=fur;c.lineWidth=8.5;c.beginPath();c.moveTo(9,-24);c.lineTo(11,-4);c.moveTo(15,-24);c.lineTo(17,-4);c.stroke();
  c.fillStyle=dark;c.beginPath();c.ellipse(-8,-11,14,12,.1,Math.PI*1.05,Math.PI*2.05);c.fill();c.fillStyle=fur;c.beginPath();c.ellipse(-8,-10,13.4,11.4,.1,0,tau);c.fill();c.fillStyle='#fff3df';for (const px of [-1,12,18]) {c.beginPath();c.ellipse(px,-2.4,6.4,3.4,0,0,tau);c.fill();}
  const tilt=clamp(look<-Math.PI/2||look>Math.PI/2?-.9:look,-1.1,.5);c.translate(8,-59);c.rotate(tilt*.8);
  c.fillStyle=dark;for (const [a,b] of [[-11,-6],[5,-10]]) {c.beginPath();c.moveTo(a,b);c.lineTo(a+3,b-14);c.lineTo(a+12,b-3);c.fill();}
  c.fillStyle=fur;c.beginPath();c.ellipse(0,0,15.5,13.6,0,0,tau);c.fill();c.fillStyle='#fff3df';c.beginPath();c.ellipse(9,5,7.4,5.4,.1,0,tau);c.fill();c.strokeStyle=dark;c.lineWidth=2.4;c.beginPath();c.moveTo(-3,-13);c.lineTo(-1,-7);c.moveTo(3,-13.4);c.lineTo(4,-8);c.stroke();
  if (blink) {c.strokeStyle='#33241a';c.lineWidth=1.8;c.beginPath();c.moveTo(2,-2);c.lineTo(8,-2);c.stroke();} else {c.fillStyle='#d8f27a';c.beginPath();c.ellipse(5,-2.4,4,4.2,0,0,tau);c.fill();c.fillStyle='#1e1a15';c.beginPath();c.ellipse(6.4,-2.6,1.7,3.6,0,0,tau);c.fill();}
  c.fillStyle='#d0625a';c.beginPath();c.moveTo(14,1);c.lineTo(17,3);c.lineTo(13.6,4.6);c.fill();c.strokeStyle='#fff8';c.lineWidth=1.1;for (const d of [-2,1.4,4.6]) {c.beginPath();c.moveTo(9,5+d*.3);c.lineTo(-3,5+d*2);c.stroke();}
  c.restore();
}
