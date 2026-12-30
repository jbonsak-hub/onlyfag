import {backdrop,label,clamp,lerp,smooth,seeded} from '../nucleon-engine.js?v=20261230-bf1';
import {tau,slider} from '../bolger-start/wave-kit.js?v=20261230-bf1';
import {traceRainbow} from '../waves-rainbow.js?v=20261125-refraction1';
import {line,hintRing,beam,arrowHead} from './parts.js?v=20261230-bf1';
const deg=Math.PI/180,waterIndex=1.33;

// ---------- The coin that appears ----------
// Lengths are in cup widths. The near edge of the cup is at x = 0, and the eye looks just over it.
export const cup={deep:1.05,coin:.72,half:.1,sight:40};
export function seenBottom(water,sight=cup.sight) {
  const steep=Math.asin(Math.sin(sight*deg)/waterIndex);
  return (cup.deep-water)*Math.tan(sight*deg)+water*Math.tan(steep);
}
export const coinChapter={id:'mynten',nav:'Brytning',title:'Mynten som dukker opp',mount(ctx) {
  const {stage}=ctx;let water=0,level=0,step=0,held=0,ray=0,ghost=0,pouring=0,task,flow=0;
  ctx.describe('En kopp sett fra siden, som om den var delt i to. En mynt ligger på bunnen. Et øye ser på skrå over kanten. Et eget bilde viser hva øyet ser.');
  ctx.say('<p>Det ligger en mynt i koppen, men kanten er i veien. Øyet og koppen skal stå helt i ro.</p>');
  const box=ctx.controls(slider('water','Hell vann i koppen',{min:0,max:100,value:0})),input=box.querySelector('input');
  const fill=v=>{water=clamp(v,0,1);input.value=water*100;stage.wake();};
  input.addEventListener('input',()=>fill(input.value/100));stage.canvas.dataset.grab='';
  task=ctx.task('Få hele mynten til å komme til syne.');
  function seen() {
    step=1;
    task=ctx.task('Mynten har ikke flyttet seg. Hva gjorde vannet?',{choices:['Det fikk mynten til å flyte litt opp','Det fikk lyset til å skifte retning','Det lyste opp bunnen av koppen'],correct:1,
      wrong:i=>i?'Mynten lå der hele tida. Det var kanten som var i veien.':'Se i koppen. Mynten ligger fortsatt på bunnen.',
      onRight(){
        step=2;task.complete('Lyset fra mynten skifter retning i vannflata. Slik kommer det over kanten og fram til øyet.');ctx.clear('text');
        ctx.explain('<p>Når en bølge skifter retning på vei inn i et nytt stoff, heter det <strong>brytning</strong>.</p>');
        const next=ctx.task('Mynten ser ut til å ligge høyere enn den gjør. Hva betyr det når du ser ned i et basseng?',{slot:'extra',choices:['Det er dypere enn det ser ut','Det er grunnere enn det ser ut'],correct:0,wrong:'Bunnen ser også ut til å ligge høyere enn den gjør. Er vannet dypere eller grunnere enn du tror?',
          onRight(){next.complete('Et basseng på 2 meter ser ut til å være 1,5 meter dypt. Vannet er dypere enn du tror.');ctx.finish();}});
        stage.wake();
      }});
  }
  const place=()=>{const {width:w,height:h}=stage,u=Math.min(h*.4,w*.4),x=w*.87-u,foot=h*.9,top=foot-cup.deep*u;return {w,h,u,x,foot,top,eye:[x-.84*u*.86,top-u*.86]};};
  let drag=null;
  return {
    pointer:{down(x,y,id){const p=place();if (step||x<p.x-10||y<p.top-p.u*.3) return;drag=id;fill((p.foot-y)/p.u);},move(x,y,id){if (id===drag) fill((place().foot-y)/place().u);},up(){drag=null;},cancel(){drag=null;}},
    key(event){const d={ArrowUp:.05,ArrowRight:.05,ArrowDown:-.05,ArrowLeft:-.05}[event.key];if (d&&!step) fill(water+d);return Boolean(d);},
    step(dt) {
      if (step) water=Math.max(water,.98);
      const before=level;level+=clamp(water-level,-dt*1.3,dt*(stage.reduced?9:.55));pouring=clamp(pouring+(level-before>.0004?dt*9:-dt*6));flow+=dt;
      held=step===0&&seenBottom(level)<cup.coin-cup.half+.012?held+dt:0;if (held>.45) seen();
      ray=clamp(ray+(step===2?dt*1.1:0));ghost=clamp(ghost+(step===2&&ray>=1?dt*1.4:0));
    },
    draw(c,w,h) {
      const p=place(),{u,x,foot,top,eye}=p,s=u/250,Y=v=>foot-v*u,X=v=>x+v*u;
      const wall=c.createLinearGradient(0,0,0,h);wall.addColorStop(0,'#2b4a63');wall.addColorStop(1,'#1a3044');c.fillStyle=wall;c.fillRect(0,0,w,h);
      const desk=c.createLinearGradient(0,foot,0,h);desk.addColorStop(0,'#a9794e');desk.addColorStop(1,'#6b4a30');c.fillStyle=desk;c.fillRect(0,foot+7*s,w,h);
      // The cup, cut through the middle.
      const t=11*s;c.fillStyle='#0f2130';c.fillRect(x,top,u,foot-top);
      if (level>.004) {const wet=c.createLinearGradient(0,Y(level),0,foot);wet.addColorStop(0,'#4db4dcaa');wet.addColorStop(1,'#1d6f9ccc');c.fillStyle=wet;c.fillRect(x,Y(level),u,level*u);}
      c.fillStyle='#e9e2d4';c.beginPath();c.roundRect(x-t,top-4*s,t,foot-top+4*s+t,[5*s,0,0,10*s]);c.fill();c.beginPath();c.roundRect(x+u,top-4*s,t,foot-top+4*s+t,[0,5*s,10*s,0]);c.fill();c.fillRect(x-t+8*s,foot,u+2*t-16*s,t);
      c.fillStyle='#c94f4f';c.fillRect(x-t,top+34*s,t,20*s);c.fillRect(x+u,top+34*s,t,20*s);
      const coin=(y,a,dashed)=>{c.save();c.globalAlpha=a;const cy=y-7*s,r=cup.half*u;if (dashed) {c.setLineDash([5,4]);c.strokeStyle='#ffe08a';c.lineWidth=2.2;c.beginPath();c.roundRect(X(cup.coin)-r,cy-7*s,2*r,14*s,6*s);c.stroke();} else {const g=c.createLinearGradient(X(cup.coin)-r,0,X(cup.coin)+r,0);g.addColorStop(0,'#c98f2c');g.addColorStop(.4,'#ffe59a');g.addColorStop(1,'#b87b1e');c.fillStyle=g;c.beginPath();c.roundRect(X(cup.coin)-r,cy-7*s,2*r,14*s,6*s);c.fill();}c.restore();};
      coin(foot,1);
      // The line of sight just over the edge, and the light from the coin.
      const at=(cup.deep-level)*Math.tan(cup.sight*deg);
      if (step<2) {
        const end=[X(at),Y(level)];
        c.save();c.setLineDash([6,7]);c.strokeStyle='#d9ecf5';c.lineWidth=2.2;line(c,eye,end,[X(seenBottom(level)),foot]);c.stroke();c.restore();
      } else {
        // The ray from the middle of the coin: find where it leaves the water.
        let lo=0,hi=cup.coin;for (let i=0;i<30;i++) {const m=(lo+hi)/2,a=Math.atan2(cup.coin-m,level),b=Math.asin(Math.min(1,Math.sin(a)*waterIndex)),yy=(X(m)-eye[0])/Math.tan(b);if (yy<Y(level)-eye[1]) lo=m;else hi=m;}
        const s1=[X(lo),Y(level)],start=[X(cup.coin),foot-12*s],one=clamp(ray*2),two=clamp(ray*2-1);beam(c,[start,[lerp(start[0],s1[0],one),lerp(start[1],s1[1],one)]],'#ffe27a',3.2);if (two>0) beam(c,[s1,[lerp(s1[0],eye[0],two),lerp(s1[1],eye[1],two)]],'#ffe27a',3.2);
        if (ghost>0) {const slope=(s1[1]-eye[1])/(s1[0]-eye[0]),gy=s1[1]+(X(cup.coin)-s1[0])*slope;c.save();c.globalAlpha=ghost;c.setLineDash([5,7]);c.strokeStyle='#ffe08a';c.lineWidth=2;line(c,s1,[X(cup.coin),gy]);c.stroke();c.restore();coin(gy+7*s,ghost,true);}
      }
      if (level>.004) {c.strokeStyle='#d8f6ff';c.lineWidth=2.4;c.beginPath();for (let i=0;i<=40;i++) c[i?'lineTo':'moveTo'](x+i/40*u,Y(level)+(.8+2.4*pouring)*s*Math.sin(i*.8+flow*7)*(pouring>.02||level<1?1:.4));c.stroke();}
      if (pouring>.02) {c.save();c.globalAlpha=pouring;c.strokeStyle='#8edcf5';c.lineWidth=9*s*pouring;c.lineCap='round';line(c,[X(.86),top-u*.42],[X(.86)+3*s,Y(level)]);c.stroke();c.restore();}
      const jug=smooth(0,1,pouring);if (step===0) {c.save();c.translate(X(.98)-jug*6*s,top-u*.47);c.rotate(-.35-jug*.5);c.scale(s*.86,s*.86);c.fillStyle='#bfe6f4cc';c.beginPath();c.moveTo(-18,-22);c.lineTo(62,-22);c.lineTo(56,46);c.lineTo(-4,46);c.closePath();c.fill();c.fillStyle='#4fb3dacc';c.beginPath();c.moveTo(-14,-6);c.lineTo(60,2);c.lineTo(56,46);c.lineTo(-4,46);c.fill();c.strokeStyle='#eafaff';c.lineWidth=3;c.beginPath();c.moveTo(-18,-22);c.lineTo(62,-22);c.lineTo(56,46);c.lineTo(-4,46);c.closePath();c.stroke();c.beginPath();c.arc(66,10,17,-1.3,1.3);c.stroke();c.restore();}
      // The eye.
      c.save();c.translate(...eye);c.rotate((90-cup.sight)*deg);c.scale(s*1.15,s*1.15);c.fillStyle='#fff';c.beginPath();c.moveTo(4,0);c.quadraticCurveTo(-18,-27,-44,0);c.quadraticCurveTo(-18,27,4,0);c.fill();c.fillStyle='#2d7a6b';c.beginPath();c.ellipse(-9,0,8,13,0,0,tau);c.fill();c.fillStyle='#0c1a20';c.beginPath();c.ellipse(-6,0,4,7,0,0,tau);c.fill();c.strokeStyle='#e8b48c';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(6,-3);c.quadraticCurveTo(-18,-32,-48,0);c.stroke();c.restore();
      // What the eye sees: every height in the picture is one direction of sight.
      const R=Math.min(h*.2,w*.17,(x-t)*.42),vx=Math.max(R+12,(x-t)*.42),vy=h*.985-R*.86-10;c.save();c.fillStyle='#ffffff14';c.strokeStyle='#bcd6e2';c.lineWidth=2;c.beginPath();c.roundRect(vx-R*1.12,vy-R*.94,R*2.24,R*1.8,14);c.fill();c.stroke();
      const rx=R*.92,ry=R*.62,cy=vy+R*.12;c.fillStyle='#e9e2d4';c.beginPath();c.ellipse(vx,cy,rx+7*s,ry+6*s,0,0,tau);c.fill();c.beginPath();c.ellipse(vx,cy,rx,ry,0,0,tau);c.clip();c.fillStyle='#b9b09e';c.fillRect(vx-R,cy-R,2*R,2*R);
      // From the far edge (top) to the near edge (bottom).
      const ex=-eyeOut(p),ey=(top-eye[1])/u,hits=v=>{const a=lerp(farAngle(ex,ey),cup.sight,v),sx=ex+(ey+cup.deep-level)*Math.tan(a*deg);return sx+level*Math.tan(Math.asin(Math.sin(a*deg)/waterIndex));};
      let bottom=1,near=0,edge=0;for (let i=0;i<=80;i++) {const v=i/80,b=hits(v);if (b>1) bottom=v;if (b>cup.coin+cup.half) near=v;if (b>cup.coin-cup.half) edge=v;}
      if (bottom<1) {c.fillStyle='#d5ccb9';c.beginPath();c.ellipse(vx,cy-ry+2*ry*bottom+ry*1.1,rx*1.02,ry*1.1,0,0,tau);c.fill();}
      if (level>.004) {c.fillStyle='#4bb6e059';c.fillRect(vx-R,cy-R,2*R,2*R);}
      if (near<1) {const a=cy-ry+2*ry*near,b=cy-ry+2*ry*Math.min(edge,near+.5),g=c.createLinearGradient(vx-R*.4,0,vx+R*.4,0);g.addColorStop(0,'#c98f2c');g.addColorStop(.4,'#ffe59a');g.addColorStop(1,'#b87b1e');const high=Math.max(b-a,ry*.42);c.fillStyle=g;c.strokeStyle='#8a5c14';c.lineWidth=2;c.beginPath();c.ellipse(vx,a+high/2,R*.36,high/2,0,0,tau);c.fill();c.stroke();}
            c.restore();label(c,'Dette ser øyet',vx,vy-R*.94-14,{size:14,color:'#dcebf2'});
      if (step===0&&water===0) hintRing(c,stage,X(.5),foot-26*s,14*s);
    }
  };
}};
const eyeOut=p=>(p.x-p.eye[0])/p.u,farAngle=(ex,ey)=>Math.atan2(1-ex,ey)/deg;

// ---------- Two wheels that turn, and why light does the same ----------
export const sandSpeed=.55,ground={start:[64,344],edge:318,ball:556,axle:50,right:40};
// Both wheels share one axle. While one wheel is in the sand, the pair turns.
export function rollWheels(aim,ratio=sandSpeed) {
  const {start,edge,axle}=ground,after=Math.asin(ratio*Math.sin(aim*deg)),path=[];
  let [x,y]=start,a=aim*deg,on=0;const half=axle/2*Math.abs(Math.sin(aim*deg));
  for (let i=0;i<900&&x<700&&y>-60&&y<500;i++) {
    const ahead=clamp((x+half-edge)/(2*half||1));on=x+half<edge?0:half?ahead:1;
    a=lerp(aim*deg,after,on);const v=lerp(1,ratio,on)*2.2;path.push([x,y,a,on]);x+=Math.cos(a)*v;y-=Math.sin(a)*v;
  }
  return path;
}
export const crossing=(path,x)=>{const i=path.findIndex(p=>p[0]>=x);return i<0?null:path[i][1];};
const target=crossing(rollWheels(ground.right),ground.ball);
export const wheelsChapter={id:'hjulene',nav:'Farten',title:'Hjulene som svinger i sanda',mount(ctx) {
  const {stage}=ctx,random=seeded(5),grains=Array.from({length:520},()=>[random(),random(),random()]),stones=Array.from({length:240},()=>[random(),random(),random()]);
  let aim=26,run=null,at=0,step=0,waves=0,phase=0,task,hit=0,knob,held=null,moved=false,rest=0;
  ctx.describe('Et fortau med asfalt til venstre og en strand med sand til høyre, sett ovenfra. To hjul på samme aksel står klare på asfalten. En ball ligger i sanda.');
  ctx.say('<p>To hjul sitter på den samme akselen. På asfalt triller de fort. I sand går de saktere.</p>');
  const aimAt=v=>{if (run&&step<4) return;aim=clamp(v,step===2?-20:0,52);if (knob) knob.value=aim;moved=true;stage.wake();};
  function setup() {
    const box=ctx.controls(slider('aim','Retning',{min:step===2?-20:0,max:52,step:.5,value:aim})+(step<4?'<div class="w2-row"><button type="button" class="w2-big" id="f2-roll">Trill</button></div>':''));knob=box.querySelector('input');knob.addEventListener('input',()=>aimAt(Number(knob.value)));
    box.querySelector('button')?.addEventListener('click',()=>{if (run) return;run=rollWheels(aim).filter(p=>p[0]<=ground.ball+(step?-70:6));at=0;rest=0;hit=0;task.hint('');stage.wake();});
  }
  setup();stage.canvas.dataset.grab='';task=ctx.task('Treff ballen i sanda.');
  function landed() {
    const y=run.at(-1)[0]>ground.ball?crossing(run,ground.ball):null;
    if (step===0) {
      if (y!==null&&Math.abs(y-target)<21) {
        step=1;hit=1;task.complete('Hjulene svingte da de kom ut i sanda.');ctx.clear('text','controls');
        task=ctx.task('Hvorfor svingte de?',{slot:'extra',choices:['Det ene hjulet ble bremset før det andre','Sanda dyttet hjulene til siden','Hjulene ble tyngre i sanda'],correct:0,wrong:'Se på sporene. Kom begge hjulene ut i sanda samtidig?',
          onRight(){task.complete('Hjulet som kom først ut i sanda, ble bremset først. Det andre fortsatte like fort, og da svingte de.');ctx.clear('task');step=2;run=null;setup();task=ctx.task('Få hjulene ut i sanda uten at de svinger.',{slot:'task'});ctx.clear('extra');}});
        return;
      }
      task.hint(y===null||y<target?'Hjulene gikk over ballen. Se hvor de svingte.':'Hjulene gikk under ballen. Se hvor de svingte.');
    } else if (step===2) {
      if (Math.abs(aim)<=2) {
        step=3;task.complete('Begge hjulene kom ut i sanda samtidig. De ble bremset, men de svingte ikke.');
        ctx.controls('<div class="w2-row"><button type="button" id="f2-light">Bytt ut hjulene med lys</button></div>').addEventListener('click',event=>{if (event.target.closest('#f2-light')) light();});
        return;
      }
      task.hint('De svingte. Hvilken retning får begge hjulene ut i sanda samtidig?');
    }
    rest=.001;
  }
  function light() {
    step=4;run=null;aim=40;ctx.clear('task');ctx.heading('Lys svinger av samme grunn');setup();
    ctx.describe('Lysbølger går fra luft og ned i vann. Bølgetoppene er tegnet som streker. I vannet ligger de tettere og har en annen retning.');
    ctx.explain('<p>Strekene er bølgetopper. I vann går lyset saktere enn i luft, så den delen av bølgen som når vannet først, blir bremset først.</p><p>Treffer lyset rett på, blir det bremset uten å svinge.</p>');ctx.finish();stage.wake();
  }
  const map=()=>{const {width:w,height:h}=stage,s=Math.min(w/640,h/430);return {w,h,s,x:(w-640*s)/2,y:(h-430*s)/2};};
  return {
    pointer:{down(x,y,id){if (run&&step<4) return;held=id;this.move(x,y,id);},move(x,y,id){if (id!==held) return;const m=map(),X=(x-m.x)/m.s,Y=(y-m.y)/m.s,from=step>=4?[ground.edge,215]:ground.start;if (step>=4) aimAt(Math.atan2(Y-from[1],from[0]-X)/deg);else if (X>from[0]+12) aimAt(Math.atan2(from[1]-Y,X-from[0])/deg);},up(){held=null;},cancel(){held=null;}},
    key(event){const d={ArrowUp:1,ArrowDown:-1,ArrowLeft:-1,ArrowRight:1}[event.key];if (d) aimAt(aim+d);return Boolean(d);},
    step(dt) {
      waves=clamp(waves+(step===4?dt*(stage.reduced?99:1.2):0));if (step===4&&!stage.reduced) phase+=dt*tau*.7;
      if (run&&at<run.length-1) {at=Math.min(run.length-1,at+dt*(stage.reduced?900:125));if (at>=run.length-1&&(step===0||step===2)) landed();}
      else if (run&&step!==1&&step!==3&&!rest) rest=.001;
      if (rest) {rest+=dt;if (rest>1.5) {run=null;rest=0;}}
    },
    draw(c,w,h) {
      const m=map(),{s}=m;
      if (waves<1) {
        const X=v=>m.x+v*s,Y=v=>m.y+v*s,ex=X(ground.edge);c.fillStyle='#4b5561';c.fillRect(0,0,w,h);
        for (const [a,b,k] of stones) {c.fillStyle=k>.5?'#5f6975':'#3c4550';c.fillRect(a*ex,b*h,2.4*s,2*s);}
        c.fillStyle='#e0c88f';c.fillRect(ex,0,w-ex,h);for (const [a,b,k] of grains) {c.fillStyle=k>.6?'#f2dfb0':'#c4a969';c.beginPath();c.arc(ex+a*(w-ex),b*h,(1+k*1.4)*s,0,tau);c.fill();}
        c.fillStyle='#cfd6dc';c.fillRect(ex-5*s,0,5*s,h);c.fillStyle='#8b949d';for (let y=0;y<h;y+=46*s) c.fillRect(ex-5*s,y,5*s,2*s);
        const bx=X(ground.ball),by=Y(target);if (step<2) {c.fillStyle='#0002';c.beginPath();c.ellipse(bx+4*s,by+5*s,19*s,17*s,0,0,tau);c.fill();const colors=['#e5484d','#fff','#3b82d6','#fff','#f2b632','#fff'];colors.forEach((color,i)=>{c.fillStyle=color;c.beginPath();c.moveTo(bx,by);c.arc(bx,by,18*s,i*tau/6+hit,(i+1)*tau/6+hit);c.fill();});c.fillStyle='#fff';c.beginPath();c.arc(bx,by,4.4*s,0,tau);c.fill();}
        const path=run??[[...ground.start,aim*deg,0]],last=Math.floor(run?at:0),wheel=(p,side)=>[X(p[0]+Math.sin(p[2])*side*ground.axle/2),Y(p[1]+Math.cos(p[2])*side*ground.axle/2)];
        if (!run) {const a=aim*deg,L=120;c.save();c.setLineDash([8,7]);c.strokeStyle='#fff';c.lineWidth=2.6;line(c,[X(ground.start[0]+Math.cos(a)*34),Y(ground.start[1]-Math.sin(a)*34)],[X(ground.start[0]+Math.cos(a)*L),Y(ground.start[1]-Math.sin(a)*L)]);c.stroke();c.restore();arrowHead(c,X(ground.start[0]+Math.cos(a)*(L+8)),Y(ground.start[1]-Math.sin(a)*(L+8)),-a,11*s,'#fff');if (!moved) hintRing(c,stage,X(ground.start[0]+Math.cos(a)*L),Y(ground.start[1]-Math.sin(a)*L),16*s);}
        // Tracks, and the axle at equal intervals of time.
        if (last>1) {for (const [side,color] of [[-1,'#ffd98a'],[1,'#8fd8ff']]) {for (const [paint,wide] of [['#26313c99',7*s],[color,3.4*s]]) {c.strokeStyle=paint;c.lineWidth=wide;c.lineJoin='round';c.beginPath();for (let i=0;i<=last;i+=2) c[i?'lineTo':'moveTo'](...wheel(path[i],side));c.stroke();}}
          c.strokeStyle='#ffffff';c.lineWidth=2.2*s;for (let i=0;i<=last;i+=14) {line(c,wheel(path[i],-1),wheel(path[i],1));c.globalAlpha=.62;c.stroke();}c.globalAlpha=1;}
        const p=path[last],[ax,ay]=wheel(p,-1),[zx,zy]=wheel(p,1);c.strokeStyle='#27323c';c.lineWidth=6*s;line(c,[ax,ay],[zx,zy]);c.stroke();c.strokeStyle='#dfe7ec';c.lineWidth=2.6*s;c.stroke();
        for (const [px,py,color] of [[ax,ay,'#f0a52c'],[zx,zy,'#2f9bd8']]) {c.save();c.translate(px,py);c.rotate(-p[2]);c.fillStyle='#161d24';c.beginPath();c.roundRect(-17*s,-6.5*s,34*s,13*s,5*s);c.fill();c.fillStyle=color;c.beginPath();c.roundRect(-8*s,-6.5*s,16*s,13*s,2*s);c.fill();const roll=(last*.9)%8;c.strokeStyle='#ffffff40';c.lineWidth=1.4*s;for (let i=-16+roll;i<17;i+=8) {line(c,[i*s,-6*s],[i*s,6*s]);c.stroke();}c.restore();}
        label(c,'asfalt',ex-18,h-20,{size:15,align:'right'});label(c,'sand',ex+14,h-20,{size:15,align:'left'});
      }
      if (waves>0) {
        c.save();c.globalAlpha=smooth(0,1,waves);const ex=m.x+ground.edge*s,ey=m.y+215*s,a=aim*deg,b=Math.asin(Math.sin(a)/waterIndex),air=c.createLinearGradient(0,0,ex,0);air.addColorStop(0,'#13293c');air.addColorStop(1,'#1f4058');c.fillStyle=air;c.fillRect(0,0,ex,h);
        const wet=c.createLinearGradient(ex,0,w,0);wet.addColorStop(0,'#1f7fae');wet.addColorStop(1,'#0e4b74');c.fillStyle=wet;c.fillRect(ex,0,w-ex,h);
        const long=38*s,B=88*s;
        // Crests: the phase along the surface is the same on both sides.
        const crest=(x,y,angle,bright)=>{c.strokeStyle='#ffe27a';c.globalAlpha=smooth(0,1,waves)*bright;c.lineWidth=3.2*Math.max(.8,s);line(c,[x-Math.sin(angle)*B,y-Math.cos(angle)*B],[x+Math.sin(angle)*B,y+Math.cos(angle)*B]);c.stroke();};
        c.save();c.beginPath();c.rect(0,0,ex,h);c.clip();for (let i=-3;i<16;i++) {const d=(i-(phase/tau)%1)*long;crest(ex-Math.cos(a)*d,ey+Math.sin(a)*d,a,.95);}c.restore();
        const wide=Math.cos(b)/Math.cos(a);c.save();c.beginPath();c.rect(ex,0,w-ex,h);c.clip();for (let i=-3;i<20;i++) {const d=(i+(phase/tau)%1)*long/waterIndex,x=ex+Math.cos(b)*d,y=ey-Math.sin(b)*d;c.strokeStyle='#ffe27a';c.globalAlpha=smooth(0,1,waves)*.95;c.lineWidth=3.2*Math.max(.8,s);line(c,[x-Math.sin(b)*B*wide,y-Math.cos(b)*B*wide],[x+Math.sin(b)*B*wide,y+Math.cos(b)*B*wide]);c.stroke();}c.restore();
        c.globalAlpha=smooth(0,1,waves);c.strokeStyle='#d9f4ff';c.lineWidth=2.4;line(c,[ex,0],[ex,h]);c.stroke();
        for (const [x,y,angle] of [[ex-Math.cos(a)*168*s,ey+Math.sin(a)*168*s,a],[ex+Math.cos(b)*175*s,ey-Math.sin(b)*175*s,b]]) {c.strokeStyle='#fff';c.lineWidth=3;line(c,[x-Math.cos(angle)*24*s,y+Math.sin(angle)*24*s],[x+Math.cos(angle)*24*s,y-Math.sin(angle)*24*s]);c.stroke();arrowHead(c,x+Math.cos(angle)*30*s,y-Math.sin(angle)*30*s,-angle,10*s,'#fff');}
        label(c,'luft',16,20,{size:15,align:'left'});label(c,'vann',w-16,h-20,{size:15,align:'right'});c.restore();
      }
    }
  };
}};

// ---------- Paint a rainbow ----------
// The bow is a little wider than in nature, so the colours can be told apart.
export const bow={inner:.915,outer:1};
const hues=['#8f5bff','#4d6bff','#2fb6ff','#35d977','#f3e94a','#ff9d33','#ff4b44'];
const mix=u=>{const i=clamp(u,0,.9999)*(hues.length-1),k=Math.floor(i),a=hues[k],b=hues[k+1],f=i-k;return '#'+[1,3,5].map(n=>Math.round(lerp(parseInt(a.slice(n,n+2),16),parseInt(b.slice(n,n+2),16),f)).toString(16).padStart(2,'0')).join('');};
export const rainbowChapter={id:'regnbue',nav:'Regnbuen',title:'Mal en regnbue',mount(ctx) {
  const {stage}=ctx,random=seeded(33),colors=Array.from({length:24},(_,i)=>mix(i/23)),found=new Uint8Array(36),shine=[],grey=[];
  let brush=null,held=null,moved=false,done=0,step=0,inside=0,task,spawn=0,show=0,drop=0;
  ctx.describe('Du står med ryggen til og ser mot en regntung himmel. Skyggen din peker rett fram.');
  ctx.say('<p>Alle regndråpene får det samme sollyset. Bare noen få sender farger til øyet ditt.</p>');
  task=ctx.task('Dra regnbyga over himmelen, og finn alle dråpene som lyser.');stage.canvas.dataset.grab='';
  const place=()=>{const {width:w,height:h}=stage,R=Math.min(h*.7,w*.465),land=h*.8;return {w,h,s:Math.min(w/640,h/430),R,land,cx:w/2,cy:land+R*.09};};
  const start=()=>{const p=place();return [p.w*.5,p.h*.36];};
  const rain=(x,y)=>{brush=[clamp(x,0,stage.width),clamp(y,0,place().land)];stage.wake();};
  function painted() {
    done=.001;task.complete('Bare dråpene i denne buen sender fargene mot deg. Rødt ligger ytterst, og fiolett innerst.');ctx.clear('text');
    ctx.controls('<div class="w2-row"><button type="button" id="f2-drop">Se inn i en dråpe</button></div>').addEventListener('click',event=>{if (event.target.closest('#f2-drop')) look();});
  }
  function look() {
    step=1;ctx.clear('task','controls');
    ctx.describe('En stor regndråpe. Sollyset kommer inn ved 1, går til baksiden ved 2 og ut igjen ved 3. Rødt og fiolett lys går hver sin vei.');
    task=ctx.task('Følg lyset gjennom dråpen. Hvor blir det reflektert?',{choices:['Ved 1','Ved 2','Ved 3'],row:true,correct:1,wrong:'Lyset blir reflektert der det snur og går tilbake.',
      onRight(){
        task.complete('Ved 2 blir lyset reflektert. Ved 1 og 3 blir det brutt.');
        ctx.explain('<p>Fiolett lys svinger litt mer enn rødt. Derfor skiller fargene lag. Det heter <strong>fargespredning</strong>.</p>');
        const last=ctx.task('Du ser en regnbue. Hvor er sola?',{slot:'extra',choices:['Bak deg','Bak regnbuen','Rett over deg'],correct:0,wrong:'Se på dråpen. Lyset snur og går tilbake dit det kom fra.',
          onRight(){step=2;last.complete('Stå med ryggen mot sola, og se mot regnet. Skyggen av hodet ditt peker mot midten av buen.');ctx.clear('task');ctx.describe('Du står med ryggen mot sola og ser regnbuen. Skyggen din peker mot midten av buen.');ctx.finish();stage.wake();}});
        stage.wake();
      }});
    stage.wake();
  }
  return {
    pointer:{down(x,y,id){if (step||done) return;held=id;moved=true;rain(x,y);},move(x,y,id){if (id===held) rain(x,y);},up(){held=null;},cancel(){held=null;}},
    key(event){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];if (d&&!step&&!done) {moved=true;const [x,y]=brush??start(),k=stage.width*.03;held=null;rain(x+d[0]*k,y+d[1]*k);spawn+=.35;}return Boolean(d);},
    resize(){shine.length=grey.length=0;brush=null;if (!done) found.fill(0);},
    step(dt) {
      if (done) done+=dt;inside=clamp(inside+(step===1?1:-1)*dt*(stage.reduced?99:2));if (inside>=1) drop=clamp(drop+dt*(stage.reduced?99:.5));show+=dt;
      const p=place(),b=brush??start(),r=Math.max(34,p.R*.15);
      if (!done&&moved) spawn+=held!==null?dt:0;
      for (let n=0;spawn>0&&!done&&n<64;n++) {
        spawn-=1/1500;const a=random()*tau,q=r*Math.sqrt(random()),x=b[0]+q*Math.cos(a),y=b[1]+q*Math.sin(a);if (y>p.land) continue;
        const u=Math.hypot(x-p.cx,y-p.cy)/p.R;
        if (u>=bow.inner&&u<=bow.outer) {const v=(u-bow.inner)/(bow.outer-bow.inner);if (shine.length<1700) shine.push([x,y,Math.round(v*23),random()]);const turn=(Math.atan2(p.cy-y,x-p.cx)/Math.PI-.04)/.92;found[clamp(Math.floor(turn*36),0,35)]++;}
        else if (n%4===0&&grey.length<420) grey.push([x,y,0,.5+random()]);
      }
      if (spawn<0) spawn=0;
      for (const g of grey) {g[2]+=dt;g[1]+=dt*90*g[3];}while (grey[0]?.[2]>.7) grey.shift();
      if (!done&&found.reduce((n,v)=>n+(v>2),0)>=32) painted();
    },
    draw(c,w,h) {
      const p=place(),{s,R,land,cx,cy}=p,sky=c.createLinearGradient(0,0,0,land);sky.addColorStop(0,'#33475f');sky.addColorStop(.65,'#5d7389');sky.addColorStop(1,'#93a3ab');c.fillStyle=sky;c.fillRect(0,0,w,h);
      c.save();c.globalAlpha=.5;for (const [a,b,k] of [[.12,.06,.2],[.4,.02,.26],[.72,.05,.24],[.95,.1,.2]]) {const g=c.createRadialGradient(a*w,b*h,0,a*w,b*h,k*w);g.addColorStop(0,'#202f42');g.addColorStop(1,'#202f4200');c.fillStyle=g;c.fillRect(0,0,w,h*.5);}c.restore();
      c.save();c.beginPath();c.rect(0,0,w,land);c.clip();
      if (done) {const a=clamp(done/1.4);c.save();c.globalAlpha=.1*a;c.fillStyle='#fff';c.beginPath();c.arc(cx,cy,R*bow.inner,0,tau);c.fill();c.restore();const n=24;for (let i=0;i<n;i++) {c.globalAlpha=.78*a;c.strokeStyle=colors[i];c.lineWidth=R*(bow.outer-bow.inner)/n+1;c.beginPath();c.arc(cx,cy,R*lerp(bow.inner,bow.outer,(i+.5)/n),Math.PI,tau);c.stroke();}c.globalAlpha=1;}
      c.strokeStyle='#c9d9e4';for (const g of grey) {c.globalAlpha=.55*(1-g[2]/.7);c.lineWidth=1.4;line(c,[g[0],g[1]],[g[0]-1,g[1]+8*s]);c.stroke();}
      c.globalAlpha=1;const fade=done?clamp(1.6-done*.7):1;if (fade>0) for (const [x,y,i,k] of shine) {c.globalAlpha=fade*(.72+.28*Math.sin(show*3+k*20));c.fillStyle=colors[i];c.beginPath();c.arc(x,y,(1.7+k*1.3)*Math.max(.8,s),0,tau);c.fill();}
      c.globalAlpha=1;c.restore();
      // Fields, and you with your shadow.
      c.fillStyle='#4f6b52';c.beginPath();c.moveTo(0,land);for (let x=0;x<=w;x+=8) c.lineTo(x,land-(7+5*Math.sin(x/w*9+1)+3*Math.sin(x/w*23))*s);c.lineTo(w,h);c.lineTo(0,h);c.fill();const field=c.createLinearGradient(0,land,0,h);field.addColorStop(0,'#c9b25c');field.addColorStop(1,'#8d8a3f');c.fillStyle=field;c.fillRect(0,land,w,h-land);
      c.strokeStyle='#7f7a3466';c.lineWidth=2;for (let i=-7;i<=7;i++) {line(c,[cx+i*26*s,land],[cx+i*105*s,h]);c.stroke();}
      const fx=cx-w*.2,fy=h-4*s,H=Math.min(h*.31,140*s),hx=cx,hy=land+13*s;c.fillStyle='#2f331c99';c.beginPath();c.moveTo(fx-15*s,fy);c.lineTo(hx-9*s,hy+5*s);c.quadraticCurveTo(hx+2*s,hy-7*s,hx+9*s,hy+3*s);c.lineTo(fx+17*s,fy);c.fill();
      c.save();c.translate(fx,fy);c.scale(H/150,H/150);c.lineCap='round';c.strokeStyle='#233650';c.lineWidth=17;line(c,[-10,-46],[-11,0]);c.stroke();line(c,[10,-46],[11,0]);c.stroke();c.fillStyle='#f0b429';c.beginPath();c.moveTo(-23,-103);c.quadraticCurveTo(0,-114,23,-103);c.lineTo(28,-40);c.lineTo(-28,-40);c.fill();c.strokeStyle='#d99e1d';c.lineWidth=12;line(c,[-24,-96],[-31,-52]);c.stroke();line(c,[24,-96],[31,-52]);c.stroke();c.fillStyle='#e2a71f';c.beginPath();c.arc(0,-124,18,0,tau);c.fill();c.strokeStyle='#fff6';c.lineWidth=2.4;c.beginPath();c.arc(0,-124,18,-2.5,-.7);c.stroke();c.restore();
      if (!done) {const b=brush??start(),r=Math.max(34,R*.15);c.save();c.fillStyle='#e6eef4';c.globalAlpha=.95;const cy2=b[1]-r*1.02;for (const [a,d,k] of [[-.55,.06,.42],[0,-.12,.56],[.55,.05,.44],[.15,.14,.5]]) {c.beginPath();c.arc(b[0]+a*r,cy2+d*r,k*r*.72,0,tau);c.fill();}c.restore();if (!moved) hintRing(c,stage,b[0],b[1],r*.8);}
      if (inside>0) {
        c.save();c.globalAlpha=smooth(0,1,inside);backdrop(c,w,h,'#28557a');const r=Math.min(h*.31,w*.29),ox=w*.56,oy=h*.45,P=([a,b])=>[ox+a*r,oy+b*r];
        const g=c.createRadialGradient(ox-r*.3,oy-r*.35,r*.1,ox,oy,r);g.addColorStop(0,'#9ddcf566');g.addColorStop(.8,'#3f9cc855');g.addColorStop(1,'#c9f2ffaa');c.fillStyle=g;c.beginPath();c.arc(ox,oy,r,0,tau);c.fill();c.strokeStyle='#d9f6ff';c.lineWidth=2.6;c.stroke();c.fillStyle='#ffffff66';c.beginPath();c.ellipse(ox-r*.42,oy-r*.62,r*.2,r*.09,-.6,0,tau);c.fill();
        // The difference between the colours is larger here than in water.
        const rays=[[1.318,'#ff5a4f'],[1.335,'#ffe14d'],[1.352,'#54d67c'],[1.37,'#7f6bff']].map(([n,color])=>[traceRainbow(n,.86),color]),first=rays[0][0],k=drop*4;
        beam(c,[[0,P(first.entry)[1]],[lerp(0,P(first.entry)[0],clamp(k)),P(first.entry)[1]]],'#ffffff',4.4);
        for (const [q,color] of rays) {const a=P(q.entry),b=P(q.reflection),d=P(q.exit),L=w*1.2,e=[d[0]+q.outgoing[0]*L,d[1]+q.outgoing[1]*L];for (const [from,to,u] of [[a,b,clamp(k-1)],[b,d,clamp(k-2)],[d,e,clamp(k-3)]]) if (u>0) beam(c,[from,[lerp(from[0],to[0],u),lerp(from[1],to[1],u)]],color,2.6,.95);}
        const mark=(q,n,dx,dy)=>{const [x,y]=P(q);c.fillStyle='#fff';c.beginPath();c.arc(x+dx,y+dy,14,0,tau);c.fill();label(c,String(n),x+dx,y+dy+1,{size:15.5,weight:800,color:'#0e2a3c',halo:false});};mark(first.entry,1,-4,-24);mark(first.reflection,2,25,0);mark(first.exit,3,8,26);
        label(c,'sollys',14,P(first.entry)[1]-18,{size:14,align:'left'});const eye=clamp(k-3);if (eye>0) label(c,'til øyet',14,h-20,{size:14,align:'left',alpha:eye});c.restore();
      }
    }
  };
}};
