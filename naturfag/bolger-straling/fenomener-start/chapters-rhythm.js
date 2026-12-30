import {glow,label,clamp,lerp,smooth,seeded} from '../nucleon-engine.js?v=20261230-bf1';
import {tau,num,Tone,slider} from '../bolger-start/wave-kit.js?v=20261230-bf1';
import {soundSpeed} from '../phenomena-kit.js?v=20261230-bf1';
import {line,hintRing,arrowHead} from './parts.js?v=20261230-bf1';

// ---------- Houses on ground that shakes ----------
// Each house has its own rhythm, in swings per second. Heights are shares of the stage.
export const houses=[{name:'4 etasjer',own:2.4,high:.13,wide:78,floors:4},{name:'9 etasjer',own:1.1,high:.3,wide:70,floors:9},{name:'20 etasjer',own:.5,high:.62,wide:62,floors:20}];
export const damping=.07,shakes=value=>.3*10**(value/100),slide=hz=>100*Math.log10(hz/.3);
const ball={mass:.12,damping:.2};
// The ground moves with the same speed at every rhythm, so quick shaking is small.
export const groundSwing=hz=>.0125*.5/hz;
// One small step for a house that is pushed by the ground, with or without a hanging ball.
export function swayStep(house,state,g,gv,dt,hung=false) {
  const w=tau*house.own,pull=hung?ball.mass*(w*w*(state.b-state.x)+2*ball.damping*w*(state.bv-state.v)):0;
  state.v+=(-w*w*(state.x-g)-2*damping*w*(state.v-gv)+pull)*dt;state.x+=state.v*dt;
  if (hung) {state.bv+=(-w*w*(state.b-state.x)-2*ball.damping*w*(state.bv-state.v))*dt;state.b+=state.bv*dt;} else {state.b=state.x;state.bv=state.v;}
}
export const quakeChapter={id:'skjelv',nav:'Resonans',title:'Når bakken rister',mount(ctx) {
  const {stage}=ctx,random=seeded(17),lit=Array.from({length:240},()=>random()),states=houses.map(()=>({x:0,v:0,b:0,bv:0})),most=[0,0,0];
  let hz=1.6,phase=0,g=0,gv=0,held=null,pull=0,on=false,step=0,time=0,hung=false,hang=0,task,input;
  ctx.describe('Tre hus på en plate som kan riste: et lavt, et middels høyt og et høyt.');
  ctx.say('<p>Et jordskjelv kan få noen hus til å falle, mens nabohusene står. Her kan du riste bakken selv.</p>');
  function controls(extra='') {
    const box=ctx.controls(slider('shake','Hvor fort bakken rister',{min:0,max:100,value:Math.round(slide(hz))})+extra);input=box.querySelector('input');input.addEventListener('input',()=>set(shakes(Number(input.value))));return box;
  }
  const words=()=>`${num(hz,1)} ganger i sekundet`,set=v=>{hz=clamp(v,.3,3);on=true;input.value=slide(hz);input.setAttribute('aria-valuetext',words());stage.wake();};
  controls();stage.canvas.dataset.grab='';task=ctx.task('Få det <strong>høyeste</strong> huset til å svinge mest.');
  const share=i=>most[i]/houses[i].high,winner=i=>share(i)>.085&&houses.every((_,k)=>k===i||share(i)>1.9*share(k));
  function reached() {
    time=0;step++;
    if (step===1) {task.complete('Det høye huset svinger sakte. Det svinger mest når bakken rister sakte.');ctx.clear('text');task=ctx.task('Få det <strong>laveste</strong> huset til å svinge mest.',{slot:'extra'});}
    else {
      step=2;task.complete('Det lave huset svinger fort. Det svinger mest når bakken rister fort.');
      setTimeout(()=>{if (gone) return;ctx.clear('extra');
        task=ctx.task('Hvorfor svinger ett hus kraftig mens de andre nesten står stille?',{choices:['Bakken rister i den samme rytmen som huset','Bakken rister mest under det huset','Det huset er dårligst bygd'],correct:0,wrong:i=>i===1?'Alle husene står på den samme plata.':'Forandre rytmen. Da er det et annet hus som svinger mest.',
          onRight(){
            step=3;task.complete('Små dytt i riktig rytme bygger opp store svingninger.');
            ctx.explain('<p>Alt som kan svinge, har sin egen rytme. Den heter <strong>egenfrekvens</strong>. Når dyttene kommer i den rytmen, får du <strong>resonans</strong>.</p>');
            controls('<div class="w2-row"><button type="button" id="f2-ball" aria-pressed="false">Heng opp en tung kule</button></div>').addEventListener('click',event=>{const b=event.target.closest('#f2-ball');if (!b) return;hung=!hung;time=0;b.setAttribute('aria-pressed',String(hung));b.textContent=hung?'Ta bort kula':'Heng opp en tung kule';stage.wake();});
            task=ctx.task('Heng opp kula i det høye huset, og rist i rytmen til huset.',{slot:'extra'});
          }});},stage.reduced?0:1700);
    }
  }
  function calm() {step=4;task.complete('Kula svinger i utakt med huset og bremser det. I skyskraperen Taipei 101 på Taiwan henger det en kule på 660 tonn.');ctx.finish();}
  let gone=false;
  const place=()=>{const {width:w,height:h}=stage;return {w,h,s:Math.min(w/640,h/430),ground:h*.83};};
  return {
    leave(){gone=true;},
    pointer:{down(x,y,id){held=[id,x];on=false;pull=0;stage.canvas.dataset.hold='';stage.wake();},move(x,y,id){if (held?.[0]===id) pull=clamp((x-held[1])/stage.height*.4,-.028,.028);},up(){held=null;pull=0;delete stage.canvas.dataset.hold;},cancel(){held=null;pull=0;}},
    key(event){const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[event.key];if (d) set(shakes(slide(hz)+d*2));return Boolean(d);},
    step(dt) {
      const n=8,q=dt/n;for (let i=0;i<n;i++) {
        let next;if (held) next=g+(pull-g)*(1-Math.exp(-q*30));else if (on) {phase+=q*tau*hz;next=g+(groundSwing(hz)*Math.sin(phase)-g)*(1-Math.exp(-q*60));} else next=g*Math.exp(-q*12);
        gv=q?(next-g)/q:0;g=next;houses.forEach((house,k)=>swayStep(house,states[k],g,gv,q,hung&&k===2));
      }
      states.forEach((o,i)=>{const cap=houses[i].high*.42;if (Math.abs(o.x-g)>cap) {o.x=g+Math.sign(o.x-g)*cap;o.v*=.5;}most[i]=Math.max(most[i]*Math.exp(-dt*.75),Math.abs(o.x-g));});
      hang=clamp(hang+(hung?1:-1)*dt*2);
      if (step===0||step===1) {time=winner(step===0?2:0)?time+dt:0;if (time>.5) reached();}
      else if (step===3) {time=hung&&on&&Math.abs(hz-houses[2].own)<.045?time+dt:0;if (time>4) calm();}
    },
    draw(c,w,h) {
      const {s,ground}=place(),sky=c.createLinearGradient(0,0,0,ground);sky.addColorStop(0,'#27456b');sky.addColorStop(.7,'#c98f86');sky.addColorStop(1,'#f0c79a');c.fillStyle=sky;c.fillRect(0,0,w,h);
      c.fillStyle='#7e6c8255';c.beginPath();c.moveTo(0,ground);for (let x=0;x<=w;x+=8) c.lineTo(x,ground-h*(.1+.05*Math.sin(x/w*7+1)+.02*Math.sin(x/w*19)));c.lineTo(w,ground);c.fill();
      const G=g*h;
      houses.forEach((house,k)=>{
        const cx=w*[.18,.44,.76][k]+G,H=house.high*h,W=house.wide*Math.max(.62,s),sway=(states[k].x-g)*h,f=H/house.floors,shift=u=>sway*u**1.5,hot=clamp(share(k)*7);
        c.fillStyle='#0002';c.fillRect(cx-W*.6,ground-2,W*1.2,5);
        for (let i=0;i<house.floors;i++) {
          const y=ground-(i+1)*f,a=shift(i/house.floors),b=shift((i+1)/house.floors);c.fillStyle=['#a7584a','#587a98','#3f5673'][k];c.beginPath();c.moveTo(cx-W/2+a,y+f+.6);c.lineTo(cx+W/2+a,y+f+.6);c.lineTo(cx+W/2+b,y);c.lineTo(cx-W/2+b,y);c.fill();c.fillStyle='#ffffff14';c.beginPath();c.moveTo(cx-W/2+a,y+f);c.lineTo(cx-W*.36+a,y+f);c.lineTo(cx-W*.36+b,y);c.lineTo(cx-W/2+b,y);c.fill();
          const m=(a+b)/2;for (let j=0;j<4;j++) {c.fillStyle=lit[(k*83+i*4+j)%240]>.42?'#ffdf92':'#1c2f43';c.fillRect(cx-W*.36+j*W*.2+m,y+f*.25,W*.115,f*.5);}
        }
        const top=ground-H,b=shift(1);c.fillStyle='#24384c';c.fillRect(cx-W*.55+b,top-4*s,W*1.1,5*s);
        if (k===2) {
          if (hang>0) {const bx=cx+shift(.82)+clamp((states[2].b-states[2].x)*h*2.1,-W*.3,W*.3)*hang,by=top+H*.13,r=W*.2*smooth(0,1,hang);c.fillStyle='#0d1c2ae0';c.fillRect(cx-W*.42+shift(.9),top+3*s,W*.84,H*.2);c.strokeStyle='#d8e2ea';c.lineWidth=1.8;line(c,[cx+b-5*s,top+3*s],[bx-3*s,by],[cx+b+5*s,top+3*s]);c.stroke();const gold=c.createRadialGradient(bx-r*.3,by-r*.3,1,bx,by,r);gold.addColorStop(0,'#fff0b3');gold.addColorStop(1,'#c98c23');c.fillStyle=gold;c.beginPath();c.arc(bx,by,r,0,tau);c.fill();}
          else {c.strokeStyle='#24384c';c.lineWidth=2.4;line(c,[cx+b,top],[cx+b,top-22*s]);c.stroke();}
        }
        // How far the roof has moved lately.
        const reach=most[k]*h;if (reach>3) {const yy=top-(k===2?30:15)*s;c.globalAlpha=clamp((reach-3)/4);c.strokeStyle='#fff';c.lineWidth=2.4;line(c,[cx-G-reach,yy],[cx-G+reach,yy]);c.stroke();arrowHead(c,cx-G+reach,yy,0,6,'#fff');arrowHead(c,cx-G-reach,yy,Math.PI,6,'#fff');c.globalAlpha=1;}
        if (hot>.5) glow(c,cx+b*.6,ground-H*.7,W*1.1,'#ffb35a',(hot-.5)*.35);
        label(c,house.name,cx-G,ground+41*Math.max(.8,s),{size:w>560?14:12.5});
      });
      c.fillStyle='#4b3a30';c.fillRect(0,ground+25*s,w,h);const plate=c.createLinearGradient(0,ground,0,ground+20*s);plate.addColorStop(0,'#7fae6a');plate.addColorStop(.35,'#5b7d4b');plate.addColorStop(.36,'#8a6b50');plate.addColorStop(1,'#6b4f3b');c.fillStyle=plate;c.beginPath();c.roundRect(w*.03+G,ground,w*.94,19*s,5);c.fill();
      c.fillStyle='#2b2420';for (let i=0;i<7;i++) {const x=w*(.1+i*.133);c.beginPath();c.arc(x+G*.5,ground+22.5*s,4.4*s,0,tau);c.fill();}
      const y=h-16*Math.max(.8,s),L=34*s;for (const d of [-1,1]) {c.strokeStyle='#ffe3a8';c.lineWidth=3;line(c,[w/2+d*78*Math.max(.8,s),y],[w/2+d*(78*Math.max(.8,s)+L*.7),y]);c.stroke();arrowHead(c,w/2+d*(78*Math.max(.8,s)+L*.7+4),y,d>0?0:Math.PI,8,'#ffe3a8');}label(c,held?'du rister':on?`${num(hz,1)} per sekund`:'dra og rist',w/2,y,{size:14,color:'#ffe3a8'});
      if (!on&&!held&&step===0) hintRing(c,stage,w/2,ground+8*s,24*s);
    }
  };
}};

// ---------- A racing car that passes ----------
const near=36,half=1.75,beat=.05;
// How the tone you hear compares with the tone at the car. The car passes at time 0. Metres and seconds.
export function toneRatio(time,speed,apart=near) {
  let sent=time;for (let i=0;i<40;i++) sent=time-Math.hypot(speed*sent,apart)/soundSpeed;
  const d=Math.hypot(speed*sent,apart);return {ratio:1/(1-speed/soundSpeed*(-speed*sent/d)),distance:d,sent};
}
export const kmh=v=>v/3.6;
export const passChapter={id:'forbi',nav:'Doppler',title:'Bilen som suser forbi',mount(ctx) {
  const {stage}=ctx,tone=new Tone('sawtooth'),speed=kmh(300),order=[100,200,300].map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
  let t=-9,loud=false,asked=false,compare=0,step=0,task,picked=-1;
  ctx.describe('En racerbane. Du står ved gjerdet midt på. Nederst tegnes en kurve som viser om tonen du hører, er lys eller mørk.');
  ctx.say('<p>En racerbil kjører forbi i 300 km/t. Motoren lager den samme tonen hele tida. Hører du den samme tonen?</p>');
  const row=()=>ctx.controls(`<div class="w2-row"><button type="button" class="w2-big" id="f2-go">Kjør forbi</button><button type="button" id="f2-loud" aria-pressed="${loud}">Med lyd</button></div>`).addEventListener('click',event=>{
    const b=event.target.closest('button');if (!b) return;
    if (b.id==='f2-go') go();else {loud=!loud;b.setAttribute('aria-pressed',String(loud));if (loud) tone.open()?.resume?.();else tone.stop();}
  });row();
  task=ctx.task('La bilen kjøre forbi, og følg tonen du hører.');
  const go=()=>{if (t>-half&&t<half) return;t=-half;stage.wake();};
  function done() {
    asked=true;
    task=ctx.task('Når ble tonen mørkere?',{choices:['Jevnt hele veien','Da bilen passerte deg','Da bilen var langt borte'],correct:1,wrong:'Se på kurven, eller kjør en gang til. Hvor faller den brattest?',
      onRight(){
        step=1;task.complete('Tonen er lys når bilen kommer mot deg, og mørk når den kjører bort.');ctx.clear('text');
        ctx.explain('<p>Bilen kjører etter sine egne bølger. Foran bilen ligger de tett, og bak er de strukket ut. Det heter <strong>dopplereffekten</strong>.</p>');
        ctx.controls('<div class="w2-row"><button type="button" id="f2-three">Sammenlign tre biler</button></div>').addEventListener('click',event=>{if (event.target.closest('#f2-three')) three();});
      }});
  }
  function three() {
    step=2;tone.stop();t=-9;ctx.clear('task','controls');
    ctx.describe(`Tre kurver, A, B og C, viser tonen fra tre biler som kjører forbi. Kurve ${'ABC'[order.indexOf(300)]} faller mest, og kurve ${'ABC'[order.indexOf(100)]} faller minst.`);
    task=ctx.task('Bilene har den samme motoren. Hvilken bil kjørte fortest?',{slot:'extra',choices:['Bil A','Bil B','Bil C'],row:true,correct:order.indexOf(300),wrong:'Jo fortere bilen kjører, desto mer blir bølgene presset sammen og strukket ut.',
      onRight(i){picked=i;task.complete('Den raskeste bilen endrer tonen mest. Politiets radar måler farten til biler på samme måte, med radiobølger.');ctx.finish();stage.wake();}});
    stage.wake();
  }
  const curve=(c,x,y,W,H,v,until,color,wide)=>{c.save();c.lineJoin=c.lineCap='round';c.strokeStyle=color;c.lineWidth=wide;c.beginPath();for (let i=0;i<=120;i++) {const q=-half+2*half*i/120;if (q>until) break;c[i?'lineTo':'moveTo'](x+W*i/120,y+H*.5-(toneRatio(q,v).ratio-1)*H*1.35);}c.stroke();c.restore();};
  return {
    leave(){tone.close();},
    key(event){if ((event.key===' '||event.key==='Enter')&&step<2) {go();return true;}return false;},
    step(dt) {
      compare=clamp(compare+(step===2?dt*(stage.reduced?99:2):0));
      if (t<-half||t>half+.6) return;t+=dt;
      if (loud&&step<2) {if (t<half) {const {ratio,distance}=toneRatio(t,speed);tone[tone.on?'set':'start'](235*ratio,.075*(near/distance)**.8);} else tone.stop();}
      if (t>=half&&!asked) done();
    },
    draw(c,w,h) {
      const s=Math.min(w/640,h/430),m=w*1.12/(2*half*speed),road=h*.37,flat=.4,cx=w/2,carX=v=>cx+v*speed*m,sky=c.createLinearGradient(0,0,0,road);sky.addColorStop(0,'#3f86bd');sky.addColorStop(1,'#cfe8ee');c.fillStyle=sky;c.fillRect(0,0,w,h);
      // Stand with spectators.
      const back=road-34*s;c.fillStyle='#58708a';c.beginPath();c.moveTo(0,back);c.lineTo(0,h*.1);c.lineTo(w,h*.1);c.lineTo(w,back);c.fill();const dots=seeded(4),n=Math.round(w/11);for (let r=0;r<4;r++) for (let i=0;i<n;i++) {c.fillStyle=['#e0574b','#f2c14e','#5fb0dd','#f4efe4','#6dbb82'][Math.floor(dots()*5)];c.beginPath();c.arc((i+.5+(r%2)*.5)*w/n,h*.135+r*(back-h*.15)/4,3.3*s,0,tau);c.fill();}
      c.fillStyle='#e8edf0';c.fillRect(0,back-10*s,w,10*s);c.fillStyle='#d23f3f';for (let x=0;x<w;x+=44*s) c.fillRect(x,back-10*s,22*s,10*s);
      const grass=h*.62;c.fillStyle='#5c9a52';c.fillRect(0,back,w,grass-back);c.fillStyle='#454c55';c.fillRect(0,road-22*s,w,40*s);c.fillStyle='#f1f1ea';c.fillRect(0,road-22*s,w,2.4*s);c.fillRect(0,road+16*s,w,2.4*s);
      // The waves, one ring for each beat.
      const now=clamp(t,-9,half+.6);if (now>=-half) {c.save();c.beginPath();c.rect(0,back,w,grass-back);c.clip();const first=Math.ceil((-half-.4)/beat),last=Math.floor(now/beat);for (let i=first;i<=last;i++) {const at=i*beat,age=now-at,r=age*soundSpeed*m;if (r<1||r>w*1.3) continue;c.globalAlpha=clamp(1-age*1.05)*.95;c.strokeStyle='#fffbe0';c.lineWidth=2.5;c.beginPath();c.ellipse(carX(at),road-2*s,r,r*flat,0,0,tau);c.stroke();}c.restore();}
      const shown=now<-half?-half*.72:Math.min(now,half+.5);racer(c,carX(shown),road+4*s,s*1.15,stage.time*(now>=-half&&now<half?1:0));
      // You, at the fence.
      const py=road+near*m*flat+12*s;c.save();c.translate(cx,py);c.scale(s*.82,s*.82);c.lineCap='round';c.fillStyle='#0003';c.beginPath();c.ellipse(0,1,23,6,0,0,tau);c.fill();c.strokeStyle='#2c3f5c';c.lineWidth=12;line(c,[-7,-28],[-8,-3]);c.stroke();line(c,[7,-28],[8,-3]);c.stroke();c.strokeStyle='#ffd23f';c.lineWidth=27;line(c,[0,-36],[0,-54]);c.stroke();c.fillStyle='#5a3a26';c.beginPath();c.arc(0,-80,13,0,tau);c.fill();c.strokeStyle='#ffd23f';c.lineWidth=8;line(c,[-14,-55],[-21,-34]);c.stroke();line(c,[14,-55],[21,-34]);c.stroke();c.restore();label(c,'deg',cx+27*s,py-13*s,{size:14,align:'left'});
      // The tone over time.
      c.fillStyle='#0b1f2b';c.fillRect(0,grass,w,h-grass);const x=Math.max(w*.13,84),y=grass+h*.05,W=w*.96-x,H=h-y-h*.035;c.fillStyle='#ffffff0d';c.beginPath();c.roundRect(x,y,W,H,8);c.fill();c.save();c.setLineDash([5,6]);c.strokeStyle='#ffffff55';c.lineWidth=1.6;line(c,[x,y+H/2],[x+W,y+H/2]);c.stroke();line(c,[x+W/2,y],[x+W/2,y+H]);c.stroke();c.restore();
      label(c,'lys tone',x-9,y+H*.13,{size:12.5,align:'right',color:'#ffe08a'});label(c,'mørk tone',x-9,y+H*.88,{size:12.5,align:'right',color:'#9fc8ff'});label(c,'bilen passerer',x+W/2+8,y+H*.1,{size:12.5,align:'left',color:'#cfdfe7'});
      if (now>=-half) {curve(c,x,y,W,H,speed,now,'#ffd27a',3.6);if (now<half) {const px=x+W*(now+half)/(2*half),py2=y+H*.5-(toneRatio(now,speed).ratio-1)*H*1.35;glow(c,px,py2,20,'#ffd27a',.9);c.fillStyle='#fff';c.beginPath();c.arc(px,py2,5,0,tau);c.fill();}}
      if (t<-half&&!asked) hintRing(c,stage,carX(shown),road-8*s,26*s);
      if (compare>0) {
        c.save();c.globalAlpha=smooth(0,1,compare);c.fillStyle='#0b1f2b';c.fillRect(0,0,w,h);const gap=h*.03,HH=(h-gap*4)/3,left=w*(w>560?.13:.19),WW=w*.96-left;
        order.forEach((v,i)=>{const yy=gap+i*(HH+gap);c.fillStyle=picked===i?'#5fe39b24':'#ffffff10';c.beginPath();c.roundRect(left,yy,WW,HH,10);c.fill();c.save();c.setLineDash([5,6]);c.strokeStyle='#ffffff45';c.lineWidth=1.5;line(c,[left,yy+HH/2],[left+WW,yy+HH/2]);c.stroke();line(c,[left+WW/2,yy],[left+WW/2,yy+HH]);c.stroke();c.restore();curve(c,left,yy,WW,HH,kmh(v),half,'#ffd27a',4);label(c,'ABC'[i],left*.5,yy+HH/2,{size:clamp(w*.04,22,32),weight:800});if (i===0) label(c,'lys tone',left+10,yy+15,{size:12.5,align:'left',color:'#ffe08a'});if (i===0) label(c,'mørk tone',left+10,yy+HH-14,{size:12.5,align:'left',color:'#9fc8ff'});if (picked>=0) label(c,`${v} km/t`,left+WW-12,yy+18,{size:14.5,align:'right',color:picked===i?'#8ff0b8':'#dbe8ee'});});c.restore();
      }
    }
  };
}};
function racer(c,x,y,s,spin) {
  c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#0004';c.beginPath();c.ellipse(0,3,46,5,0,0,tau);c.fill();
  c.fillStyle='#c8283a';c.beginPath();c.moveTo(-44,-9);c.lineTo(-40,-17);c.lineTo(-16,-20);c.quadraticCurveTo(-8,-25,2,-19);c.lineTo(20,-13);c.lineTo(48,-7);c.lineTo(48,-3);c.lineTo(-42,-3);c.closePath();c.fill();
  c.fillStyle='#fff';c.fillRect(-34,-11,58,3);c.fillStyle='#20272f';c.fillRect(-48,-28,4,16);c.fillRect(-52,-30,15,4.4);c.fillRect(40,-4,14,3.4);c.fillStyle='#f4d03f';c.beginPath();c.arc(-3,-22,6,0,tau);c.fill();c.fillStyle='#20303d';c.fillRect(-2,-24,6,3.4);
  for (const wx of [-29,27]) {c.fillStyle='#15191e';c.beginPath();c.arc(wx,-5,9.5,0,tau);c.fill();c.fillStyle='#b9c3cb';c.beginPath();c.arc(wx,-5,4,0,tau);c.fill();c.strokeStyle='#15191e';c.lineWidth=1.6;for (let i=0;i<3;i++) {const a=spin*30+i*Math.PI/3;line(c,[wx-4*Math.cos(a),-5-4*Math.sin(a)],[wx+4*Math.cos(a),-5+4*Math.sin(a)]);c.stroke();}}
  c.restore();
}
