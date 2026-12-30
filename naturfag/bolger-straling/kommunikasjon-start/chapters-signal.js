import {label,clamp,lerp,glow} from '../nucleon-engine.js?v=20261230-bf1';
import {num,slider} from '../bolger-start/wave-kit.js?v=20261230-bf1';
import {tau,byteOf,letterOf,carrier,drawWave,phone,mast,rings,router,hills} from './radio-kit.js?v=20261230-bf1';
import {makeNoise,receive,majority,gain} from './noise.js?v=20261230-bf1';
import {Heat,strength,barsOf,speedOf,fit,drawHouse} from './house.js?v=20261230-bf1';

// ---------- When the noise takes over ----------
const message='OK',sent=message.split('').map(byteOf).join('');
export const noises=[50,29,24].map(seed=>makeNoise(16,seed)),far=8;
const textOf=bits=>letterOf(bits.slice(0,8))+letterOf(bits.slice(8));
export const noiseChapter={id:'stoy',nav:'Støy',title:'Når støyen tar over',mount(ctx) {
  const {stage}=ctx,shape=carrier(sent),wide=1.6;let km=1,shownKm=1,step=0,task,rows=[],turn=0,gone=false,held=0;
  ctx.describe('En mobilmast sender OK til en mobil. Under landskapet ser du signalet som mobilen tar imot, og bitene den leser.');
  ctx.say('<p>Masta sender «OK» til mobilen. Mobilen leser bitene og viser bokstavene.</p>');
  ctx.controls(slider('km','Avstand til masta',{min:0,max:1000,value:0})).querySelector('input').addEventListener('input',event=>{km=10**(event.target.value/1000);event.target.setAttribute('aria-valuetext',num(km,1)+' kilometer');held=0;stage.wake();});
  task=ctx.task('Gå bort fra masta til mobilen leser feil.');
  const read=(i=0,d=km)=>receive(sent,noises[i],gain(d));
  function lost(){
    step=1;task.complete(`Her leser mobilen feil.`);
    task=ctx.task('Hva har skjedd med signalet?',{slot:'extra',choices:['Signalet er blitt svakere, og støyen er like sterk som før','Støyen er blitt sterkere, og signalet er like sterkt som før','Masta sender feil bokstaver'],correct:0,wrong:'Gå fram og tilbake, og se på bølgen. Hva forandrer seg?',onRight(){
      step=2;km=far;ctx.clear('extra','task');ctx.say('<p>Uregelmessige bølger fra andre sendere, lyn og elektronikk kalles <strong>støy</strong>. Mobilen lager også litt støy selv, fordi den er varm.</p><p>Du er 8&nbsp;km fra masta, og «OK» kommer fram som «NJ».</p>');
      ctx.controls('<button type="button" id="k2-again">Send en gang til</button>').firstElementChild.addEventListener('click',event=>{step=3;if (rows.length<3) rows.push(0);if (rows.length===3) {event.target.hidden=true;setTimeout(()=>{if (gone) return;task.complete('For hver bit bestemmer flertallet. Da blir det «OK» igjen.');ask();},stage.reduced?80:1100);}stage.wake();});
      rows=[1];task=ctx.task('Få meldingen fram uten å gå nærmere.');stage.wake();}});
  }
  const ask=()=>ctx.task('Hva kostet det å få fram riktig melding?',{slot:'extra',choices:['Det tok tre ganger så lang tid','Bølgen gikk saktere','Meldingen ble kortere'],correct:0,wrong:'Hvor mange ganger måtte masta sende den samme meldingen?',onRight(){ctx.clear('text');ctx.explain('<p>Derfor går nettet tregt når dekningen er dårlig. Sender og mottaker bruker ekstra biter og nye forsøk for å rette feil.</p><p>Mobilen sender også med større styrke. Det bruker mer av batteriet.</p>');ctx.finish();}});
  return {
    leave(){gone=true;},
    step(dt){shownKm+=(km-shownKm)*Math.min(1,dt*(stage.reduced?99:7));rows=rows.map(v=>Math.min(1,v+dt*(stage.reduced?20:1.300)));if (step===0) {held=read()!==sent?held+dt:0;if (held>(stage.reduced?.1:.5)) lost();}},
    draw(c,w,h) {
      const ground=h*.3,s=Math.min(w/690,h/560),time=stage.reduced?.4:stage.time;hills(c,w,ground,h*.7);c.fillStyle='#5da35a';c.fillRect(0,ground,w,h);const mx=w*.09,place=d=>lerp(w*.24,w*.92,Math.log10(d)),px=place(shownKm);
      mast(c,mx,ground+7*s,.92*s,{color:'#f3f7f9',dark:'#5d7586'});const top=[mx+16*s,ground-118*s];rings(c,top[0],top[1],time,{reach:Math.max(70*s,px-mx),gap:30*s,start:16*s,speed:70*s,from:-.28,to:.52,color:'#e05a1f',width:3*s,strength:clamp(1.15-Math.log10(shownKm)*.72,.3,1)});
      phone(c,px,ground-34*s,.95*s,{text:''});label(c,`${num(shownKm,shownKm<9.950?1:0)} km`,px,ground+17*s,{size:clamp(15*s,12.500,17)});
      // The strip below shows what the phone receives.
      const y0=h*.375;c.fillStyle='#0b1830';c.fillRect(0,y0,w,h-y0);const x=w*.035,W=w*.93,f=W/16,many=rows.length>1||step===3,count=many?rows.length:1,area=h*(many?.4:.36),each=area/Math.max(count,many?3:1),amp=Math.min(each*.42,h*.15),size=gain(shownKm),fs=clamp(f*.52,11.500,19),bitH=fs*1.45;
      const strip=(y,i,alpha=1)=>{c.save();c.globalAlpha=alpha;for (let k=0;k<16;k++) {c.fillStyle=k%2?'#ffffff0a':'#ffffff14';c.fillRect(x+k*f,y-each*.46,f,each*.92);}const n=noises[i];drawWave(c,x,y,W,amp,16,u=>clamp(shape(u)*size+n(u),-1.150,1.150),{width:w<480?1.500:2,color:'#ffe08a',step:1});c.restore();};
      const bitsRow=(y,bits,alpha=1)=>{c.save();c.globalAlpha=alpha;c.textAlign='center';c.textBaseline='middle';for (let k=0;k<16;k++) {const ok=bits[k]===sent[k];c.fillStyle=ok?'#ffffff1c':'#d8432f';c.beginPath();c.roundRect(x+k*f+1.500,y-bitH/2,f-3,bitH,4);c.fill();c.fillStyle='#fff';c.font=`700 ${fs}px system-ui`;c.fillText(bits[k],x+(k+.5)*f,y+1);}c.restore();};
      const letters=(y,bits,size,alpha=1)=>{c.save();c.globalAlpha=alpha;[...textOf(bits)].forEach((t,i)=>{const ok=t===message[i],bx=x+(i+.5)*8*f;c.fillStyle=ok?'#2f9c6c':'#d8432f';c.beginPath();c.roundRect(bx-size*.8,y-size*.72,size*1.600,size*1.440,7);c.fill();c.fillStyle='#fff';c.font=`780 ${size}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,bx,y+1);});c.restore();};
      const y1=y0+h*.035;
      if (!many) {const bits=read(0,shownKm);strip(y1+each*.5,0);bitsRow(y1+each+bitH*.8,bits);letters(y1+each+bitH*1.700+h*.06,bits,clamp(h*.065,24,40));}
      else {const h1=(h-y1-h*.15)/3,small=h1*.52;const got=[0,1,2].map(i=>read(i,shownKm));rows.forEach((v,i)=>{const y=y1+i*h1;c.save();c.globalAlpha=v;for (let k=0;k<16;k++) {c.fillStyle=k%2?'#ffffff0a':'#ffffff14';c.fillRect(x+k*f,y,f,small);}drawWave(c,x,y+small/2,W,small*.44,16,u=>clamp(shape(u)*size*1.900+noises[i](u)*1.900,-1.100,1.100),{width:1.500,color:'#ffe08a',step:1});c.restore();bitsRow(y+small+bitH*.68,got[i],v);});
        if (rows.length===3&&rows[2]>=1) {const best=majority(got),y=h-h*.075;label(c,'flertallet',x,y-h*.062,{size:clamp(14*s,12,16),align:'left'});bitsRow(y-h*.012,best);const z=clamp(h*.036,14,20);[...textOf(best)].forEach((t,i)=>label(c,t,x+(i+.5)*8*f,y+h*.038,{size:z*1.250,weight:800,color:'#8ff0bd'}));}}
    }
  };
}};

// ---------- Where should the router stand? ----------
export const home={w:12,h:8.6,
  walls:[[0,0,12,0,'ytter'],[12,0,12,8.6,'ytter'],[12,8.6,0,8.6,'ytter'],[0,8.6,0,0,'ytter'],[7.3,0,7.3,1.4,'lett'],[7.3,2.8,7.3,4.8,'lett'],[0,4.8,2.6,4.8,'lett'],[3.6,4.8,4.6,4.8,'lett'],[8.4,4.8,12,4.8,'lett'],[4.6,5.6,7,5.6,'mur'],[4.6,5.6,4.6,8.6,'mur'],[7,5.6,7,6.6,'mur'],[7,7.5,7,8.6,'mur'],[4.6,4.8,4.6,5.6,'lett']],
  rooms:[['stue',3.1,.55],['kjøkken',9.7,1.18],['soverom',1.7,5.3],['bad',5.8,6.05],['gutterom',9.8,5.3]],
  furniture:[['matte',2.2,2],['sofa',2.2,3.4],['benk',8.6,.2],['bord',8.7,2.9],['seng',.25,5.900],['bad',5,6.700],['seng',10.3,6.2],['pult',7.7,7.2]],
  devices:[{kind:'tv',name:'TV-en',at:[1,1.700]},{kind:'pc',name:'pc-en',at:[11,3.900]},{kind:'mobil',name:'mobilen',at:[2.900,7.700]},{kind:'spill',name:'spillkonsollen',at:[9.300,6.700]}]};
export const houseChapter={id:'hus',nav:'Huset',title:'Hvor skal ruteren stå?',mount(ctx) {
  const {stage}=ctx,heat=new Heat(home);let at=[.7,8],band=2.4,step=0,task,drag=null,held=0,view=null,moved=false;
  stage.canvas.dataset.grab='';ctx.describe('Et hus sett ovenfra med stue, kjøkken, soverom, bad og gutterom. Grønt gulv betyr sterkt signal. Bruk piltastene for å flytte ruteren.');
  ctx.say('<p>Ruteren sender radiobølger i alle retninger. Grønt gulv har sterkt signal, og grått har nesten ikke noe.</p>');
  const signals=()=>home.devices.map(d=>barsOf(strength(home,at,d.at,band)));
  task=ctx.task('Dra ruteren til et sted der alle fire får minst tre streker.');
  const move=p=>{at=[clamp(p[0],.4,home.w-.4),clamp(p[1],.4,home.h-.4)];moved=true;held=0;stage.wake();};
  function placed(){
    step=1;task.complete('Midt i huset er det kort vei til alle rommene.');
    ctx.say('<p>Mange rutere sender på to frekvenser. Bytt mellom dem, og se på gulvet og på farten til TV-en.</p>');
    ctx.controls(`<div class="k2-row" role="group" aria-label="Frekvens">${[2.4,5].map(b=>`<button type="button" class="secondary" data-band="${b}" aria-pressed="${b===band}">${num(b,b===5?0:1)} GHz</button>`).join('')}</div>`).addEventListener('click',event=>{const b=event.target.closest('[data-band]');if (!b) return;band=+b.dataset.band;for (const q of b.parentElement.children) q.setAttribute('aria-pressed',q===b);stage.wake();});
    ctx.clear('task');task=ctx.task('Hva er riktig om 5 GHz?',{choices:['Høyere fart nær ruteren, men veggene stopper mer','Lavere fart, men signalet når lenger','Veggene betyr ingenting'],correct:0,wrong:'Bytt til 5 GHz. Se på gulvet i gutterommet og på farten til TV-en.',onRight(){step=2;ctx.explain('<p>Vegger tar opp noe av energien i bølgene. En lett vegg av gips tar lite. Badet har murvegger, og de tar mye.</p><p>5&nbsp;GHz har plass til mer data, men bølgene kommer dårligere gjennom veggene. Ruteren bør stå fritt og midt i huset, ikke i et skap.</p>');ctx.finish();}});
  }
  const hit=(x,y)=>{if (!view) return false;const [px,py]=view.to(at);return Math.hypot(px-x,py-y)<46;};
  return {
    pointer:{down(x,y){if (hit(x,y)) {const [px,py]=view.to(at);drag=[px-x,py-y];}},move(x,y){if (drag) move(view.from(x+drag[0],y+drag[1]));},up(){drag=null;},cancel(){drag=null;}},
    key(event){const d={ArrowLeft:[-.4,0],ArrowRight:[.4,0],ArrowUp:[0,-.4],ArrowDown:[0,.4]}[event.key];if (!d) return false;move([at[0]+d[0],at[1]+d[1]]);return true;},
    step(dt){if (step||drag) return;held=signals().every(n=>n>2)?held+dt:0;if (held>(stage.reduced?.1:.5)) placed();},
    draw(c,w,h) {
      c.fillStyle='#132532';c.fillRect(0,0,w,h);view=fit(home,w,h,Math.min(w,h)*.045);const n=signals(),time=stage.reduced?.4:stage.time;drawHouse(c,home,view,heat.paint([{at,band}]),n,{label});const [x,y]=view.to(at),s=clamp(view.k/44,.72,1.250);
      rings(c,x,y-10*s,time,{reach:78*s,gap:22*s,start:18*s,speed:34*s,from:0,to:tau,color:'#ffffff',width:2.200*s,strength:.75});c.fillStyle='#ffffffe6';c.beginPath();c.arc(x,y-6*s,27*s,0,tau);c.fill();c.strokeStyle='#16202b';c.lineWidth=2*s;c.stroke();router(c,x,y,.92*s);
      if (!moved) {c.fillStyle='#16202b';for (const [dx,dy,a] of [[40,-6,0],[0,-46,-Math.PI/2]]) {c.save();c.translate(x+dx*s,y+dy*s);c.rotate(a);c.beginPath();c.moveTo(9*s,0);c.lineTo(-4*s,-8*s);c.lineTo(-4*s,8*s);c.fill();c.restore();}}
      if (step) {const tv=home.devices[0],[tx,ty]=view.to(tv.at),fart=speedOf(strength(home,at,tv.at,band),band),fs=clamp(15*s,12.500,17),bw=fs*7,bh=fs*1.700;c.fillStyle='#16202be6';c.beginPath();c.roundRect(tx-29*s,ty+28*s,bw,bh,7);c.fill();c.fillStyle='#fff';c.font=`720 ${fs}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(`${fart} Mbit/s`,tx-29*s+bw/2,ty+28*s+bh/2+1);}
    }
  };
}};
