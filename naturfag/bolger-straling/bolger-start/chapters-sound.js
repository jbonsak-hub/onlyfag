import {backdrop,glow,label,clamp,lerp,smooth,seeded} from '../nucleon-engine.js?v=20261230-em1';
import {tau,num,Track,Tone,span,slider,setTask} from './wave-kit.js?v=20261230-em1';

// ---------- Sound in air ----------
export const soundChapter={id:'lyd',nav:'Lyd',title:'Lyd er luft som dytter',mount(ctx) {
  const {stage}=ctx,track=new Track(4),cross=1.7,random=seeded(12),tone=new Tone(),hz=220;
  const dots=Array.from({length:620},()=>[random(),random()]).sort((a,b)=>a[0]-b[0]);
  let cone=0,goal=0,held=null,flick=-1,playing=false,phase=0,air=1,pumped=false,step=0,task,heard=0,far=0,near=0;
  ctx.describe('En høyttaler til venstre og et øre til høyre. Mellom dem er det luft, tegnet som små prikker. Én prikk er oransje.');
  ctx.say('<p>Prikkene er luft. Når du snakker, eller en høyttaler spiller, blir lufta dyttet på.</p><p>Dra høyttaleren fram og tilbake, eller trykk på knappen.</p>');
  stage.canvas.dataset.grab='';
  const row=html=>ctx.controls(`<div class="w2-row">${html}</div>`);
  row('<button type="button" class="w2-big" id="w2-push">Dytt på lufta</button>').addEventListener('click',event=>{if (event.target.closest('#w2-push')&&flick<0) {flick=0;stage.wake();}});
  task=ctx.task('Få trommehinna i øret til å bevege seg.');
  function reached() {
    step=1;task.complete('Dyttet gikk gjennom lufta og traff trommehinna.');ctx.clear('text');
    row('<button type="button" id="w2-tone">Slå på en tone</button>').addEventListener('click',event=>{
      if (!event.target.closest('#w2-tone')) return;
      playing=!playing;event.target.textContent=playing?'Slå av tonen':'Slå på en tone';event.target.setAttribute('aria-pressed',String(playing));
      if (playing) tone.start(hz,.05*air);else tone.stop();
      if (step===1&&playing) ask();stage.wake();
    });
    task=ctx.task('Slå på en tone, og følg den <span class="w2-orange">oransje</span> luftbiten.',{slot:'extra'});
  }
  function ask() {
    step=2;ctx.clear('task');
    task=ctx.task('Hvordan beveger den <span class="w2-orange">oransje</span> luftbiten seg?',{slot:'extra',choices:['Hele veien fra høyttaleren til øret','Fram og tilbake på omtrent samme sted','Opp og ned'],correct:1,wrong:i=>i?'Slik beveget tauet seg. Følg den oransje prikken én gang til.':'Følg den oransje prikken. Kommer den fram til øret?',onRight(){
      task.complete('Lufta svinger fram og tilbake, i samme retning som bølgen går.');
      ctx.explain('<p>Lyd er en <strong>langsbølge</strong>: Lufta svinger langs den retningen bølgen går. Tauet var en <strong>tverrbølge</strong>: Det svingte på tvers.</p><p>Der lufta er presset sammen, er det en <strong>fortetning</strong>.</p>');
      step=3;controlsForPump();
    }});
  }
  function controlsForPump() {
    row(`<button type="button" id="w2-tone" aria-pressed="${playing}">${playing?'Slå av tonen':'Slå på en tone'}</button><button type="button" id="w2-pump">Pump ut lufta</button>`).addEventListener('click',event=>{
      const b=event.target.closest('button');if (!b) return;
      if (b.id==='w2-pump') {pumped=!pumped;b.textContent=pumped?'Slipp inn lufta':'Pump ut lufta';b.setAttribute('aria-pressed',String(pumped));}
      else {playing=!playing;b.textContent=playing?'Slå av tonen':'Slå på en tone';b.setAttribute('aria-pressed',String(playing));if (playing) tone.start(hz,.05*air);else tone.stop();}
      stage.wake();
    });
    task=ctx.task('Pump ut lufta mens tonen spiller. Hva hører øret da?',{slot:'extra',choices:['Lyden blir sterkere','Lyden er den samme','Lyden blir borte'],correct:2,wrong:'Prøv det. Se på trommehinna.',onRight(){task.complete('Uten luft er det ingenting å dytte på. Derfor er det helt stille i verdensrommet.');ctx.finish();}});
  }
  const place=()=>{const {width:w,height:h}=stage,s=Math.min(w/640,h/430);return {w,h,s,x0:Math.max(w*.17,74*s),x1:w-Math.max(w*.17,82*s),top:h*.13,foot:h*.87,y:h*.5,D:(w-Math.max(w*.17,74*s)-Math.max(w*.17,82*s))*.036};};
  tone.onstop=()=>{if (playing) {playing=false;const b=stage.canvas.closest('.r2-board').querySelector('#w2-tone');if (b) {b.textContent='Slå på en tone';b.setAttribute('aria-pressed','false');}}};
  return {
    leave(){tone.close();},
    pointer:{down(x,y,id){const p=place();if (Math.abs(x-p.x0)>64||Math.abs(y-p.y)>p.h*.32||playing) return;held=[id,x-cone*p.D*2.2];stage.canvas.dataset.hold='';stage.wake();},move(x,y,id){if (held?.[0]===id) goal=clamp((x-held[1])/(place().D*2.2),-1,1);},up(x,y,id){if (held?.[0]===id) {held=null;goal=0;delete stage.canvas.dataset.hold;}},cancel(){held=null;goal=0;}},
    key(event){const d={ArrowRight:1,ArrowLeft:-1}[event.key];if (d) {goal=d;setTimeout(()=>{if (!held) goal=0;},170);stage.wake();}return Boolean(d);},
    step(dt) {
      air=clamp(air+(pumped?-1:1)*dt*.55);if (playing) tone.set(hz,.05*air**2);
      if (playing) {phase+=dt*tau*1.35;cone+=(Math.sin(phase)-cone)*Math.min(1,dt*14);}
      else if (flick>=0) {flick+=dt/.5;cone=Math.sin(Math.PI*clamp(flick))**1.6;if (flick>=1) {flick=-1;goal=0;}}
      else cone+=(goal-cone)*(1-Math.exp(-dt*(held?24:12)));
      track.push(cone,dt);
      const drum=track.at(cross)*air;heard=Math.max(heard-dt*.8,Math.abs(drum)>.3?1:0);
      if (step===0&&Math.abs(drum)>.34) reached();
      const middle=track.at(cross*.5);far=Math.max(far-dt*.4,middle);near=Math.min(near+dt*.4,middle);
    },
    draw(c,w,h) {
      const p=place(),{s,x0,x1,top,foot,y,D}=p,L=x1-x0,move=u=>track.at(u*cross)*D*(1-.25*u);
      const back=c.createLinearGradient(0,0,0,h);back.addColorStop(0,'#143347');back.addColorStop(1,'#0b1f2c');c.fillStyle=back;c.fillRect(0,0,w,h);
      c.fillStyle='#ffffff0b';c.strokeStyle='#8fb4c6';c.lineWidth=2;c.beginPath();c.roundRect(x0-16*s,top,L+34*s,foot-top,14*s);c.fill();c.stroke();
      // Air. Dense places are drawn brighter.
      const span0=foot-top-24*s;let i=0;for (const [u,v] of dots) {
        if (i++/dots.length*.999>air*1.02&&(i*7919%997)/997>air) continue;
        if ((i*7919%997)/997>air) continue;
        const slope=(track.at((u+.012)*cross)-track.at((u-.012)*cross))/.024*D/L,dense=clamp(.5-slope*1.15,.1,1);
        c.fillStyle=`rgba(${Math.round(lerp(120,214,dense))},${Math.round(lerp(176,243,dense))},${Math.round(lerp(205,255,dense))},${(.35+.65*dense).toFixed(2)})`;
        c.beginPath();c.arc(x0+8*s+u*(L-6*s)+move(u),top+12*s+v*span0,(1.9+dense*1.1)*Math.max(.8,s),0,tau);c.fill();
      }
      if (step>0||far-near>.3) {
        const ox=x0+8*s+.5*(L-6*s);c.save();c.globalAlpha=air;if (far-near>.25) span(c,ox+near*D*.87,y+24*s,ox+far*D*.87,y+24*s,'#b35a00');
        glow(c,ox+move(.5),y,26*s,'#ff9a2e',.8);c.fillStyle='#ff9a2e';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(ox+move(.5),y,7.5*s,0,tau);c.fill();c.stroke();c.restore();
      }
      // Loudspeaker with a cone that can be dragged.
      const cx=x0+cone*D*2.2,R=h*.25;c.fillStyle='#2b3f4c';c.beginPath();c.roundRect(-10,y-R*1.28,x0-24*s,R*2.56,10*s);c.fill();
      c.fillStyle='#0f1b23';c.beginPath();c.moveTo(x0-40*s,y-R);c.lineTo(x0-26*s,y-R);c.lineTo(x0-26*s,y+R);c.lineTo(x0-40*s,y+R);c.fill();
      const paint=c.createLinearGradient(0,y-R,0,y+R);paint.addColorStop(0,'#6b8594');paint.addColorStop(.5,'#a9c0cb');paint.addColorStop(1,'#546d7b');c.fillStyle=paint;c.beginPath();c.moveTo(x0-26*s,y-R);c.quadraticCurveTo(cx-6*s,y-R*.55,cx-15*s,y-R*.3);c.lineTo(cx-15*s,y+R*.3);c.quadraticCurveTo(cx-6*s,y+R*.55,x0-26*s,y+R);c.closePath();c.fill();
      c.fillStyle='#dfeaf0';c.beginPath();c.ellipse(cx-15*s,y,7*s,R*.3,0,0,tau);c.fill();
      if (step===0&&!held&&flick<0) {const u=stage.reduced?.4:(stage.time*.7)%1;c.save();c.globalAlpha=1-u;c.strokeStyle='#76eea4';c.lineWidth=2.6;c.beginPath();c.arc(cx-12*s,y,(15+u*20)*s,0,tau);c.stroke();c.restore();}
      // Ear in cross-section with the eardrum.
      const ex=x1+26*s,drum=track.at(cross)*air*(1-.25)*9*s;
      c.fillStyle='#e8b48c';c.beginPath();c.moveTo(w+10,y-h*.33);c.bezierCurveTo(ex+20*s,y-h*.33,ex+4*s,y-h*.25,ex-8*s,y-h*.16);c.bezierCurveTo(ex-24*s,y-h*.09,ex-9*s,y-19*s,ex+5*s,y-14*s);c.lineTo(w+10,y-14*s);c.fill();
      c.beginPath();c.moveTo(w+10,y+h*.33);c.bezierCurveTo(ex+20*s,y+h*.3,ex+2*s,y+h*.24,ex-4*s,y+h*.15);c.bezierCurveTo(ex-10*s,y+h*.08,ex-3*s,y+19*s,ex+5*s,y+14*s);c.lineTo(w+10,y+14*s);c.fill();
      c.fillStyle='#7c3b33';c.fillRect(ex+5*s,y-14*s,w-ex,28*s);const dx=ex+33*s;c.fillStyle='#3d1c1a';c.fillRect(dx,y-14*s,w-dx,28*s);
      if (heard>0) glow(c,dx,y,50*s,'#ffd27a',heard*.9);
      c.strokeStyle='#ffe3c9';c.lineWidth=4*s;c.lineCap='round';c.beginPath();c.moveTo(dx,y-14*s);c.quadraticCurveTo(dx+drum*2,y,dx,y+14*s);c.stroke();
      label(c,'trommehinne',w-7,y+40*s,{size:13,align:'right',color:'#fff'});label(c,air<.05?'ingen luft':'luft',x0,top-13*s,{size:14,align:'left',color:'#cfe5ef'});
      if (heard>0&&air>.2) label(c,'hører lyd',w-7,y-36*s,{size:14,align:'right',color:'#ffe3a8'});
    }
  };
}};

// ---------- Which tones can we hear? ----------
// Hearing ranges in hertz. Dog and elephant: Heffner and Heffner. Bat: little brown bat.
export const hearing=[
  {id:'elephant',name:'Elefant',low:17,high:10500},{id:'human',name:'Menneske',low:20,high:20000},{id:'dog',name:'Hund',low:67,high:45000},{id:'bat',name:'Flaggermus',low:10300,high:115000}
];
export const toneAt=value=>12*10**(value/1000*4);
export const toneChapter={id:'tone',nav:'Tonen',title:'Toner du ikke kan høre',mount(ctx) {
  const {stage}=ctx,tone=new Tone(),tried=new Map(hearing.map(a=>[a.id,[]])),lit=hearing.map(()=>0);let value=390,phase=0,step=0,held=0,task,playing=false,drag=null,full=false;
  ctx.describe('En tonevelger og fire dyr. Hvert dyr lyser opp når det hører tonen.');
  ctx.say('<p><strong>Frekvensen</strong> forteller hvor mange ganger lufta svinger i sekundet. Dra i tonen, og se hvem som hører den.</p>');
  const box=ctx.controls(slider('tone','Tonen',{min:0,max:1000,value})+'<div class="w2-row"><button type="button" id="w2-hear" aria-pressed="false">Hør tonen</button></div>'),input=box.querySelector('input'),button=box.querySelector('button');
  const hz=()=>toneAt(value),hears=a=>hz()>=a.low&&hz()<=a.high,text=()=>{const f=hz();return num(f<100?Math.round(f):Number(f.toPrecision(2)));};
  const set=v=>{value=clamp(v,0,1000);input.value=value;input.setAttribute('aria-valuetext',`${text()} hertz. ${hearing.filter(hears).map(a=>a.name).join(', ')||'Ingen'} hører tonen.`);tone.set(hz(),level());held=0;stage.wake();};
  const level=()=>hz()>20000||hz()<20?0:.045;
  input.addEventListener('input',()=>set(Number(input.value)));
  button.addEventListener('click',()=>{playing=!playing;if (playing) tone.start(hz(),level());else tone.stop();button.setAttribute('aria-pressed',String(playing));button.textContent=playing?'Slå av tonen':'Hør tonen';});
  tone.onstop=()=>{playing=false;button.setAttribute('aria-pressed','false');button.textContent='Hør tonen';};
  task=ctx.task('Finn en tone hunden hører, men ikke du.');
  ctx.lesson('<p>Frekvens måles i <strong>hertz (Hz)</strong>. Svinger lufta 440 ganger i sekundet, er frekvensen 440 Hz. Høy frekvens gir en lys tone.</p><p>Mennesker hører fra omtrent 20 til 20&nbsp;000 Hz. Det øverste forsvinner først når vi blir eldre. Lyd over 20&nbsp;000 Hz heter <strong>ultralyd</strong>.</p>');
  function reached() {
    held=0;step++;
    if (step===1) {task.complete('Slik virker en hundefløyte. Den lager toner over 20&nbsp;000 Hz.');ctx.clear('learn','text');task=ctx.task('Finn en tone bare flaggermusa hører.',{slot:'extra'});}
    else {full=true;task.complete('Flaggermusa roper med slike toner og lytter etter ekkoet. Slik finner den insekter i mørket.');ctx.clear('task');
      setTimeout(()=>{if (gone) return;task=ctx.task('Hva skjer med lufta når tonen blir lysere?',{slot:'extra',choices:['Den svinger oftere','Den svinger kraftigere','Den beveger seg lenger'],correct:0,wrong:'Dra i tonen, og se på bølgen øverst.',onRight(){task.complete('Flere svingninger i sekundet gir en lysere tone. Kraftigere svingninger gir sterkere lyd.');ctx.reveal();ctx.finish();}});},stage.reduced?300:2200);}
  }
  let gone=false;
  const place=()=>{const {width:w,height:h}=stage,left=Math.max(w*.2,94),right=w-22,s=Math.min(1,w/640,h/430);return {w,h,s,left,right,x:f=>left+Math.log10(f/12)/4*(right-left),top:h*.33,row:(h*.89-h*.33)/hearing.length};};
  return {
    leave(){gone=true;tone.close();},
    pointer:{down(x,y,id){const p=place();if (x<p.left-10||y<p.h*.05) return;drag=id;this.move(x,y,id);},move(x,y,id){if (id===drag) {const p=place();set((x-p.left)/(p.right-p.left)*1000);}},up(){drag=null;},cancel(){drag=null;}},
    key(event){const d={ArrowRight:8,ArrowLeft:-8,ArrowUp:8,ArrowDown:-8}[event.key];if (d) set(value+d);return Boolean(d);},
    step(dt) {
      phase+=dt*(4+value*.012);
      hearing.forEach((a,i)=>{const on=hears(a);lit[i]=clamp(lit[i]+(on?1:-1)*dt*(stage.reduced?99:6));const list=tried.get(a.id),v=Math.round(value/4);if (on&&!list.includes(v)) {for (let k=Math.min(v,list.last??v);k<=Math.max(v,list.last??v);k++) {const f=toneAt(k*4);if (f>=a.low&&f<=a.high&&!list.includes(k)) list.push(k);}}if (on) list.last=v;else list.last=undefined;});
      if (step>1) return;
      const [,human,dog,bat]=hearing,ok=step===0?hears(dog)&&!hears(human):hears(bat)&&!hears(dog);held=ok&&drag===null?held+dt:0;if (held>.8) reached();
    },
    draw(c,w,h) {
      backdrop(c,w,h,'#3b2f6b');const p=place(),{left,right,x,top,row,s}=p,now=x(hz());
      // The faster the air swings, the closer the crests are.
      const y=h*.155,A=h*.07,k=tau/lerp(210,9,(value/1000)**.8)/Math.max(.55,s);c.save();c.beginPath();c.rect(left,0,right-left,h*.3);c.clip();for (const [lw,a] of [[8,.18],[2.6,1]]) {c.strokeStyle='#9be7ff';c.globalAlpha=a;c.lineWidth=lw;c.beginPath();for (let px=left;px<=right;px+=1) c[px===left?'moveTo':'lineTo'](px,y-A*Math.sin(k*(px-left)-phase));c.stroke();}c.restore();
      label(c,text(),left-16,y-9,{size:clamp(w*.034,17,25),align:'right',weight:750,color:'#fff'});label(c,'hertz',left-16,y+15,{size:13,align:'right',color:'#c9d9e4'});
      hearing.forEach((a,i)=>{
        const cy=top+row*(i+.5),size=Math.min(row*.8,54),on=lit[i];
        c.fillStyle='#ffffff0c';c.beginPath();c.roundRect(left,cy-row*.24,right-left,row*.48,row*.24);c.fill();
        c.fillStyle='#4fd58d';if (full) {c.beginPath();c.roundRect(x(a.low),cy-row*.24+3,Math.min(right,x(a.high))-x(a.low),row*.48-6,6);c.fill();} else for (const v of tried.get(a.id)) c.fillRect(left+v*4/1000*(right-left)-.5,cy-row*.24+3,4/1000*(right-left)+1.4,row*.48-6);
        const ax=left*.5;if (on>0) glow(c,ax,cy-5,size*.95,'#7dffb0',on*.65);animal(c,a.id,ax,cy-7,size/54,on,stage.time);
        label(c,a.name,ax,cy+size*.5,{size:12.5,color:on>.5?'#c8ffe0':'#a9bac6'});
        // A tick or a line beside the animal, so the answer does not depend on colour alone.
        const bx=ax+size*.62,by=cy-size*.42,r=9.5;c.fillStyle=on>.5?'#4fd58d':'#41535f';c.beginPath();c.arc(bx,by,r,0,tau);c.fill();c.strokeStyle=on>.5?'#0b2a1a':'#b9c8d2';c.lineWidth=2.4;c.lineCap=c.lineJoin='round';c.beginPath();if (on>.5) {c.moveTo(bx-4.4,by+.2);c.lineTo(bx-1.2,by+3.6);c.lineTo(bx+4.6,by-3.6);} else {c.moveTo(bx-4,by);c.lineTo(bx+4,by);}c.stroke();
      });
      c.strokeStyle='#ffd27a';c.lineWidth=2.6;c.beginPath();c.moveTo(now,top-4);c.lineTo(now,h*.905);c.stroke();c.fillStyle='#ffd27a';c.beginPath();c.arc(now,top-6,9,0,tau);c.fill();
      for (const [f,t] of [[20,'20'],[200,'200'],[2000,'2000'],[20000,'20 000']]) {c.strokeStyle='#ffffff30';c.lineWidth=1;c.beginPath();c.moveTo(x(f),top);c.lineTo(x(f),h*.905);c.stroke();label(c,t,x(f),h*.945,{size:12.5,color:'#c9d9e4'});}label(c,'Hz',right-4,h*.945,{size:12.5,align:'right',color:'#c9d9e4'});
    }
  };
}};
function animal(c,id,x,y,s,on,time) {
  const flap=on?Math.sin(time*9)*.12*on:0;c.save();c.translate(x,y);c.scale(s,s);c.lineCap=c.lineJoin='round';
  if (id==='elephant') {
    c.fillStyle='#8a99a6';for (const d of [-1,1]) {c.save();c.scale(d,1);c.rotate(-flap);c.beginPath();c.moveTo(8,-14);c.bezierCurveTo(30,-24,36,4,24,14);c.quadraticCurveTo(12,14,9,5);c.fill();c.fillStyle='#b9a3ac';c.beginPath();c.moveTo(12,-9);c.bezierCurveTo(25,-15,28,3,21,8);c.quadraticCurveTo(13,8,12,1);c.fill();c.fillStyle='#8a99a6';c.restore();}
    c.fillStyle='#9fadb8';c.beginPath();c.ellipse(0,-3,14,16,0,0,tau);c.fill();c.strokeStyle='#9fadb8';c.lineWidth=8.5;c.beginPath();c.moveTo(0,6);c.bezierCurveTo(0,20,3,24,10,20);c.stroke();c.fillStyle='#fff';for (const d of [-1,1]) {c.beginPath();c.moveTo(d*6,8);c.quadraticCurveTo(d*8,18,d*12,17);c.quadraticCurveTo(d*11,12,d*10,6);c.fill();}
    eyes(c,6,-6,1.9);
  } else if (id==='human') {
    c.fillStyle='#e8b48c';for (const d of [-1,1]) {c.beginPath();c.ellipse(d*17,-1,4.4+Math.abs(flap)*9,6.5,0,0,tau);c.fill();}c.beginPath();c.ellipse(0,0,16.5,20,0,0,tau);c.fill();c.fillStyle='#5a3a26';c.beginPath();c.ellipse(0,-7,17.5,15.5,0,Math.PI*1.02,-.02*Math.PI);c.quadraticCurveTo(6,-15,-17,-6);c.fill();eyes(c,6.5,0,2);c.strokeStyle='#8a4a3a';c.lineWidth=2;c.beginPath();c.arc(0,7,5.5,.3,2.84);c.stroke();
  } else if (id==='dog') {
    c.fillStyle='#c98f4e';c.beginPath();c.ellipse(0,-2,17,18,0,0,tau);c.fill();c.fillStyle='#8a5a2c';for (const d of [-1,1]) {c.save();c.translate(d*12,-14);c.scale(d,1);c.rotate(-on*.9-flap);c.beginPath();c.moveTo(-3,0);c.quadraticCurveTo(14,-2,11,20);c.quadraticCurveTo(3,20,-1,8);c.fill();c.restore();}
    c.fillStyle='#f1dcc0';c.beginPath();c.ellipse(0,8,10.5,9,0,0,tau);c.fill();c.fillStyle='#26201c';c.beginPath();c.ellipse(0,3.5,4,3,0,0,tau);c.fill();c.strokeStyle='#26201c';c.lineWidth=1.8;c.beginPath();c.moveTo(0,6);c.lineTo(0,10);c.moveTo(-5,11);c.quadraticCurveTo(0,14,5,11);c.stroke();eyes(c,7,-6,2.2);
  } else {
    c.fillStyle='#5a4a6e';for (const d of [-1,1]) {c.save();c.scale(d,1);c.rotate(flap*1.6);c.beginPath();c.moveTo(6,-3);c.quadraticCurveTo(20,-19,35,-9);c.quadraticCurveTo(29,-3,31,7);c.quadraticCurveTo(24,1,20,10);c.quadraticCurveTo(14,4,6,12);c.fill();c.restore();}
    c.fillStyle='#6f5b85';for (const d of [-1,1]) {c.beginPath();c.moveTo(d*2,-9);c.lineTo(d*10,-26-on*3);c.lineTo(d*12,-6);c.fill();}c.beginPath();c.ellipse(0,1,11.5,14,0,0,tau);c.fill();eyes(c,4.6,-4,2.1);c.fillStyle='#fff';for (const d of [-1,1]) {c.beginPath();c.moveTo(d*1.4,5);c.lineTo(d*2.6,9);c.lineTo(d*3.9,5);c.fill();}
  }
  c.restore();
}
function eyes(c,x,y,r) {c.fillStyle='#1d1a20';for (const d of [-1,1]) {c.beginPath();c.arc(d*x,y,r,0,tau);c.fill();}c.fillStyle='#fff';for (const d of [-1,1]) {c.beginPath();c.arc(d*x+r*.35,y-r*.35,r*.36,0,tau);c.fill();}}

// ---------- The guitar string ----------
export const openString=196,fret=n=>1-2**(-n/12);
const melody=[0,2,4,5,7,7],words=['Li','sa','gikk','til','sko','len'];
export const guitarChapter={id:'gitar',nav:'Gitaren',title:'Tonen fra en gitarstreng',mount(ctx) {
  const {stage}=ctx,tone=new Tone();let finger=0,pull=0,pullAt=.5,held=null,amp=0,age=0,task,step=0,note=-1,wobble=0,start=.5,gone=false;
  ctx.describe('En gitar med én streng. Strengen er festet i begge ender.');
  ctx.say('<p>Strengen er festet i begge ender. Dra i den og slipp.</p>');
  stage.canvas.dataset.grab='';
  const box=ctx.controls('<div class="w2-row"><button type="button" class="w2-big" id="w2-pluck">Slå an strengen</button></div>');
  box.addEventListener('click',event=>{if (event.target.closest('#w2-pluck')) pluck(1,.5);});
  task=ctx.task('Få strengen til å lyde.');
  ctx.lesson('<p>Når du slår an strengen, går bølgen til enden og blir kastet tilbake. Den møter seg selv, og mønsteret blir stående. Det heter en <strong>stående bølge</strong>.</p><p>En kort streng gir korte bølger. De svinger oftere, og tonen blir lysere.</p>');
  const hz=()=>openString*2**(finger/12);
  function pluck(size,at) {
    amp=clamp(size,.35,1);age=0;start=at;tone.pluck(hz());stage.wake();
    if (step===0) {
      step=1;task.complete('Strengen dytter på lufta 196 ganger i sekundet. Her er det vist sakte.');ctx.clear('text','learn');
      ctx.controls(slider('finger','Trykk ned strengen med fingeren',{min:0,max:12,value:0})+'<div class="w2-row"><button type="button" class="w2-big" id="w2-pluck">Slå an strengen</button></div>');
      const now=stage.canvas.closest('.r2-board').querySelector('#r2-controls');now.addEventListener('input',event=>press(Number(event.target.value)));now.addEventListener('click',event=>{if (event.target.closest('#w2-pluck')) pluck(1,.5);});
      task=ctx.task('Finn tonen som svinger <strong>dobbelt så ofte</strong>, 392&nbsp;Hz. Hvor må fingeren være?',{slot:'extra'});
    } else if (step===1&&finger===12) {
      step=2;task.complete('Fingeren er midt på strengen. Halvparten så lang streng svinger dobbelt så ofte.');ctx.clear('task');
      setTimeout(()=>{if (gone) return;task=ctx.task('Slå an strengen og se på den. Hvor står den stille?',{slot:'extra',choices:['I endene','På midten','Ingen steder'],correct:0,wrong:i=>i===1?'Midten er der den svinger mest.':'Se ved fingeren og ved den andre enden.',onRight(){
        task.complete('Strengen er festet der.');ctx.reveal();ctx.finish();step=3;note=0;
        ctx.extra(Object.assign(document.createElement('div'),{innerHTML:'<p>Spill «Lisa gikk til skolen». Trykk på det gule merket.</p>'}));stage.wake();
      }});},stage.reduced?300:2400);
    } else if (step===1) task.hint(`${num(hz())} Hz. ${finger?'Flytt fingeren videre.':'Trykk ned strengen først.'}`);
  }
  function press(n) {finger=clamp(n,0,12);const input=stage.canvas.closest('.r2-board').querySelector('[data-w=finger]');if (input) {input.value=finger;input.setAttribute('aria-valuetext',finger?`Bånd ${finger}`:'Ingen finger');}stage.wake();}
  function play(n) {press(n);pluck(1,.5);if (note>=0&&n===melody[note]) {note++;if (note>=melody.length) {note=0;}}}
  const place=()=>{const {width:w,height:h}=stage,x0=w*.075,x1=w*.88,s=Math.min(w/640,h/430);return {w,h,s,x0,x1,y:h*.5,L:x1-x0,neck:h*.115,at:n=>x0+fret(n)*(x1-x0)};};
  const shape=(u,at)=>u<at?u/at:(1-u)/(1-at);
  return {
    leave(){gone=true;tone.close();},
    pointer:{
      down(x,y,id) {
        const p=place(),from=p.at(finger);
        if (step>0&&Math.abs(y-p.y)<p.neck*1.5&&x<p.at(12)+p.L*.02&&x>p.x0-30) {
          let n=0;if (x>p.x0+4) for (n=1;n<12&&x>p.at(n);n++);
          if (step===3) play(n);else press(n);return;
        }
        if (Math.abs(y-p.y)<60&&x>from+20&&x<p.x1-10) {held=id;amp=0;this.move(x,y,id);stage.canvas.dataset.hold='';stage.wake();}
      },
      move(x,y,id){if (id!==held) return;const p=place(),from=p.at(finger);pullAt=clamp((x-from)/(p.x1-from),.12,.88);pull=clamp((y-p.y)/(p.h*.2),-1,1);},
      up(x,y,id){if (id!==held) return;held=null;delete stage.canvas.dataset.hold;const size=Math.abs(pull);pull=0;if (size>.12) pluck(size*1.2,pullAt);},cancel(){held=null;pull=0;}
    },
    key(event){const d={ArrowRight:1,ArrowLeft:-1}[event.key];if (d&&step>0) {press(finger+d);return true;}if (event.key===' '||event.key==='Enter') {if (step===3&&finger===melody[note]) play(finger);else pluck(1,.5);return true;}return false;},
    step(dt) {age+=dt;amp*=Math.exp(-dt*.62);wobble=stage.reduced?.5:Math.cos(tau*age*1.9*2**(finger/12));},
    draw(c,w,h) {
      const {s,x0,x1,y,L,neck,at}=place(),table=c.createLinearGradient(0,0,0,h);table.addColorStop(0,'#2a3a44');table.addColorStop(1,'#162229');c.fillStyle=table;c.fillRect(0,0,w,h);
      // Body of the guitar with the sound hole.
      const body=c.createRadialGradient(w*.84,y-h*.1,10,w*.84,y,h*.62);body.addColorStop(0,'#f0b566');body.addColorStop(.7,'#c67a2f');body.addColorStop(1,'#83451a');c.fillStyle=body;c.strokeStyle='#4d280f';c.lineWidth=5*s;
      const bx=at(12)+L*.03;c.beginPath();c.moveTo(bx,y-h*.17);c.bezierCurveTo(bx+L*.03,y-h*.44,bx+L*.2,y-h*.4,bx+L*.25,y-h*.31);c.bezierCurveTo(bx+L*.33,y-h*.5,w+20,y-h*.52,w+20,y-h*.5);c.lineTo(w+20,y+h*.5);c.bezierCurveTo(w+20,y+h*.52,bx+L*.33,y+h*.5,bx+L*.25,y+h*.31);c.bezierCurveTo(bx+L*.2,y+h*.4,bx+L*.03,y+h*.44,bx,y+h*.17);c.closePath();c.fill();c.stroke();
      const hx=at(12)+L*.2,hr=h*.145;c.strokeStyle='#5a3212';c.lineWidth=7*s;c.beginPath();c.arc(hx,y,hr+6*s,0,tau);c.stroke();c.fillStyle='#1c0f07';c.beginPath();c.arc(hx,y,hr,0,tau);c.fill();
      // Neck with frets. The hand holds it from below, and one finger presses the string.
      const fx=finger?(at(finger)+at(finger-1))/2:0;if (finger) {c.save();c.fillStyle='#d99f78';c.beginPath();c.moveTo(fx-24*s,y+neck-6*s);c.bezierCurveTo(fx-34*s,y+neck+46*s,fx-14*s,y+neck+70*s,fx+10*s,h+20);c.lineTo(fx+82*s,h+20);c.bezierCurveTo(fx+84*s,y+neck+60*s,fx+78*s,y+neck+20*s,fx+66*s,y+neck-6*s);c.closePath();c.fill();c.restore();}
      c.fillStyle='#5b3a26';c.fillRect(0,y-neck,at(12)+L*.09,neck*2);c.fillStyle='#6e4830';c.fillRect(0,y-neck,at(12)+L*.09,5*s);c.fillStyle='#d9d5c7';for (let n=1;n<=12;n++) c.fillRect(at(n)-1.6,y-neck,3.4,neck*2);
      c.fillStyle='#efe6cf';for (const n of [3,5,7,9]) {c.beginPath();c.arc((at(n)+at(n-1))/2,y-neck*.58,5*s,0,tau);c.fill();}for (const d of [-1,1]) {c.beginPath();c.arc((at(12)+at(11))/2,y+d*neck*.58,5*s,0,tau);c.fill();}
      c.fillStyle='#f4ecd6';c.fillRect(x0-5*s,y-neck,8*s,neck*2);c.fillStyle='#3a1f0e';c.beginPath();c.roundRect(x1-8*s,y-h*.15,17*s,h*.3,5*s);c.fill();c.fillStyle='#f4ecd6';c.fillRect(x1-2*s,y-h*.12,4*s,h*.24);
      // The string, with the outline of its swing.
      const from=finger?at(finger):x0,len=x1-from,reach=h*.105,u0=u=>Math.sin(Math.PI*u)+.32*Math.sin(2*Math.PI*u)*Math.sin(2*Math.PI*start)*Math.exp(-age*1.5),swingY=u=>held!==null?pull*h*.2*shape(u,pullAt):amp*reach*(Math.sin(Math.PI*u)*wobble+.3*Math.exp(-age*1.6)*Math.sin(2*Math.PI*u)*Math.cos(tau*age*3.8*2**(finger/12)));
      if (amp>.03&&held===null) {c.fillStyle='#fff1c233';c.beginPath();c.moveTo(from,y);for (let u=0;u<=1.001;u+=.02) c.lineTo(from+u*len,y-amp*reach*u0(u));for (let u=1;u>=-.001;u-=.02) c.lineTo(from+u*len,y+amp*reach*u0(u));c.fill();}
      c.lineCap='round';c.strokeStyle='#8b8574';c.lineWidth=4.6*s;c.beginPath();c.moveTo(0,y);c.lineTo(from,y);c.stroke();
      for (const [color,lw] of [['#4b3b12',7*s],['#ffe9ae',4.2*s]]) {c.strokeStyle=color;c.lineWidth=lw;c.beginPath();for (let u=0;u<=1.001;u+=.01) c[u?'lineTo':'moveTo'](from+u*len,y+swingY(u));c.stroke();}
      // Sound that leaves the hole.
      if (amp>.08) for (let i=0;i<4;i++) {const u=((age*.9+i/4)%1);c.save();c.globalAlpha=(1-u)*amp*.8;c.strokeStyle='#ffe08a';c.lineWidth=2.6;c.beginPath();c.arc(hx,y,hr+12*s+u*h*.28,-1.9,-1.24);c.stroke();c.restore();}
      if (finger) {const f=(dx,tip,k)=>{c.save();c.shadowColor='#0007';c.shadowBlur=8;c.shadowOffsetX=-2;c.fillStyle=k?'#e2aa83':'#ecb992';c.beginPath();c.roundRect(fx+dx*s-10.5*s,tip,21*s,y+neck+22*s-tip,[10.5*s,10.5*s,6*s,6*s]);c.fill();c.restore();c.fillStyle='#f9e1cf';c.beginPath();c.roundRect(fx+dx*s-6.5*s,tip+4*s,13*s,12*s,[6.5*s,6.5*s,3*s,3*s]);c.fill();};f(47,y+neck*.72,1);f(23,y+neck*.6,1);f(0,y-9*s,0);}
      if (step===3) {const n=melody[note],mx=n?(at(n)+at(n-1))/2:x0-2*s,my=y-neck-13*s,u=stage.reduced?0:Math.sin(stage.time*5)*2.4;c.fillStyle='#ffd23c';c.strokeStyle='#5d4500';c.lineWidth=2;c.beginPath();c.moveTo(mx,y-neck-3*s+u);c.lineTo(mx-9*s,my-5*s+u);c.lineTo(mx+9*s,my-5*s+u);c.closePath();c.fill();c.stroke();label(c,words[note],Math.max(22,mx),my-19*s,{size:18,color:'#ffe08a',weight:750});}
      if (step>0) {const my=y+(step===3?h*.32:h*.3);if (step<3) {span(c,from,my,x1,my,'#0b5e8f');label(c,finger===12?'halv streng':finger?'':'hel streng',(from+x1)/2,my+18*s+3,{size:14});}label(c,num(hz())+' Hz',14,24,{size:20,align:'left',weight:750});label(c,'vist sakte',14,47,{size:13,align:'left',color:'#c4d4dc'});}
      if (step===0&&held===null) {const u=stage.reduced?.4:(stage.time*.7)%1;c.save();c.globalAlpha=1-u;c.strokeStyle='#fff';c.lineWidth=2.6;c.beginPath();c.arc(hx,y,(12+u*22)*s,0,tau);c.stroke();c.restore();}
    }
  };
}};
