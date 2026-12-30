import {backdrop,glow,label,clamp,lerp,smooth,easeInOut,drawBall,seeded} from '../nucleon-engine.js?v=20261230-un1';
import {Atom,Rays,drawLadder,drawSpectrum,drawElectron,energyOf,heightOf,arrow,across,hue,wavelength,wavePacket,colourName,zoneOf,top,tau} from './atom-kit.js?v=20261230-un1';
import {drawPrism,drawFan} from './chapters-sky.js?v=20261230-un1';
import {speaker,setTask} from './chapters-atom.js?v=20261230-un1';

const balmer=[3,4,5,6].map(n=>wavelength(n,2));
// How often each jump happens in the model.
const shares=[.5,.27,.14,.09];
const pick=(random=Math.random())=>{let i=0;for (let s=shares[0];random>s&&i<3;s+=shares[++i]);return i;};

// A small atom for scenes with many atoms.
export function dot(c,x,y,r,{level=0,angle=0,alpha=1,color='#8fb2c4'}={}) {
  c.save();c.globalAlpha*=alpha;
  if (level>0) glow(c,x,y,r*2.1,'#ffd9ec',.75*level);
  c.strokeStyle=color;c.lineWidth=1.1;c.globalAlpha*=.75;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();
  c.globalAlpha/=.75;drawBall(c,'p',x,y,Math.max(2.4,r*.27));
  const d=r*lerp(.58,1,level);drawBall(c,'e',x+Math.cos(angle)*d,y+Math.sin(angle)*d,Math.max(1.8,r*.2));
  c.restore();
}

const mini={
  rainbow:'linear-gradient(90deg,#5a1fa8,#2b3cff,#18c9ff,#22e06a,#f2ee22,#ff9b1c,#ff2a1a)',
  lines:'linear-gradient(90deg,#0000 7%,#a45cff 7% 9%,#0000 9% 14%,#5a5cff 14% 16%,#0000 16% 29%,#35e0ff 29% 32%,#0000 32% 72%,#ff4032 72% 75%,#0000 75%),#04090e',
  band:'linear-gradient(90deg,#0000 58%,#ff7ac9 66% 76%,#0000 84%),#04090e'
};
export const lineChapter={id:'linjer',nav:'Linjespekter',title:'Lys i tynne linjer',mount(ctx) {
  const {stage}=ctx,rays=new Rays(),random=seeded(5);
  const atoms=Array.from({length:15},(_,i)=>({u:(i+.5)/15,v:.24+.52*random(),hot:0,phase:random()*6.3}));
  const sparks=Array.from({length:7},(_,i)=>({t:i/7,v:.2+.6*random()}));
  const hits=[],counts=[0,0,0,0];
  let on=false,time=0,power=0,next=0,guess=null,follow,total=0,done=false;
  ctx.describe('Et glassrør med hydrogengass, et prisme og en mørk skjerm.');
  ctx.say('<p>I dette røret er det hydrogengass. Når vi sender strøm gjennom, kolliderer elektroner med atomene, og gassen lyser rosa.</p><p>Hva kommer på skjermen når et prisme deler opp det rosa lyset?</p>');
  const choices=[['rainbow','Hele regnbuen'],['lines','Noen få linjer'],['band','Bare rosa']];
  ctx.controls(`<div class="a2-guess" role="group" aria-label="Hva tror du?">${choices.map(([id,text])=>`<button type="button" data-guess="${id}"><i style="background:${mini[id]}"></i>${text}</button>`).join('')}</div>`)
    .addEventListener('click',event=>{
      const button=event.target.closest('[data-guess]');if (!button||guess) return;
      guess=button.dataset.guess;button.setAttribute('aria-pressed','true');
      button.parentElement.querySelectorAll('button').forEach(b=>{b.disabled=b!==button;});
      const start=ctx.over('<div class="r2-stagebuttons"><button type="button" id="a2-power">Slå på strømmen</button></div>','r2-bottom a2-mid');
      start.querySelector('button').addEventListener('click',()=>{on=true;start.remove();ctx.describe('Røret lyser rosa. Fotoner fra gassen går gjennom prismet og samler seg i linjer på skjermen.');stage.wake();});
    });
  const places=()=>{
    const w=stage.width,h=stage.height,tube={x:w*.09,y:h*.1,w:w*.82,h:clamp(h*.145,44,84)};
    return {tube,prism:[w*.5,h*.47],r:clamp(h*.07,22,40),strip:{x:w*.06,y:h*.7,w:w*.88,h:h*.19}};
  };
  function shoot() {
    const p=places(),i=pick(),atom=atoms[Math.floor(Math.random()*atoms.length)],nm=balmer[i];
    atom.hot=1;
    const spread=(Math.random()+Math.random()-1)*1.4,v=.08+.84*Math.random();
    rays.add({nm,size:clamp(stage.width*(time<4?.03:.022),10,20),seconds:stage.reduced?.02:time<4?1.35:.85,path:()=>{
      const {tube,prism,strip}=places();return [[tube.x+tube.w*atom.u,tube.y+tube.h*atom.v],prism,[across(strip,nm),strip.y+strip.h*v]];
    },done(){counts[i]++;total++;hits.push([nm+spread,v,nm]);if (hits.length>520) hits.shift();if (total>=95&&!done) finish();}});
  }
  function finish() {
    done=true;ctx.clear('text','controls');
    const task=ctx.task('');
    task.complete(guess==='lines'?'Du tippet riktig: Det ble fire linjer.':'Det ble fire linjer, og mørkt imellom.');
    ctx.explain('<p>Hvert foton lander på plassen til sin farge. Elektronet kan bare hoppe mellom faste nivåer, så det finnes ingen farger imellom. Dette er et <strong>linjespekter</strong>.</p><p>Øynene våre blander de fire fargene. Derfor ser gassen rosa ut.</p>');
    follow=ctx.task('Hvilken linje kommer fra det <strong>korteste</strong> hoppet, fra nivå 3 til nivå 2?',{slot:'extra',wide:true,choices:['Den fiolette','Den blå','Den turkise','Den røde'],correct:3,
      wrong:'Et kort hopp gir et foton med lite energi. Hvilken farge har minst energi?',onRight(){follow.complete('Rødt lys har minst energi og lengst bølgelengde av de fire.');ctx.finish();}});
  }
  return {
    step(dt) {
      if (on) {
        time+=dt;power=Math.min(1,power+dt*2);next-=dt;
        const rate=time<3.5?2.4:time<5?9:done?11:26;
        if (next<=0) {next+=1/rate;if (next<0) next=0;shoot();}
      }
      for (const atom of atoms) atom.hot=Math.max(0,atom.hot-dt*2.6);
      if (on&&!stage.reduced) for (const s of sparks) {s.t+=dt*1.15;if (s.t>1) {s.t=0;s.v=.18+.64*Math.random();}}
      rays.step(dt);
    },
    draw(c,w,h) {
      backdrop(c,w,h);
      const {tube,prism,r,strip}=places(),mid=tube.y+tube.h/2,flick=power*(stage.reduced?1:.93+.07*Math.sin(stage.time*31));
      if (power>0) {for (let i=0;i<7;i++) glow(c,tube.x+tube.w*(i+.5)/7,mid,tube.h*1.75,'#ff6fc4',.5*flick);}
      // Glass tube with an electrode at each end.
      c.strokeStyle='#93b2c1';c.lineWidth=2;c.beginPath();c.moveTo(0,mid);c.lineTo(tube.x+tube.h*.3,mid);c.moveTo(w,mid);c.lineTo(tube.x+tube.w-tube.h*.3,mid);c.stroke();
      c.fillStyle='#c9d8df';for (const x of [tube.x+tube.h*.28,tube.x+tube.w-tube.h*.28-5]) {c.beginPath();c.roundRect(x,mid-tube.h*.25,5,tube.h*.5,2);c.fill();}
      label(c,'−',tube.x-13,mid-12,{size:18,color:'#a8e8c6'});label(c,'+',tube.x+tube.w+13,mid-12,{size:18,color:'#ffc39c'});
      const glass=c.createLinearGradient(0,tube.y,0,tube.y+tube.h);
      glass.addColorStop(0,`rgba(255,190,232,${.1+.3*flick})`);glass.addColorStop(.5,`rgba(255,105,196,${.03+.27*flick})`);glass.addColorStop(1,`rgba(255,190,232,${.08+.26*flick})`);
      c.beginPath();c.roundRect(tube.x,tube.y,tube.w,tube.h,tube.h/2);c.fillStyle=glass;c.fill();c.strokeStyle='#d7ebf4aa';c.lineWidth=1.8;c.stroke();
      c.strokeStyle='#ffffff55';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(tube.x+tube.h*.5,tube.y+tube.h*.15);c.lineTo(tube.x+tube.w-tube.h*.5,tube.y+tube.h*.15);c.stroke();
      const drift=stage.reduced?0:stage.time;
      for (const a of atoms) dot(c,tube.x+tube.h*.42+(tube.w-tube.h*.84)*a.u,tube.y+tube.h*a.v+Math.sin(drift*1.3+a.phase)*2.4,clamp(tube.h*.13,6,11),{level:a.hot,angle:drift*1.6+a.phase});
      if (power>0) for (const {t,v} of sparks) {const x=tube.x+tube.h*.35+(tube.w-tube.h*.7)*t,y=tube.y+tube.h*v;c.strokeStyle='#baffd5aa';c.lineWidth=2;c.beginPath();c.moveTo(x-14,y);c.lineTo(x,y);c.stroke();drawBall(c,'e',x,y,3.4);}
      drawPrism(c,...prism,r);
      const most=Math.max(1,...counts);
      drawSpectrum(c,strip,{lines:balmer.map((nm,i)=>({nm,power:clamp(counts[i]/26)*(.55+.45*counts[i]/most)})),ticks:true});
      c.save();c.beginPath();c.rect(strip.x,strip.y,strip.w,strip.h);c.clip();
      hits.forEach(([nm,v,main],i)=>{c.globalAlpha=i>hits.length-8?1:.8;c.fillStyle=hue(main,.4);c.beginPath();c.arc(across(strip,nm),strip.y+strip.h*v,1.5,0,tau);c.fill();});
      c.restore();
      rays.draw(c,stage.time);
      if (!on) label(c,'hydrogengass',w/2,tube.y+tube.h+17,{size:13,color:'#bcd0d9'});
      else label(c,total<900?`${total} ${total===1?'foton':'fotoner'}`:'over 900 fotoner',strip.x+strip.w,strip.y-13,{size:13,align:'right',color:'#bcd0d9'});
    }
  };
}};

// Where the invisible lines are drawn. The order is right, the scale is not.
const places={'2-1':.78,'3-1':.5,'4-1':.34,'5-1':.22,'6-1':.12,'6-3':.12,'5-3':.27,'4-3':.52,'6-4':.7,'5-4':.84,'6-5':.94};
const zones=[['uv','ultrafiolett',.31],['visible','synlig',.38],['ir','infrarødt',.31]];
const zoneName={uv:'ultrafiolett',visible:'synlig',ir:'infrarødt'};
export const invisibleChapter={id:'usynlig',nav:'Usynlig lys',title:'Lyset vi ikke ser',mount(ctx) {
  const {stage}=ctx,atom=new Atom(3),rays=new Rays(),lines=new Map();
  let from=3,to=2,wait=null,held=false,task,quiz=null,solved=0,busy=false,follow,last='';
  ctx.describe('En energitrapp med seks nivåer. Under er et bredt spekter med ultrafiolett, synlig og infrarødt lys.');
  ctx.say('<p>Til nå har elektronet landet på nivå 2. Men det kan lande på andre nivåer også.</p><p>Velg et hopp, eller dra elektronet ned.</p>');
  const say=speaker(ctx);
  stage.canvas.dataset.grab='';
  const panel=ctx.controls(`<div class="a2-levels" style="--n:5" role="group" aria-label="Start på nivå"><span>Fra</span>${[2,3,4,5,6].map(n=>`<button type="button" data-from="${n}">${n}</button>`).join('')}</div><div class="a2-levels" style="--n:5" role="group" aria-label="Land på nivå"><span>Til</span>${[1,2,3,4,5].map(n=>`<button type="button" data-to="${n}">${n}</button>`).join('')}</div><button type="button" id="a2-drop">Slipp elektronet</button>`);
  const dropButton=panel.querySelector('#a2-drop');
  panel.addEventListener('click',event=>{
    const button=event.target.closest('button');if (!button) return;
    if (button.dataset.from) {from=Number(button.dataset.from);if (to>=from) to=from-1;atom.go(from,.25);}
    if (button.dataset.to) to=Number(button.dataset.to);
    show();
    if (button===dropButton) hop(from,to);
    stage.wake();
  });
  function show() {
    panel.querySelectorAll('[data-from]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.from)===from)));
    panel.querySelectorAll('[data-to]').forEach(b=>{b.setAttribute('aria-pressed',String(Number(b.dataset.to)===to));b.disabled=Number(b.dataset.to)>=from;});
    dropButton.disabled=busy;
  }
  const kinds=()=>new Set([...lines.values()].map(line=>line.zone));
  const count=()=>`Lag minst én linje i <strong>hver</strong> del av spekteret. <strong>${kinds().size}&nbsp;av&nbsp;3</strong>`;
  task=ctx.task(count());
  ctx.lesson(`<p>Nivået elektronet <strong>lander</strong> på, avgjør hvor linja havner:</p><div class="a2-series"><b>nivå 1</b><span>ultrafiolett: <strong>Lymanlinjer</strong></span><b>nivå 2</b><span>synlig: <strong>Balmerlinjer</strong></span><b>nivå 3</b><span>infrarødt: <strong>Paschenlinjer</strong></span></div><p>Romteleskoper bruker de usynlige linjene til å finne hydrogen langt ute i universet.</p>`);
  show();
  const layout=()=>{
    const w=stage.width,h=stage.height,strip={x:w*.05,y:h*.735,w:w*.9,h:h*.125},left=w*.11+10,wide=w*.8-20;
    return {strip,box:{x:left,y:h*.115,w:wide,h:h*.5}};
  };
  function zoneBox(strip,zone) {let x=strip.x;for (const [id,,share] of zones) {if (id===zone) return {x,y:strip.y,w:strip.w*share,h:strip.h,from:380,to:780};x+=strip.w*share;}return null;}
  const spot=(strip,a,b)=>{const nm=wavelength(a,b),zone=zoneOf(nm),box=zoneBox(strip,zone);return zone==='visible'?across(box,nm):box.x+box.w*places[a+'-'+b];};
  // One column for each jump, grouped by the landing level.
  const columns=[[1,[2,3,4,5,6]],[2,[3,4,5,6]],[3,[4,5,6]],[4,[5,6]],[5,[6]]].flatMap(([b,list],g)=>list.map(a=>[a+'-'+b,g]));
  const columnX=(box,key)=>{const i=columns.findIndex(([k])=>k===key),g=columns[i][1];return box.x+box.w*(.15+.8*(i+g*.7)/(columns.length-1+4*.7));};
  function hop(a,b,done) {
    if (busy||b>=a) return;
    busy=true;show();say('');wait=null;
    atom.go(a,atom.level===a?.01:.3,()=>{atom.go(b,.32,()=>{
      const nm=wavelength(a,b),key=a+'-'+b,zone=zoneOf(nm);
      rays.add({nm,seconds:stage.reduced?.05:.95,size:clamp(stage.width*.032,15,23),path:()=>{const {strip,box}=layout();return [[columnX(box,key),heightOf(box,energyOf(b))],[spot(strip,a,b),strip.y+strip.h/2]];},done(){
        busy=false;last=key;lines.set(key,{zone,nm,a,b,v:1.7});show();
        say(zone==='visible'?`${a} → ${b}: ${colourName(nm)} lys`:`${a} → ${b}: ${zoneName[zone]}. Det kan vi ikke se.`);
        if (!task.done) {setTask(task,count());if (kinds().size===3) {task.complete('Du laget linjer i alle tre delene.');ctx.clear('text','controls');ctx.reveal();ask();}}
        done?.();
      }});
    });});
    stage.wake();
  }
  const questions=[];
  function ask() {
    if (!questions.length) questions.push(...[[5,1],[4,3],[6,2],[3,1],[5,3],[5,2],[6,1],[6,3],[3,2]].sort(()=>Math.random()-.5));
    const same=q=>quiz?q[1]===quiz[1]:lines.has(q.join('-'));
    let next=questions.shift();
    for (let i=questions.length;i&&same(next);i--) {questions.push(next);next=questions.shift();}
    quiz=next;
    const [a,b]=quiz,order=['uv','visible','ir'];
    if (follow) say('');
    follow=ctx.task(`Elektronet hopper fra <strong>${a}</strong> til <strong>${b}</strong>. Hva slags lys blir det?`,{slot:'extra',choices:['Ultrafiolett','Synlig','Infrarødt'],correct:order.indexOf(zoneOf(wavelength(a,b))),row:true,wrong:'Se på nivået det lander på.',onRight(){
      solved++;hop(a,b);
      if (solved===2) ctx.finish();
      const row=document.createElement('div');row.className='r2-row';row.style.gridColumn='2';row.innerHTML='<button type="button">Nytt hopp</button><span class="r2-count"></span>';
      row.lastElementChild.textContent=solved+' løst';row.firstElementChild.addEventListener('click',ask);follow.box.append(row);
    }});
  }
  return {
    pointer:{
      down(x,y) {
        const {box}=layout();if (busy||y>box.y+box.h+30) return;
        held=true;atom.held=true;atom.move=null;grab(y,true);
      },
      move(x,y) {if (held) grab(y);},
      up() {
        if (!held) return;
        held=false;atom.held=false;const n=clamp(Math.round(atom.level),1,top);
        if (n<start) {from=start;to=n;show();atom.level=start;hop(start,n);}
        else {if (n>1) from=n;if (to>=from) to=from-1;show();atom.go(n,.15);}
      },
      cancel() {held=false;atom.held=false;atom.go(clamp(Math.round(atom.level),1,top),.15);}
    },
    step(dt) {
      atom.step(dt,stage.reduced);rays.step(dt);
      for (const line of lines.values()) line.v=Math.max(1,line.v-dt*.7);
    },
    draw(c,w,h) {
      backdrop(c,w,h);
      const {box,strip}=layout();
      drawLadder(c,box,atom,{ball:.05});
      for (const [key,{a,b,nm,v}] of lines) {
        const x=columnX(box,key);
        arrow(c,x,heightOf(box,energyOf(a)),x,heightOf(box,energyOf(b))-2,hue(nm),{width:2.4+(v-1)*4,alpha:key===last?1:.8});
      }
      for (const [id,name] of zones) {
        const z=zoneBox(strip,id),visible=id==='visible';
        if (visible) {drawSpectrum(c,z,{full:.2,lines:[...lines.values()].filter(l=>l.zone===id).map(l=>({nm:l.nm,power:l.v})),radius:0});}
        else {
          c.fillStyle='#02070b';c.fillRect(z.x,z.y,z.w,z.h);
          c.save();c.beginPath();c.rect(z.x,z.y,z.w,z.h);c.clip();c.strokeStyle='#17303f';c.lineWidth=1;for (let x=z.x-z.h;x<z.x+z.w;x+=9) {c.beginPath();c.moveTo(x,z.y+z.h);c.lineTo(x+z.h,z.y);c.stroke();}
          for (const l of lines.values()) if (l.zone===id) {const x=spot(strip,l.a,l.b);glow(c,x,z.y+z.h/2,z.h*.6,hue(l.nm),.35*(l.v-.4));c.setLineDash([5,3]);c.strokeStyle=hue(l.nm);c.lineWidth=2.4;c.beginPath();c.moveTo(x,z.y+3);c.lineTo(x,z.y+z.h-3);c.stroke();c.setLineDash([]);}
          c.restore();c.strokeStyle='#3d596a';c.lineWidth=1.2;c.strokeRect(z.x,z.y,z.w,z.h);
        }
        label(c,name,z.x+z.w/2,z.y-12,{size:clamp(w*.03,12,14),color:id==='uv'?'#cdbfff':id==='ir'?'#f0bda6':'#eaf4f6'});
      }
      rays.draw(c,stage.time);
    }
  };
  var start;
  function grab(y,first=false) {
    const {box}=layout(),e=clamp((box.y+box.h-y)/box.h);let level=1;
    for (let n=1;n<top;n++) if (e>=energyOf(n)) level=n+clamp((e-energyOf(n))/(energyOf(n+1)-energyOf(n)));
    if (first) {start=Math.round(atom.level);if (Math.abs(level-start)>.5) start=clamp(Math.round(level),1,top);}
    atom.level=level;stage.wake();
  }
}};

export const darkChapter={id:'skygge',nav:'Mørke linjer',title:'Der lyset blir borte',mount(ctx) {
  const {stage}=ctx,random=seeded(9);
  const atoms=Array.from({length:17},()=>{const a=random()*tau,d=Math.sqrt(random())*.76;return {x:Math.cos(a)*d,y:Math.sin(a)*d,hot:0,color:'#fff',phase:random()*6.3};});
  let gas=false,filled=0,angle=0,shown=0,parts=[],flow=0,held=false,task,follow,range;
  ctx.describe('En lampe lyser gjennom en tom glasskule mot et kamera. Kameraet ser hele regnbuen.');
  ctx.say('<p>Lampa sender ut alle farger. Kameraet på den andre siden ser hele regnbuen.</p><p>Hva skjer med regnbuen hvis lyset må gjennom hydrogengass?</p>');
  const say=speaker(ctx);
  ctx.controls('<button type="button" id="a2-gas">Slipp inn hydrogengass</button>').querySelector('button').addEventListener('click',()=>{
    gas=true;ctx.clear('controls');stage.wake();
    ctx.describe('Lampa lyser gjennom hydrogengass. Kameraet ser en regnbue med fire mørke linjer.');
    setTimeout(()=>{if (stage.canvas.isConnected&&gas&&!task) filledUp();},stage.reduced?50:2600);
  });
  function filledUp() {
    if (document.querySelector('.r2-board')?.dataset.shown!=='skygge') return;
    ctx.clear('text');
    task=ctx.task('');task.complete('Fire mørke linjer, på de samme plassene som i lyset fra Sirius.');
    ctx.explain('<p>Atomene i gassen tar opp fotonene som passer til et hopp. Resten går rett gjennom. Derfor får regnbuen mørke linjer. Det kalles et <strong>absorpsjonsspekter</strong>.</p>');
    follow=ctx.task('Hvor blir det av fotonene som atomene tok opp? Flytt kameraet til du ser <strong>lyse</strong> linjer.<label class="r2-range a2-camera">Flytt kameraet<input type="range" id="a2-camera" min="0" max="100" step="1" value="0"></label>',{slot:'extra'});
    range=follow.box.querySelector('input');
    range.addEventListener('input',()=>turn(Number(range.value)));
    stage.canvas.dataset.grab='';
  }
  function turn(value) {
    angle=clamp(value,0,100);range.value=angle;
    range.setAttribute('aria-valuetext',angle<14?'rett mot lampa':'fra siden');
    if (angle>=38&&!follow.done) {
      const input=range.closest('label');
      follow.complete('Atomene sender fotonene ut igjen, men i <strong>alle retninger</strong>. Fra siden ser vi bare dem: et <strong>emisjonsspekter</strong>. Linjene ligger på samme plass fordi hoppet opp og hoppet ned er like langt.');
      follow.box.children[1].append(input);ctx.finish();
    }
    stage.wake();
  }
  const layout=()=>{
    const w=stage.width,h=stage.height,strip={x:w*.06,y:h*.755,w:w*.88,h:h*.15},cx=w*.45,cy=h*.3,r=Math.min(w*.13,h*.16);
    return {strip,cx,cy,r,lamp:[w*.1,cy],reach:Math.min(w*.4,h*.4)};
  };
  const cameraAt=({cx,cy,reach},a)=>{const v=a*Math.PI/180;return [cx+Math.cos(v)*reach*1.12,cy+Math.sin(v)*reach*.92];};
  function send() {
    const p=layout(),spread=(Math.random()*2-1)*p.r*.62,special=gas&&Math.random()<.4,nm=special?balmer[pick()]:lerp(400,690,Math.random());
    parts.push({x:p.lamp[0]+24,y:p.cy+spread*.45,vx:1,vy:spread*.0016,nm,special,target:special?atoms[Math.floor(Math.random()*atoms.length)]:null,life:0});
  }
  return {
    pointer:{
      down(x,y) {if (!follow) return;const p=layout();if (Math.hypot(x-p.cx,y-p.cy)>p.r*1.15&&y<p.strip.y-14) {held=true;this.move(x,y);}},
      move(x,y) {if (!held) return;const p=layout();turn(Math.atan2((y-p.cy)/.92,(x-p.cx)/1.12)*180/Math.PI);},
      up() {held=false;},cancel() {held=false;}
    },
    key(event) {const by={ArrowDown:6,ArrowRight:6,ArrowUp:-6,ArrowLeft:-6}[event.key];if (by&&follow) {turn(angle+by);return true;}return false;},
    step(dt) {
      const p=layout(),speed=p.reach*(stage.reduced?.5:.62);
      if (gas) filled=Math.min(1,filled+dt*(stage.reduced?99:.75));
      shown+=(angle-shown)*Math.min(1,dt*(stage.reduced?99:12));
      flow-=dt;if (flow<=0) {flow=.075;send();}
      for (const a of atoms) {
        const was=a.hot;a.hot=Math.max(0,a.hot-dt*1.7);
        if (was>0&&a.hot===0&&a.nm) {const t=Math.random()*tau;parts.push({x:p.cx+a.x*p.r,y:p.cy+a.y*p.r,vx:Math.cos(t),vy:Math.sin(t),nm:a.nm,life:0,out:true});a.nm=0;}
      }
      parts=parts.filter(q=>{
        q.life+=dt;
        if (q.target) {
          const tx=p.cx+q.target.x*p.r,ty=p.cy+q.target.y*p.r,d=Math.hypot(tx-q.x,ty-q.y);
          if (q.x<p.cx-p.r) {q.x+=speed*dt;q.y+=(ty-q.y)*dt*.9;}
          else {q.x+=(tx-q.x)/d*speed*dt;q.y+=(ty-q.y)/d*speed*dt;}
          if (d<8) {if (!q.target.nm) {q.target.hot=1;q.target.nm=q.nm;}return false;}
          return true;
        }
        const n=Math.hypot(q.vx,q.vy)||1;q.x+=q.vx/n*speed*dt;q.y+=q.vy/n*speed*dt;
        return Math.hypot(q.x-p.cx,q.y-p.cy)<p.reach*1.02||q.x<p.cx;
      });
    },
    draw(c,w,h) {
      backdrop(c,w,h);
      const p=layout(),{strip,cx,cy,r,lamp,reach}=p;
      // The beam from the lamp.
      const beam=c.createLinearGradient(lamp[0],0,cx+reach,0);beam.addColorStop(0,'#fff6d855');beam.addColorStop(1,'#fff6d814');
      c.fillStyle=beam;c.beginPath();c.moveTo(lamp[0],cy-9);c.lineTo(cx+reach*1.05,cy-r*.5);c.lineTo(cx+reach*1.05,cy+r*.5);c.lineTo(lamp[0],cy+9);c.fill();
      if (follow) {
        c.strokeStyle='#4b6b7c';c.setLineDash([3,7]);c.lineWidth=1.8;c.beginPath();
        for (let a=0;a<=100;a+=4) c[a?'lineTo':'moveTo'](...cameraAt(p,a));c.stroke();c.setLineDash([]);
      }
      if (filled>0) glow(c,cx,cy,r*1.5,'#ff7cc8',.28*filled);
      c.beginPath();c.arc(cx,cy,r,0,tau);c.fillStyle='#9fd0e614';c.fill();c.strokeStyle='#cfe6f0';c.lineWidth=2;c.stroke();
      c.strokeStyle='#ffffff66';c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(cx,cy,r*.86,3.5,4.4);c.stroke();
      const drift=stage.reduced?0:stage.time;
      if (filled>0) for (const a of atoms) dot(c,cx+a.x*r,cy+a.y*r,clamp(r*.115,5.5,10),{level:Math.min(1,a.hot*2),angle:drift*1.5+a.phase,alpha:filled});
      for (const q of parts) wavePacket(c,q.x,q.y,q.target&&q.x<cx-r?0:Math.atan2(q.vy,q.vx),clamp(w*.019,9,14),q.nm,{alpha:Math.min(1,q.life*5)*.95,phase:stage.time*20});
      // Lamp.
      glow(c,...lamp,46,'#ffe7a8',.95);c.fillStyle='#fff3cd';c.beginPath();c.arc(...lamp,13,0,tau);c.fill();
      c.fillStyle='#8aa2ae';c.beginPath();c.roundRect(lamp[0]-27,lamp[1]-7,15,14,3);c.fill();
      label(c,'lampe',lamp[0],lamp[1]+34,{size:13,color:'#bcd0d9'});label(c,filled>.5?'hydrogengass':'glasskule',cx,cy-r-14,{size:13,color:'#bcd0d9'});
      const [kx,ky]=cameraAt(p,shown);camera(c,kx,ky,Math.atan2(cy-ky,cx-kx),clamp(w*.03,14,20));
      const ahead=1-smooth(9,20,shown);
      drawSpectrum(c,strip,{full:ahead,dark:gas?balmer.map(nm=>({nm,wide:3,depth:.95*filled})):[],lines:gas?balmer.map((nm,i)=>({nm,power:(1-ahead)*filled*[1,.85,.7,.6][i]})):[],ticks:true});
      label(c,'det kameraet ser',strip.x,strip.y-14,{size:13,align:'left',color:'#bcd0d9'});
    }
  };
  function camera(c,x,y,a,s) {
    c.save();c.translate(x,y);c.rotate(a);
    c.fillStyle='#0a1b27';c.strokeStyle='#e3f0f5';c.lineWidth=2.2;c.lineJoin='round';
    c.beginPath();c.roundRect(-s*1.5,-s*.72,s*1.75,s*1.44,s*.25);c.fill();c.stroke();
    c.beginPath();c.moveTo(s*.25,-s*.38);c.lineTo(s*.95,-s*.66);c.lineTo(s*.95,s*.66);c.lineTo(s*.25,s*.38);c.closePath();c.fill();c.stroke();
    c.fillStyle='#8fe3c4';c.beginPath();c.arc(-s*1.05,-s*.28,s*.15,0,tau);c.fill();
    c.restore();
  }
}};
