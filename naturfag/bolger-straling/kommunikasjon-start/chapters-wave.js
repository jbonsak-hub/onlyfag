import {label,clamp,lerp,smooth,easeOut,glow} from '../nucleon-engine.js?v=20261230-ko1';
import {num,slider,Track,span} from '../bolger-start/wave-kit.js?v=20261230-ko1';
import {ball} from '../universet-start/star-kit.js?v=20261230-ko1';
import {tau,byteOf,words,carrier,drawWave,hills} from './radio-kit.js?v=20261230-ko1';

// ---------- Read the wave ----------
export const waveChapter={id:'bolgen',nav:'Bølgen',title:'Les bølgen',mount(ctx) {
  const {stage}=ctx;let step=0,word='H',at=0,mode='amplitude',bits=[...byteOf('H')].map(Number),read=[],shown=[...bits],slide=1,task,turns=0,gone=false;
  ctx.describe('En radiobølge er delt i åtte felt. Under hvert felt står en bit, 0 eller 1.');
  ctx.say('<p>Lampelys når ikke fram til masta. Mobilen sender i stedet en radiobølge, og den forandrer bølgen i takt med bitene.</p>');
  const panel=ctx.over('','k2-bits');
  const mark=()=>[...panel.children].forEach((b,i)=>{const v=step?read[i]:bits[i];b.textContent=v??'?';b.toggleAttribute('data-one',v===1);b.setAttribute('aria-label',`Bit ${i+1}: ${v??'ikke lest'}`);});
  function row(){panel.innerHTML=bits.map((_,i)=>`<button type="button" data-bit="${i}"${step&&i<3?' disabled':''}></button>`).join('');mark();}
  panel.addEventListener('click',event=>{const b=event.target.closest('[data-bit]');if (!b||slide<1) return;const i=+b.dataset.bit;if (!step) bits[i]=1-bits[i];else {if (at>=word.length) return;read[i]=read[i]===1?0:1;check(i);}mark();stage.wake();});
  row();
  task=ctx.task('Trykk på bitene. Hva skjer med bølgen når biten er 1?',{choices:['Den blir høyere','Den går fortere','Den blir lengre'],correct:0,wrong:'Bytt en bit fra 0 til 1, og se på feltet over.',onRight(){task.complete('Høy bølge er 1, og lav bølge er 0.');setTimeout(()=>{if (gone) return;ctx.clear('task');receive('HVA');ctx.say('<p>Ali svarer Nora. Nå er du mobilen som tar imot. De tre første bitene er alltid 010 når bokstaven er stor.</p>');task=ctx.task('Les bitene i bølgen. Trykk på spørsmålstegnene.');},stage.reduced?150:1300);}});
  function receive(next,how='amplitude'){step=Math.max(step,1);word=next;mode=how;at=0;load();}
  function load(){bits=[...byteOf(word[at])].map(Number);read=[0,1,0];shown=[...bits];slide=0;row();stage.wake();}
  function check(last){
    if (bits.some((_,i)=>read[i]===undefined)) return;const wrong=bits.findIndex((b,i)=>read[i]!==b);
    if (wrong>=0) {task.hint(`Se på felt ${wrong+1} en gang til.`);return;}
    task.hint('');at++;mark();stage.wake();
    if (at<word.length) {const now=word;setTimeout(()=>{if (!gone&&word===now) load();},stage.reduced?80:900);return;}
    if (step===1) {step=2;task.complete('Ali skrev HVA. Du har lest 24&nbsp;biter.');setTimeout(()=>{if (gone) return;ctx.clear('task');ctx.say('<p>Bølgen kan forandres på flere måter. Her er den like høy hele veien.</p>');receive('J','frekvens');step=2;
      task=ctx.task('Hva er forskjellen på 0 og 1 i denne bølgen?',{choices:['I noen felt er bølgetoppene tettere','I noen felt er bølgen svakere','Det er ingen forskjell'],correct:0,wrong:'Tell bølgetoppene i det første og det andre feltet.',onRight(){step=3;ctx.clear('task');task=ctx.task('Tette bølgetopper er 1. Les bokstaven.');}});},stage.reduced?150:1700);}
    else if (step===3) {step=4;task.complete('Bokstaven er J.');ctx.explain('<p>Å forandre en bølge slik at den bærer en melding, heter <strong>modulasjon</strong>. Vi kan endre høyden (amplituden) eller hvor tett bølgene kommer (frekvensen).</p>');practise();ctx.finish();}
    else if (step>=4) {turns++;task.complete(`${word}. ${turns===1?'Én melding':`${turns} meldinger`} lest.`);practise();}
  }
  function practise(){ctx.controls(`<button type="button" class="${turns?'':'secondary'}" id="k2-new">Ny melding</button>`).firstElementChild.addEventListener('click',()=>{const pool=words.filter(q=>q!==word&&q.length<5),next=pool[Math.floor(Math.random()*pool.length)];step=5;ctx.clear('controls','learn','text');receive(next,Math.random()<.5?'amplitude':'frekvens');task=ctx.task('Les meldingen.');});}
  return {
    leave(){gone=true;},
    step(dt){slide=Math.min(1,slide+dt*(stage.reduced?20:1.7));const k=Math.min(1,dt*(stage.reduced?99:9));bits.forEach((b,i)=>{shown[i]+=(b-shown[i])*k;});},
    draw(c,w,h) {
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b1830');g.addColorStop(1,'#183651');c.fillStyle=g;c.fillRect(0,0,w,h);const x=w*.04,W=w*.92,y=h*.43,amp=h*.2,f=W/8,top=y-amp-h*.05,foot=y+amp+h*.05;
      for (let i=0;i<8;i++) {c.fillStyle=i%2?'#ffffff0b':'#ffffff16';c.fillRect(x+i*f,top,f,foot-top);if (step&&i<3) {c.fillStyle='#0b183066';c.fillRect(x+i*f,top,f,foot-top);}}
      c.strokeStyle='#ffffff2e';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+W,y);c.stroke();
      const s=easeOut(slide),shape=mode==='amplitude'?u=>{const i=clamp(Math.floor(u),0,7);return lerp(.3,1,shown[i])*Math.sin((u-i)*3*tau);}:carrier(bits.join(''),mode);
      c.save();c.beginPath();c.rect(x,top,W*s,foot-top);c.clip();drawWave(c,x,y,W,amp,8,shape,{width:w<480?2.2:3});c.restore();if (s<1) glow(c,x+W*s,y,40,'#ffe08a',.8);
      if (step) {const n=word.length,fs=clamp(h*.055,20,34),gap=fs*1.750;for (let i=0;i<n;i++) {const px=w/2+(i-(n-1)/2)*gap,py=h*.095;c.fillStyle=i<at?'#2f9c6c':i===at?'#ffffff2e':'#ffffff14';c.beginPath();c.roundRect(px-fs*.76,py-fs*.76,fs*1.520,fs*1.520,8);c.fill();if (i===at) {c.strokeStyle='#ffe08a';c.lineWidth=2;c.stroke();}if (i<at) {c.fillStyle='#fff';c.font=`780 ${fs}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(word[i],px,py+1);}}}
    }
  };
}};

// ---------- Electrons in the antenna ----------
export const antennaChapter={id:'antenna',nav:'Antenna',title:'Slik blir bølgen til',mount(ctx) {
  const {stage}=ctx,track=new Track(5);let y=0,goal=0,drag=null,step=0,task,length=60,shownL=60,held=0,swings=0,last=0,phase=0,peak=0,gone=false;
  const speed=.5,hz=1,lambda=speed/hz;
  stage.canvas.dataset.grab='';ctx.describe('To antenner. I hver av dem kan elektronene flytte seg opp og ned. Bruk pil opp og pil ned for å flytte elektronene i antenna til venstre.');
  ctx.say('<p>En antenne er en metallstang. Inni metallet kan elektronene bevege seg.</p>');
  task=ctx.task('Dra elektronene i den venstre antenna opp og ned. Få elektronene i den høyre til å svinge.');
  const response=L=>1/Math.sqrt(1+((L/100-1)/.13)**2);
  function received(){
    step=1;task.complete('Nå svinger elektronene i begge antennene.');
    task=ctx.task('Hva reiste bort til den høyre antenna?',{slot:'extra',choices:['Elektronene','En bølge','Lufta'],correct:1,wrong:i=>i?'Dette virker også i verdensrommet, der det ikke er luft.':'Se på elektronene. De blir i hver sin antenne.',onRight(){
      delete stage.canvas.dataset.grab;step=2;phase=Math.asin(clamp(y/.85,-1,1));ctx.clear('extra','task');ctx.say('<p>Elektroner som svinger, sender ut en <strong>elektromagnetisk bølge</strong>. Bølgen får elektronene i mottakeren til å svinge i samme takt.</p>');
      ctx.controls(slider('length','Lengden på mottakerantenna',{min:40,max:180,value:60})).querySelector('input').addEventListener('input',event=>{length=+event.target.value;held=0;stage.wake();});
      task=ctx.task('Mottakeren skal få et sterkt signal. Finn lengden der elektronene svinger mest.');stage.wake();}});stage.wake();
  }
  const set=value=>{goal=clamp(value,-1,1);stage.wake();};
  return {
    leave(){gone=true;},
    pointer:{down(px,py){if (step>1||Math.abs(px-stage.width*.15)>70) return;drag=py-y*stage.height*.15;},move(px,py){if (drag===null) return;set((py-drag)/(stage.height*.15));},up(){drag=null;},cancel(){drag=null;}},
    key(event){const d={ArrowUp:-1,ArrowDown:1}[event.key];if (!d||step>1) return false;set(d);return true;},
    step(dt){
      if (step>1) {phase+=dt*hz*tau;y+=(.85*Math.sin(phase)-y)*Math.min(1,dt*14);} else y+=(goal-y)*Math.min(1,dt*16);
      track.push(y,dt);shownL+=(length-shownL)*Math.min(1,dt*(stage.reduced?99:8));
      const back=track.at(.62/speed);if (Math.abs(back)>.3&&Math.sign(back)!==last) {last=Math.sign(back);swings++;}
      if (step===0&&swings>=4) received();
      if (step===2) {held=Math.abs(length-100)<4.500?held+dt:0;if (held>(stage.reduced?.3:1.300)) {step=3;task.complete('Signalet er sterkest når antenna er halvparten så lang som bølgen.');ctx.explain('<p>I mobilen svinger elektronene omtrent 2&nbsp;milliarder ganger i sekundet. Da er bølgen 15&nbsp;cm lang, og halvparten er 7,5&nbsp;cm. Derfor får antenna plass inni mobilen.</p><p>De første mobilene brukte lengre bølger og hadde en antenne som stakk ut.</p>');ctx.finish();}}
    },
    draw(c,w,h) {
      const ground=h*.86,cy=h*.42,s=Math.min(w/690,h/560),x1=w*.15,x2=w*.77;hills(c,w,ground,h,{sky:['#0d2340','#3e6f92'],far:'#2d5668',near:'#23474f'});c.fillStyle='#1d3b36';c.fillRect(0,ground,w,h-ground);
      const at=x=>track.at((x-x1)/w/speed)*(1-.22*(x-x1)/(x2-x1)),amp=h*.15,half=lambda*w/2;
      // The wave spreads in all directions. The line shows it in one of them.
      c.save();c.beginPath();c.rect(0,0,w,ground);c.clip();c.lineWidth=2;for (let r=8;r<w;r+=7) {const v=track.at(r/w/speed);if (Math.abs(v)<.5) continue;c.globalAlpha=(Math.abs(v)-.5)*.42*(1-r/w);c.strokeStyle=v<0?'#ffe08a':'#8fd9f2';c.beginPath();c.arc(x1,cy,r,-1.15,1.15);c.stroke();}c.restore();
      c.strokeStyle='#ffe08a';c.lineWidth=3.400*s;c.lineJoin='round';c.beginPath();for (let x=x1+12*s;x<=w;x+=3) c[x===x1+12*s?'moveTo':'lineTo'](x,cy+at(x)*amp);c.stroke();
      const rod=(x,len,shift)=>{const r=13*s;c.strokeStyle='#5e7383';c.lineWidth=7*s;c.lineCap='round';c.beginPath();c.moveTo(x,cy+len/2);c.lineTo(x,ground+6*s);c.stroke();const g=c.createLinearGradient(x-r,0,x+r,0);g.addColorStop(0,'#aebdc8');g.addColorStop(.4,'#f2f6f8');g.addColorStop(1,'#8295a3');c.fillStyle=g;c.beginPath();c.roundRect(x-r,cy-len/2,2*r,len,r);c.fill();c.fillStyle='#14283acc';c.beginPath();c.roundRect(x-r*.66,cy-len/2+r*.4,r*1.320,len-r*.8,r*.6);c.fill();
        const n=5;for (let i=0;i<n;i++) {const yy=cy+((i-(n-1)/2)*.135+shift*.17)*len;ball(c,x,yy,r*.58,'#d2ecff','#2a7fc4');c.strokeStyle='#fff';c.lineWidth=1.600*s;c.beginPath();c.moveTo(x-r*.26,yy);c.lineTo(x+r*.26,yy);c.stroke();}};
      const len1=half,len2=half*shownL/100,gain=step>1?response(shownL):.75;rod(x1,len1,y);rod(x2,step>1?len2:len1,at(x2)*gain);
      if (step<2&&Math.abs(y)<.04&&drag===null) {c.fillStyle='#ffe08a';for (const d of [-1,1]) {c.beginPath();c.moveTo(x1-36*s,cy+d*46*s);c.lineTo(x1-45*s,cy+d*28*s);c.lineTo(x1-27*s,cy+d*28*s);c.fill();}}
      if (step>1) {
        // The lamp shows how much energy the antenna picks up.
        const lx=x2+w*.115,ly=ground-52*s,p=response(shownL)**2;c.strokeStyle='#dbe6ee';c.lineWidth=2.400*s;c.beginPath();c.moveTo(x2,ground-14*s);c.lineTo(lx,ground-14*s);c.lineTo(lx,ly+14*s);c.stroke();glow(c,lx,ly,60*s,'#ffd76a',p);c.fillStyle=p>.5?'#fff3c0':'#6b7a80';c.beginPath();c.arc(lx,ly,16*s,0,tau);c.fill();c.fillStyle='#93a4b0';c.fillRect(lx-7*s,ly+13*s,14*s,10*s);
        if (step===3) {const a=x1+(x2-x1)*.3,yy=cy+amp*1.250;span(c,a,yy,a+half,yy,'#ffe08a');label(c,'halv bølgelengde',a+half/2,yy+20*s,{size:clamp(15*s,13,17)});span(c,x2+27*s,cy-len2/2,x2+27*s,cy+len2/2,'#ffe08a');}
      }
      const f=clamp(16*s,13,18);label(c,'sender',x1,ground+26*s,{size:f});label(c,'mottaker',x2,ground+26*s,{size:f});
    }
  };
}};
