import {backdrop,glow,label,clamp,lerp,smooth,seeded} from '../nucleon-engine.js?v=20261230-at1';
import {tau,num,slider,span,setTask} from '../bolger-start/wave-kit.js?v=20261230-at1';

// ---------- Photons and skin ----------
const lamps={ir:{name:'Infrarød',color:'#ff7a4d',waves:1.2},rodt:{name:'Rødt lys',color:'#ff3b30',waves:2},uv:{name:'UV',color:'#b58bff',waves:5}};
export const photonChapter={id:'fotoner',nav:'Fotoner',title:'Hvorfor blir du solbrent?',mount(ctx) {
  const {stage}=ctx;let lamp='rodt',power=2,step=0,task,packs=[],wait=0,heat=0,broken=new Map(),worst=0,full=0,phase=0;
  const rungs=22;
  ctx.describe('En lampe lyser på huden. Under huden ligger et DNA-molekyl i en celle.');
  ctx.say('<p>Lys kommer i små pakker som heter <strong>fotoner</strong>. Her treffer de DNA-et i en hudcelle.</p>');
  let box;function knobs(list) {
    box=ctx.controls(`<div class="e2-cams e2-lamps" role="group" aria-label="Lampe">${list.map(id=>`<button type="button" data-lamp="${id}" style="--c:${lamps[id].color}" aria-pressed="${id===lamp}">${lamps[id].name}</button>`).join('')}</div>${slider('power','Styrke på lampa',{min:1,max:10,value:power})}`);
    box.addEventListener('click',event=>{const b=event.target.closest('[data-lamp]');if (!b) return;lamp=b.dataset.lamp;for (const o of box.querySelectorAll('[data-lamp]')) o.setAttribute('aria-pressed',String(o===b));if (lamp==='uv'&&step===1&&power>3) {power=1;box.querySelector('input').value=1;}stage.wake();});
    box.addEventListener('input',event=>{power=Number(event.target.value);stage.wake();});
  }
  knobs(['ir','rodt']);
  task=ctx.task('Skru det røde lyset helt opp. Blir DNA-et skadet?',{row:true,choices:['Ja','Nei'],correct:1,wrong:'Se på DNA-et. Det rister, men alle trinnene er hele.',onRight(){
    step=1;task.complete('DNA-et rister og blir varmere, men det tåler det røde lyset.');ctx.clear('text');power=1;knobs(['ir','rodt','uv']);
    task=ctx.task('Bytt til svakt UV-lys. Hva skjer nå?',{slot:'extra'});
  }});
  function damaged() {
    step=2;task.complete('Ett eneste foton var nok til å skade DNA-et.');ctx.clear('task');
    setTimeout(()=>{if (gone) return;ctx.clear('extra');ctx.task('Ett eneste UV-foton var nok til å skade DNA-et.').complete();
      task=ctx.task('Hvorfor hjalp det ikke å skru opp det røde lyset?',{slot:'extra',choices:['Det ble flere fotoner, men hvert av dem var like svakt','Fotonene gikk saktere','Rødt lys treffer ikke huden'],correct:0,wrong:i=>i===1?'Alle fotoner går like fort.':'Fotonene traff DNA-et. Det begynte å riste.',onRight(){
        task.complete('Styrken gir flere fotoner. Bølgelengden bestemmer hvor mye energi hvert foton har.');ctx.clear('task');
        ctx.explain('<p>Korte bølger har <strong>mer energi i hvert foton</strong>. Derfor er UV, røntgen og gammastråling farligere enn synlig lys og radiobølger.</p><p>Cellen reparerer de fleste skadene. Får du mye UV, blir du solbrent. Solkrem stopper UV-fotonene.</p>');ctx.finish();
      }});stage.wake();},stage.reduced?250:1700);
  }
  let gone=false;
  const spot=(i,w,h)=>{const u=(i+.5)/rungs,x=lerp(w*.07,w*.93,u),turn=u*tau*2.1+.5;return {x,turn,y:h*.765};};
  return {
    leave(){gone=true;},
    step(dt) {
      phase+=dt;wait-=dt*power*(lamp==='uv'?.62:2.7);while (wait<0) {wait+=1;packs.push({x:Math.random(),y:0,lamp,hit:false,to:Math.floor(Math.random()*rungs)});}
      for (const p of packs) {p.y+=dt*.62;if (!p.hit&&p.y>=1) {p.hit=true;p.gone=.4;if (p.lamp==='uv') {broken.set(p.to,3.4+Math.random()*3);if (step===1) damaged();} else heat=Math.min(1,heat+.035);}if (p.hit) p.gone-=dt;}
      packs=packs.filter(p=>!p.hit||p.gone>0);heat=Math.max(0,heat-dt*(.05+.42*heat));for (const [i,t] of broken) {if (t-dt<=0) broken.delete(i);else broken.set(i,t-dt);}
    },
    draw(c,w,h) {
      const s=Math.min(w/640,h/430),skin=h*.36,g=c.createLinearGradient(0,0,0,skin);g.addColorStop(0,'#0f2a3b');g.addColorStop(1,'#21506a');c.fillStyle=g;c.fillRect(0,0,w,skin);
      // Skin with cells. The big cell has its DNA drawn out.
      const wave=x=>skin+Math.sin(x*.014)*5*s;const flesh=c.createLinearGradient(0,skin,0,h);flesh.addColorStop(0,'#f0c09a');flesh.addColorStop(.16,'#dd9f7c');flesh.addColorStop(1,'#8d4b42');c.fillStyle=flesh;c.beginPath();c.moveTo(0,h);for (let x=0;x<=w+6;x+=6) c.lineTo(x,wave(x));c.lineTo(w,h);c.fill();
      const random=seeded(3);for (let r=0;r<2;r++) for (let i=0;i<9;i++) {const x=(i+(r?.5:0))*w/8.4,y=skin+(27+r*30)*s;c.fillStyle='#f6d1b488';c.strokeStyle='#b8765c88';c.lineWidth=1.6;c.beginPath();c.ellipse(x,y,w/18.5,12.5*s,0,0,tau);c.fill();c.stroke();c.fillStyle='#b0617088';c.beginPath();c.ellipse(x+random()*6,y,8*s,5*s,0,0,tau);c.fill();}
      c.fillStyle='#4a2136';c.strokeStyle='#e8a98c';c.lineWidth=3;c.beginPath();c.roundRect(w*.03,h*.6,w*.94,h*.33,h*.13);c.fill();c.stroke();
      const shake=heat*(stage.reduced?0:5.4),A=h*.085,pos=(i,side)=>{const p=spot(i,w,h),j=shake*Math.sin(phase*31+i*2.1+side);return [p.x+j*.6,p.y+Math.sin(p.turn+(side?Math.PI:0))*A+j];};
      const pairs=[['#ff9d57','#ffd75e'],['#5fd0e8','#7ee08d']];
      for (let i=0;i<rungs;i++) {const [x1,y1]=pos(i,0),[x2,y2]=pos(i,1),mx=(x1+x2)/2,my=(y1+y2)/2,[a,b]=pairs[(i*7)%3%2],bad=broken.has(i);c.lineWidth=6.5*s;c.lineCap='round';
        if (!bad) {c.strokeStyle=a;c.beginPath();c.moveTo(x1,y1);c.lineTo(mx,my);c.stroke();c.strokeStyle=b;c.beginPath();c.moveTo(mx,my);c.lineTo(x2,y2);c.stroke();}
        else {glow(c,mx,my,34*s,'#ff4d6a',.8);c.strokeStyle='#ff5c74';for (const [x,y] of [[x1,y1],[x2,y2]]) {c.beginPath();c.moveTo(x,y);c.lineTo(lerp(x,mx,.5)+9*s,lerp(y,my,.55));c.stroke();}}}
      for (const side of [0,1]) {c.strokeStyle=side?'#c9b4ff':'#efe7ff';c.lineWidth=6*s;c.lineJoin='round';c.beginPath();for (let i=0;i<rungs;i++) c[i?'lineTo':'moveTo'](...pos(i,side));c.stroke();}
      // Lamp and photons. Each photon is a short piece of wave.
      const lx=w*.5,color=lamps[lamp].color;glow(c,lx,h*.05,h*(.2+.014*power),color,.42+.045*power);c.fillStyle='#d5dfe5';c.beginPath();c.moveTo(lx-62*s,0);c.lineTo(lx+62*s,0);c.lineTo(lx+48*s,25*s);c.lineTo(lx-48*s,25*s);c.fill();c.fillStyle=color;c.beginPath();c.roundRect(lx-46*s,23*s,92*s,9*s,4*s);c.fill();
      for (const p of packs) {
        const l=lamps[p.lamp],end=spot(p.to,w,h),sx=lx+(p.x-.5)*80*s,x=lerp(sx,end.x,p.y),y=lerp(34*s,end.y,Math.min(1,p.y)),a=Math.atan2(end.y-34*s,end.x-sx);
        if (p.hit) {if (p.lamp==='uv') {c.strokeStyle='#ffe3ea';c.lineWidth=3;c.globalAlpha=p.gone/.4;c.beginPath();c.arc(end.x,end.y,(.4-p.gone)*90*s,0,tau);c.stroke();c.globalAlpha=1;}continue;}
        c.save();c.translate(x,y);c.rotate(a);const big=p.lamp==='uv'?1.25:.82;c.strokeStyle=l.color;c.lineWidth=(p.lamp==='uv'?4:3)*s;c.lineCap='round';c.beginPath();for (let i=0;i<=30;i++) {const q=i/30;c[i?'lineTo':'moveTo'](-q*34*s*big,Math.sin(q*l.waves*tau)*8.5*s*big*Math.sin(Math.PI*q));}c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(0,0,3.4*s*big,0,tau);c.fill();c.restore();
      }
      // Thermometer.
      const tx=w-31*s,ty=skin-20*s,H=68*s;c.fillStyle='#ffffffe6';c.beginPath();c.roundRect(tx-7*s,ty-H,14*s,H,7*s);c.arc(tx,ty,12*s,0,tau);c.fill();c.fillStyle='#e0362b';c.beginPath();c.arc(tx,ty,8.5*s,0,tau);c.fill();c.fillRect(tx-3*s,ty-H*(.24+.68*heat),6*s,H*(.24+.68*heat));label(c,'varme',tx-15*s,ty-H*.5,{size:13.5,align:'right'});
      label(c,'hud',12,skin+18*s,{size:14,align:'left'});label(c,'DNA i en hudcelle',w/2,h*.965,{size:14});
      if (broken.size) label(c,`${broken.size} ${broken.size===1?'skade':'skader'}`,w*.5,h*.64,{size:15,color:'#ffc4ce'});
    }
  };
}};

// ---------- Colours ----------
// Share of red, green and blue light that each thing sends back.
export const goods=[{name:'tomaten',back:[.92,.05,.04]},{name:'sitronen',back:[.98,.86,.03]},{name:'egget',back:[.97,.96,.94]},{name:'limen',back:[.12,.82,.06]},{name:'koppen',back:[.05,.12,.95]}];
// `glow` needs a colour written as #rrggbb.
const hex=rgb=>'#'+rgb.map(v=>Math.round(255*clamp(v)**.8).toString(16).padStart(2,'0')).join('');
export const seenColor=(back,light)=>back.map((v,i)=>v*light[i]);
const css=(rgb,k=1)=>`rgb(${rgb.map(v=>Math.round(255*clamp(v*k)**.8)).join()})`;
export const colorChapter={id:'farger',nav:'Farger',title:'Slå av fargene',mount(ctx) {
  const {stage}=ctx,on=[1,1,1],light=[1,1,1];let task,step=0,held=0;
  ctx.describe('Tre lamper lyser på et bord med en tomat, en sitron, et egg, en lime og en blå kopp.');
  ctx.say('<p>Rødt, grønt og blått lys blir <strong>hvitt</strong> når de blandes. Slik lager skjermen på mobilen alle farger.</p>');
  const lampsBox=ctx.controls(`<div class="e2-cams e2-three" role="group" aria-label="Lamper">${['Rød','Grønn','Blå'].map((n,i)=>`<button type="button" data-light="${i}" style="--c:${['#e5383b','#2f9e44','#2f6fe4'][i]}" aria-pressed="true">${n}</button>`).join('')}</div>`);
  lampsBox.addEventListener('click',event=>{const b=event.target.closest('[data-light]');if (!b) return;const i=Number(b.dataset.light);on[i]=1-on[i];b.setAttribute('aria-pressed',String(!!on[i]));held=0;stage.wake();});
  task=ctx.task('Få egget til å se <strong>gult</strong> ut.');
  ctx.lesson('<p>En ting får farge av lyset den <strong>kaster tilbake</strong>. Resten av lyset blir tatt opp og blir til varme.</p><p>Tomaten kaster bare tilbake rødt lys. Uten rødt lys i rommet blir den svart.</p>');
  function reached() {
    held=0;step++;
    if (step===1) {task.complete('Rødt og grønt lys blir gult.');ctx.clear('text','learn');task=ctx.task('Få tomaten til å se <strong>svart</strong> ut, mens egget fortsatt lyser.',{slot:'extra'});}
    else {
      task.complete('Uten rødt lys har tomaten ingenting å kaste tilbake.');ctx.clear('task');
      setTimeout(()=>{if (gone) return;ctx.clear('extra');task=ctx.task('Nå er alle lampene på. Hvorfor er sitronen gul?',{choices:['Den lager gult lys selv','Den kaster tilbake rødt og grønt lys','Den kaster tilbake blått lys'],correct:1,wrong:'Slå av én lampe om gangen, og se på sitronen.',onRight(){task.complete('Sitronen tar opp det blå lyset. Rødt og grønt kommer tilbake til øyet, og det ser gult ut.');ctx.reveal();ctx.finish();}});on.fill(1);lampsBox.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','true'));stage.wake();},stage.reduced?300:2300);
    }
  }
  let gone=false;
  return {
    leave(){gone=true;},
    step(dt) {
      let still=true;on.forEach((v,i)=>{light[i]+=(v-light[i])*Math.min(1,dt*(stage.reduced?99:9));if (Math.abs(light[i]-v)>.02) still=false;});
      if (step>1) return;const ok=step===0?on[0]&&on[1]&&!on[2]:!on[0]&&(on[1]||on[2]);held=ok&&still?held+dt:0;if (held>(stage.reduced?.2:.8)) reached();
    },
    draw(c,w,h) {
      const s=Math.min(w/640,h/430),desk=h*.66,sum=light.map(v=>.02+.98*v);c.fillStyle='#07090d';c.fillRect(0,0,w,h);
      // Three beams on a white wall. Where they meet, the light adds up.
      c.save();c.beginPath();c.rect(0,0,w,desk);c.clip();c.globalCompositeOperation='lighter';const R=Math.min(h*.235,w*.2),centers=[[w*.5-R*.55,h*.27],[w*.5+R*.55,h*.27],[w*.5,h*.27+R*.86]],pure=[[1,.08,.06],[.06,.86,.12],[.1,.2,1]];
      pure.forEach((rgb,i)=>{if (light[i]<.01) return;const [x,y]=centers[i],g=c.createRadialGradient(x,y,R*.86,x,y,R);g.addColorStop(0,css(rgb,light[i]));g.addColorStop(1,'#000');c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,tau);c.fill();});
      const wash=c.createRadialGradient(w/2,h*.4,20,w/2,h*.4,w*.62);wash.addColorStop(0,css(light,.16));wash.addColorStop(1,'#000');c.fillStyle=wash;c.fillRect(0,0,w,desk);c.restore();
      const top=c.createLinearGradient(0,desk,0,h);top.addColorStop(0,css(seenColor([.62,.6,.58],sum),.85));top.addColorStop(1,css(seenColor([.62,.6,.58],sum),.4));c.fillStyle=top;c.fillRect(0,desk,w,h-desk);
      const paint=(back,x,y,r)=>{const rgb=seenColor(back,sum),g=c.createRadialGradient(x-r*.35,y-r*.45,r*.08,x,y,r*1.15);g.addColorStop(0,css(rgb.map((v,i)=>v+.16*sum[i]*Math.max(...light))));g.addColorStop(.42,css(rgb));g.addColorStop(1,css(rgb,.42));return g;};
      goods.forEach((item,i)=>{
        const x=w*(.11+i*.195),r=Math.min(38*s,w*.072),y=desk+h*.13;c.fillStyle='#00000059';c.beginPath();c.ellipse(x,y+r*.92,r*1.12,r*.2,0,0,tau);c.fill();c.fillStyle=paint(item.back,x,y,r);c.beginPath();
        if (i===0) {c.ellipse(x,y+r*.05,r*1.08,r*.92,0,0,tau);c.fill();c.strokeStyle=css(seenColor([.1,.5,.12],sum));c.lineWidth=4.5*s;c.lineCap='round';for (const a of [-2.5,-2,-1.57,-1.1,-.6]) {c.beginPath();c.moveTo(x,y-r*.78);c.lineTo(x+Math.cos(a)*r*.5,y-r*.78+Math.sin(a)*r*.22+4*s);c.stroke();}}
        else if (i===1) {c.ellipse(x,y+r*.12,r*1.05,r*.8,-.12,0,tau);c.fill();c.beginPath();c.ellipse(x+r*1.02,y-r*.02,r*.18,r*.15,0,0,tau);c.ellipse(x-r*1.02,y+r*.24,r*.14,r*.12,0,0,tau);c.fill();}
        else if (i===2) {c.ellipse(x,y+r*.0,r*.78,r,0,0,tau);c.fill();}
        else if (i===3) {c.ellipse(x,y+r*.1,r*.95,r*.86,0,0,tau);c.fill();}
        else {c.roundRect(x-r*.78,y-r*.78,r*1.56,r*1.7,[r*.1,r*.1,r*.4,r*.4]);c.fill();c.strokeStyle=css(seenColor(item.back,sum),.75);c.lineWidth=8*s;c.beginPath();c.arc(x+r*.84,y+r*.02,r*.38,-1.4,1.4);c.stroke();c.fillStyle=css(seenColor(item.back,sum),.35);c.beginPath();c.ellipse(x,y-r*.76,r*.7,r*.14,0,0,tau);c.fill();}
        label(c,['tomat','sitron','egg','lime','kopp'][i],x,h*.945,{size:14.5});
      });
      // The lamps themselves.
      pure.forEach((rgb,i)=>{const x=w*(.07+(i===1?.86:i===2?.43:0)),y=i===2?h*.045:h*.06,a=light[i];if (a>.03) glow(c,x,y+6*s,50*s,hex(rgb),a*.9);c.fillStyle='#c9d3d9';c.beginPath();c.roundRect(x-19*s,y-19*s,38*s,20*s,7*s);c.fill();c.fillStyle=css(rgb,.22+.78*a);c.beginPath();c.arc(x,y+3*s,14*s,0,Math.PI);c.fill();});
    }
  };
}};

// ---------- Measure the speed of light with chocolate ----------
export const ovenFrequency=2.45e9,ovenWave=299792458/ovenFrequency;
export const chocolateChapter={id:'sjokolade',nav:'Mål lysfarten',title:'Mål lysfarten med sjokolade',mount(ctx) {
  const {stage}=ctx,half=ovenWave*50,plate=30,first=5.3,spots=[0,1,2,3].map(i=>first+i*half);let cook=0,step=0,tape=[2.5,5.5],held=null,task;
  ctx.describe('En plate sjokolade ligger i en mikrobølgeovn uten roterende fat.');
  ctx.say('<p>Mikrobølgene blir kastet fram og tilbake i ovnen og danner et fast mønster. Derfor har ovnen et fat som roterer. Her er det tatt ut.</p>');
  ctx.controls('<div class="w2-row"><button type="button" class="w2-big" id="e2-cook">Start ovnen</button></div>').addEventListener('click',event=>{const b=event.target.closest('#e2-cook');if (b&&!cook) {cook=.001;b.disabled=true;stage.wake();}});
  task=ctx.task('Varm opp sjokoladen i 20 sekunder.');
  function cooked() {
    step=1;task.complete('Sjokoladen smeltet i flekker. Der svinger mikrobølgene mest.');ctx.clear('text');stage.canvas.dataset.grab='';
    ctx.controls(slider('ruler','Dra linjalen',{min:0,max:200,value:20})).addEventListener('input',event=>{tape=[spots[0],spots[0]+1+event.target.value/200*13];stage.wake();measure();});
    task=ctx.task('Mål avstanden mellom to flekker ved siden av hverandre.',{slot:'extra'});
  }
  function measure() {
    if (step!==1) return;const [a,b]=tape,near=v=>spots.findIndex(x=>Math.abs(x-v)<.42),i=near(a),k=near(b);
    if (i<0||k<0||i===k) return;if (Math.abs(i-k)>1) {task.hint('Du hoppet over en flekk.');return;}
    step=2;held=null;tape=[spots[i],spots[k]];task.complete('Det er 6,1&nbsp;cm mellom flekkene.');ctx.clear('task','controls');stage.wake();
    task=ctx.task('Fra flekk til flekk er det <strong>en halv</strong> bølgelengde. Hvor lang er hele bølgen?',{slot:'extra',row:true,choices:['3,05 cm','6,1 cm','12,2 cm'],correct:2,wrong:'Du har målt halve bølgen.',onRight(){
      step=3;ctx.clear('extra');ctx.task('2 · 6,1&nbsp;cm = 12,2&nbsp;cm. Bølgelengden er <strong>0,122&nbsp;m</strong>.').complete();
      task=ctx.task('Bak på ovnen står det 2450&nbsp;MHz. Bølgen svinger 2&nbsp;450&nbsp;000&nbsp;000 ganger i sekundet. Hvor langt går den på ett sekund?',{slot:'extra',choices:['0,122 m · 2 450 000 000','2 450 000 000 : 0,122 m'],correct:0,wrong:'For hver svingning går bølgen én bølgelengde fram. Hvor langt blir det til sammen?',onRight(){
        ctx.clear('task');task.complete('Det blir 299&nbsp;millioner meter, altså nesten <strong>300&nbsp;000&nbsp;km</strong> på ett sekund.');ctx.explain('<p>Du har målt <strong>lysfarten</strong> med en plate sjokolade. Regelen er den samme som for alle andre bølger: <strong>bølgefart = frekvens · bølgelengde</strong>.</p><p>Forsøket virker hjemme også. Ta ut fatet, og stopp når du ser de første flekkene.</p>');ctx.finish();stage.wake();
      }});
    }});
  }
  const place=()=>{const {width:w,height:h}=stage,s=Math.min(w/640,h/430),x0=w*.075,W=w*.85;return {w,h,s,x0,k:W/plate,y:h*.46,H:Math.min(h*.27,W*.29)};};
  return {
    pointer:{
      down(x,y,id){const p=place();if (step!==1) return;const d=tape.map(v=>Math.abs(p.x0+v*p.k-x)),i=d[1]<=d[0]?1:0;if (d[i]>60) return;held=[id,i];stage.canvas.dataset.hold='';this.move(x,y,id);},
      move(x,y,id){if (held?.[0]!==id) return;const p=place(),v=clamp((x-p.x0)/p.k,.4,plate-.4);tape[held[1]]=held[1]?Math.max(v,tape[0]+.8):Math.min(v,tape[1]-.8);stage.wake();},
      up(){if (!held) return;held=null;delete stage.canvas.dataset.hold;measure();},cancel(){held=null;}
    },
    step(dt) {if (cook&&cook<1) {cook=Math.min(1,cook+dt/(stage.reduced?.5:4));if (cook>=1) cooked();}},
    draw(c,w,h) {
      const {s,x0,k,y,H}=place(),on=cook>0&&cook<1,g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,on?'#6b5a37':'#39424a');g.addColorStop(1,on?'#3f3420':'#1d2429');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#ffffff1c';c.lineWidth=2;for (let i=1;i<4;i++) {c.strokeRect(w*.012*i,h*.018*i,w-w*.024*i,h-h*.036*i);}
      if (on) glow(c,w*.5,h*.02,w*.6,'#ffd98a',.55);
      // The waves in the oven, shown while it runs and when the wavelength is asked for.
      if (on||step>1) {const top=y-H*.5-46*s,A=22*s,t=stage.reduced?1:Math.cos(stage.time*(on?9:3.4)),wave=x=>Math.sin((x-first)/half*Math.PI+Math.PI/2);c.lineWidth=3;for (const [f,a] of [[1,.35],[-1,.35],[t,1]]) {c.globalAlpha=a*(on?smooth(0,.12,cook):1);c.strokeStyle='#8ff0dd';c.beginPath();for (let x=0;x<=plate;x+=.2) c[x?'lineTo':'moveTo'](x0+x*k,top-wave(x)*A*f);c.stroke();}c.globalAlpha=1;}
      c.fillStyle='#e8ecee';c.beginPath();c.roundRect(x0-13*s,y-H*.5-11*s,plate*k+26*s,H+22*s,12*s);c.fill();
      const bar=c.createLinearGradient(0,y-H/2,0,y+H/2);bar.addColorStop(0,'#6d3f22');bar.addColorStop(1,'#4b2812');c.fillStyle=bar;c.beginPath();c.roundRect(x0,y-H/2,plate*k,H,5);c.fill();
      const nx=10,ny=3,cw=plate*k/nx,ch=H/ny;for (let i=0;i<nx;i++) for (let j=0;j<ny;j++) {const x=x0+i*cw,yy=y-H/2+j*ch;c.fillStyle='#7f4c2b';c.beginPath();c.roundRect(x+3,yy+3,cw-6,ch-6,4);c.fill();c.fillStyle='#8f5a36';c.beginPath();c.roundRect(x+7,yy+6,cw-15,ch-15,3);c.fill();}
      const melt=smooth(.35,1,cook);if (melt>0) spots.forEach((v,i)=>{const x=x0+v*k,r=(.7+.35*(i%2))*k*melt+k*.55*melt;c.save();c.globalAlpha=melt;const cy=y+(i%2?5:-4)*s,edge=f=>{c.beginPath();for (let a=0;a<=40;a++) {const q=a/40*tau,v=r*f*(1+.09*Math.sin(q*3+i*2)+.05*Math.sin(q*5+i));c[a?'lineTo':'moveTo'](x+Math.cos(q)*v*1.12,cy+Math.sin(q)*v);}c.closePath();};edge(1.12);c.fillStyle='#4a2610';c.fill();edge(1);c.fillStyle='#74401f';c.fill();edge(.72);c.fillStyle='#8a5029';c.fill();c.strokeStyle='#ffe6cfb0';c.lineWidth=3*s;c.lineCap='round';c.beginPath();c.arc(x,cy,r*.72,-2.6,-1.75);c.stroke();c.restore();});
      if (cook>0&&step===0) label(c,Math.round(cook*20)+' s',w-20,26,{size:22,align:'right',weight:780,color:'#ffe08a'});
      if (step>0) {
        const ry=y+H*.5+34*s,[a,b]=tape.map(v=>x0+v*k);c.fillStyle='#ffd23c';c.strokeStyle='#5d4500';c.lineWidth=1.6;c.beginPath();c.roundRect(a,ry,b-a,24*s,3);c.fill();c.stroke();c.fillStyle='#3a3214';for (let v=0;v<=(tape[1]-tape[0])+.01;v+=.5) c.fillRect(a+v*k-.7,ry,1.4,(v%1?7:13)*s);
        for (const x of [a,b]) {c.save();c.setLineDash([4,5]);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,ry);c.stroke();c.restore();if (step===1) {c.fillStyle='#fff';c.strokeStyle='#5d4500';c.beginPath();c.arc(x,ry+12*s,12*s,0,tau);c.fill();c.stroke();}}
        label(c,num(tape[1]-tape[0],1)+' cm',(a+b)/2,ry+43*s,{size:20,weight:760});
        if (step===3) {const x1=x0+(tape[0]-0)*k,x2=x1+2*half*k,ty=y-H*.5-82*s;if (x2<w) {span(c,x1,ty,x2,ty,'#0b5e8f');label(c,'12,2 cm',(x1+x2)/2,ty-17,{size:17,weight:760});}}
      }
    }
  };
}};
