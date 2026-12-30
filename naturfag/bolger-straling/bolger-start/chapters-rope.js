import {label,clamp,lerp,smooth,easeOut} from '../nucleon-engine.js?v=20261230-ko1';
import {tau,num,Track,meadow,kid,ropeLine,span,slider,setTask} from './wave-kit.js?v=20261230-ko1';

// ---------- Pull a rope ----------
export const ropeChapter={id:'tauet',nav:'Tauet',title:'Et rykk i tauet',mount(ctx) {
  const {stage}=ctx,track=new Track(5),cross=1.7;
  let hand=0,goal=0,held=null,flick=-1,bell=false,swing=0,rings=0,calm=0,rang=false,follow,after=0,high=0,low=0;
  ctx.describe('Et barn holder i et tau. Den andre enden er festet til en bjelle. Midt på tauet er det knyttet et rødt bånd.');
  ctx.say('<p>Barnet står stille, og bjella henger langt unna. Det er festet et <span class="w2-red">rødt bånd</span> midt på tauet.</p><p>Dra hånda opp og ned, eller trykk på knappen.</p>');
  stage.canvas.dataset.grab='';
  ctx.controls('<div class="w2-row"><button type="button" class="w2-big" id="w2-jerk">Rykk i tauet</button></div>').addEventListener('click',event=>{if (event.target.closest('#w2-jerk')) jerk();});
  const task=ctx.task('Få bjella til å ringe.');
  ctx.lesson('<p>Rykket gikk gjennom tauet som en <strong>bølge</strong>. En bølge er en svingning som brer seg.</p><p>Bølgen tok med seg <strong>energi</strong> til bjella. Tauet ble igjen.</p>');
  const jerk=()=>{if (flick<0) flick=0;stage.wake();};
  function ringing() {
    rings=1;swing=1;
    if (task.done||rang) return;
    rang=true;task.complete('Bjella ringte, og barnet flyttet seg ikke.');ctx.clear('text');ctx.reveal();
    follow=ctx.task('Rykk en gang til. Hvor er det <span class="w2-red">røde båndet</span> når bølgen har gått forbi?',{slot:'extra',choices:['Borte ved bjella','Litt nærmere bjella','På samme sted som før'],correct:2,
      wrong:'Den stiplede ringen viser hvor båndet var. Rykk i tauet og sammenlign.',
      onRight(){follow.complete('Båndet går bare opp og ned. Hver bit av tauet dytter på den neste, og slik kommer energien fram.');ctx.finish();}});
  }
  const place=()=>{const {width:w,height:h}=stage,s=Math.min(w/640,h/430)*1.24,ground=h-Math.max(26,h*.1);return {w,h,s,ground,x0:84*s,x1:w-58*s,y:ground-96*s,U:74*s};};
  const grab=(x,y)=>{const p=place();return Math.hypot(x-p.x0,y-p.y+hand*p.U)<54;};
  const set=y=>{const p=place();goal=clamp((p.y-y)/p.U,-1,1);};
  return {
    pointer:{down(x,y,id){if (!grab(x,y)) return;held=id;flick=-1;set(y);stage.canvas.dataset.hold='';stage.wake();},move(x,y,id){if (id===held) set(y);},up(x,y,id){if (id===held) {held=null;goal=0;delete stage.canvas.dataset.hold;}},cancel(){held=null;goal=0;}},
    key(event){const up={ArrowUp:1,ArrowDown:-1}[event.key];if (up) {goal=up;setTimeout(()=>{if (held===null) goal=0;},160);stage.wake();}if (event.key===' ') {jerk();return true;}return Boolean(up);},
    step(dt) {
      if (flick>=0) {flick+=dt/.42;hand=Math.sin(Math.PI*clamp(flick))**1.5;if (flick>=1) {flick=-1;goal=0;hand=0;}}
      else hand+=(goal-hand)*(1-Math.exp(-dt*(held!==null?26:15)));
      track.push(hand,dt);
      const end=track.at(cross),mid=track.at(cross*.5);
      if (Math.abs(end)>.36&&!bell) {bell=true;ringing();} else if (Math.abs(end)<.15) bell=false;
      swing=Math.max(0,swing-dt*.7);rings=Math.max(0,rings-dt*.8);
      high=Math.max(high-dt*.35,mid);low=Math.min(low+dt*.35,mid);
    },
    draw(c,w,h) {
      const p=place(),{s,ground,x0,x1,y,U}=p,at=x=>y-track.at((x-x0)/(x1-x0)*cross)*U*(1-.12*(x-x0)/(x1-x0));
      meadow(c,w,h,ground,stage.time);
      // Post with the bell.
      const px=x1+17*s;c.strokeStyle='#7a5534';c.lineWidth=9*s;c.lineCap='round';c.beginPath();c.moveTo(px+13*s,ground+4*s);c.lineTo(px+13*s,y-112*s);c.lineTo(px-23*s,y-112*s);c.stroke();
      const turn=Math.sin(stage.time*19)*swing*.34;c.save();c.translate(px-17*s,y-107*s);c.rotate(turn);
      const g=c.createLinearGradient(-22*s,0,22*s,0);g.addColorStop(0,'#f7d671');g.addColorStop(.5,'#e3ae2d');g.addColorStop(1,'#a87813');c.fillStyle='#8a6a1d';c.beginPath();c.arc(0,45*s,7*s,0,tau);c.fill();c.fillStyle=g;c.beginPath();c.moveTo(-7*s,3*s);c.bezierCurveTo(-19*s,9*s,-14*s,31*s,-25*s,43*s);c.lineTo(25*s,43*s);c.bezierCurveTo(14*s,31*s,19*s,9*s,7*s,3*s);c.closePath();c.fill();c.restore();
      c.strokeStyle='#8d6a3e';c.lineWidth=2.6*s;c.beginPath();c.moveTo(px-17*s,y-60*s);c.quadraticCurveTo(px-17*s,(y+at(x1))/2-28*s,x1,at(x1));c.stroke();
      if (rings>0) {c.strokeStyle='#b27a00';c.lineWidth=3*s;for (let i=0;i<3;i++) {const u=clamp(1.5*(1-rings)-i*.16);if (u<=0||u>=1) continue;c.globalAlpha=1-u;for (const side of [0,Math.PI]) {c.beginPath();c.arc(px-17*s,y-82*s,(34+u*44)*s,side-.55,side+.55);c.stroke();}}c.globalAlpha=1;}
      ropeLine(c,x0,x1,at,6.5*s);
      const mx=(x0+x1)/2,my=at(mx);
      if (rang||high-low>.25) {c.save();c.setLineDash([4,5]);c.strokeStyle='#8c1f17';c.lineWidth=2.2;c.beginPath();c.arc(mx,y,14*s,0,tau);c.stroke();c.restore();}
      if (high-low>.2) span(c,mx+23*s,y-high*U,mx+23*s,y-low*U,'#b2281e');
      c.fillStyle='#e0362b';c.strokeStyle='#8c1f17';c.lineWidth=1.4;for (const d of [-1,1]) {c.beginPath();c.moveTo(mx,my);c.quadraticCurveTo(mx+d*17*s,my-17*s,mx+d*18*s,my-1*s);c.quadraticCurveTo(mx+d*13*s,my+6*s,mx,my);c.fill();c.stroke();c.beginPath();c.moveTo(mx,my);c.lineTo(mx+d*10*s,my+25*s);c.lineTo(mx+d*3*s,my+23*s);c.closePath();c.fill();}
      c.beginPath();c.arc(mx,my,5.5*s,0,tau);c.fill();c.stroke();
      kid(c,x0-47*s,ground,s*1.02,x0,at(x0));
      if (!rang&&held===null&&flick<0) {const u=stage.reduced?.4:(stage.time*.7)%1;c.save();c.globalAlpha=(1-u)*.95;c.strokeStyle='#fff';c.lineWidth=2.6;c.beginPath();c.arc(x0,at(x0),(12+u*20)*s,0,tau);c.stroke();c.restore();}
    }
  };
}};

// ---------- Amplitude, wavelength and frequency ----------
export const measureChapter={id:'maal',nav:'Høy og lang',title:'Høye bølger og lange bølger',mount(ctx) {
  // The rope is 4 m long and the wave travels 2 m each second.
  const {stage}=ctx,long=4,speed=2,track=new Track(4),wanted=.4;
  let size=.2,often=.8,A=.2,f=.8,phase=0,held=0,task,step=0;
  track.fill(t=>.2*Math.sin(-tau*.8*t));
  ctx.describe('Et barn svinger et tau opp og ned. Bølger går langs tauet. En målestokk på bakken viser meter.');
  ctx.say('<p>Nå svinger barnet hele tiden. Du bestemmer hvor <strong>langt</strong> hånda går, og hvor <strong>ofte</strong>.</p>');
  ctx.controls(slider('size','Hvor langt hånda går',{min:10,max:60,value:20})+slider('often','Hvor ofte hånda svinger',{min:5,max:22,value:8})).addEventListener('input',event=>{
    if (event.target.dataset.w==='size') size=event.target.value/100;else often=event.target.value/10;stage.wake();
  });
  task=ctx.task('Få bølgetoppene opp til den gule streken.');
  ctx.lesson(`<dl class="w2-sum"><dt>Amplitude</dt><dd>fra midten til toppen</dd><dt>Bølgelengde</dt><dd>fra topp til topp</dd><dt>Frekvens</dt><dd>svingninger i sekundet, målt i hertz (Hz)</dd></dl>`);
  function reached() {
    held=0;step++;
    if (step===1) {
      task.complete('Avstanden fra midten til toppen er 40&nbsp;cm. Den heter <strong>amplitude</strong>.');ctx.clear('learn');
      task=ctx.task('Få det til å bli 1&nbsp;meter fra topp til topp.',{slot:'extra'});
    } else {
      task.complete('Avstanden fra topp til topp heter <strong>bølgelengde</strong>.');ctx.clear('text','task');ctx.reveal();
      task=ctx.task('Hva gjorde du for å få kortere bølger?',{slot:'extra',choices:['Svingte hånda oftere','Svingte hånda lenger ut','Svingte hånda sjeldnere'],correct:0,wrong:i=>i===1?'Da ble bølgene høyere. Prøv, og se på bølgelengden.':'Prøv det. Blir bølgene kortere eller lengre?',
        onRight(){task.complete('Når hånda svinger ofte, rekker bølgen kortere før den neste kommer. Høy frekvens gir kort bølgelengde.');ctx.finish();}});
    }
  }
  return {
    step(dt) {
      A+=(size-A)*Math.min(1,dt*5);f+=(often-f)*Math.min(1,dt*5);phase+=tau*f*dt;track.push(A*Math.sin(phase),dt);
      if (step>1) return;
      const steady=Math.abs(size-A)<.004&&Math.abs(often-f)<.02,ok=step===0?Math.abs(size-wanted)<.021:Math.abs(speed/often-1)<.051;
      held=ok&&steady?held+dt:0;if (held>(stage.reduced?.3:1.5)) reached();
    },
    draw(c,w,h) {
      const s=Math.min(w/640,h/430)*1.16,ground=h-Math.max(40,h*.125),x0=84*s,x1=w-Math.max(14,w*.035),per=(x1-x0)/long,U=Math.min(140*s,per*1.1),y=ground-104*s,at=x=>y-track.at((x-x0)/per/speed)*U;
      meadow(c,w,h,ground,stage.time);
      // Measuring tape on the ground.
      c.fillStyle='#f3d34c';c.fillRect(x0,ground+7*s,x1-x0,13*s);c.fillStyle='#3a3214';for (let i=0;i<=40;i++) c.fillRect(x0+i*per/10-(i%10?.5:1),ground+7*s,i%10?1:2.2,i%10?5*s:13*s);
      for (let i=0;i<=long;i++) label(c,i+(i===long?' m':''),clamp(x0+i*per,x0,x1-14),ground+31*s,{size:13});
      c.save();c.setLineDash([5,6]);c.strokeStyle='#ffffffd9';c.lineWidth=2;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();c.restore();
      if (step===0) {const ly=y-wanted*U;c.strokeStyle='#5d4500';c.lineWidth=6;c.beginPath();c.moveTo(x0+per*.2,ly);c.lineTo(x1,ly);c.stroke();c.strokeStyle='#ffd23c';c.lineWidth=3.4;c.stroke();}
      ropeLine(c,x0,x1,at,6*s);
      // Follow two crests until they leave the picture.
      const crest=((phase-Math.PI/2)/tau%1+1)%1,wave=speed/f,first=[];for (let k=0;k<12;k++) {const m=(crest+k)*wave;if (m<=long) first.push(m);}
      const amp=track.at(first[0]/speed)||A;
      if (step===0||step>1) {const m=first.find(v=>v>.5)??first[0],x=x0+m*per;if (m!==undefined) {span(c,x,y,x,at(x)+3*s,'#9a2f86');label(c,num(Math.abs(amp)*100)+' cm',x+9,(y+at(x))/2,{size:14.5,align:'left',color:'#ffd9f6'});}}
      if (step>0&&first.length>1) {const i=Math.max(0,Math.min(first.length-2,step>1?1:Math.floor(first.length/2)-1)),a=x0+first[i]*per,b=x0+first[i+1]*per,top=y-A*U-15*s;span(c,a,top,b,top,'#0b5e8f');label(c,num(first[i+1]-first[i],1)+' m',(a+b)/2,top-14*s-3,{size:14.5,color:'#d5f1ff'});}
      kid(c,x0-47*s,ground,s*1.02,x0,at(x0));
      label(c,num(f,1)+' svingninger i sekundet',12,18,{size:14,align:'left'});
    }
  };
}};

// ---------- Measure a wave at sea ----------
export const seaChapter={id:'havet',nav:'Havbølger',title:'Hvor fort går en havbølge?',mount(ctx) {
  // A real wave on deep water: 10 m long, 2.5 s between the crests.
  const {stage}=ctx,wave=10,period=2.5,A=.55,view=26;
  let t=.4,step=0,taps=[],tape=[8,12],held=null,frozen=false,task,done=false,pulse=0;
  ctx.describe('En bøye ligger og gynger på bølgene ved en brygge.');
  ctx.say('<p>Du står på brygga med en stoppeklokke. Bøya går opp og ned når bølgene passerer.</p>');
  const knobs=html=>ctx.controls(html);
  knobs('<div class="w2-row"><button type="button" class="w2-big" id="w2-top">På toppen!</button></div>').addEventListener('pointerdown',event=>{if (event.target.closest('#w2-top')) {event.preventDefault();tap();}});
  stage.canvas.parentElement.parentElement.querySelector('#w2-top').addEventListener('keydown',event=>{if ((event.key===' '||event.key==='Enter')&&!event.repeat) {event.preventDefault();tap();}});
  const count=()=>`Trykk hver gang bøya er på toppen. Ta fem topper på rad. <strong>${taps.length}&nbsp;av&nbsp;5</strong>`;
  task=ctx.task(count());
  ctx.lesson('<p>Tida mellom to topper heter <strong>periode</strong>. På den tida går bølgen akkurat én bølgelengde fram.</p><p>Derfor kan du finne farten til en bølge: <strong>bølgefart = bølgelengde : periode</strong>.</p><p>Det samme kan vi skrive som <strong>bølgefart = bølgelengde · frekvens</strong>.</p>');
  function tap() {
    if (step) return;
    pulse=1;taps.push(t);setTask(task,count());
    if (taps.length<5) {stage.wake();return;}
    const mean=(taps[4]-taps[0])/4,even=taps.slice(1).every((v,i)=>Math.abs(v-taps[i]-mean)<mean*.34);
    if (!even||Math.abs(mean-period)>.3) {taps=[];setTask(task,count());task.hint(`Du fikk ${num(mean,1)} s mellom toppene. Vent til bøya er helt oppe hver gang.`);return;}
    step=1;
    task.complete(`Fire bølger tok ${num(taps[4]-taps[0],1)} s. Det er omtrent <strong>2,5 s</strong> mellom toppene.`);ctx.clear('text');
    knobs(slider('tape','Dra målebåndet',{min:0,max:200,value:20})).addEventListener('input',event=>{if (frozen) {tape[1]=tape[0]+2+event.target.value/200*13;measured();}stage.wake();});
    ctx.clear('learn');task=ctx.task('Her er havet frosset i et bilde. Hvor langt er det fra topp til topp?',{slot:'extra'});
  }
  function measured() {
    if (step!==1||Math.abs(tape[1]-tape[0]-wave)>.28) return;
    step=2;held=null;tape[1]=tape[0]+wave;
    task.complete('Det er 10&nbsp;m fra topp til topp.');ctx.clear('controls','learn');
    setTimeout(()=>{if (gone) return;frozen=false;ctx.clear('task');
      task=ctx.task('Bølgen går 10&nbsp;m på 2,5&nbsp;s. Hvor langt går den på ett sekund?',{slot:'extra',row:true,choices:['4 m','7,5 m','25 m'],correct:0,wrong:i=>i===1?'Du har trukket fra. Del strekningen på tida.':'Så langt går den på 2,5 s og enda litt til. Del strekningen på tida.',
        onRight(){done=true;task.complete('<strong>10&nbsp;m : 2,5&nbsp;s = 4&nbsp;m/s</strong>. Det er omtrent like fort som når du sykler rolig.');ctx.reveal();ctx.finish();}});stage.wake();},stage.reduced?200:1300);
  }
  const place=()=>{const {width:w,height:h}=stage,per=w/view;return {w,h,per,y:h*.58,up:Math.min(per*1.55,h*.17)};};
  // The surface as a function of place. Crests are a little sharper than troughs.
  const level=(x,time)=>{const p=tau*(x/wave-time/period);return A*(Math.cos(p)+.16*Math.cos(2*p));};
  const buoy=9;let gone=false;
  return {
    leave(){gone=true;},
    pointer:{
      down(x,y,id){const p=place();if (step!==1||!frozen) return;const ends=tape.map(v=>Math.abs(v*p.per-x)),k=ends[1]<=ends[0]+8?1:0;if (ends[k]>46) return;held=[id,k];this.move(x,y,id);},
      move(x,y,id){if (held?.[0]!==id) return;const p=place();tape[held[1]]=held[1]?clamp(x/p.per,tape[0]+2,view-.4):clamp(x/p.per,.6,tape[1]-2);stage.wake();},
      up(x,y,id){if (held?.[0]!==id) return;held=null;
        // The first end belongs on a crest too.
        if (step===1) {const crest=Math.round((tape[0]-t/period*wave)/wave)*wave+t/period*wave;if (Math.abs(tape[0]-crest)<1.1) tape[0]=crest;measured();}},cancel(){held=null;}
    },
    key(event){if (step===0&&event.key===' ') {tap();return true;}return false;},
    step(dt) {
      pulse=Math.max(0,pulse-dt*2.4);
      if (frozen) return;
      t+=dt;
      // The picture is taken with a crest near the left end, where the tape starts.
      if (step===1) {const crest=t/period*wave%wave;if (Math.abs(crest-6)<.3) {frozen=true;tape=[crest,crest+4.5];stage.canvas.dataset.grab='';}}
    },
    draw(c,w,h) {
      const {per,y,up}=place(),at=x=>y-level(x/per,t)*up,s=Math.min(w/640,h/430),clock=stage.reduced?0:stage.time;
      const sky=c.createLinearGradient(0,0,0,y);sky.addColorStop(0,'#4f9fd0');sky.addColorStop(1,'#f3e3c4');c.fillStyle=sky;c.fillRect(0,0,w,h);
      c.fillStyle='#fff6d6';c.beginPath();c.arc(w*.79,h*.16,24*s,0,tau);c.fill();c.fillStyle='#fff6d640';c.beginPath();c.arc(w*.79,h*.16,38*s,0,tau);c.fill();
      c.fillStyle='#7f9fae';c.beginPath();c.moveTo(w*.38,y-h*.03);c.lineTo(w*.5,y-h*.15);c.lineTo(w*.57,y-h*.1);c.lineTo(w*.66,y-h*.19);c.lineTo(w*.82,y-h*.07);c.lineTo(w,y-h*.12);c.lineTo(w,y+10);c.lineTo(w*.38,y+10);c.fill();
      c.fillStyle='#3f88a0';c.fillRect(0,y-h*.05,w,h*.1);
      const water=c.createLinearGradient(0,y-up,0,h);water.addColorStop(0,'#3aa3b8');water.addColorStop(.35,'#1c6f8c');water.addColorStop(1,'#0c3a55');
      c.beginPath();c.moveTo(0,h);for (let x=0;x<=w+4;x+=4) c.lineTo(x,at(x));c.lineTo(w,h);c.fillStyle=water;c.fill();
      c.strokeStyle='#e9fcff';c.lineWidth=3;c.beginPath();for (let x=0;x<=w+4;x+=4) c[x?'lineTo':'moveTo'](x,at(x));c.stroke();
      for (const d of [.12,.24]) {c.strokeStyle='#ffffff26';c.lineWidth=2;c.beginPath();for (let x=0;x<=w+4;x+=6) c[x?'lineTo':'moveTo'](x,y+h*d-level(x/per,t)*up*(1-d*2.2));c.stroke();}
      // Pier.
      const deck=y-up*1.15,pw=w*.17;c.fillStyle='#6b4a2f';for (const x of [.035,.125]) c.fillRect(w*x,deck,9*s,h-deck);c.fillStyle='#a77a4d';c.fillRect(0,deck-10*s,pw,12*s);c.fillStyle='#7d5836';for (let x=0;x<pw;x+=15*s) c.fillRect(x,deck-10*s,1.6,12*s);
      person(c,w*.09,deck-10*s,s,pulse);
      // Buoy.
      const bx=buoy*per-Math.sin(tau*(buoy/wave-t/period))*A*up*.8,by=at(bx),tilt=(at(bx+6)-at(bx-6))/12;
      if (step!==1) {c.save();c.translate(bx,by);c.rotate(tilt*.8);c.fillStyle='#d9372c';c.beginPath();c.moveTo(-19*s,2*s);c.lineTo(19*s,2*s);c.lineTo(11*s,17*s);c.lineTo(-11*s,17*s);c.fill();c.beginPath();c.moveTo(-11*s,2*s);c.lineTo(-4*s,-37*s);c.lineTo(4*s,-37*s);c.lineTo(11*s,2*s);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(-8.6*s,-12*s);c.lineTo(-6.3*s,-25*s);c.lineTo(6.3*s,-25*s);c.lineTo(8.6*s,-12*s);c.fill();c.fillStyle='#ffd23c';c.beginPath();c.arc(0,-42*s,5.5*s,0,tau);c.fill();c.restore();}
      if (step===0) {
        const dots=taps.length;for (let i=0;i<5;i++) {c.fillStyle=i<dots?'#ffd23c':'#0a2b3a66';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(w*.36+i*26*s,h*.12,8*s,0,tau);c.fill();c.stroke();}
        if (dots) label(c,num(t-taps[0],1)+' s',w*.36+5*26*s+22*s,h*.12,{size:17,align:'left'});
      }
      if (frozen) {
        const crestY=y-(A*1.16)*up,ty=crestY-34*s;for (const v of tape) {const x=v*per;c.save();c.setLineDash([4,5]);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(x,ty);c.lineTo(x,at(x));c.stroke();c.restore();}
        c.fillStyle='#ffd23c';c.strokeStyle='#5d4500';c.lineWidth=1.5;c.beginPath();c.roundRect(tape[0]*per,ty-8*s,(tape[1]-tape[0])*per,16*s,3);c.fill();c.stroke();c.fillStyle='#3a3214';for (let m=0;m<=tape[1]-tape[0]+.01;m++) c.fillRect((tape[0]+m)*per-.7,ty-8*s,1.4,8*s);
        for (const v of tape) {c.fillStyle='#fff';c.beginPath();c.arc(v*per,ty,11*s,0,tau);c.fill();c.stroke();}
        label(c,num(tape[1]-tape[0],1)+' m',(tape[0]+tape[1])/2*per,ty-24*s,{size:17});
      }
      if (step===2&&!frozen) {
        // Mark one crest and the distance it covers in one second.
        const start=((t%period)/period)*wave;for (let k=-1;k<3;k++) {const m=start+k*wave;if (m<1||m>view-1) continue;const x=m*per;c.fillStyle='#ffd23c';c.strokeStyle='#5d4500';c.lineWidth=1.5;c.beginPath();c.moveTo(x,at(x)-10*s);c.lineTo(x-8*s,at(x)-24*s);c.lineTo(x+8*s,at(x)-24*s);c.closePath();c.fill();c.stroke();}
      }
    }
  };
}};
function person(c,x,ground,s,pressed) {
  c.save();c.lineCap=c.lineJoin='round';c.strokeStyle='#2c4668';c.lineWidth=11*s;c.beginPath();c.moveTo(x-4*s,ground-38*s);c.lineTo(x-7*s,ground-4*s);c.moveTo(x+4*s,ground-38*s);c.lineTo(x+7*s,ground-4*s);c.stroke();
  c.strokeStyle='#f0b429';c.lineWidth=23*s;c.beginPath();c.moveTo(x,ground-46*s);c.lineTo(x,ground-70*s);c.stroke();c.strokeStyle='#d99a10';c.lineWidth=8*s;c.beginPath();c.moveTo(x+5*s,ground-74*s);c.lineTo(x+13*s,ground-58*s);c.lineTo(x+24*s,ground-(64+pressed*3)*s);c.stroke();
  c.fillStyle='#e8b48c';c.beginPath();c.arc(x+2*s,ground-93*s,12*s,0,tau);c.fill();c.fillStyle='#f0b429';c.beginPath();c.arc(x,ground-95*s,13*s,Math.PI*.7,Math.PI*1.9);c.fill();
  c.fillStyle='#e9eef0';c.strokeStyle='#2c3a42';c.lineWidth=2;c.beginPath();c.arc(x+28*s,ground-66*s,7.5*s,0,tau);c.fill();c.stroke();c.restore();
}
