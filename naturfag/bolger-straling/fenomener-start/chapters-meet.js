import {glow,label,clamp,lerp,smooth,seeded} from '../nucleon-engine.js?v=20261230-bf1';
import {tau,num,Tone,meadow,kid,ropeLine,slider} from '../bolger-start/wave-kit.js?v=20261230-bf1';
import {soundSpeed,WaveField,openingField,strength,colorScale} from '../phenomena-kit.js?v=20261230-bf1';
import {cie1931Observer} from '../cie-1931-observer.js?v=20261130-cieoppgaver';
import {line,hintRing} from './parts.js?v=20261230-bf1';

// ---------- Music through an open door ----------
// Metres. The door is in the wall at x = 0, and the garden is to the right.
export const party={door:1,tones:[{id:'bass',name:'Bass',hz:100},{id:'middle',name:'Mellomtone',hz:500},{id:'treble',name:'Diskant',hz:1700}]};
const wavelength=hz=>soundSpeed/hz,fields=party.tones.map(({hz})=>openingField(0,-party.door/2,party.door/2,wavelength(hz)));
// The level compared with a place three metres straight out from the door.
export function levelAt(i,x,y) {
  const mean=(a,b)=>{let sum=0;for (const p of [-.12,0,.12]) for (const q of [-.12,0,.12]) sum+=strength(fields[i](a+p,b+q))**2;return Math.sqrt(sum/9);};
  return x<=.15?0:clamp(mean(x,y)/mean(3,0),0,1.15);
}
const air=colorScale([[0,'#58c7ff'],[.3,'#58c7ff77'],[.5,'#58c7ff00'],[.5001,'#ffc05a00'],[.7,'#ffc05a77'],[1,'#ffd48a']]);
class Music {
  constructor(){this.voice=new Tone();this.hide=()=>{if (document.hidden) this.stop();};document.addEventListener('visibilitychange',this.hide);}
  start(levels) {
    const audio=this.voice.open();if (!audio||this.timer) return;
    audio.resume?.();this.parts=[.5,.1,.13].map(level=>{const g=audio.createGain();g.gain.value=0;g.connect(audio.destination);return {g,level};});this.set(levels);
    const noise=audio.createBuffer(1,audio.sampleRate*.05,audio.sampleRate),data=noise.getChannelData(0);for (let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*(1-i/data.length)**2;
    const hit=(type,from,to,time,long,into,peak=1)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(from,time);o.frequency.exponentialRampToValueAtTime(to,time+long*.6);g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(peak,time+.006);g.gain.exponentialRampToValueAtTime(.001,time+long);o.connect(g).connect(this.parts[into].g);o.start(time);o.stop(time+long+.02);};
    let next=audio.currentTime+.06,beat=0;const fill=()=>{while (next<audio.currentTime+.4) {if (beat%2===0) hit('sine',125,62,next,.26,0);if (beat%4===3||beat%8===5) for (const f of [[440,554,659],[392,494,587]][Math.floor(beat/16)%2]) hit('triangle',f,f,next,.2,1,.5);const n=audio.createBufferSource(),f=audio.createBiquadFilter();n.buffer=noise;f.type='highpass';f.frequency.value=3500;n.connect(f).connect(this.parts[2].g);n.start(next);next+=.25;beat++;}};
    fill();this.timer=setInterval(fill,120);
  }
  get on(){return Boolean(this.timer);}
  set(levels){if (this.parts) this.parts.forEach(({g,level},i)=>g.gain.setTargetAtTime(level*Math.min(1,levels[i])**1.4,this.voice.context.currentTime,.06));}
  stop(){if (!this.timer) return;clearInterval(this.timer);this.timer=0;for (const {g} of this.parts) {g.gain.setTargetAtTime(0,this.voice.context.currentTime,.03);setTimeout(()=>g.disconnect(),300);}this.parts=null;this.onstop?.();}
  close(){this.onstop=null;this.stop();document.removeEventListener('visibilitychange',this.hide);this.voice.close();}
}
export const bassChapter={id:'bassen',nav:'Bøyning',title:'Bare bassen når fram',mount(ctx) {
  const {stage}=ctx,music=new Music(),random=seeded(8),grass=Array.from({length:420},()=>[random(),random(),random()]),waves=party.tones.map(()=>new WaveField(250)),solved=['','',''],tried=new Set([0]);
  let tone=0,you=[2.6,-2.5],goal=you,held=null,step=0,near=0,phase=0,task,levels=[0,0,0],shown=[0,0,0],moved=false;
  ctx.describe('Et hus og en hage sett ovenfra om kvelden. Musikken kommer ut gjennom en åpen dør. Du står i hagen, langt til siden for døra.');
  ctx.say('<p>Naboen har fest, og døra står åpen. Du er ute i hagen, rundt hjørnet for døra.</p>');
  const row=(all=true)=>{ctx.controls(`${all?`<div class="f2-three" role="group" aria-label="Tone">${party.tones.map((t,i)=>`<button type="button" data-tone="${i}" aria-pressed="${i===tone}">${t.name}</button>`).join('')}</div>`:''}<div class="w2-row"><button type="button" id="f2-music" aria-pressed="${music.on}">${music.on?'Slå av musikken':'Hør musikken der du står'}</button></div>`).addEventListener('click',event=>{
    const b=event.target.closest('button');if (!b) return;
    if (b.dataset.tone) {tone=Number(b.dataset.tone);tried.add(tone);b.parentElement.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));}
    else {music.on?music.stop():music.start(levels);b.setAttribute('aria-pressed',String(music.on));b.textContent=music.on?'Slå av musikken':'Hør musikken der du står';}
    stage.wake();
  });};row();
  music.onstop=()=>{const b=stage.canvas.closest('.r2-board')?.querySelector('#f2-music');if (b) {b.textContent='Hør musikken der du står';b.setAttribute('aria-pressed','false');}};
  const names=party.tones.map(t=>({bass:'Bassen',middle:'Mellomtonen',treble:'Diskanten'})[t.id]);
  task=ctx.task('Prøv de tre tonene. Hvilken når best fram til deg?',{choices:names,row:true,correct:0,wrong:'Trykk på tonene over, og se hvilke bølger som når deg.',
    onRight(){task.complete('Bassen sprer seg til alle kanter. De lysere tonene går nesten rett ut av døra.');step=1;ctx.clear('text');stage.canvas.dataset.grab='';task=ctx.task('Dra deg selv til et sted der du hører hele musikken.',{slot:'extra'});stage.wake();}});
  function heardAll() {
    step=2;delete stage.canvas.dataset.grab;ctx.clear('task');task.complete('Rett foran døra når alle tonene fram.');
    setTimeout(()=>{if (gone) return;ctx.clear('extra');
      task=ctx.task('Døra er 1 meter bred. Hvorfor sprer bassen seg mest?',{choices:['Bølgene er lengre enn døra er bred','Bassen går fortere enn de andre tonene','Bassen har høyest frekvens'],correct:0,wrong:i=>i===1?'Alle tonene går like fort, omtrent 340 meter i sekundet.':'Bassen er en mørk tone. Den har lav frekvens og lange bølger.',
        onRight(){
          task.complete('Bassen har en bølgelengde på 3,4 meter. Diskanten her har 20 centimeter.');row(false);
          ctx.explain('<p>Når bølger sprer seg bak en åpning eller en kant, heter det <strong>bøyning</strong>. Lange bølger bøyer mest.</p><p>Bass går også lettere gjennom vegger.</p>');
          const last=ctx.task('Hvorfor har tåkelurer på skip en dyp tone?',{slot:'extra',choices:['Lyden bøyer rundt øyer og nes','Lyden går fortere over vann'],correct:0,wrong:'Dype og lyse toner går like fort. Hva var spesielt med bassen fra festen?',onRight(){last.complete('En dyp tone har lange bølger. Den når båter som ligger bak en øy.');ctx.finish();}});
        }});},stage.reduced?0:1500);
  }
  let gone=false;
  const place=()=>{const {width:w,height:h}=stage,s=Math.min(h/6.9,w/6.6),x=Math.max(w*.24,w-9.4*s);return {w,h,s,x,y:h*.52,right:(w-x)/s,up:h*.52/s,down:h*.48/s};};
  const walk=(a,b)=>{const p=place();goal=[clamp(a,.55,p.right-.45),clamp(b,-p.up+.5,p.down-.5)];moved=true;stage.wake();};
  return {
    leave(){gone=true;music.close();},
    resize(){const p=place();goal=you=[Math.min(you[0],p.right-.5),clamp(you[1],-p.up+.55,p.down-.5)];},
    pointer:{down(x,y,id){if (step!==1) return;const p=place();if (x<p.x) return;held=id;walk((x-p.x)/p.s,(y-p.y)/p.s);},move(x,y,id){if (id!==held) return;const p=place();walk((x-p.x)/p.s,(y-p.y)/p.s);},up(){held=null;},cancel(){held=null;}},
    key(event){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];if (d&&step===1) walk(goal[0]+d[0]*.3,goal[1]+d[1]*.3);return Boolean(d);},
    step(dt) {
      const k=1-Math.exp(-dt*(stage.reduced?99:9));you=[lerp(you[0],goal[0],k),lerp(you[1],goal[1],k)];if (!stage.reduced) phase+=dt*tau*.75;
      levels=party.tones.map((_,i)=>levelAt(i,...you));if (music.on) music.set(levels);shown=shown.map((v,i)=>v+(levels[i]-v)*Math.min(1,dt*7));
      if (step===1&&moved) {near=held===null&&Math.min(...levels)>.62?near+dt:0;if (near>.45) heardAll();}
    },
    draw(c,w,h) {
      const p=place(),{s,x,y}=p,dark=c.createLinearGradient(x,0,w,0);dark.addColorStop(0,'#1d4034');dark.addColorStop(1,'#122a27');c.fillStyle=dark;c.fillRect(0,0,w,h);
      for (const [a,b,k] of grass) {c.fillStyle=k>.5?'#2a5644':'#183a30';c.fillRect(x+a*(w-x),b*h,2,4+k*3);}
      c.fillStyle='#6d6a5f55';c.fillRect(x,y-.62*s,w-x,1.24*s);for (let i=0;i<9;i++) {c.fillStyle='#8d897c66';c.beginPath();c.roundRect(x+(i*1.02+.12)*s,y-.5*s,.84*s,s,.12*s);c.fill();}
      for (const [a,b,r] of [[.5,-3.1,.5],[5.2,-2.9,.62],[7.6,2.5,.7],[1.2,2.9,.48]]) {c.fillStyle='#0a1d1866';c.beginPath();c.arc(x+(a+.12)*s,y+(b+.14)*s,r*s,0,tau);c.fill();c.fillStyle='#2f6b4c';c.beginPath();for (let i=0;i<=14;i++) {const q=i/14*tau,z=r*s*(1+.1*Math.sin(i*4.2));c[i?'lineTo':'moveTo'](x+a*s+z*Math.cos(q),y+b*s+z*Math.sin(q));}c.fill();c.fillStyle='#3f8761';c.beginPath();c.arc(x+(a-.1)*s,y+(b-.12)*s,r*.5*s,0,tau);c.fill();}
      // Sound in the garden.
      const key=`${w}/${h}`,field=waves[tone];if (solved[tone]!==key) {solved[tone]=key;const gain=[2.5,1.5,1.15][tone];field.solve(w,h,(px,py)=>{const a=(px-x)/s,b=(py-y)/s;if (a<.02) return null;const v=fields[tone](a,b),k=gain*smooth(0,.35,a)*(1-.35*clamp(a/9));return [v[0]*k,v[1]*k];});}
      c.save();c.globalAlpha=.82;field.paint(c,w,h,phase,air);c.restore();
      // The house with the party.
      const floor=c.createLinearGradient(0,0,x,0);floor.addColorStop(0,'#5e4632');floor.addColorStop(1,'#8a6644');c.fillStyle=floor;c.fillRect(0,0,x,h);c.strokeStyle='#0002';c.lineWidth=1;for (let i=0;i<h;i+=.35*s) {line(c,[0,i],[x,i]);c.stroke();}
      const pulse=.5+.5*Math.cos(phase);glow(c,x-1.1*s,y,2.4*s,'#ff9ad0',.5+.25*pulse);glow(c,x-1.7*s,y-1.6*s,1.7*s,'#7fb4ff',.55);glow(c,x-1.5*s,y+1.7*s,1.7*s,'#ffd27a',.5);
      const bob=stage.reduced?0:Math.abs(Math.sin(stage.time*tau))*.07*s;for (const [a,b,shirt,hair] of [[-1.05,-1.5,'#e0574b','#3b2a22'],[-1.35,1.45,'#3f8fd0','#c99a52'],[-.72,1.95,'#8c5fd0','#2b2220'],[-.85,-2.3,'#3faa78','#7a4a2a']]) fromAbove(c,x+a*s,y+b*s-bob,s*.36,shirt,hair,a*3);
      const bx=x-2.05*s;c.fillStyle='#14181f';c.beginPath();c.roundRect(Math.max(4,bx-.32*s),y-.5*s,.55*s,s,.08*s);c.fill();c.fillStyle='#49525e';for (const [b,r] of [[-.22,.13],[.2,.2]]) {c.beginPath();c.arc(Math.max(4+.28*s,bx-.04*s),y+b*s,r*s*(1+.07*pulse),0,tau);c.fill();}
      c.fillStyle='#d8cfc0';c.fillRect(x-.16*s,0,.2*s,y-.5*s);c.fillRect(x-.16*s,y+.5*s,.2*s,h);c.fillStyle='#8a5a36';c.save();c.translate(x,y+.5*s);c.rotate(.95);c.fillRect(0,-.05*s,.92*s,.09*s);c.restore();
      // You, and what reaches you.
      const px=x+you[0]*s,py=y+you[1]*s;c.save();c.globalAlpha=.5;c.fillStyle='#fff';c.beginPath();c.arc(px,py,.42*s,0,tau);c.fill();c.restore();fromAbove(c,px,py,s*.42,'#ffd23f','#5a3a26',Math.atan2(-you[1],-you[0]));label(c,'deg',px,py+.62*s,{size:14});if (step===1&&!moved) hintRing(c,stage,px,py,.45*s);
      const bw=clamp(w*.24,152,190),bh=clamp(h*.24,86,130),mx=w-bw-12,my=h-bh-12;c.fillStyle='#0b1f2bd9';c.strokeStyle='#ffffff30';c.lineWidth=1.4;c.beginPath();c.roundRect(mx,my,bw,bh,12);c.fill();c.stroke();label(c,'Dette hører du',mx+bw/2,my+15,{size:13,halo:false});
      party.tones.forEach((t,i)=>{const cw=bw/3,cx=mx+cw*(i+.5),foot=my+bh-22,H=bh-50,v=clamp(shown[i]);c.fillStyle='#ffffff1c';c.beginPath();c.roundRect(cx-cw*.24,foot-H,cw*.48,H,5);c.fill();if (v>.02) {c.fillStyle=v>.55?'#5fe39b':v>.25?'#ffd27a':'#ff9d8a';c.beginPath();c.roundRect(cx-cw*.24,foot-H*v,cw*.48,H*v,5);c.fill();}label(c,['bass','mellom','diskant'][i],cx,my+bh-11,{size:11,halo:false,color:i===tone?'#fff':'#b9cbd4'});});
      label(c,`Bølgelengde ${tone===2?'20 centimeter':num(wavelength(party.tones[tone].hz),1)+' meter'}`,x+14,20,{size:14.5,align:'left'});
    }
  };
}};
function fromAbove(c,x,y,r,shirt,hair,turn=0) {
  c.save();c.translate(x,y);c.rotate(turn);c.fillStyle='#0004';c.beginPath();c.ellipse(r*.1,r*.14,r*.62,r*1.05,0,0,tau);c.fill();c.fillStyle=shirt;c.beginPath();c.ellipse(0,0,r*.55,r,0,0,tau);c.fill();c.fillStyle='#e8b48c';c.beginPath();c.arc(r*.12,0,r*.5,0,tau);c.fill();c.fillStyle=hair;c.beginPath();c.arc(-r*.03,0,r*.5,0,tau);c.fill();c.restore();
}

// ---------- Two waves in the same place ----------
export const bump=u=>Math.exp(-((u/.06)**2));
export const meetChapter={id:'motes',nav:'Møte',title:'To bølger på samme sted',mount(ctx) {
  const {stage}=ctx;let sides=[1,-1],sent=null,t=9,step=0,task,rings=0,swing=0,did='',closest=0;
  ctx.describe('To barn holder i hver sin ende av et tau. Over midten av tauet henger en bjelle, høyere enn én bølge kan nå.');
  ctx.say('<p>Barna sender hver sin bølge samtidig. Du velger om de rykker opp eller ned.</p>');
  const box=ctx.controls(`${['Til venstre','Til høyre'].map((name,i)=>`<div class="f2-two" role="group" aria-label="${name}"><span>${name}</span><button type="button" data-side="${i}" data-way="1" aria-pressed="${sides[i]===1}">Opp</button><button type="button" data-side="${i}" data-way="-1" aria-pressed="${sides[i]===-1}">Ned</button></div>`).join('')}<div class="w2-row"><button type="button" class="w2-big" id="f2-send">Send bølgene</button></div>`);
  box.addEventListener('click',event=>{
    const b=event.target.closest('button');if (!b) return;
    if (b.id==='f2-send') {if (t>1.05) {sent=[...sides];t=-.13;did='';task.hint?.('');stage.wake();}return;}
    sides[b.dataset.side]=Number(b.dataset.way);b.parentElement.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));
  });
  task=ctx.task('Få tauet til å treffe bjella.');
  function met() {
    const same=sent[0]===sent[1];
    if (step===0) {
      if (same&&sent[0]===1) {step=1;rings=1;swing=1;task.complete('To topper møttes. Et øyeblikk ble toppen dobbelt så høy.');ctx.clear('text');task=ctx.task('Få tauet til å ligge flatt når bølgene møtes.',{slot:'extra'});}
      else task.hint(same?'Tauet gikk dobbelt så langt ned. Bjella henger over tauet.':'Toppen og bunnen slokket hverandre. Hva må du sende for å nå høyere?');
    } else if (step===1) {
      if (!same) {step=2;task.complete('En topp møtte en bunn, og de slokket hverandre et øyeblikk.');}
      else task.hint('Her ble bølgen større. Hva må du sende for å få den bort?');
    }
  }
  function passed() {
    if (step!==2) return;step=3;ctx.task('').complete('En topp møtte en bunn, og de slokket hverandre et øyeblikk.');
    const asked=ctx.task('Hva skjedde med bølgene etter møtet?',{slot:'extra',choices:['De gikk videre gjennom hverandre','De snudde og gikk tilbake','De ble borte'],correct:0,wrong:'Send en topp og en bunn, og følg den blå bølgen helt fram.',
      onRight(){asked.complete('Bølger går gjennom hverandre. Derfor kan du høre to stemmer samtidig.');ctx.clear('task');ctx.explain('<p>Når bølger møtes, legges de sammen. Det heter <strong>interferens</strong>.</p><p>Den er <strong>konstruktiv</strong> når bølgene forsterker hverandre, og <strong>destruktiv</strong> når de svekker hverandre.</p>');ctx.finish();}});
  }
  return {
    key(event){if (event.key===' '||event.key==='Enter') {box.querySelector('#f2-send').click();return true;}return false;},
    step(dt) {
      const gap=Math.abs(t-.5);if (t<=1.12) {t+=dt*(stage.reduced?.62:lerp(.17,.5,smooth(.03,.17,gap)));if (t>=.5&&did==='') {did='met';met();}if (t>=.98&&did==='met') {did='passed';passed();}}
      closest=clamp(1-gap/.2);rings=Math.max(0,rings-dt*.6);swing=Math.max(0,swing-dt*.5);
    },
    draw(c,w,h) {
      const s=Math.min(w/640,h/430)*1.12,ground=h-Math.max(24,h*.09),x0=80*s,x1=w-80*s,y=ground-98*s,A=43*s,L=x1-x0,a=sent?.[0]??0,b=sent?.[1]??0,one=u=>a*bump(u-t),two=u=>b*bump(u-(1-t)),Y=v=>y-v*A,at=x=>{const u=(x-x0)/L;return Y(one(u)+two(u));};
      meadow(c,w,h,ground,stage.time);
      // A frame with a bell above the middle of the rope.
      const mx=(x0+x1)/2,top=Math.max(26*s,y-A*1.68-92*s);c.strokeStyle='#7a5534';c.lineWidth=8*s;c.lineCap='round';line(c,[mx-66*s,ground+2*s],[mx-66*s,top]);c.stroke();line(c,[mx+66*s,ground+2*s],[mx+66*s,top]);c.stroke();line(c,[mx-78*s,top],[mx+78*s,top]);c.stroke();
      const turn=Math.sin(stage.time*19)*swing*.32,foot=y-A*1.68;c.save();c.translate(mx,top);c.rotate(turn);c.strokeStyle='#a98a55';c.lineWidth=2.6*s;line(c,[0,0],[0,foot-top-44*s]);c.stroke();const d=foot-top-46*s,g=c.createLinearGradient(-22*s,0,22*s,0);g.addColorStop(0,'#f7d671');g.addColorStop(.5,'#e3ae2d');g.addColorStop(1,'#a87813');c.fillStyle='#8a6a1d';c.beginPath();c.arc(0,d+42*s,6.4*s,0,tau);c.fill();c.fillStyle=g;c.beginPath();c.moveTo(-7*s,d);c.bezierCurveTo(-19*s,d+6*s,-14*s,d+28*s,-25*s,d+40*s);c.lineTo(25*s,d+40*s);c.bezierCurveTo(14*s,d+28*s,19*s,d+6*s,7*s,d);c.closePath();c.fill();c.restore();
      if (rings>0) {c.save();c.strokeStyle='#b27a00';c.lineWidth=3*s;for (let i=0;i<3;i++) {const u=clamp(1.5*(1-rings)-i*.16);if (u<=0||u>=1) continue;c.globalAlpha=1-u;for (const side of [0,Math.PI]) {c.beginPath();c.arc(mx,foot-22*s,(34+u*44)*s,side-.55,side+.55);c.stroke();}}c.restore();}
      // Each wave has a colour, so they can be told apart after they have met.
      const colours=['#1668d8','#d02c8b'],trail=(fn,center,color,own)=>{const from=Math.max(0,center-.15),to=Math.min(1,center+.15);if (to<=from) return;c.beginPath();for (let i=0;i<=40;i++) {const u=lerp(from,to,i/40),X=x0+u*L;c[i?'lineTo':'moveTo'](X,own?Y(fn(u)):at(X));}c.strokeStyle=color;c.stroke();};
      if (t<1.12) {c.save();c.lineCap='round';if (closest>0) {c.globalAlpha=closest;c.setLineDash([7*s,6*s]);c.lineWidth=3*s;trail(one,t,colours[0],true);trail(two,1-t,colours[1],true);}c.restore();}
      ropeLine(c,x0,x1,at,6.5*s);
      if (t<1.12) {c.save();c.lineCap='round';c.lineWidth=6.4*s;c.globalAlpha=.85*(1-smooth(.35,.9,closest));trail(one,t,colours[0]);trail(two,1-t,colours[1]);c.restore();}
      kid(c,x0-47*s,ground,s*1.02,x0,at(x0));c.save();c.translate(w,0);c.scale(-1,1);kid(c,x0-47*s,ground,s*1.02,x0,at(x1),{shirt:'#2f8f6d',trousers:'#5b4636',hair:'#c79a4b'});c.restore();
    }
  };
}};

// ---------- The colours of a soap bubble ----------
export const film={index:1.33,min:5,max:450,lights:[{name:'rødt',nm:650,color:'#ff5148'},{name:'grønt',nm:530,color:'#3fdc6b'},{name:'blått',nm:450,color:'#4f86ff'}]};
// Light from the front and the back of the film. The wave from the front is turned upside down.
export const reflectedLight=(thick,nm)=>Math.sin(tau*film.index*thick/nm)**2;
const toRgb=(x,y,z)=>[3.2406*x-1.5372*y-.4986*z,-.9689*x+1.8758*y+.0415*z,.0557*x-.204*y+1.057*z];
export const filmColor=(()=>{
  const add=weight=>cie1931Observer.reduce((s,[nm,x,y,z])=>{const k=weight(nm);return [s[0]+x*k,s[1]+y*k,s[2]+z*k];},[0,0,0]),full=add(()=>1),white=toRgb(...full),cache=new Map();
  return thick=>{
    const d=Math.max(0,Math.round(thick));
    if (!cache.has(d)) cache.set(d,toRgb(...add(nm=>reflectedLight(d,nm))).map((v,i)=>{const u=clamp(v/white[i]);return Math.round(255*(u<=.0031308?12.92*u:1.055*u**(1/2.4)-.055));}));
    return cache.get(d);
  };
})();
export const bubbleChapter={id:'boble',nav:'Såpebobla',title:'Fargene i en såpeboble',mount(ctx) {
  const {stage}=ctx,size=210,picture=document.createElement('canvas');picture.width=picture.height=size;
  const paper=picture.getContext('2d'),image=paper.createImageData(size,size),spots=[],random=seeded(14),lights=Array.from({length:16},()=>[random(),random(),random()]);
  for (let j=0,i=0;j<size;j++) for (let k=0;k<size;k++,i++) {const x=(k+.5)/size*2-1,y=(j+.5)/size*2-1,r=Math.hypot(x,y);if (r<1) spots.push([i*4,x,y,Math.sqrt(1-r*r/film.index**2),Math.round(255*(.74+.26*r**4)*smooth(1,.985,r))]);}
  let thick=330,wanted=330,step=0,held=0,task,phase=0,born=0,pop=0,frame=0,input,drag=null;
  ctx.describe('En såpeboble, og et forstørret bilde av såpehinna. Lys blir reflektert både foran og bak i hinna. Tre rader viser rødt, grønt og blått lys.');
  ctx.say('<p>Såpevann har ingen farge. Likevel skinner bobla i alle farger. Hinna er omtrent 200 ganger tynnere enn et hårstrå.</p>');
  input=ctx.controls(slider('film','Tykkelsen på hinna',{min:film.min,max:film.max,value:thick})).querySelector('input');
  const set=v=>{wanted=clamp(v,film.min,film.max);input.value=wanted;input.setAttribute('aria-valuetext',`${Math.round(wanted)} nanometer`);stage.wake();};set(thick);input.addEventListener('input',()=>set(Number(input.value)));
  task=ctx.task('Endre tykkelsen til det <strong>grønne</strong> lyset slokker.');
  function dark() {
    step=1;input.disabled=true;
    task=ctx.task('Bobla ble lilla. Hvorfor slokket det grønne lyset?',{choices:['Toppene i den ene bølgen møtte bunnene i den andre','Såpa sugde opp det grønne lyset','Det grønne lyset var for svakt'],correct:0,wrong:'Se på de to grønne bølgene. Hvor er toppene i den ene når den andre har bunn?',
      onRight(){
        step=2;input.disabled=false;held=0;task.complete('De to bølgene slokket hverandre. Igjen er rødt og blått, og sammen blir de lilla.');ctx.clear('text');
        ctx.explain('<p>Noe av lyset snur foran i hinna, og noe snur bak og får en liten omvei. Bølgen som snur foran, blir også vendt opp ned. Når de møtes, blir det <strong>interferens</strong>, og tykkelsen bestemmer hvilke farger som slokker.</p>');
        task=ctx.task('Vannet i hinna renner nedover. Gjør hinna så tynn som mulig.',{slot:'extra'});stage.wake();
      }});
  }
  function burst() {
    pop=.001;step=3;task.complete('Da hinna var tynnest, slokket alle fargene. En svart flekk øverst på en boble betyr at den snart sprekker.');ctx.clear('task');ctx.finish();
  }
  const place=()=>{const {width:w,height:h}=stage,wide=w>560;return {w,h,wide,R:wide?Math.min(h*.33,w*.25):Math.min(w*.205,h*.27),x:wide?w*.3:w*.235,y:h*.5,left:wide?w*.6:w*.48,right:w-(wide?26:12)};};
  return {
    pointer:{down(x,y,id){const p=place();if (step===1||Math.hypot(x-p.x,y-p.y)>p.R*1.2) return;drag=[id,x,wanted];stage.canvas.dataset.hold='';},move(x,y,id){if (drag?.[0]===id) set(drag[2]+(x-drag[1])*1.2);},up(){drag=null;delete stage.canvas.dataset.hold;},cancel(){drag=null;}},
    key(event){const d={ArrowRight:4,ArrowUp:4,ArrowLeft:-4,ArrowDown:-4}[event.key];if (d&&step!==1) set(wanted+d);return Boolean(d);},
    step(dt) {
      thick+=(wanted-thick)*(1-Math.exp(-dt*(stage.reduced?60:12)));if (!stage.reduced) phase+=dt*tau*.5;born=clamp(born+dt*(stage.reduced?99:1.4));
      if (pop) {pop+=dt;if (pop>2) {pop=0;born=0;set(300);thick=300;}}
      if (step===0) {held=reflectedLight(wanted,530)<.035&&drag===null?held+dt:0;if (held>.7) dark();}
      if (step===2) {held=wanted<=12?held+dt:0;if (held>.75) burst();}
    },
    draw(c,w,h) {
      const p=place(),{R,x,y,left,right,wide}=p,back=c.createLinearGradient(0,0,0,h);back.addColorStop(0,'#101a2c');back.addColorStop(1,'#152c33');c.fillStyle=back;c.fillRect(0,0,w,h);for (const [a,b,k] of lights) glow(c,a*w,b*h,(20+60*k)*Math.min(1,w/640),k>.5?'#4f86a8':'#3f7a62',.22);
      if (!pop) {
        if (frame++%2===0) {const data=image.data,time=stage.time;for (const [i,a,b,cos,alpha] of spots) {const d=thick*(1+.07*b+.035*Math.sin(5*a+3*Math.sin(2.3*b+time*.5)+time*.4)*Math.cos(3.6*b-time*.3))*cos,[r,g,bl]=filmColor(d);data[i]=r;data[i+1]=g;data[i+2]=bl;data[i+3]=alpha;}paper.putImageData(image,0,0);}
        const grow=.6+.4*smooth(0,1,born),q=R*grow,bob=stage.reduced?0:Math.sin(stage.time*.9)*3;c.save();c.globalAlpha=born;c.imageSmoothingQuality='high';c.fillStyle='#050a10aa';c.beginPath();c.arc(x,y+bob,q*.985,0,tau);c.fill();c.drawImage(picture,x-q,y+bob-q,2*q,2*q);
        c.strokeStyle='#ffffff3a';c.lineWidth=1.4;c.beginPath();c.arc(x,y+bob,q*.985,0,tau);c.stroke();c.fillStyle='#ffffffb0';c.save();c.translate(x-q*.44,y+bob-q*.5);c.rotate(-.7);c.beginPath();c.ellipse(0,0,q*.17,q*.075,0,0,tau);c.fill();c.restore();c.fillStyle='#ffffff50';c.beginPath();c.ellipse(x+q*.45,y+bob+q*.55,q*.12,q*.045,-.75,0,tau);c.fill();c.restore();
      } else if (pop<.7) {const u=pop/.7;c.save();c.globalAlpha=1-u;for (let i=0;i<34;i++) {const a=i/34*tau+Math.sin(i*7)*.1,r=R*(1+u*(.35+.3*Math.abs(Math.sin(i*3.7))));c.fillStyle=['#bfe8ff','#ffd0ea','#d6ffd9'][i%3];c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r+u*u*24,2.6+2*Math.abs(Math.sin(i*5)),0,tau);c.fill();}c.restore();}
      label(c,`${Math.round(thick)} nanometer`,x,Math.min(h-20,y+R*1.12+20),{size:wide?16:14});
      // The film, enlarged: one ray turns at the front, the other at the back.
      const fw=right-left,fy=h*(wide?.2:.19),fh=3+thick/film.max*h*.085,mid=left+fw*.5,gap=fh*.7+8,topY=h*.045;c.fillStyle='#6fc3e655';c.fillRect(left,fy,fw,fh);c.strokeStyle='#c9efff';c.lineWidth=2;line(c,[left,fy],[right,fy]);c.stroke();line(c,[left,fy+fh],[right,fy+fh]);c.stroke();
      const slope=fw*.3/(fy-topY),inX=mid-gap,ray=(points,dash)=>{c.save();c.strokeStyle='#fff';c.lineWidth=2.4;c.lineJoin='round';if (dash) c.setLineDash([6,5]);line(c,...points);c.stroke();c.restore();};ray([[inX-slope*(fy-topY),topY],[inX,fy],[inX+slope*(fy-topY),topY]]);ray([[inX,fy],[inX+gap*.5,fy+fh],[inX+gap,fy],[inX+gap+slope*(fy-topY),topY]],true);label(c,'såpehinna',right,fy+fh+14,{size:12.5,align:'right',color:'#c9efff'});
      const rows=h*.36,high=(h*.95-rows)/3,lamp=Math.min(high*.27,wide?24:15),end=right-lamp*2-(wide?16:8);film.lights.forEach(({name,nm,color},i)=>{
        const cy=rows+high*(i+.5),amp=high*.2,value=reflectedLight(thick,nm),k=tau/(fw*.27),delay=2*tau*film.index*thick/nm+Math.PI;
        c.fillStyle='#ffffff0d';c.beginPath();c.roundRect(left-6,cy-high*.44,right-left+10,high*.88,10);c.fill();c.save();c.beginPath();c.rect(left,cy-high*.42,end-left,high*.84);c.clip();c.strokeStyle=color;c.lineWidth=2.8;for (const [shift,dash] of [[0,[]],[delay,[6,5]]]) {c.setLineDash(dash);c.beginPath();for (let q=left;q<=end;q+=3) c[q===left?'moveTo':'lineTo'](q,cy+high*.05-amp*Math.sin(k*(q-left)-phase-shift));c.stroke();}c.restore();
        const lx=right-lamp-2;c.fillStyle='#0a141d';c.beginPath();c.arc(lx,cy,lamp,0,tau);c.fill();c.globalAlpha=value;glow(c,lx,cy,lamp*2.3,color,1);c.fillStyle=color;c.beginPath();c.arc(lx,cy,lamp,0,tau);c.fill();c.globalAlpha=1;c.strokeStyle='#ffffff66';c.lineWidth=1.6;c.beginPath();c.arc(lx,cy,lamp,0,tau);c.stroke();label(c,name,left+2,cy-high*.33,{size:wide?13:12,align:'left',color:'#e9f3f6'});
      });
    }
  };
}};
