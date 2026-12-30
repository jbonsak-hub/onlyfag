// Exercises about sound: which wave belongs to which sound, how fast sound
// travels, tones from tubes, echo, thunder and standing waves.
import {backdrop,glow,label,clamp,lerp,smooth,seeded} from './nucleon-engine.js?v=20261230-em1';
import {chip,placeHtml,mountPlace,shuffled} from './task-kit.js?v=20261230-em1';
import {tau,soundSpeed,workHtml,range,buttons,goalRunner,scene,inputs,numberText} from './phenomena-kit.js?v=20261230-em1';
import {Tone,span} from './bolger-start/wave-kit.js?v=20261230-em1';

const pick=list=>list[Math.floor(Math.random()*list.length)];
// ---------- Which sound makes this wave? ----------
const voices=[
  {id:'mygg',name:'En mygg i rommet',count:13,size:.2,why:'lys og svak'},{id:'floyte',name:'En dommerfløyte rett ved øret',count:13,size:.88,why:'lys og sterk'},
  {id:'katt',name:'En katt som maler',count:3,size:.2,why:'mørk og svak'},{id:'love',name:'Et brøl fra en løve',count:3,size:.88,why:'mørk og sterk'}
];
function playVoice(audio,id) {
  const now=audio.currentTime+.02,long=1.5,out=audio.createGain();out.connect(audio.destination);
  const osc=(type,hz,level)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=hz;g.gain.value=level;o.connect(g).connect(out);o.start(now);o.stop(now+long+.1);return {o,g};};
  out.gain.setValueAtTime(0,now);out.gain.linearRampToValueAtTime(1,now+.09);out.gain.setValueAtTime(1,now+long-.25);out.gain.linearRampToValueAtTime(0,now+long);
  if (id==='mygg') {const {o}=osc('sawtooth',620,.013);const v=osc('sine',5,0);v.o.disconnect();v.o.connect(v.g);v.g.disconnect();v.g.gain.value=14;v.g.connect(o.frequency);}
  if (id==='floyte') {const {g}=osc('sine',2300,.05);osc('sine',2360,.03);const v=audio.createOscillator(),k=audio.createGain();v.frequency.value=32;k.gain.value=.024;v.connect(k).connect(g.gain);v.start(now);v.stop(now+long);}
  if (id==='katt'||id==='love') {
    const n=Math.floor(audio.sampleRate*long),buffer=audio.createBuffer(1,n,audio.sampleRate),d=buffer.getChannelData(0),loud=id==='love';let low=0;
    for (let i=0;i<n;i++) {const t=i/audio.sampleRate,f=loud?86-18*t:27;low+=(Math.random()*2-1-low)*(loud?.11:.07);const beat=.5+.5*Math.sin(tau*f*t);d[i]=low*beat**(loud?1.4:2.4)*(loud?1.5:.75)+(loud?.12*Math.sin(tau*f*t)+.1*Math.sin(tau*f*2*t)+.06*Math.sin(tau*f*3*t):.02*Math.sin(tau*108*t)*beat);}
    const source=audio.createBufferSource();source.buffer=buffer;const g=audio.createGain();g.gain.value=loud?.55:.28;source.connect(g).connect(out);source.start(now);
  }
}
const waveSvg=v=>{const w=260,h=74;let d='';for (let x=0;x<=w;x+=1.5) d+=`${x?'L':'M'}${x} ${(h/2-Math.sin(x/w*tau*v.count)*h*.46*v.size).toFixed(1)}`;return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="M0 ${h/2}H${w}" class="mid"/><path d="${d}"/></svg>`;};
const order=['katt','floyte','love','mygg'];
const matchSounds={
  id:'bw-lyder',type:'reaction',level:'Start',
  prompt:'Skjermene viser fire lyder like lenge. Hvilken lyd hører til hver bølge?',
  reaction:placeHtml({chips:voices.map(v=>chip(v.id,v.name)),board:`<ul class="pl-slots bw-screens">${order.map((id,i)=>{const v=voices.find(o=>o.id===id);return `<li class="pl-slot"><div class="bw-screen">${waveSvg(v)}<button type="button" data-hear="${id}" aria-label="Hør bølge ${i+1}">Hør</button></div><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="bølge ${i+1}, med ${v.count>5?'mange':'få'} svingninger og ${v.size>.5?'store':'små'} utslag"></div></li>`;}).join('')}</ul>`}),
  mountFigure(card,api) {
    let audio;card.addEventListener('click',event=>{const b=event.target.closest('[data-hear]');if (!b) return;const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if (!Audio) return;audio?.close();audio=new Audio();playVoice(audio,b.dataset.hear);});
    const stop=mountPlace(card,Object.fromEntries(voices.map(v=>[v.id,v.id])),{...api,done:'Riktig! Tette bølger er lyse lyder, og høye bølger er sterke lyder.',hint:n=>`${n===1?'Én lyd':`${n} lyder`} ligger feil. Er lyden lys eller mørk? Er den sterk eller svak?`});
    return ()=>{audio?.close();stop();};
  },
  answer:'<p><strong>Frekvensen</strong> avgjør om lyden er lys eller mørk. Mange svingninger på samme tid gir en lys lyd, slik som myggen og fløyta.</p><p><strong>Amplituden</strong> avgjør om lyden er sterk eller svak. Løvebrølet og fløyta har store utslag.</p>'
};

// ---------- Sound race ----------
const lanes=[{name:'Luft',speed:340,color:'#dcebf2'},{name:'Vann',speed:1500,color:'#2f8fb4'},{name:'Stål',speed:5000,color:'#8495a1'}];
const race={
  id:'bw-kapplop',type:'reaction',level:'Start',
  prompt:'Tre smell kommer samtidig. Lyden skal gå 1500&nbsp;m gjennom luft, vann og stål.',
  reaction:workHtml({
    goals:['Hvor tror du lyden kommer først fram? Trykk på et felt.','Hvorfor går lyden så fort i stål?','Noen slår i en jernbaneskinne 1500&nbsp;m unna. Hva hører du når øret ligger mot skinna?']
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),box=card.querySelector('.ph-stage'),dots=(()=>{const random=seeded(5);return lanes.map((_,i)=>i===2?Array.from({length:44*5},(_,k)=>[(k%44+.5)/44,(Math.floor(k/44)+.5)/5]):Array.from({length:i?300:80},()=>[random(),random()]));})();
    let guess=null,t=-1,arrived=[];
    box.insertAdjacentHTML('beforeend',`<div class="bw-lanes">${lanes.map((l,i)=>`<button type="button" data-lane="${i}" aria-label="${l.name}"></button>`).join('')}</div>`);
    box.addEventListener('click',event=>{const b=event.target.closest('[data-lane]');if (!b||t>=0&&t<4.6) return;if (!run.at) guess=Number(b.dataset.lane);t=0;arrived=[];run.say(run.at?'':`Du valgte ${lanes[guess].name.toLowerCase()}. Tida går like fort som i virkeligheten.`);stage.wake();});
    function finish() {
      if (run.at) return;
      run.reach(`${guess===2?'Det stemte. ':'Stål vant. '}Lyden brukte 0,3&nbsp;s i stål, 1&nbsp;s i vann og 4,4&nbsp;s i luft.`);
      run.choose(['Stål er tyngre enn luft','Atomene i stål henger tett sammen','Lyden er sterkere i stål'],1,()=>{
        run.reach('Når ett atom blir dyttet på, dytter det med en gang på det neste.');
        run.choose(['Ett smell','To smell, først gjennom skinna','To smell, først gjennom lufta'],1,()=>run.reach('Lyden i skinna kommer omtrent 4&nbsp;s før lyden i lufta. Ligg aldri på en jernbane for å prøve dette.'),'Lyden går både gjennom skinna og gjennom lufta. Hvilken er raskest?');
      },i=>i?'En svak lyd går like fort som en sterk lyd.':'Bly er enda tyngre, men lyden går saktere der. Se på prikkene i bildet.');
    }
    const stage=scene(card,{
      step(dt) {if (t<0) return;const before=t;t+=dt;lanes.forEach((l,i)=>{if (before<1500/l.speed&&t>=1500/l.speed) arrived.push(i);});if (before<5&&t>=5) finish();},
      draw(c,w,h) {
        const lane=h/3,x0=Math.max(58,w*.12),x1=w-Math.max(66,w*.13);
        lanes.forEach((l,i)=>{
          const y=i*lane,mid=y+lane/2,front=t<0?-1:t*l.speed/1500,on=arrived.includes(i);
          const g=c.createLinearGradient(0,y,0,y+lane);if (i===0) {g.addColorStop(0,'#bfe0ee');g.addColorStop(1,'#e9f5f8');} else if (i===1) {g.addColorStop(0,'#3aa0c0');g.addColorStop(1,'#165a7c');} else {g.addColorStop(0,'#c3ced5');g.addColorStop(.45,'#8d9da8');g.addColorStop(1,'#5c6d79');}c.fillStyle=g;c.fillRect(0,y,w,lane);
          for (const [u,v] of dots[i]) {const d=(front-u)*14,push=front>=0&&front<1.3?Math.exp(-d*d)*7:0,px=x0+u*(x1-x0)+push;c.fillStyle=push>1?'#ffd23c':i?'#ffffff80':'#4d86a099';c.beginPath();c.arc(px,y+lane*(.12+.76*v),i===2?3.4:2.4,0,tau);c.fill();}
          if (front>=0&&front<=1.04) {const px=x0+front*(x1-x0);c.strokeStyle='#ffb000';c.lineWidth=4;for (let k=0;k<3;k++) {c.globalAlpha=1-k*.3;c.beginPath();c.arc(px-46-k*9,mid,46,-.62,.62);c.stroke();}c.globalAlpha=1;}
          // Hammer on the left, ear on the right.
          c.save();c.translate(x0-24,mid);c.rotate(t<0?-.55:t<.12?lerp(-.55,.1,t/.12):0);c.strokeStyle='#7a5534';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-15,22);c.lineTo(3,-10);c.stroke();c.fillStyle='#34424c';c.strokeStyle='#fff';c.lineWidth=1.6;c.beginPath();c.roundRect(-6,-22,24,15,3);c.fill();c.stroke();c.restore();
          const ex=x1+31;if (on) glow(c,ex,mid,46,'#ffe08a',.95);c.fillStyle='#e8b48c';c.strokeStyle='#8a5a3a';c.lineWidth=2;c.beginPath();c.moveTo(ex+8,mid+22);c.bezierCurveTo(ex-3,mid+27,ex-5,mid+13,ex-9,mid+6);c.bezierCurveTo(ex-19,mid-16,ex-6,mid-27,ex+6,mid-24);c.bezierCurveTo(ex+22,mid-20,ex+16,mid-2,ex+9,mid+6);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(ex-3,mid+4);c.bezierCurveTo(ex-10,mid-13,ex+3,mid-20,ex+9,mid-9);c.stroke();
          label(c,l.name,12,y+17,{size:16,align:'left',weight:750});
          if (on) label(c,`${numberText(1500/l.speed,1)} s`,Math.min(ex,w-28),y+17,{size:16,color:'#ffe9a6'});
          if (i) {c.fillStyle='#0a2b3a';c.fillRect(0,y-1,w,2);}
        });
        if (t>=0) {const s=Math.min(t,4.41);c.fillStyle='#0b2433e8';c.beginPath();c.roundRect(w/2-42,h/3-17,84,34,9);c.fill();label(c,numberText(s,1)+' s',w/2,h/3+1,{size:19,weight:750});}
      }
    });
    stage.describe('Tre felt med luft, vann og stål. En hammer slår til venstre i hvert felt, og et øre er til høyre. Atomene ligger tettest i stål.');return ()=>stage.dispose();
  },
  answer:'<p>Lyd går med omtrent 340&nbsp;m/s i luft, 1500&nbsp;m/s i vann og 5000&nbsp;m/s i stål. I stål er atomene bundet tett sammen, så dyttet går raskt fra det ene til det neste.</p><p>1500&nbsp;m : 5000&nbsp;m/s = 0,3&nbsp;s, og 1500&nbsp;m : 340&nbsp;m/s ≈ 4,4&nbsp;s.</p>'
};

// ---------- Tones from tubes ----------
// A tube closed at the bottom: the wave is four times as long as the air column.
export const tubeTone=air=>soundSpeed/(4*air);
const tubes={
  id:'bw-flasker',type:'reaction',level:'Bruk',
  prompt:'Fyll vann i rørene ved å dra vannflaten opp og ned. Trykk over et rør for å blåse i det.',
  reaction:workHtml({
    goals:['Få tonene til å bli lysere for hvert rør mot høyre.','Rør 1 gir 340&nbsp;Hz. Få rør 2 til å gi en tone som svinger dobbelt så ofte.','Hva er det som svinger når du blåser?'],
    controls:'<div class="rt-buttons ph-buttons" role="group" aria-label="Blås i rørene"><button type="button" data-blow="0">Blås 1</button><button type="button" data-blow="1">Blås 2</button><button type="button" data-blow="2">Blås 3</button><button type="button" data-blow="3">Blås 4</button></div>'
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),tone=new Tone('triangle'),full=.3,least=.1;let air=pick([[.16,.27,.12,.22],[.22,.12,.28,.17],[.13,.24,.18,.28]]).slice(),heard=[0,0,0,0],blow=-1,left=0,active=0,held=-1,locked=false;
    const place=()=>{const {width:w,height:h}=stage,s=Math.min(w/610,h/380);return {w,h,s,top:h*.24,foot:h*.86,x:i=>w*(.17+i*.22),r:Math.min(w*.062,34*s)};};
    const hz=i=>tubeTone(air[i]),bottles=[...card.querySelectorAll('[data-blow]')];
    const set=(i,a)=>{if (locked&&i!==1||run.at>1) return;air[i]=clamp(a,least,full);heard[i]=0;active=i;run.say('');describe();};
    const describe=()=>stage.describe('Fire rør med vann. '+air.map((a,i)=>`Rør ${i+1} har ${Math.round(a*100)} centimeter luft`).join('. ')+`. Rør ${active+1} er valgt.`);
    function play(i) {
      blow=i;left=.85;active=i;heard[i]=hz(i);tone.stop();tone.start(hz(i),.05);stage.wake();
      if (run.at===0&&heard.every(Boolean)) {
        const wrong=heard.findIndex((f,k)=>k&&f<heard[k-1]*1.025);
        if (wrong<0) {
          run.reach('Mye vann gir lite luft i røret, og da blir tonen lys.');
          setTimeout(()=>{if (!card.isConnected) return;air=[.25,.25,.25,.25];heard=[340,0,0,0];locked=true;active=1;bottles.forEach((b,k)=>{b.hidden=k>1;});describe();stage.wake();},1800);
        } else run.say(`Rør ${wrong+1} gir ikke lysere tone enn rør ${wrong}. Endre vannet i ett av dem.`,false);
      } else if (run.at===1&&i===1) {
        if (Math.abs(air[1]-.125)<.006) {air[1]=.125;heard[1]=680;run.reach('Halvparten så mye luft gir en bølge som er halvparten så lang. Den svinger dobbelt så ofte.');run.choose(['Glasset','Vannet','Lufta i røret'],2,()=>run.reach('Lufta i røret svinger i en fast rytme. Slik virker også fløyter og orgelpiper.'),i=>i?'Vannet ligger nesten stille. Hva er det mer eller mindre av når du fyller på?':'Glasset er likt i alle rørene, men tonene er ulike.');}
        else run.say(`${Math.round(hz(1))} Hz. ${air[1]>.125?'Tonen må bli lysere.':'Nå ble tonen for lys.'}`,false);
      }
    }
    card.querySelector('.ph-buttons').addEventListener('click',event=>{const b=event.target.closest('[data-blow]');if (b) play(Number(b.dataset.blow));});
    const scale=()=>{const p=place();return (p.foot-p.top)/full;},tube=x=>{const p=place();let best=0;for (let i=1;i<4;i++) if (Math.abs(x-p.x(i))<Math.abs(x-p.x(best))) best=i;return Math.abs(x-p.x(best))<p.w*.1?best:-1;};
    const stage=scene(card,{
      grabs:(x)=>tube(x)>=0,hover:(x,y)=>tube(x)<0?'':y>place().top?'ns-resize':'pointer',
      down(x,y){const i=tube(x),p=place();if (i<0||locked&&i>1) return false;if (y<p.top) {play(i);return false;}if (locked&&i!==1) return false;held=i;this.move(x,y);},
      move(x,y){if (held>=0) set(held,(y-place().top)/scale());},up(){held=-1;},
      nudge(dx,dy){if (dx) {active=clamp(active+dx,0,locked?1:3);describe();}else set(active,air[active]+dy*.005);},
      step(dt) {if (left>0&&(left-=dt)<=0) {tone.stop();blow=-1;}},
      draw(c,w,h) {
        const p=place(),{s,top,foot,r}=p,k=scale(),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f7efe2');g.addColorStop(1,'#e2d3bb');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#a8794a';c.fillRect(0,foot+8*s,w,h);c.fillStyle='#c08f5c';c.fillRect(0,foot+8*s,w,6*s);
        for (let i=0;i<(locked?2:4);i++) {
          const x=p.x(i),y=top+air[i]*k;
          c.fillStyle='#ffffff70';c.beginPath();c.roundRect(x-r,top,r*2,foot-top+r*.4,[4,4,r,r]);c.fill();
          c.save();c.clip();const water=c.createLinearGradient(0,y,0,foot);water.addColorStop(0,'#58bfe0');water.addColorStop(1,'#2577b0');c.fillStyle=water;c.fillRect(x-r,y,r*2,foot-y+r);c.fillStyle='#d8f6ff';c.fillRect(x-r,y-1.5,r*2,3.5);
          // The air swings most at the top and not at all at the water.
          if (blow===i) {const swing=stage.reduced?.7:Math.sin(stage.time*19);for (let q=0;q<34;q++) {const u=(q*.618)%1,v=(q+.5)/34,yy=top+v*air[i]*k+swing*11*s*Math.cos(v*Math.PI/2);c.fillStyle='#e07a1c';c.beginPath();c.arc(x+(u-.5)*r*1.6,yy,2.7*s,0,tau);c.fill();}}
          c.restore();c.strokeStyle=active===i&&document.activeElement===stage.canvas?'#0b5e8f':'#5d7683';c.lineWidth=2.6;c.beginPath();c.moveTo(x-r-3,top);c.lineTo(x-r,top+4);c.lineTo(x-r,foot-r*.6);c.quadraticCurveTo(x-r,foot+r*.4,x,foot+r*.4);c.quadraticCurveTo(x+r,foot+r*.4,x+r,foot-r*.6);c.lineTo(x+r,top+4);c.lineTo(x+r+3,top);c.stroke();
          const can=!locked||i===1;if (can&&run.at<2) {c.fillStyle='#fff';c.strokeStyle='#0b5e8f';c.lineWidth=2.4;c.beginPath();c.roundRect(x-17*s,y-9*s,34*s,18*s,9*s);c.fill();c.stroke();c.beginPath();c.moveTo(x-5*s,y-1.5*s);c.lineTo(x,y-6*s);c.lineTo(x+5*s,y-1.5*s);c.moveTo(x-5*s,y+1.5*s);c.lineTo(x,y+6*s);c.lineTo(x+5*s,y+1.5*s);c.stroke();}
          if (blow===i) {c.strokeStyle='#e07a1c';c.lineWidth=3;for (let q=0;q<3;q++) {c.globalAlpha=1-q*.3;c.beginPath();c.arc(x,top-4,(16+q*11)*s+Math.sin(stage.time*12)*2,-2.4,-.74);c.stroke();}c.globalAlpha=1;}
          label(c,String(i+1),x,foot+r*.4+(h-foot-r*.4)*.5,{size:16,weight:750});
          if (heard[i]) label(c,Math.round(heard[i])+' Hz',x,top-43*s-6,{size:18,weight:750,halo:false,color:'#7a3a06'});
        }
        if (locked) {const x=w*.72,yy=top+(foot-top)*.32;label(c,'luft i røret',x,yy-34*s,{size:15,halo:false,color:'#3b4a52'});for (let i=0;i<2;i++) label(c,`rør ${i+1}: ${numberText(air[i]*100,air[i]*1000%10>.5?1:0)} cm`,x,yy+(i*28)*s,{size:18,weight:750,halo:false,color:'#14323f'});}
      }
    });
    describe();return ()=>{tone.close();stage.dispose();};
  },
  answer:'<p>Når du blåser over røret, begynner <strong>lufta</strong> i røret å svinge. Med mye vann er luftsøylen kort. Da blir bølgelengden kort, frekvensen høy og tonen lys.</p><p>Bølgen er fire ganger så lang som luftsøylen. 25&nbsp;cm luft gir en bølgelengde på 1&nbsp;m og frekvensen 340&nbsp;Hz. 12,5&nbsp;cm luft gir 0,5&nbsp;m og 680&nbsp;Hz.</p>'
};

// ---------- Thunder ----------
const thunder={
  id:'bw-torden',type:'reaction',level:'Bruk',
  prompt:'Vent på lynet. Klokka går til du hører tordenen. Lyden går 340&nbsp;m på ett sekund.',
  reaction:workHtml({
    goals:['Hvor langt unna er tordenværet? Dra skya til riktig avstand.','Nytt lyn. Hvor er tordenværet nå?','Er været på vei mot deg eller bort fra deg?'],
    controls:'<button type="button" class="tk-check" data-run>Vent på lynet</button>'+range('far','Avstand til tordenværet',{min:0,max:50,value:45})
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),go=card.querySelector('[data-run]'),toward=Math.random()<.5,times=toward?[6,3]:[3,6],random=seeded(7);let far=4.5,wait=-1,clock=-1,flash=0,shake=0,ready=false,audio=null,bolt=[];
    const knob=inputs(card,(name,value)=>set(value/10)).far,stars=Array.from({length:46},()=>[random(),random()*.5,random()]);
    const goal=()=>times[Math.min(1,run.at)]*soundSpeed/1000;
    function set(km) {far=clamp(km,0,5);knob.value=Math.round(far*10);aria();run.say('');stage.wake();}
    const aria=()=>{knob.setAttribute('aria-valuetext',`${numberText(far,1)} kilometer`);stage.describe(`Et hus i mørket. Tordenskya er plassert ${numberText(far,1)} kilometer unna.${clock>0&&wait<0&&ready?` Det gikk ${numberText(times[Math.min(1,run.at)],1)} sekunder fra lyn til torden.`:''}`);};
    function test() {
      if (!ready||run.at>1) return ready?undefined:run.say('Vent på lynet først.',false);
      const km=goal(),t=times[run.at];
      if (Math.abs(far-km)<=.16) {
        ready=false;
        run.reach(`${t}&nbsp;s · 340&nbsp;m/s = ${numberText(t*soundSpeed)}&nbsp;m. Det er omtrent ${Math.round(km)}&nbsp;km.`);
        if (run.at===1) {go.hidden=false;go.disabled=false;clock=-1;} else run.choose(['Mot meg','Bort fra meg'],toward?0:1,()=>{knob.disabled=true;run.reach(toward?'Tida mellom lyn og torden blir kortere. Gå inn, eller sett deg i en bil.':'Tida mellom lyn og torden blir lengre. Vent likevel en halvtime før du går ut.');},'Sammenlign de to avstandene.');
      } else run.say(Math.abs(far-t)<.2?'Lyden bruker omtrent 3&nbsp;s på én kilometer.':far<km?`Regn ut hvor langt lyden kommer på ${t}&nbsp;s.`:`Så langt kommer ikke lyden på ${t}&nbsp;s. Regn ut ${t} · 340&nbsp;m.`,false);
    }
    knob.addEventListener('change',test);
    go.addEventListener('click',()=>{const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if (Audio&&!audio) audio=new Audio();audio?.resume?.();wait=.9+Math.random()*1.4;clock=-1;ready=false;go.disabled=true;run.say('');stage.wake();});
    function strike() {
      flash=1;clock=0;bolt=[];let x=0;for (let i=0;i<=9;i++) {bolt.push([x,i/9]);x+=(Math.random()-.5)*.09;}stage.wake();
    }
    function rumble() {
      shake=1;ready=true;go.hidden=true;aria();run.say(`Tordenen kom etter ${times[run.at]}&nbsp;s.`);if (run.at===0) run.say(`Tordenen kom etter ${times[0]} s. Dra skya dit lynet slo ned.`);else run.say(`Tordenen kom etter ${times[1]} s.`);
      if (!audio) return;const n=audio.sampleRate*2.4,buffer=audio.createBuffer(1,n,audio.sampleRate),d=buffer.getChannelData(0);let low=0;for (let i=0;i<n;i++) {const t=i/audio.sampleRate;low+=(Math.random()*2-1-low)*lerp(.09,.02,clamp(t));d[i]=low*Math.exp(-t*1.5)*(1+.6*Math.sin(t*23)*Math.sin(t*7))*2.2;}
      const source=audio.createBufferSource(),g=audio.createGain();g.gain.value=.5;source.buffer=buffer;source.connect(g).connect(audio.destination);source.start();
    }
    const place=()=>{const {width:w,height:h}=stage,s=Math.min(w/610,h/380),x0=Math.max(74*s,w*.13);return {w,h,s,x0,km:(w-x0-46*s)/5,ground:h*.76};};
    const stage=scene(card,{
      grabs:(x,y)=>{const p=place();return Math.abs(x-p.x0-far*p.km)<64*p.s&&y<p.h*.5;},hover(x,y){return this.grabs(x,y)?'grab':'';},
      down(x,y){if (run.at>1||!this.grabs(x,y)) return false;},move(x){const p=place();set((x-p.x0)/p.km);},up:test,nudge(dx){if (run.at<2) {set(far+dx*.1);clearTimeout(stage.later);stage.later=setTimeout(test,700);}},
      step(dt) {
        if (wait>=0&&(wait-=dt)<0) strike();flash=Math.max(0,flash-dt*1.9);shake=Math.max(0,shake-dt*.8);
        if (clock>=0&&!ready&&go.disabled) {const goalTime=times[Math.min(1,run.at)];clock=Math.min(goalTime,clock+dt);if (clock>=goalTime) {go.disabled=false;rumble();}}
      },
      draw(c,w,h) {
        const {s,x0,km,ground}=place(),dx=shake>0&&!stage.reduced?Math.sin(stage.time*70)*shake*4:0;c.save();c.translate(dx,0);
        const sky=c.createLinearGradient(0,0,0,ground);sky.addColorStop(0,'#0c1530');sky.addColorStop(1,'#3b3f63');c.fillStyle=sky;c.fillRect(-6,0,w+12,h);for (const [u,v,q] of stars) {c.fillStyle=`rgba(255,255,255,${.2+.5*q})`;c.fillRect(u*w*.42,v*h,1.6,1.6);}
        c.fillStyle='#232a45';c.beginPath();c.moveTo(-6,ground);for (let x=0;x<=w+6;x+=8) c.lineTo(x,ground-(16+10*Math.sin(x*.02)+7*Math.sin(x*.045+1))*s);c.lineTo(w+6,ground);c.fill();
        // The flash lights the sky, but does not show how far away it is.
        if (flash>0) {c.fillStyle=`rgba(214,222,255,${(flash**1.4*.75).toFixed(3)})`;c.fillRect(-6,0,w+12,ground);}
        c.fillStyle='#1b2b24';c.fillRect(-6,ground,w+12,h-ground);
        // House with a person in the window.
        const hx=x0-28*s;c.fillStyle='#7a3b34';c.fillRect(hx-30*s,ground-50*s,58*s,52*s);c.fillStyle='#2b2430';c.beginPath();c.moveTo(hx-38*s,ground-48*s);c.lineTo(hx-1*s,ground-79*s);c.lineTo(hx+36*s,ground-48*s);c.fill();c.fillStyle='#ffd98a';c.fillRect(hx-13*s,ground-38*s,25*s,23*s);c.fillStyle='#4b3a33';c.beginPath();c.arc(hx,ground-26*s,6*s,0,tau);c.fill();c.fillRect(hx-8*s,ground-21*s,16*s,6*s);c.fillStyle='#7a3b34';c.fillRect(hx-1.2*s,ground-38*s,2*s,23*s);
        // Scale in kilometres.
        const sy=ground+20*s;c.strokeStyle='#dbe6ee';c.lineWidth=2.4;c.beginPath();c.moveTo(x0,sy);c.lineTo(x0+5*km,sy);c.stroke();for (let i=0;i<=50;i++) {const x=x0+i*km/10,l=i%10?i%5?4:7:12;c.lineWidth=i%10?1.2:2.4;c.beginPath();c.moveTo(x,sy-l*s);c.lineTo(x,sy);c.stroke();}
        for (let i=0;i<=5;i++) label(c,i===5?'5 km':String(i),x0+i*km-(i===5?6:0),sy+17*s,{size:15});
        const cx=x0+far*km,cy=h*.2;c.save();c.setLineDash([4,6]);c.strokeStyle='#ffd98a';c.lineWidth=2;c.beginPath();c.moveTo(cx,cy+22*s);c.lineTo(cx,sy-13*s);c.stroke();c.restore();
        if (flash>.35&&ready===false&&clock>=0) {c.save();c.globalAlpha=.9;c.restore();}
        if (run.at>0||ready) {c.fillStyle='#ffd23c';c.strokeStyle='#7a5a00';c.lineWidth=1.4;c.beginPath();c.moveTo(cx-1*s,cy+18*s);c.lineTo(cx-15*s,cy+49*s);c.lineTo(cx-3*s,cy+46*s);c.lineTo(cx-10*s,cy+76*s);c.lineTo(cx+14*s,cy+38*s);c.lineTo(cx+2*s,cy+41*s);c.lineTo(cx+13*s,cy+18*s);c.closePath();c.fill();c.stroke();}
        c.fillStyle='#5f6b88';for (const [ox,oy,r] of [[-31,6,19],[-11,-8,25],[17,-4,22],[37,8,16]]) {c.beginPath();c.arc(cx+ox*s,cy+oy*s,r*s,0,tau);c.fill();}c.fillRect(cx-32*s,cy+4*s,70*s,20*s);c.fillStyle='#8390af';for (const [ox,oy,r] of [[-13,-15,15],[15,-11,13]]) {c.beginPath();c.arc(cx+ox*s,cy+oy*s,r*s,0,tau);c.fill();}
        c.restore();
        if (clock>=0) {c.fillStyle='#050b18d9';c.beginPath();c.roundRect(12,h*.29,104,40,10);c.fill();label(c,numberText(clock,1)+' s',64,h*.29+21,{size:22,weight:780,color:ready?'#ffd98a':'#fff'});}
      }
    });
    knob.disabled=false;aria();return ()=>{clearTimeout(stage.later);audio?.close();stage.dispose();};
  },
  answer:`<p>Lyset fra lynet kommer med en gang. Lyden bruker omtrent 3&nbsp;sekunder på hver kilometer, fordi 3&nbsp;s · 340&nbsp;m/s = 1020&nbsp;m.</p><p>Tell sekundene mellom lyn og torden, og del på tre. Da vet du omtrent hvor mange kilometer det er til tordenværet.</p>`
};

// ---------- Find the fish by echo ----------
const sonar={
  id:'bw-sonar',type:'reaction',level:'Utfordring',
  prompt:'Et ekkolodd sender en lyd ned i havet og venter på ekkoet. Lyden går 1500&nbsp;m/s i vann.',
  reaction:workHtml({
    goals:['Send lyden, og senk kroken ned til fiskestimen.','Fisken har flyttet seg. Finn den igjen.','Båten kommer over dypere vann. Hva skjer med ekkoet fra bunnen?'],
    controls:'<button type="button" class="tk-check" data-run>Send lyden</button>'+range('hook','Dybden til kroken',{min:0,max:300,step:5,value:0})
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),go=card.querySelector('[data-run]'),depths=pick([[150,90],[120,210],[90,180],[180,120]]),top=320;let hook=0,line=0,ping=-1,echo=0,seen=0,found=0,time=0,caught=0;
    const knob=inputs(card,(name,value)=>{hook=value;caught=0;knob.setAttribute('aria-valuetext',`${hook} meter`);run.say('');stage.wake();}).hook;
    const depth=()=>depths[Math.min(1,run.at)],slow=9;
    function test() {
      if (run.at>1) return;
      const d=depth(),t=numberText(2*d/1500,2);
      if (!echo) return run.say('Send lyden først, så vet du hvor du skal lete.',false);
      if (Math.abs(hook-d)<=6) {
        seen=1;caught=1;found=d;run.reach(`Napp! Lyden gikk ${numberText(2*d)}&nbsp;m på ${t}&nbsp;s. Halvparten er ${d}&nbsp;m.`);knob.disabled=true;go.disabled=true;
        setTimeout(()=>{if (!card.isConnected) return;seen=caught=echo=0;ping=-1;hook=0;knob.value=0;if (run.at===1) {knob.disabled=false;go.disabled=false;} else {go.hidden=true;run.choose(['Det kommer tidligere','Det kommer senere','Det kommer samtidig'],1,()=>run.reach('Lyden får lengre vei ned og opp. Slik lages kart over havbunnen.'),'Lyden må helt ned til bunnen og opp igjen.');}stage.wake();},2600);
      } else run.say(Math.abs(hook-2*d)<16?'Så langt gikk lyden til sammen, både ned og opp.':hook<d?`Kroken er for høyt. Hvor langt går lyden på ${t}&nbsp;s?`:'Kroken er for dypt. Husk at lyden går begge veier.',false);
    }
    knob.addEventListener('change',test);
    go.addEventListener('click',()=>{if (ping>=0) return;ping=0;echo=0;go.disabled=true;run.say('');stage.wake();});
    const place=()=>{const {width:w,height:h}=stage,s=Math.min(w/610,h/380);return {w,h,s,y:h*.2,k:(h*.8-4)/top,x:w*.5};};
    const stage=scene(card,{
      grabs:(x,y)=>{const p=place();return Math.abs(x-p.x-62*p.s)<44&&Math.abs(y-p.y-line*p.k)<44;},hover(x,y){return this.grabs(x,y)?'ns-resize':'';},
      down(x,y){if (run.at>1||knob.disabled||!this.grabs(x,y)) return false;},move(x,y){const p=place();hook=clamp(Math.round((y-p.y)/p.k/5)*5,0,300);knob.value=hook;caught=0;run.say('');},up:test,
      step(dt) {
        time+=dt;line+=(hook-line)*Math.min(1,dt*(stage.reduced?99:7));
        if (ping>=0) {ping+=dt/slow;const total=2*depth()/1500;if (ping>=total) {echo=total;ping=-1;go.disabled=false;run.say(`Ekkoet kom tilbake etter ${numberText(total,2)} s.`);stage.describe(`En fiskebåt med ekkolodd. Ekkoet kom tilbake etter ${numberText(total,2)} sekunder.`);}}
      },
      draw(c,w,h) {
        const {s,y,k,x}=place(),sky=c.createLinearGradient(0,0,0,y);sky.addColorStop(0,'#7cc0dc');sky.addColorStop(1,'#e8f3ef');c.fillStyle=sky;c.fillRect(0,0,w,y+8);
        const sea=c.createLinearGradient(0,y,0,h);sea.addColorStop(0,'#2b8fb0');sea.addColorStop(.22,'#125a7c');sea.addColorStop(.55,'#092f4a');sea.addColorStop(1,'#04172a');c.fillStyle=sea;c.beginPath();c.moveTo(0,h);for (let q=0;q<=w+6;q+=6) c.lineTo(q,y+Math.sin(q*.035+time*1.4)*2.4);c.lineTo(w,h);c.fill();
        // Depth scale.
        c.strokeStyle='#cfe5ef';c.lineWidth=2;c.beginPath();c.moveTo(16,y);c.lineTo(16,h-6);c.stroke();for (let d=0;d<=300;d+=10) {const l=d%50?5:11;c.beginPath();c.moveTo(16,y+d*k);c.lineTo(16+l,y+d*k);c.stroke();if (d%50===0) label(c,d?d+(d===300?' m':''):'0',32,y+d*k+(d?0:7),{size:13.5,align:'left',color:'#dcedf5'});}
        // The boat.
        const bob=Math.sin(time*1.4)*1.8;c.save();c.translate(x,y+bob);c.scale(s,s);c.fillStyle='#fff';c.fillRect(-42,-39,38,27);c.fillStyle='#29516b';c.fillRect(-36,-34,11,10);c.fillRect(-20,-34,11,10);c.strokeStyle='#41535f';c.lineWidth=3.4;c.beginPath();c.moveTo(18,-12);c.lineTo(18,-46);c.lineTo(62,-30);c.stroke();c.fillStyle='#c33b30';c.beginPath();c.moveTo(-60,-13);c.lineTo(69,-13);c.quadraticCurveTo(62,9,46,13);c.lineTo(-46,13);c.quadraticCurveTo(-58,6,-60,-13);c.fill();c.fillStyle='#fff';c.fillRect(-59,-13,127,4);c.restore();
        // For the last question the sea floor slopes down in the direction the boat goes.
        if (run.at>1&&!seen) {
          const bed=q=>y+lerp(95,285,smooth(.1,.95,q/w))*k,sand=c.createLinearGradient(0,y,0,h);sand.addColorStop(0,'#c0a070');sand.addColorStop(1,'#4d4233');c.fillStyle=sand;c.beginPath();c.moveTo(0,h);for (let q=0;q<=w+6;q+=6) c.lineTo(q,bed(q));c.lineTo(w+6,h);c.fill();
          c.lineCap=c.lineJoin='round';for (const [q,color] of [[x,'#ffe278'],[w*.86,'#ffe27890']]) {c.strokeStyle=color;c.lineWidth=3;c.setLineDash([7,8]);c.lineDashOffset=stage.reduced?0:-time*26;c.beginPath();c.moveTo(q,y+17*s);c.lineTo(q,bed(q)-4);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(q-7*s,bed(q)-13*s);c.lineTo(q,bed(q)-4);c.lineTo(q+7*s,bed(q)-13*s);c.stroke();}
          c.strokeStyle='#fff';c.lineWidth=4*s;c.beginPath();c.moveTo(x+92*s,y-22*s);c.lineTo(x+140*s,y-22*s);c.moveTo(x+128*s,y-33*s);c.lineTo(x+140*s,y-22*s);c.lineTo(x+128*s,y-11*s);c.stroke();
        }
        // Fish, hidden in the dark until the hook is there.
        const d=depth(),fy=y+found*k;if (seen) {glow(c,x+20*s,fy,120*s,'#8fd8ff',.5);for (let i=0;i<11;i++) {const fx=x+((i%4)*31-52+Math.floor(i/4)*13)*s+Math.sin(time*2+i)*3,yy=fy+(Math.floor(i/4)*15-15)*s;c.fillStyle='#d8ecf5';c.beginPath();c.ellipse(fx,yy,11*s,4.6*s,0,0,tau);c.fill();c.beginPath();c.moveTo(fx-9*s,yy);c.lineTo(fx-17*s,yy-5*s);c.lineTo(fx-17*s,yy+5*s);c.fill();c.fillStyle='#0b2433';c.beginPath();c.arc(fx+6*s,yy-1*s,1.3*s,0,tau);c.fill();}}
        if (run.at<2||seen) {const lx=x+62*s,ly=y+line*k+(caught?Math.sin(time*22)*2.5:0);c.strokeStyle='#e9f2f5';c.lineWidth=1.8;c.beginPath();c.moveTo(lx,y-30*s+bob);c.lineTo(lx,ly-7*s);c.stroke();c.strokeStyle='#ffd23c';c.lineWidth=4*s;c.lineCap='round';c.beginPath();c.moveTo(lx,ly-9*s);c.lineTo(lx,ly+4*s);c.arc(lx-6*s,ly+4*s,6*s,0,Math.PI*.95);c.stroke();label(c,Math.round(line)+' m',lx+13*s,ly,{size:16,align:'left',weight:750});}
        // The sound fades into the dark, so the fish does not give itself away.
        if (ping>=0) {const down=ping*1500,back=2*d-down,at=down<=d?down:back;c.lineWidth=3.4;c.lineCap='round';for (let i=0;i<3;i++) {const q=at+(down<=d?-i:i)*7;if (q<0||q>top) continue;const fade=clamp(1-(q-26)/34);if (fade<=0) continue;c.strokeStyle=`rgba(255,226,120,${(fade*(1-i*.27)).toFixed(2)})`;c.beginPath();c.arc(x,y+q*k-48*s,48*s,Math.PI/2-.52,Math.PI/2+.52);c.stroke();}}
        const show=ping>=0?ping:echo;if (ping>=0||echo) {c.fillStyle='#050f1cdd';c.beginPath();c.roundRect(w-128,y+16,116,54,10);c.fill();label(c,numberText(show,2)+' s',w-70,y+36,{size:22,weight:780,color:echo?'#ffe08a':'#fff'});label(c,'vist sakte',w-70,y+58,{size:12.5,color:'#b9cbd6'});}
      }
    });
    stage.describe('En fiskebåt med ekkolodd. En krok henger ned fra båten. Fisken er skjult i det mørke vannet.');return ()=>stage.dispose();
  },
  answer:'<p>Lyden må først ned til fisken og så opp igjen. Strekningen lyden går, er bølgefarten ganger tida. Dybden er <strong>halvparten</strong>.</p><p>Kommer ekkoet etter 0,20&nbsp;s, har lyden gått 1500&nbsp;m/s · 0,20&nbsp;s = 300&nbsp;m. Da er fisken 150&nbsp;m nede.</p>'
};

// ---------- Standing waves ----------
// A string of two metres where waves travel at 40 m/s: 10 Hz for one bow, 20 Hz for two, and so on.
export const bows=(hz,n)=>1/Math.sqrt(1+((hz-10*n)/.9)**2);
const standing={
  id:'bw-streng',type:'reaction',level:'Utfordring',
  prompt:'En motor rister den ene enden av en strikk på 2&nbsp;m. Endre frekvensen, og se når strikken svinger kraftig.',
  reaction:workHtml({
    goals:['Få strikken til å svinge i <strong>én</strong> stor bue.','Få den til å svinge i <strong>to</strong> buer.','Regn ut hvilken frekvens som gir <strong>fire</strong> buer, og prøv.','Hvor lang er bølgelengden når strikken på 2&nbsp;m har fire buer?'],
    controls:range('hz','Frekvens',{min:4,max:55,step:.5,value:6})
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,4),wants=[1,2,4];let hz=6,level=[0,0,0,0,0],held=0,phase=0,found=[];
    const knob=inputs(card,(name,value)=>{hz=value;held=0;run.say('');aria();stage.wake();}).hz;
    const aria=()=>{knob.setAttribute('aria-valuetext',`${numberText(hz,hz%1?1:0)} hertz`);const n=Math.round(hz/10),on=n&&bows(hz,n)>.75;stage.describe(`En strikk mellom en motor og en stolpe. ${on?`Strikken svinger kraftig i ${n} ${n===1?'bue':'buer'}.`:'Strikken skjelver bare litt.'}`);};
    const stage=scene(card,{
      step(dt) {
        phase+=dt*(5+hz*.34);level=level.map((v,i)=>v+(bows(hz,i+1)-v)*Math.min(1,dt*(stage.reduced?99:4)));
        const want=wants[run.at];if (!want) return;held=Math.abs(hz-10*want)<=.51?held+dt:0;if (held<1.2) return;held=0;found.push(want);
        if (run.at<2) run.reach(want===1?'Ved 10&nbsp;Hz kommer bølgene tilbake akkurat i takt med motoren.':'20&nbsp;Hz er dobbelt så mye som for én bue.');
        else {run.reach('Fire buer trenger 4 · 10&nbsp;Hz = 40&nbsp;Hz.');knob.disabled=true;run.choose(['0,5 m','1 m','2 m'],1,()=>run.reach('To buer er én hel bølge, én opp og én ned. Fire buer er to bølger, så hver er 1&nbsp;m.'),i=>i?'Så lang er hele strikken. Hvor mange hele bølger er det plass til?':'Så lang er én bue. Hvor mange buer er det i en hel bølge?');}
      },
      draw(c,w,h) {
        backdrop(c,w,h,'#2a4a6b');const s=Math.min(w/610,h/380),x0=w*.15,x1=w*.9,y=h*.47,A=h*.3,shape=(u,t)=>level.reduce((sum,v,i)=>sum+v*v*Math.sin((i+1)*Math.PI*u)*A*(1-.11*i),0)*t+Math.sin(u*hz*.31-phase*1.3)*3*(1-Math.max(...level));
        c.strokeStyle='#ffffff30';c.lineWidth=1.6;c.setLineDash([5,7]);c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();c.setLineDash([]);
        // The eye sees the string as a blurred shape. A few still pictures give the same impression.
        for (let i=0;i<9;i++) {const t=Math.cos(i/8*Math.PI);c.strokeStyle=`rgba(125,226,255,${.1+.2*Math.abs(t)**3})`;c.lineWidth=3;c.beginPath();for (let u=0;u<=1.001;u+=.01) c[u?'lineTo':'moveTo'](x0+u*(x1-x0),y-shape(u,t));c.stroke();}
        c.strokeStyle='#eafcff';c.lineWidth=4*s;c.lineCap='round';c.beginPath();for (let u=0;u<=1.001;u+=.01) c[u?'lineTo':'moveTo'](x0+u*(x1-x0),y-shape(u,stage.reduced?.9:Math.cos(phase)));c.stroke();
        // Motor and post.
        const jolt=Math.sin(phase*1.6)*3*s;c.fillStyle='#54697a';c.beginPath();c.roundRect(x0-66*s,y-30*s,54*s,82*s,8*s);c.fill();c.fillStyle='#ffd23c';c.beginPath();c.arc(x0-39*s,y+4*s,14*s,0,tau);c.fill();c.fillStyle='#8a6a00';c.beginPath();c.arc(x0-39*s+Math.cos(phase*1.6)*8*s,y+4*s+Math.sin(phase*1.6)*8*s,3.6*s,0,tau);c.fill();c.fillStyle='#dfe8ee';c.beginPath();c.roundRect(x0-13*s,y-6*s+jolt*.4,15*s,12*s,3);c.fill();c.fillStyle='#54697a';c.fillRect(x0-74*s,y+52*s,70*s,9*s);
        c.fillStyle='#7a8d9b';c.fillRect(x1,y-46*s,11*s,h);c.fillStyle='#dfe8ee';c.beginPath();c.arc(x1+4*s,y,6.5*s,0,tau);c.fill();
        label(c,numberText(hz,hz%1?1:0)+' Hz',14,24,{size:21,align:'left',weight:750});span(c,x0,h*.89,x1,h*.89,'#0b5e8f');label(c,'2 m',(x0+x1)/2,h*.89-17,{size:15});
        found.forEach((n,i)=>{const bx=w-106,by=15+i*29;c.fillStyle='#0b2433cc';c.beginPath();c.roundRect(bx,by,94,25,7);c.fill();c.strokeStyle='#7de2ff';c.lineWidth=2;for (const d of [-1,1]) {c.beginPath();for (let u=0;u<=1.01;u+=.04) c[u?'lineTo':'moveTo'](bx+7+u*32,by+12.5+d*Math.sin(n*Math.PI*u)*6);c.stroke();}label(c,n*10+' Hz',bx+68,by+13,{size:13.5});});
      }
    });
    aria();return ()=>stage.dispose();
  },
  answer:'<p>Bølgene fra motoren blir kastet tilbake i den andre enden. Ved noen frekvenser passer bølgene akkurat på strikken. Da får vi en <strong>stående bølge</strong>. Noen steder svinger strikken kraftig, og mellom buene står den helt stille.</p><p>Med én bue er det plass til en halv bølgelengde på strikken. Med fire buer er det plass til to hele. Da er bølgelengden 2&nbsp;m : 2 = <strong>1&nbsp;m</strong>.</p>'
};

export const soundTasks=[matchSounds,race,tubes,thunder,sonar,standing];
