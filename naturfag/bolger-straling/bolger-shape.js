// Exercises where the shape and the motion of a wave are measured, read or changed.
import {label,clamp,lerp,smooth,glow} from './nucleon-engine.js?v=20261230-bf1';
import {bin,placeHtml,mountPlace,shuffled} from './task-kit.js?v=20261230-bf1';
import {tau,workHtml,range,goalRunner,scene,inputs,numberText} from './phenomena-kit.js?v=20261230-bf1';
import {ropeLine,span,meadow} from './bolger-start/wave-kit.js?v=20261230-bf1';

const pick=list=>list[Math.floor(Math.random()*list.length)];
// ---------- Measure a wave ----------
const measure={
  id:'bw-mal',type:'reaction',level:'Start',
  prompt:'Et bilde av et tau som svinger. Dra i endene av pilen for å måle.',
  reaction:workHtml({goals:['Mål amplituden.','Mål bølgelengden.','Mål bølgelengden en gang til, uten å bruke bølgetoppene.']}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),canvas=card.querySelector('canvas'),A=pick([.3,.4,.5]),wave=pick([1.6,2,2.4]),shift=lerp(.35,.65,Math.random())*wave,view=5.4;
    // The arrow has two ends. The first goal is measured up and down, the others along the rope.
    let ends=[[1.1,-.22],[1.1,.12]],active=1,held=false,done=false,along=false;
    const level=x=>A*Math.cos(tau*(x-shift)/wave),place=()=>{const {width:w,height:h}=stage;return {w,h,k:w/view,y:h*.5,up:h*.34/.5};};
    const flat=()=>along;
    function check() {
      const [a,b]=ends;
      if (!along&&run.at) return;
      if (run.at===0) {
        const long=Math.abs(a[1]-b[1]),low=Math.min(Math.abs(a[1]),Math.abs(b[1])),x=a[0],top=Math.abs(level(x)),d=(((x-shift)/wave*2)%1+1.5)%1-.5;
        if (Math.abs(long-2*A)<.07&&low>A*.7) return run.say('Dette er hele høyden fra bunn til topp. Amplituden er halvparten.',false);
        if (Math.abs(long-A)>.05||low>.05) return run.say(low>.05?'Begynn på den stiplede linja. Det er dit tauet ligger når det er i ro.':'Pilen må gå helt ut til tauet der det svinger mest.',false);
        if (top<A*.93) return run.say('Lengden stemmer, men flytt pilen til en bølgetopp eller en bølgebunn.',false);
        const crest=shift+Math.round((x-shift)/wave*2)*wave/2;ends=[[crest,0],[crest,Math.sign(level(crest))*A]];describe();
        run.reach(`Amplituden er ${numberText(A,1)} m. Den går fra midten og ut til en topp eller en bunn.`);
        setTimeout(()=>{if (!card.isConnected) return;along=true;ends=[[1,-.1],[2.1,-.1]];active=1;describe();stage.wake();},1500);
      } else {
        const [p,q]=ends.map(e=>e[0]).sort((m,n)=>m-n),long=q-p,crest=Math.abs((((p-shift)/wave)%1+1.5)%1-.5);
        if (Math.abs(long-wave/2)<.09) return run.say('Dette er bare en halv bølge. Se hvor tauet begynner å gjenta seg.',false);
        if (Math.abs(long-2*wave)<.1) return run.say('Dette er to hele bølger.',false);
        if (Math.abs(long-wave)>.09) return run.say('Pilen må gå fra ett punkt til det neste stedet der bølgen er helt lik.',false);
        if (run.at===2&&crest<.09) return run.say('Dette er fra topp til topp. Finn to andre steder som er like.',false);
        ends[active][0]=ends[1-active][0]+(ends[active][0]>ends[1-active][0]?1:-1)*wave;describe();
        if (run.at===1) {run.reach(`Bølgelengden er ${numberText(wave,1)} m. Så langt er det før bølgen gjentar seg.`);setTimeout(()=>{if (!card.isConnected) return;ends=[[.6,-.1],[1.5,-.1]];describe();stage.wake();},1700);}
        else {run.reach('Du kan måle fra hvilket som helst punkt til det neste like punktet. Svaret blir alltid det samme.');done=true;}
      }
    }
    const describe=()=>stage.describe(`Et tau som svinger. En pil måler ${numberText(flat()?Math.abs(ends[0][0]-ends[1][0]):Math.abs(ends[0][1]-ends[1][1]),2)} meter ${flat()?'bortover':'oppover'}.`);
    const move=(x,y)=>{const p=place(),m=clamp(x/p.k,.12,view-.12),v=clamp((p.y-y)/p.up,-.62,.62);if (flat()) {ends[active][0]=m;ends[0][1]=ends[1][1]=clamp(v,-.55,.62);} else {ends[active][1]=v;ends[0][0]=ends[1][0]=m;}run.say('');describe();};
    const nearest=(x,y)=>{const p=place(),d=ends.map(([m,v])=>Math.hypot(m*p.k-x,p.y-v*p.up-y));return d[0]<d[1]?[0,d[0]]:[1,d[1]];};
    const stage=scene(card,{
      grabs:(x,y)=>!done&&nearest(x,y)[1]<46,hover:(x,y)=>!done&&nearest(x,y)[1]<30?'grab':'',
      down(x,y){const [i,d]=nearest(x,y);if (done||d>46) return false;active=i;held=true;},
      move,up(){held=false;check();},
      nudge(dx,dy){if (done) return;if (flat()) ends[active][0]=clamp(ends[active][0]+dx*.05,.12,view-.12);else {ends[active][1]=clamp(ends[active][1]-dy*.05,-.62,.62);ends[0][0]=ends[1][0]=clamp(ends[0][0]+dx*.05,.12,view-.12);}describe();},
      draw(c,w,h) {
        const {k,y,up}=place(),s=Math.min(w/610,h/380);
        const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e3f3f7');g.addColorStop(1,'#bfdde6');c.fillStyle=g;c.fillRect(0,0,w,h);
        c.strokeStyle='#7fa9b855';c.lineWidth=1;for (let m=0;m<=view;m+=.2) {c.beginPath();c.moveTo(m*k,0);c.lineTo(m*k,h);c.stroke();}for (let v=-.6;v<=.61;v+=.1) {c.beginPath();c.moveTo(0,y-v*up);c.lineTo(w,y-v*up);c.stroke();}
        c.save();c.setLineDash([7,7]);c.strokeStyle='#31596a';c.lineWidth=2;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();c.restore();
        ropeLine(c,-4,w+4,x=>y-level(x/k)*up,7*Math.max(.8,s));
        const [a,b]=ends.map(([m,v])=>[m*k,y-v*up]);
        if (flat()) for (const [x,yy] of [a,b]) {c.save();c.setLineDash([4,5]);c.strokeStyle='#0b5e8f';c.lineWidth=2;c.beginPath();c.moveTo(x,yy);c.lineTo(x,y-level(x/k)*up);c.stroke();c.restore();}
        span(c,...a,...b,flat()?'#0b5e8f':'#9a2f86',3.4);
        if (!done) [a,b].forEach(([x,yy],i)=>{c.fillStyle=held&&i===active?'#ffd23c':'#fff';c.strokeStyle=flat()?'#0b5e8f':'#9a2f86';c.lineWidth=3;c.beginPath();c.arc(x,yy,11,0,tau);c.fill();c.stroke();});
        const long=flat()?Math.abs(ends[0][0]-ends[1][0]):Math.abs(ends[0][1]-ends[1][1]);
        label(c,numberText(long,1)+' m',flat()?clamp((a[0]+b[0])/2,34,w-34):Math.min(w-60,a[0]+19),flat()?(a[1]>40?a[1]-24:a[1]+26):(a[1]+b[1])/2,{size:18,align:flat()?'center':'left',color:'#fff'});
      }
    });
    canvas.setAttribute('aria-description','Flytt med piltastene. Mellomrom bytter ende. Enter sjekker målingen.');
    canvas.addEventListener('keydown',event=>{if (done) return;if (event.key===' ') {event.preventDefault();active=1-active;held=true;stage.wake();}if (event.key==='Enter') {event.preventDefault();held=false;check();stage.wake();}});
    describe();return ()=>stage.dispose();
  },
  answer:'<p><strong>Amplituden</strong> går fra midten til en bølgetopp eller en bølgebunn. Fra bunn til topp er det to amplituder.</p><p><strong>Bølgelengden</strong> er avstanden mellom to like punkter som følger etter hverandre. Det kan være to topper, to bunner eller to andre steder der bølgen er helt lik.</p>'
};

// ---------- Rock the duck ----------
const duck={
  id:'bw-and',type:'reaction',level:'Bruk',
  prompt:'Badeanda flyter på bølger som alltid går med farten 2&nbsp;m/s.',
  reaction:workHtml({
    goals:['Gi bølgene dobbelt så stor amplitude, og behold bølgelengden.','Få anda til å gynge dobbelt så ofte.','Få anda til å bruke 4&nbsp;sekunder på hver gyng.'],
    controls:range('high','Amplitude',{min:5,max:35,value:15})+range('long','Bølgelengde',{min:10,max:100,value:40})
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),speed=2,view=11,base=[.15,4];let A=.15,L=4,a=.15,l=4,t=0,held=0,phase=0,ups=[];
    const knobs=inputs(card,(name,value)=>{if (name==='high') A=value/100;else L=value/10;held=0;run.say('');aria();stage.wake();});
    const aria=()=>{knobs.high.setAttribute('aria-valuetext',`${Math.round(A*100)} centimeter`);knobs.long.setAttribute('aria-valuetext',`${numberText(L,1)} meter`);stage.describe(`En badeand på bølger. Amplituden er ${Math.round(A*100)} centimeter, og bølgelengden er ${numberText(L,1)} meter. Anda gynger én gang hvert ${numberText(L/speed,1)} sekund.`);};
    const at=(x,h=a)=>h*Math.cos(tau*(x/l)-phase);
    const near=(v,goal,tol)=>Math.abs(v-goal)<=tol;
    function test() {
      if (run.at===0) return near(A,.3,.011)&&near(L,4,.21);
      if (run.at===1) return near(L,2,.11);
      return near(L,8,.21);
    }
    const stage=scene(card,{
      step(dt) {
        t+=dt;a+=(A-a)*Math.min(1,dt*6);l+=(L-l)*Math.min(1,dt*6);const before=Math.floor(phase/tau);phase+=tau*speed/l*dt;
        if (Math.floor(phase/tau)>before) ups.push(t);if (ups.length>9) ups.shift();
        if (run.done) return;
        held=test()?held+dt:0;if (held<1.1) return;held=0;
        run.reach(['Amplituden er nå 30&nbsp;cm. Anda gynger høyere, men like ofte som før.','Når bølgene er halvparten så lange, kommer de dobbelt så ofte.','Bølgene går 2&nbsp;m på ett sekund. På fire sekunder går de 8&nbsp;m, og da må bølgelengden være 8&nbsp;m.'][run.at]);
      },
      draw(c,w,h) {
        const k=w/view,y=h*.56,up=Math.min(h*.42,k*2.4),s=Math.min(w/610,h/380),dx=view*.5;
        const g=c.createLinearGradient(0,0,0,y);g.addColorStop(0,'#f8d9a7');g.addColorStop(1,'#fdf2dc');c.fillStyle=g;c.fillRect(0,0,w,h);
        c.fillStyle='#e9c79688';for (let i=0;i<6;i++) for (let j=0;j<Math.ceil(w/(64*s));j++) {c.strokeStyle='#d9b27d66';c.lineWidth=1.5;c.strokeRect(j*64*s+(i%2)*32*s-32*s,i*36*s-8*s,64*s,36*s);}
        const pool=c.createLinearGradient(0,y-40,0,h);pool.addColorStop(0,'#58c4d8');pool.addColorStop(1,'#1f7ea3');
        // The duck sits behind the front edge of the water.
        const bx=dx*k,by=y-at(dx)*up,tilt=Math.atan(-(at(dx+.1)-at(dx-.1))/.2*up/k)*.8;
        c.save();c.translate(bx,by+5*s);c.rotate(tilt);c.scale(1.35*s,1.35*s);c.fillStyle='#ffcf2e';c.strokeStyle='#a87400';c.lineWidth=1.6;c.beginPath();c.moveTo(-34,-10);c.bezierCurveTo(-44,-30,-34,-26,-22,-20);c.bezierCurveTo(-8,-22,0,-22,6,-24);c.lineTo(34,-14);c.bezierCurveTo(36,8,20,18,0,18);c.bezierCurveTo(-22,18,-32,6,-34,-10);c.fill();c.stroke();c.beginPath();c.arc(16,-37,18,0,tau);c.fill();c.stroke();c.fillStyle='#ffcf2e';c.fillRect(4,-26,26,8);c.fillStyle='#f28322';c.beginPath();c.moveTo(31,-42);c.quadraticCurveTo(50,-40,47,-34);c.quadraticCurveTo(38,-28,32,-32);c.closePath();c.fill();c.fillStyle='#22282b';c.beginPath();c.arc(21,-42,3.2,0,tau);c.fill();c.fillStyle='#f3b51c';c.beginPath();c.moveTo(-20,-10);c.quadraticCurveTo(0,-14,12,-4);c.quadraticCurveTo(-2,10,-20,-10);c.fill();c.restore();
        c.fillStyle=pool;c.globalAlpha=.86;c.beginPath();c.moveTo(0,h);for (let x=0;x<=w+4;x+=4) c.lineTo(x,y-at(x/k)*up);c.lineTo(w,h);c.fill();c.globalAlpha=1;
        c.strokeStyle='#f0feff';c.lineWidth=3;c.beginPath();for (let x=0;x<=w+4;x+=4) c[x?'lineTo':'moveTo'](x,y-at(x/k)*up);c.stroke();
        // Measures follow the crests, but stay inside the picture.
        const crest=((phase/tau*l)%l+l)%l,first=crest>1.2?crest-l>.15?crest-l:crest:crest,yy=y+a*up+22*s;
        if (first+l<view-.1) {span(c,first*k,yy,(first+l)*k,yy,'#0b5e8f');label(c,numberText(l,1)+' m',(first+l/2)*k,yy+19,{size:16});} else {span(c,.15*k,yy,(.15+l)*k,yy,'#0b5e8f');label(c,numberText(l,1)+' m',(.15+l/2)*k,yy+19,{size:16});}
        c.save();c.setLineDash([5,6]);c.strokeStyle='#ffffffa8';c.lineWidth=1.6;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();c.restore();
        const ax=w-34*s;span(c,ax,y,ax,y-a*up,'#9a2f86');label(c,Math.round(a*100)+' cm',ax-12,y-a*up-14,{size:16});
        // One mark for each time the duck is on top, on a strip that is six seconds long.
        const sx=16,sw=Math.min(w*.46,270),sy=23*s+4;c.fillStyle='#14323fdd';c.beginPath();c.roundRect(sx-6,sy-15,sw+12,42,9);c.fill();c.strokeStyle='#ffffff66';c.lineWidth=2;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+sw,sy);c.stroke();
        for (let i=0;i<=6;i++) {c.fillStyle='#c5d7de';c.fillRect(sx+i/6*sw-1,sy-4,2,8);}for (const u of ups) {const q=1-(t-u)/6;if (q>=0) {c.fillStyle='#ffcf2e';c.beginPath();c.arc(sx+q*sw,sy,7,0,tau);c.fill();}}
        label(c,'siste 6 sekunder',sx+sw/2,sy+16,{size:12.5,color:'#dfeaf0'});
      }
    });
    for (let u=0;u<4;u++) ups.push(-u*2);ups.reverse();aria();return ()=>stage.dispose();
  },
  answer:'<p>Amplituden bestemmer hvor <strong>høyt</strong> anda gynger. Den endrer ikke hvor ofte det skjer.</p><p>Når farten er den samme, kommer korte bølger oftere enn lange. <strong>Bølgelengde = bølgefart · periode.</strong> Med farten 2&nbsp;m/s og 4&nbsp;s mellom toppene blir bølgelengden 2&nbsp;m/s · 4&nbsp;s = 8&nbsp;m.</p>'
};

// ---------- Which way does each ribbon move? ----------
const ribbons={
  id:'bw-band',type:'reaction',level:'Bruk',
  prompt:'Et bilde er tatt mens en bølge går langs tauet. Hvilken vei beveger hvert bånd seg akkurat da?',
  reaction:workHtml({goals:['Bølgen går mot <strong>høyre</strong>. Trykk på båndene for å snu pilene.','Nå går bølgen mot <strong>venstre</strong>. Rett pilene.'],controls:'<button type="button" class="tk-check" data-run>Slipp bølgen løs</button>'}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,2),box=card.querySelector('.ph-stage'),go=card.querySelector('[data-run]'),colors=['#e0362b','#1f78c8','#f0b400','#8a3fb5'],names=['Rødt','Blått','Gult','Lilla'],turned=Math.random()<.5?0:.5,wave=.46;
    // Shares of the rope that lie on clear slopes, two that rise and two that fall.
    const spots=[.12,.355,.6,.815],places=spots.map((x,i)=>{const n=(x/wave+turned)%1,side=Math.round(n*2)/2;return x+(side-n)*wave*(i%2?.8:1.15);});
    let way=1,phase=0,moving=0,arrows=[1,1,1,1],marks=[],trail=0;
    box.insertAdjacentHTML('beforeend',`<div class="ph-spots">${names.map((n,i)=>`<button type="button" data-spot="${i}"></button>`).join('')}</div>`);
    const buttons=[...box.querySelectorAll('[data-spot]')],shape=x=>Math.sin(tau*(x/wave+turned)-way*phase);
    // The rope is copied from one place to the next, so its slope tells the motion.
    const truth=x=>Math.sign(-way*Math.cos(tau*(x/wave+turned)-way*phase))||1;
    const names2=()=>buttons.forEach((b,i)=>b.setAttribute('aria-label',`${names[i]} bånd beveger seg ${arrows[i]>0?'opp':'ned'}. Trykk for å snu.`));
    box.addEventListener('click',event=>{const b=event.target.closest('[data-spot]');if (!b||moving||run.done) return;const i=Number(b.dataset.spot);arrows[i]*=-1;marks=[];run.say('');names2();stage.wake();});
    go.addEventListener('click',()=>{if (moving||run.done) return;marks=[];moving=.001;go.disabled=true;run.say('');stage.wake();});
    function judge() {
      marks=places.map((x,i)=>arrows[i]===truth(x));const wrong=marks.filter(m=>!m).length;
      if (wrong) return run.say(`${wrong===1?'Ett bånd':`${wrong} bånd`} gikk motsatt vei. Hva ligger rett ved siden av båndet, på den siden bølgen kommer fra?`,false);
      if (run.at===0) {run.reach('Riktig! Hvert bånd gjør det samme som tauet ved siden av nettopp gjorde.');setTimeout(()=>{if (!card.isConnected) return;way=-1;marks=[];go.disabled=false;stage.wake();},1500);go.disabled=true;}
      else run.reach('Riktig! Når bølgen snur, snur også alle båndene.');
    }
    const layout=()=>{const {width:w,height:h}=stage;return {w,h,y:h*.5,A:h*.19};};
    const stage=scene(card,{
      resize(){const p=layout();buttons.forEach((b,i)=>{b.style.left=places[i]*p.w+'px';b.style.top=p.y-shape(places[i])*p.A+'px';});},
      step(dt) {
        if (!moving) return;moving+=dt;
        // Slow at first, so every ribbon can be followed. Then the picture is put back.
        const u=clamp((moving-.25)/1.5);phase=smooth(0,1,u)*tau*.19;trail=u;
        if (moving>2.7) {moving=0;phase=0;trail=0;go.disabled=run.at>1;judge();}
      },
      draw(c,w,h) {
        const {y,A}=layout(),s=Math.min(w/610,h/380);meadow(c,w,h,h*.86);
        c.save();c.setLineDash([6,7]);c.strokeStyle='#ffffffc0';c.lineWidth=2;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();c.restore();
        if (moving) {const now=phase;phase=0;c.globalAlpha=.3;ropeLine(c,-4,w+4,x=>y-shape(x/w)*A,6*s);c.globalAlpha=1;phase=now;}
        ropeLine(c,-4,w+4,x=>y-shape(x/w)*A,7*Math.max(.8,s));
        // The way the wave goes.
        const ax=w*.5,ay=h*.1;c.save();c.translate(ax,ay);c.scale(way,1);for (const [color,lw] of [['#0a2b3a',9*s],['#ffffff',5*s]]) {c.strokeStyle=color;c.lineWidth=lw;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-44*s,0);c.lineTo(44*s,0);c.moveTo(29*s,-13*s);c.lineTo(44*s,0);c.lineTo(29*s,13*s);c.stroke();}c.restore();
        places.forEach((x,i)=>{
          const px=x*w,py=y-shape(x)*A;c.fillStyle=colors[i];c.strokeStyle='#ffffff';c.lineWidth=2.4;c.beginPath();c.arc(px,py,11.5*Math.max(.85,s),0,tau);c.fill();c.stroke();
          if (moving) return;
          const d=-arrows[i],len=54*Math.max(.85,s),y0=py+d*17*s,y1=py+d*len;for (const [color,lw] of [['#ffffff',9.5],[colors[i],5.5]]) {c.strokeStyle=color;c.lineWidth=lw*Math.max(.85,s);c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(px,y0);c.lineTo(px,y1);c.moveTo(px-10*s,y1-d*11*s);c.lineTo(px,y1);c.lineTo(px+10*s,y1-d*11*s);c.stroke();}
          if (marks[i]!==undefined) {const mx=px+25*s,my=py;c.fillStyle=marks[i]?'#1f7a4a':'#b3261e';c.beginPath();c.arc(mx,my,10,0,tau);c.fill();c.strokeStyle='#fff';c.lineWidth=2.6;c.beginPath();if (marks[i]) {c.moveTo(mx-4.5,my);c.lineTo(mx-1,my+4);c.lineTo(mx+5,my-4);} else {c.moveTo(mx-4,my-4);c.lineTo(mx+4,my+4);c.moveTo(mx+4,my-4);c.lineTo(mx-4,my+4);}c.stroke();}
        });
      }
    });
    names2();stage.describe('Et tau formet som en bølge. Fire fargede bånd er festet til tauet, og hvert bånd har en pil.');return ()=>stage.dispose();
  },
  answer:'<p>Bølgen flytter <strong>formen</strong> langs tauet. Derfor får hvert bånd snart den høyden som tauet har litt lenger mot den siden bølgen kommer fra. Er tauet høyere der, skal båndet opp. Er det lavere der, skal båndet ned.</p><p>Båndene blir aldri med bortover. De svinger bare opp og ned.</p>'
};

// ---------- Across or along ----------
// Each card shows its own motion. `along` waves swing in the same direction as they travel.
const motions=[
  ['tau','Et tau som ristes','across'],['tromme','Lyd fra en tromme','along'],['fjaer','En fjær som dyttes','along'],
  ['fjaer2','En fjær som ristes','across'],['publikum','Bølgen på en tribune','across'],['jord','Det første støtet i et jordskjelv','along']
];
function drawMotion(c,w,h,id,time) {
  const y=h/2,k=tau/(w*.62),p=time*2.6,across=x=>Math.sin(k*x-p),slide=x=>Math.cos(k*x-p);c.lineCap=c.lineJoin='round';
  if (id==='tau') {ropeLine(c,0,w,x=>y-across(x)*h*.27,5);return;}
  if (id==='fjaer'||id==='fjaer2') {
    const n=26,loop=w/n;c.strokeStyle='#5f7480';c.lineWidth=2.2;c.beginPath();
    for (let i=0;i<=n*14;i++) {const u=i/14*loop,a=i/14*tau,x=u+(id==='fjaer'?slide(u)*loop*2.1:0)+Math.cos(a)*loop*.62,yy=y-(id==='fjaer2'?across(u)*h*.22:0)-Math.sin(a)*h*.2;c[i?'lineTo':'moveTo'](x,yy);}c.stroke();
    const u=w*.5,x=u+(id==='fjaer'?slide(u)*loop*2.1:0),yy=y-(id==='fjaer2'?across(u)*h*.22:0);c.fillStyle='#e07a1c';c.beginPath();c.arc(x,yy-h*.2,5,0,tau);c.fill();return;
  }
  if (id==='tromme') {
    for (let i=0;i<150;i++) {const u=((i*.618)%1)*w,v=((i*.7548)%1),x=u+slide(u)*8,mid=i===7;c.fillStyle=mid?'#e07a1c':'#3f7f9c';c.beginPath();c.arc(x,h*(.08+.84*v),mid?4.6:2,0,tau);c.fill();}
    const u=((7*.618)%1)*w,x=u+slide(u)*8,v=((7*.7548)%1);c.fillStyle='#e07a1c';c.beginPath();c.arc(x,h*(.08+.84*v),5,0,tau);c.fill();return;
  }
  if (id==='publikum') {
    const n=11;for (let i=0;i<n;i++) {const x=(i+.5)*w/n,up=Math.max(0,across(x))**1.6,yy=h*.66-up*h*.26,color=['#d9574c','#3f8f7b','#e0a526','#4a78b5'][i%4];c.strokeStyle='#d9a681';c.lineWidth=2.6;c.beginPath();c.moveTo(x-4,yy);c.lineTo(x-6.5,yy-up*h*.3+3);c.moveTo(x+4,yy);c.lineTo(x+6.5,yy-up*h*.3+3);c.stroke();c.fillStyle=color;c.beginPath();c.roundRect(x-5,yy,10,h*.34,4);c.fill();c.fillStyle='#e8b48c';c.beginPath();c.arc(x,yy-5,4.6,0,tau);c.fill();}c.fillStyle='#8296a1';c.fillRect(0,h*.88,w,h*.12);return;
  }
  // Ground that is pushed together and pulled apart, with a house on top.
  const top=h*.5;c.fillStyle='#a5825f';c.fillRect(0,top,w,h-top);for (let i=0;i<=30;i++) {const u=i/30*w,x=u+slide(u)*7;c.strokeStyle='#5e4227';c.lineWidth=1.8;c.beginPath();c.moveTo(x,top);c.lineTo(x,h);c.stroke();}c.fillStyle='#4f8f57';c.fillRect(0,top-3,w,5);
  const hx=w*.5+slide(w*.5)*7;c.fillStyle='#d9574c';c.fillRect(hx-12,top-19,24,17);c.fillStyle='#41535f';c.beginPath();c.moveTo(hx-16,top-18);c.lineTo(hx,top-30);c.lineTo(hx+16,top-18);c.fill();c.fillStyle='#fff3c9';c.fillRect(hx-4,top-14,8,7);
}
const sorting={
  id:'bw-sorter',type:'reaction',level:'Start',
  prompt:'Alle disse bølgene går mot høyre. Se hvilken vei det svinger, og sorter dem.',
  reaction:placeHtml({chips:motions.map(([id,name])=>`<button type="button" class="pl-chip bw-motion" data-pl-chip="${id}" aria-pressed="false"><canvas data-motion="${id}" aria-hidden="true"></canvas><span>${name}</span></button>`),board:`<div class="pl-board bw-bins">${bin('across','Svinger på tvers: tverrbølge')}${bin('along','Svinger på langs: langsbølge')}</div>`}),
  mountFigure(card,api) {
    const canvases=[...card.querySelectorAll('[data-motion]')],still=matchMedia('(prefers-reduced-motion:reduce)').matches;let frame=0,start=performance.now(),last=0;
    function paint(now) {
      frame=requestAnimationFrame(paint);if (!card.isConnected||now-last<24) return;last=now;
      // Small pictures move slowly also with reduced motion, because the motion is what the task is about.
      for (const canvas of canvases) {const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio||1);if (!w) continue;if (canvas.width!==Math.round(w*d)) {canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);drawMotion(c,w,h,canvas.dataset.motion,(now-start)/1000*(still?.35:1));}
    }
    frame=requestAnimationFrame(paint);
    const stop=mountPlace(card,Object.fromEntries(motions.map(([id,,way])=>[id,way])),{...api,done:'Riktig! Bølgene går samme vei, men det svinger på to ulike måter.',hint:n=>`${n===1?'Én bølge':`${n} bølger`} ligger feil. Følg ett punkt med øynene.`});
    return ()=>{cancelAnimationFrame(frame);stop();};
  },
  answer:'<p>I en <strong>tverrbølge</strong> svinger det på tvers av retningen bølgen går. Slik er det i et tau, i en fjær som ristes, og når folk reiser seg på en tribune.</p><p>I en <strong>langsbølge</strong> svinger det i samme retning som bølgen går. Lyd er en langsbølge. Det er også de første bølgene fra et jordskjelv, som kommer fram før de kraftige ristebølgene.</p>'
};

// ---------- Two buoys in a wave pool ----------
const pool={
  id:'bw-basseng',type:'reaction',level:'Utfordring',
  prompt:'I bølgebassenget går alle bølgene med farten 3&nbsp;m/s. Det er 6&nbsp;m mellom bøyene.',
  reaction:workHtml({
    goals:['Få bøyene til å gå opp og ned i takt.','Få den ene bøya på topp når den andre er nede.','Bølgen er nå dobbelt så lang som avstanden mellom bøyene. Hvor lang tid bruker den på 12&nbsp;m?'],
    controls:range('often','Bølger i sekundet',{min:20,max:66,value:40})
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),canvas=card.querySelector('canvas'),view=16,speed=3,gap=6,x0=4.4;let f=.4,g=.4,held=0,phase=0,k=tau*.4/speed;
    const knob=inputs(card,(name,value)=>{f=value/100;held=0;run.say('');aria();stage.wake();}).often;
    const aria=()=>{knob.setAttribute('aria-valuetext',`${numberText(f,2)} hertz`);stage.describe(`Bølgebasseng med to bøyer. Bølgemaskinen lager ${numberText(f,2)} bølger i sekundet. ${Math.abs(speed/f-6)<.25?'Bøyene går i takt.':Math.abs(speed/f-12)<.6?'Når den ene bøya er på topp, er den andre nede.':'Bøyene går ikke i takt.'}`);};
    const at=x=>.36*Math.sin(phase-k*(x-1.2));
    const stage=scene(card,{
      step(dt) {
        g+=(f-g)*Math.min(1,dt*3);k+=(tau*f/speed-k)*Math.min(1,dt*3);phase+=tau*g*dt;
        const ok=run.at===0?Math.abs(f-.5)<.016:run.at===1&&Math.abs(f-.25)<.011;held=ok?held+dt:0;
        if (held>(stage.reduced?.5:2.2)) {
          held=0;
          if (run.at===0) run.reach('Bølgelengden er 6&nbsp;m, akkurat som avstanden. 3&nbsp;m/s : 6&nbsp;m = 0,5 bølger i sekundet.');
          else {run.reach('Nå er det en halv bølge mellom bøyene. Bølgelengden er 12&nbsp;m.');knob.disabled=true;run.choose(['3 s','4 s','36 s'],1,()=>run.reach('12&nbsp;m : 3&nbsp;m/s = 4&nbsp;s. Det er perioden. Derfor er frekvensen 1 : 4&nbsp;s = 0,25&nbsp;Hz.'),i=>i?'Her er det ganget. Hvor mange ganger får du plass til 3&nbsp;m på 12&nbsp;m?':'På 3&nbsp;s kommer bølgen bare 9&nbsp;m.');}
        }
      },
      draw(c,w,h) {
        const m=w/view,y=h*.5,up=h*.3,s=Math.min(w/610,h/380),wallX=1.2*m;
        const sky=c.createLinearGradient(0,0,0,y);sky.addColorStop(0,'#bfe6f2');sky.addColorStop(1,'#f4fbfb');c.fillStyle=sky;c.fillRect(0,0,w,h);
        c.fillStyle='#9fc9b0';for (let i=0;i<7;i++) {const px=(i+.4)/6.6*w;c.beginPath();c.arc(px,y-h*.17,h*(.05+.025*(i%3)),0,tau);c.arc(px+18*s,y-h*.15,h*.045,0,tau);c.fill();}c.fillStyle='#d9e7e9';c.fillRect(0,y-h*.14,w,h*.14);
        const water=c.createLinearGradient(0,y-30,0,h);water.addColorStop(0,'#5dcfe0');water.addColorStop(1,'#1a7ba6');
        for (let i=0;i<2;i++) {
          const x=(x0+i*gap)*m,by=y-at(x0+i*gap)*up,color=i?'#f0b400':'#e0362b';c.save();c.setLineDash([4,5]);c.strokeStyle='#0a2b3a80';c.lineWidth=2;c.beginPath();c.moveTo(x,y-.36*up-14*s);c.lineTo(x,y+.36*up+4*s);c.stroke();c.restore();
          c.fillStyle=color;c.strokeStyle='#0a2b3a';c.lineWidth=2;c.beginPath();c.arc(x,by-3*s,19*s,0,tau);c.fill();c.stroke();c.fillStyle='#fff';c.fillRect(x-18.4*s,by-7*s,36.8*s,7*s);
        }
        c.globalAlpha=.84;c.fillStyle=water;c.beginPath();c.moveTo(wallX,h);for (let x=wallX;x<=w+4;x+=4) c.lineTo(x,y-at(x/m)*up);c.lineTo(w,h);c.fill();c.globalAlpha=1;c.strokeStyle='#f0feff';c.lineWidth=3;c.beginPath();for (let x=wallX;x<=w+4;x+=4) c[x===wallX?'moveTo':'lineTo'](x,y-at(x/m)*up);c.stroke();
        c.fillStyle='#7f97a3';c.fillRect(0,h*.94,w,h*.06);
        // The machine lifts a block up and down.
        const push=at(1.2)*up;c.fillStyle='#41586a';c.fillRect(0,h*.16,wallX-20*s,h);c.fillStyle='#ffd23c';c.strokeStyle='#5d4500';c.lineWidth=2;c.beginPath();c.roundRect(wallX-26*s,y-push-20*s,28*s,h*.32,5);c.fill();c.stroke();
        const yy=h*.86;span(c,x0*m,yy,(x0+gap)*m,yy,'#0a2b3a');label(c,'6 m',(x0+gap/2)*m,yy-17,{size:16});label(c,numberText(f,2)+' Hz',14,22,{size:19,align:'left',weight:750});
      }
    });
    aria();return ()=>stage.dispose();
  },
  answer:'<p>Bøyene går i takt når det er akkurat én bølgelengde mellom dem. Da er bølgelengden 6&nbsp;m, og frekvensen er 3&nbsp;m/s : 6&nbsp;m = <strong>0,5&nbsp;Hz</strong>.</p><p>De går motsatt når det er en halv bølgelengde mellom dem. Da er bølgelengden 12&nbsp;m, og frekvensen er 3&nbsp;m/s : 12&nbsp;m = <strong>0,25&nbsp;Hz</strong>.</p>'
};

// ---------- A tsunami ----------
// Long waves: the speed depends only on the depth. Height grows as the wave slows down.
export const tsunami=depth=>{const speed=Math.sqrt(9.81*depth);return {speed:speed*3.6,height:.5*(4000/depth)**.25*(depth<60?1.6:1),length:speed*15*60/1000};};
const deep=(u)=>u<.42?4000:u<.6?lerp(4000,180,smooth(0,1,(u-.42)/.18)):u<.8?lerp(180,60,(u-.6)/.2):lerp(60,8,smooth(0,1,(u-.8)/.17));
const wall={
  id:'bw-tsunami',type:'reaction',level:'Utfordring',
  prompt:'Et jordskjelv langt til havs har laget en tsunami. Den kommer fra venstre. Bildet viser havet fra siden.',
  reaction:workHtml({
    goals:['Skipet ligger i havna. Dra det dit det merker minst til bølgen, og slipp bølgen løs.','Hvor gikk bølgen fortest?','Hvorfor ble bølgen så høy ved land?'],
    controls:'<button type="button" class="tk-check" data-run>Slipp bølgen løs</button>'
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),go=card.querySelector('[data-run]');let ship=.88,moving=0,front=-.2,lift=0,top=0,hit=0,clock=0,shown=null;
    const place=()=>{const {width:w,height:h}=stage;return {w,h,y:h*.42,s:Math.min(w/610,h/380)};};
    const floor=(u,h)=>{const d=deep(u);return h*(.42+(d>=180?lerp(.2,.52,(d-180)/3820):lerp(.028,.2,(d-8)/172)));};
    const describe=()=>stage.describe(`Havet fra siden. Skipet ligger der det er omtrent ${Math.round(deep(ship)/10)*10||10} meter dypt.`);
    const set=u=>{ship=clamp(u,.07,.9);run.say('');describe();};
    function finish() {
      moving=0;go.disabled=false;
      if (run.at) return;
      if (ship>.6) return run.say(ship>.8?'Skipet ble slengt rundt i havna. Prøv et annet sted.':'Bølgen løftet skipet flere meter. Prøv et sted til.',false);
      if (ship>.42) return run.say('Bedre, men bølgen vokser allerede her. Kan du finne et tryggere sted?',false);
      run.reach('Ute på dypet er tsunamien bare en halv meter høy og nesten 200&nbsp;km lang. Skipet merker den ikke. Derfor seiler skip ut fra havna når det blir varslet tsunami.');go.hidden=true;
      run.choose(['Der havet er dypest','Midt i skråningen','Rett ved stranda'],0,()=>{
        run.reach('På 4000&nbsp;m dyp går den over 700&nbsp;km/t, like fort som et passasjerfly.');
        run.choose(['Den fikk energi fra vinden','Den bakerste delen tok igjen den forreste','Havet er høyere ved land'],1,()=>run.reach('Bølgen bremser når det blir grunt. Bak kommer resten av bølgen fortere, så vannet hoper seg opp.'),'Se på farten. Hva skjer når det fremste bremser først?');
      },'Se på farten øverst i bildet. Slipp bølgen løs en gang til om du vil.');go.hidden=false;
    }
    go.addEventListener('click',()=>{if (moving) return;moving=1;front=-.16;top=0;go.disabled=true;run.say('');stage.wake();});
    const speedAt=u=>Math.sqrt(deep(clamp(u,0,1))/4000);
    // Surface height in pixels at a place. The bump gets shorter and higher in shallow water.
    const bump=(u,h)=>{if (!moving) return 0;const d=deep(clamp(front,0,1)),wide=lerp(.05,.17,speedAt(front)),x=(u-front)/wide;return Math.exp(-x*x*(x>0?2.4:1))*h*lerp(.014,.2,smooth(0,1,(tsunami(d).height-.5)/2.4));};
    const stage=scene(card,{
      grabs:(x,y)=>{const p=place();return Math.abs(x-ship*p.w)<54&&Math.abs(y-p.y)<60;},hover:(x,y)=>{const p=place();return Math.abs(x-ship*p.w)<46&&Math.abs(y-p.y)<50?'grab':'';},
      down(x,y){if (moving||run.at||!this.grabs(x,y)) return false;},move(x){set(x/place().w);},nudge(dx){if (!moving&&!run.at) set(ship+dx*.03);},
      step(dt) {clock+=dt;if (!moving) {hit=Math.max(0,hit-dt);return;}front+=dt*lerp(.085,.3,speedAt(front));if (front>1.12) finish();},
      draw(c,w,h) {
        const {y,s}=place(),sky=c.createLinearGradient(0,0,0,y);sky.addColorStop(0,'#5c9fc4');sky.addColorStop(1,'#dcecec');c.fillStyle=sky;c.fillRect(0,0,w,h);
        const swell=u=>Math.sin(u*70-clock*1.8)*1.3*s,surf=u=>y-bump(u,h)-swell(u);
        // Houses on the shore.
        const land=w*.925;c.fillStyle='#6a9a5b';c.beginPath();c.moveTo(land-22*s,y+16*s);c.quadraticCurveTo(land,y-15*s,w+8,y-24*s);c.lineTo(w+8,h);c.lineTo(land-22*s,h);c.fill();
        for (const [d,a,color] of [[.012,20,'#e6dccb'],[.05,29,'#d9574c']]) {const x=land+d*w,b=y-14*s-d*w*.14;c.fillStyle=color;c.fillRect(x-8*s,b-a*s,17*s,a*s+4*s);c.fillStyle='#4b3a33';c.beginPath();c.moveTo(x-11*s,b-a*s);c.lineTo(x+.5*s,b-(a+11)*s);c.lineTo(x+12*s,b-a*s);c.fill();}
        // The ship.
        const sx=ship*w,sy=surf(ship),tilt=clamp((surf(ship+.012)-surf(ship-.012))/(.024*w),-.6,.6);top=Math.max(top,bump(ship,h));
        c.save();c.translate(sx,sy);c.rotate(tilt);c.scale(s,s);c.fillStyle='#b3392e';c.beginPath();c.moveTo(-31,-7);c.lineTo(33,-7);c.lineTo(24,10);c.lineTo(-25,10);c.fill();c.fillStyle='#fff';c.fillRect(-21,-20,23,13);c.fillRect(-17,-30,13,10);c.fillStyle='#24445a';for (const x of [-17,-10,-3]) c.fillRect(x,-16,4,4);c.fillStyle='#e9b22b';c.fillRect(7,-15,17,8);c.restore();
        const water=c.createLinearGradient(0,y,0,h);water.addColorStop(0,'#2f96b6');water.addColorStop(1,'#08243b');c.globalAlpha=.9;c.fillStyle=water;c.beginPath();c.moveTo(0,h);for (let x=0;x<=w+3;x+=3) c.lineTo(x,surf(x/w));c.lineTo(w,h);c.fill();c.globalAlpha=1;
        c.strokeStyle='#eafcff';c.lineWidth=2.6;c.beginPath();for (let x=0;x<=w+3;x+=3) c[x?'lineTo':'moveTo'](x,surf(x/w));c.stroke();
        const sand=c.createLinearGradient(0,y,0,h);sand.addColorStop(0,'#c9a56b');sand.addColorStop(1,'#5b4a38');c.fillStyle=sand;c.beginPath();c.moveTo(0,h);for (let x=0;x<=w;x+=4) {const u=x/w;c.lineTo(x,u<.97?floor(u,h):lerp(floor(.97,h),y-16*s,(u-.97)/.03));}c.lineTo(w,h);c.fill();
        for (const [u,t] of [[.2,'4000 m dypt'],[.69,'100 m']]) label(c,t,u*w,lerp(y,floor(u,h),u<.5?.55:.5)+4,{size:13.5,color:'#d9eef5'});
        if (!run.at&&!moving) {const v=stage.reduced?.4:(clock*.7)%1;c.save();c.globalAlpha=1-v;c.strokeStyle='#fff';c.lineWidth=2.6;c.beginPath();c.arc(sx,sy-6*s,(24+v*18)*s,0,tau);c.stroke();c.restore();}
        // Speed and height of the wave where it is now.
        const live=moving&&front>0&&front<.965;if (live) shown=tsunami(deep(front));
        if (shown&&(moving||run.at)) {const bx=12,bw=Math.min(w-24,250);c.fillStyle='#0b2433e6';c.beginPath();c.roundRect(bx,10,bw,50,10);c.fill();label(c,'fart',bx+12,24,{size:12.5,align:'left',color:'#bcd2dd'});label(c,`${Math.round(shown.speed/10)*10} km/t`,bx+12,44,{size:18,align:'left',weight:750});label(c,'høyde',bx+bw*.56,24,{size:12.5,align:'left',color:'#bcd2dd'});label(c,`${numberText(shown.height,1)} m`,bx+bw*.56,44,{size:18,align:'left',weight:750});}
      }
    });
    describe();return ()=>stage.dispose();
  },
  answer:'<p>En tsunami er så lang at den merker havbunnen hele veien. Jo dypere havet er, desto fortere går den. På 4000&nbsp;m dyp er farten omtrent 700&nbsp;km/t, og ved stranda er den nede i omtrent 30&nbsp;km/t.</p><p>Når bølgen bremser, blir den kortere og høyere. Frekvensen er den samme hele veien. Det går omtrent et kvarter mellom hver bølgetopp, også når de når land. Derfor er det farlig å gå tilbake etter den første bølgen.</p>'
};

export const shapeTasks=[measure,sorting,ribbons,duck,pool,wall];
