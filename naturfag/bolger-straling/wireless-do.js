// Exercises about wireless communication where the learner changes something and sees what happens.
import {glow,label,clamp,lerp,smooth,easeInOut,seeded} from './nucleon-engine.js?v=20261230-bf1';
import {tau,workHtml,range,goalRunner,scene,inputs,numberText,tones,glide} from './phenomena-kit.js?v=20261230-bf1';
import {drawEarth,makeSky,paintSky} from './universet-start/star-kit.js?v=20261230-bf1';
import {byteOf,letterOf,phone,mast,rings,router,bars,hills} from './kommunikasjon-start/radio-kit.js?v=20261230-bf1';
import {Heat,strength,barsOf,fit,drawHouse} from './kommunikasjon-start/house.js?v=20261230-bf1';

// ---------- Three stations in the same air ----------
const stations=[{name:'Radio Fjord',mhz:91.2,color:'#ffcf5c',beat:.42,wave:'triangle',notes:[262,330,392,523,392,330]},{name:'Radio Fjell',mhz:94.8,color:'#7fd6ff',beat:.2,wave:'square',notes:[110,110,165,110,196,165,147,131]},{name:'Radio Skog',mhz:98.6,color:'#a6ec8c',beat:.62,wave:'sine',notes:[440,392,349,294,330,392]}];
const near=(mhz,at)=>Math.exp(-(((mhz-at)/.26)**2));
const channel={
  id:'ko-kanal',type:'reaction',level:'Bruk',
  prompt:'Tre radiostasjoner sender samtidig. Alle bølgene når antenna på radioen.',
  reaction:workHtml({goals:['Finn de tre stasjonene.','Hvordan klarer radioen å skille dem?','En ny stasjon begynner å sende på 94,8 MHz. Hva hører du der?'],controls:`<div class="un-tune">${range('dial','Frekvens',{min:880,max:1020,value:888})}<button type="button" class="secondary" data-sound></button></div>`}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),found=new Set();let mhz=88.8,held=0,extra=0,noise=0;
    const knob=inputs(card,(name,value)=>{mhz=value/10;held=0;knob.dial.setAttribute('aria-valuetext',numberText(mhz,1)+' MHz');stage.wake();});
    const sound=tones(card.querySelector('[data-sound]'),card.querySelector('canvas'),audio=>{
      const voices=stations.map(s=>{const o=audio.createOscillator(),g=audio.createGain();o.type=s.wave;g.gain.value=0;o.connect(g).connect(audio.destination);o.start();return {o,g};}),buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),d=buffer.getChannelData(0);for (let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
      const hiss=audio.createBufferSource(),g=audio.createGain(),talk=audio.createOscillator(),tg=audio.createGain();hiss.buffer=buffer;hiss.loop=true;g.gain.value=0;hiss.connect(g).connect(audio.destination);hiss.start();talk.type='sawtooth';tg.gain.value=0;talk.connect(tg).connect(audio.destination);talk.start();return {voices,g,talk,tg};
    },{on:'Hør radioen',off:'Slå av lyd'});
    sound.update=({voices,g,talk,tg},audio)=>{let best=0;stations.forEach((s,i)=>{const k=near(mhz,s.mhz),t=audio.currentTime/s.beat,n=Math.floor(t);best=Math.max(best,k);voices[i].o.frequency.setTargetAtTime(s.notes[n%s.notes.length],audio.currentTime,.008);glide(voices[i].g.gain,k*(s.wave==='square'?.022:.06)*(1-.75*(t-n)),audio);});glide(g.gain,.03*(1-best)**2,audio);talk.frequency.setTargetAtTime(170+60*Math.sin(audio.currentTime*7)+45*Math.sin(audio.currentTime*17),audio.currentTime,.02);glide(tg.gain,extra*near(mhz,94.8)*.045*(Math.sin(audio.currentTime*21)>-.3?1:.1),audio);};
    // The melodies move on while the sound is playing, also when the picture rests.
    const beat=setInterval(()=>sound.refresh(),40);
    const stage=scene(card,{
      step(dt){noise+=dt;const i=stations.findIndex(s=>near(mhz,s.mhz)>.82);held=i>=0?held+dt:0;if (run.at===0&&held>.45&&!found.has(i)) {found.add(i);if (found.size<3) run.say(`${stations[i].name} sender på ${numberText(stations[i].mhz,1)} MHz.`,true);else {run.reach('Du har funnet alle tre.');run.choose(['Hver stasjon har sin egen frekvens','Stasjonene sender etter tur','Hver stasjon har sin egen styrke'],0,()=>{run.reach('Radioen slipper bare gjennom bølger med frekvensen du har stilt inn.');extra=1;run.choose(['Begge stasjonene på en gang','Bare den nye','Bare Radio Fjell'],0,()=>run.reach('Radioen kan ikke skille to sendere på samme frekvens. Derfor må alle ha tillatelse til å bruke sin.'),'Still inn 94,8 MHz og se på skjermen til radioen.');},'Hva forandret du for å bytte stasjon?');}}},
      draw(c,w,h) {
        const s=Math.min(w/640,h/390),ground=h*.5,time=stage.reduced?.4:stage.time;hills(c,w,ground,h*.8,{sky:['#4aa3d2','#d8f0ee']});c.fillStyle='#4f8f52';c.fillRect(0,ground,w,h*.06);
        stations.forEach((st,i)=>{const x=w*(.17+i*.33);rings(c,x,ground-84*s,time*(1+i*.25),{reach:86*s,gap:(26-i*6)*s,start:14*s,speed:46*s,from:.35,to:Math.PI-.35,color:st.color,width:3*s});mast(c,x,ground+4*s,.66*s,{color:'#f3f7f9',dark:'#5d7586'});label(c,st.name,x,ground-112*s,{size:clamp(14*s,11.5,16)});if (found.has(i)) {c.fillStyle='#1f7a48';c.beginPath();c.arc(x+17*s,ground-60*s,9*s,0,tau);c.fill();c.strokeStyle='#fff';c.lineWidth=2.4*s;c.beginPath();c.moveTo(x+13*s,ground-60*s);c.lineTo(x+16*s,ground-57*s);c.lineTo(x+22*s,ground-64*s);c.stroke();}});
        if (extra) {const x=w*.67;mast(c,x,ground+4*s,.5*s,{color:'#ffd5cf',dark:'#a3574c'});rings(c,x,ground-66*s,time*1.25,{reach:70*s,gap:20*s,start:12*s,speed:46*s,from:.35,to:Math.PI-.35,color:'#ff8a7a',width:3*s});label(c,'ny',x,ground-84*s,{size:clamp(13*s,11.5,15)});}
        // The radio.
        c.fillStyle='#3a2a20';c.fillRect(0,h*.56,w,h*.44);const bx=w*.08,by=h*.61,bw=w*.84,bh=h*.34;c.fillStyle='#a8703f';c.beginPath();c.roundRect(bx,by,bw,bh,14*s);c.fill();c.strokeStyle='#6d4425';c.lineWidth=3*s;c.stroke();const X=bx+bw*.04,W=bw*.92,y1=by+bh*.12,h1=bh*.42;c.fillStyle='#0c1a22';c.beginPath();c.roundRect(X,y1,W,h1,7*s);c.fill();
        c.save();c.beginPath();c.rect(X,y1,W,h1);c.clip();const weights=stations.map(q=>near(mhz,q.mhz)),best=Math.max(...weights),i=weights.indexOf(best),mess=1-best+extra*near(mhz,94.8)*.9;
        c.strokeStyle=best>.5?stations[i].color:'#9fb1ba';c.lineWidth=2.2*s;c.beginPath();const slow=stage.reduced?0:Math.floor(noise*16);for (let k=0;k<=150;k++) {const u=k/150,r=Math.sin((k*12.9898+slow*78.233))*43758.5453,q=(r-Math.floor(r)-.5)*2;const v=best*.72*Math.sin(u*tau*(4+i*3)-time*4)*(.65+.35*Math.sin(u*tau*1.5-time*2))+extra*near(mhz,94.8)*.6*Math.sin(u*tau*13.7+time*5)+(1-best)*.62*q;c[k?'lineTo':'moveTo'](X+u*W,y1+h1/2-clamp(v,-1,1)*h1*.42);}c.stroke();c.restore();
        const dy=by+bh*.76,at=q=>X+(q-88)/14*W;c.strokeStyle='#ffe9c4';c.fillStyle='#ffe9c4';c.lineWidth=1.4;c.beginPath();for (let q=88;q<=102;q+=.5) {c.moveTo(at(q),dy);c.lineTo(at(q),dy-(q%2?5:9)*s);}c.stroke();for (let q=88;q<=102;q+=2) label(c,String(q),clamp(at(q),X+8*s,X+W-10*s),dy+13*s,{size:clamp(12*s,10.5,14),color:'#ffe9c4',halo:false});c.strokeStyle='#ff5a3c';c.lineWidth=3*s;c.beginPath();c.moveTo(at(mhz),dy-13*s);c.lineTo(at(mhz),dy+4*s);c.stroke();
        const text=mess<.35&&best>.6?stations[i].name:extra&&best>.6?'to stasjoner':'sus',fs=clamp(14*s,12,16);c.font=`720 ${fs}px system-ui`;const tw=c.measureText(text).width;c.fillStyle='#0c1a22d9';c.fillRect(X+6*s,y1+5*s,tw+10,fs+6);label(c,text,X+6*s+5,y1+5*s+fs/2+3,{size:fs,align:'left',halo:false,color:'#fff'});const mw=c.measureText(numberText(mhz,1)+' MHz').width;c.fillStyle='#0c1a22d9';c.fillRect(X+W-11*s-mw,y1+5*s,mw+8*s,fs+6);label(c,numberText(mhz,1)+' MHz',X+W-6*s,y1+5*s+fs/2+3,{size:fs,align:'right',color:'#ffe08a'});
      }
    });
    stage.describe('Tre radiomaster sender bølger. En radio viser signalet på en skjerm og har en skala fra 88 til 102 MHz.');
    return ()=>{clearInterval(beat);sound.dispose();stage.dispose();};
  },
  answer:'<p>Bølgene fra alle senderne treffer antenna samtidig. Radioen har en krets som bare svinger godt ved én frekvens, den du stiller inn.</p><p>Mobiler, Wi-Fi og Bluetooth bruker samme triks. Hver mobil får sin del av frekvensene, eller sin tur, slik at mange kan bruke den samme masta.</p>'
};

// ---------- One router and one repeater ----------
const cabin={w:14,h:8,
  walls:[[0,0,14,0,'ytter'],[14,0,14,8,'ytter'],[14,8,0,8,'ytter'],[0,8,0,0,'ytter'],[9.6,0,9.6,3,'mur'],[9.6,4.1,9.6,8,'mur'],[4.6,0,4.6,1.2,'lett'],[4.6,2.5,4.6,4.4,'lett'],[0,4.4,2.7,4.4,'lett'],[3.7,4.4,6.3,4.4,'lett'],[7.4,4.4,9.6,4.4,'lett'],[5.2,4.4,5.2,8,'lett']],
  rooms:[['stue',1.1,.55],['kjøkken',7.7,1.2],['soverom',1.1,4.95],['kontor',6.2,4.95],['hybel',13,.55]],
  furniture:[['sofa',1.5,3.2],['matte',1.5,1.2],['benk',5.6,.2],['bord',6.3,2.2],['seng',.3,5.6],['pult',5.7,7],['seng',12.2,5.6],['bad',10.1,.4]],
  devices:[{kind:'tv',at:[.95,1.8]},{kind:'mobil',at:[3.1,7]},{kind:'pc',at:[8.5,6.6]},{kind:'spill',at:[13,3.5]}]};
const home={
  id:'ko-ruter',type:'reaction',level:'Bruk',
  prompt:'Huset har en hybel bak en murvegg. Alle fire skal få minst tre streker.',
  reaction:workHtml({tall:true,goals:['Dra ruteren til TV-en, mobilen og pc-en har minst tre streker.','Sett forsterkeren slik at hybelen også får det.','Hvorfor kan ikke forsterkeren stå innerst i hybelen?']}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),heat=new Heat(cabin);let at=[[9,.75],[12.9,7.2]],grab=null,held=0,view=null,active=0,moved=false;
    // A repeater can only pass on what it hears itself.
    const lift=()=>Math.min(0,strength(cabin,at[0],at[1])+64)*1.3,senders=()=>run.at?[{at:at[0],band:2.4},{at:at[1],band:2.4,lift:lift()}]:[{at:at[0],band:2.4}];
    const signals=()=>cabin.devices.map(d=>barsOf(Math.max(...senders().map(q=>strength(cabin,q.at,d.at,2.4)+(q.lift??0)))));
    const hit=(x,y)=>view?(run.at?[1,0]:[0]).find(i=>{const [px,py]=view.to(at[i]);return Math.hypot(px-x,py-y)<34;}):undefined;
    const put=p=>{at[active]=[clamp(p[0],.4,cabin.w-.4),clamp(p[1],.4,cabin.h-.4)];held=0;moved=true;};
    const stage=scene(card,{
      grabs:(x,y)=>hit(x,y)!==undefined,hover:(x,y)=>hit(x,y)!==undefined?'grab':'',down(x,y){const i=hit(x,y);if (i===undefined||run.at===2) return false;if (run.at===1&&i===0) {active=0;} else active=i;const [px,py]=view.to(at[active]);grab=[px-x,py-y];},move(x,y){put(view.from(x+grab[0],y+grab[1]));},up(){grab=null;},nudge(dx,dy){if (run.at===2) return;put([at[active][0]+dx*.4,at[active][1]+dy*.4]);},
      step(dt){if (grab||run.at>1) return;const n=signals(),ok=run.at?n.every(q=>q>2):n.slice(0,3).every(q=>q>2);held=ok?held+dt:0;if (held<.5) return;held=0;if (!run.at) {run.reach('De tre har godt signal. Murveggen stopper mye av det som skal til hybelen.');active=1;moved=false;} else {run.reach('Forsterkeren står der den selv får godt signal, og sender det videre.');run.choose(['Der er signalet fra ruteren for svakt','Der er det for varmt','Da er den for nær spillkonsollen'],0,()=>run.reach('Forsterkeren må høre ruteren godt for å kunne sende signalet videre.'),'Se på gulvet i hybelen før forsterkeren kom. Hvor sterkt var signalet?');}},
      draw(c,w,h) {
        c.fillStyle='#132532';c.fillRect(0,0,w,h);view=fit(cabin,w,h,Math.min(w,h)*.05);const time=stage.reduced?.4:stage.time;drawHouse(c,cabin,view,heat.paint(senders()),signals(),{label});const s=clamp(view.k/44,.66,1.2);
        const box=(p,i)=>{const [x,y]=view.to(p);rings(c,x,y-6*s,time,{reach:66*s,gap:21*s,start:18*s,speed:32*s,from:0,to:tau,color:'#fff',width:2*s,strength:.7});c.fillStyle='#ffffffeb';c.beginPath();c.arc(x,y-5*s,25*s,0,tau);c.fill();c.strokeStyle=i?'#7a4bb0':'#16202b';c.lineWidth=2.2*s;c.stroke();if (i) {c.fillStyle='#7a4bb0';c.beginPath();c.roundRect(x-12*s,y-19*s,24*s,28*s,5*s);c.fill();bars(c,x-9*s,y+3*s,.66*s,barsOf(strength(cabin,at[0],p)),{on:'#fff',off:'#ffffff55'});} else router(c,x,y,.86*s);
          if (!moved&&i===active) {c.fillStyle='#16202b';for (const a of [0,-Math.PI/2,Math.PI,Math.PI/2]) {const px=x+Math.cos(a)*38*s,py=y-5*s+Math.sin(a)*38*s;if (px<8||px>w-8||py<8||py>h-8) continue;c.save();c.translate(px,py);c.rotate(a);c.beginPath();c.moveTo(8*s,0);c.lineTo(-3*s,-7*s);c.lineTo(-3*s,7*s);c.fill();c.restore();}}};
        box(at[0],0);if (run.at) box(at[1],1);
      }
    });
    stage.describe('Et hus sett ovenfra. Grønt gulv har sterkt signal og grått har svakt. Piltastene flytter ruteren, og senere forsterkeren.');
    return ()=>stage.dispose();
  },
  answer:'<p>Signalet blir svakere med avstanden, og hver vegg tar litt til. Mur og betong tar mye mer enn gips.</p><p>En forsterker tar imot signalet og sender det ut på nytt. Den bør stå omtrent midt mellom ruteren og stedet som mangler dekning.</p>'
};

// ---------- Masts and mountains ----------
const ridge=x=>.05+.36*Math.exp(-(((x-.37)/.085)**2))+.09*Math.exp(-(((x-.6)/.05)**2))+.47*Math.exp(-(((x-.79)/.062)**2))+.012*Math.sin(x*40);
const roofs=[{x:.09,name:'gården'},{x:.24,name:'huset'},{x:.67,name:'skolen'},{x:.93,name:'hytta'}],tall=.115;
const top=x=>ridge(x)+tall,sees=(x1,y1,x2,y2)=>{for (let i=1;i<60;i++) {const u=i/60,x=lerp(x1,x2,u);if (Math.abs(x-x1)>.012&&Math.abs(x-x2)>.012&&ridge(x)>lerp(y1,y2,u)) return false;}return true;};
export const covers=(x,to)=>sees(x,top(x),to,ridge(to)+.03);
const mountain={
  id:'ko-mast',type:'reaction',level:'Bruk',
  prompt:'Fjellene stopper radiobølgene. Finn gode steder for mobilmastene.',
  reaction:workHtml({goals:['Dra masta til gården, huset og skolen har dekning.','Hytta ligger bak et høyt fjell. Sett en ny mast der den ser både hytta og den første masta.','Radio kan nå litt bak et fjell uten ny mast. Hvilke bølger gjør det best?']}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3);let at=[.5,.965],active=0,grab=0,held=0,bend=0,moved=false;
    const lit=()=>roofs.map((r,i)=>i<3?covers(at[0],r.x):run.at>0&&covers(at[1],r.x)&&sees(at[1],top(at[1]),at[0],top(at[0])));
    const view=(w,h)=>({X:x=>x*w,Y:y=>h*.93-y*h*.98}),hit=(x,y)=>{const v=view(stage.width,stage.height),px=v.X(at[active]);return Math.abs(px-x)<34&&y>v.Y(top(at[active]))-20&&y<v.Y(ridge(at[active]))+26;};
    const put=x=>{at[active]=clamp(x,.02,.98);held=0;moved=true;};
    const stage=scene(card,{
      grabs:(x,y)=>run.at<2&&hit(x,y),hover:(x,y)=>run.at<2&&hit(x,y)?'grab':'',down(x,y){if (run.at>1||!hit(x,y)) return false;grab=at[active]*stage.width-x;},move(x){put((x+grab)/stage.width);},up(){grab=0;},nudge(dx){if (run.at<2) put(at[active]+dx*.015);},
      step(dt){if (run.done) bend=Math.min(1,bend+dt*(stage.reduced?9:.8));if (run.at>1) return;const l=lit(),ok=run.at?l[3]:l.slice(0,3).every(Boolean);held=ok?held+dt:0;if (held<.6) return;held=0;if (!run.at) {run.reach('Fra toppen har masta fri sikt til begge sider.');active=1;moved=false;} else {run.reach('Den nye masta tar imot signalet og sender det videre ned til hytta.');run.choose(['De lange, med lav frekvens','De korte, med høy frekvens','Alle like godt'],0,()=>run.reach('Lange bølger bøyer seg mer rundt fjellet.'),'Tenk på lyd og lys. Du hører noen bak et hjørne, men du ser dem ikke.');}},
      draw(c,w,h) {
        const v=view(w,h),s=Math.min(w/640,h/390),time=stage.reduced?.4:stage.time,g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4aa3d2');g.addColorStop(1,'#e2f3ee');c.fillStyle=g;c.fillRect(0,0,w,h);
        const active2=run.at>0;for (const i of active2?[0,1]:[0]) {const x=v.X(at[i]),y=v.Y(top(at[i]));c.fillStyle=i?'#ffb86a40':'#fff2a840';c.beginPath();c.moveTo(x,y);const reach=[];for (let k=0;k<=160;k++) {const q=k/160;reach.push([q,ridge(q)]);}
          // The part of the ground that the mast can see is lit.
          for (const [q,r] of reach) if (sees(at[i],top(at[i]),q,r+.004)) {c.beginPath();c.moveTo(x,y);c.lineTo(v.X(q-.0036),v.Y(ridge(q-.0036)));c.lineTo(v.X(q+.0036),v.Y(ridge(q+.0036)));c.fill();}}
        if (active2&&sees(at[1],top(at[1]),at[0],top(at[0]))) {c.setLineDash([3*s,7*s]);c.strokeStyle='#e05a1f';c.lineWidth=3*s;c.lineCap='round';c.beginPath();c.moveTo(v.X(at[0]),v.Y(top(at[0])));c.lineTo(v.X(at[1]),v.Y(top(at[1])));c.stroke();c.setLineDash([]);}
        const rock=c.createLinearGradient(0,v.Y(.5),0,h);rock.addColorStop(0,'#8b98a0');rock.addColorStop(.35,'#6d8278');rock.addColorStop(.75,'#4f8557');rock.addColorStop(1,'#3c6b45');c.fillStyle=rock;c.beginPath();c.moveTo(0,h);for (let x=0;x<=w+3;x+=3) c.lineTo(x,v.Y(ridge(x/w)));c.lineTo(w+3,h);c.fill();
        c.fillStyle='#f3f8fb';for (const [mid,from] of [[.37,.325],[.79,.35]]) {c.beginPath();let on=false;for (let x=mid-.09;x<=mid+.09;x+=.004) {const y=ridge(x);if (y<from) continue;c[on?'lineTo':'moveTo'](v.X(x),v.Y(y)-.5);on=true;}for (let x=mid+.09,k=0;x>=mid-.09;x-=.012,k++) if (ridge(x)>=from) c.lineTo(v.X(x),v.Y(Math.min(ridge(x),from+(k%2?.03:0)))+0);c.fill();}
        if (run.done) {const x=v.X(.79),y=v.Y(ridge(.79));c.save();c.strokeStyle='#c2410c';c.lineWidth=3.4*s;c.lineCap='round';for (let i=0;i<4;i++) {const r=(26+i*26)*s;c.globalAlpha=bend*(1-i*.18);c.beginPath();c.arc(x,y,r,-Math.PI*.5,Math.PI*.17);c.stroke();}c.restore();}
        const l=lit();roofs.forEach((r,i)=>{const x=v.X(r.x),y=v.Y(ridge(r.x))+3*s,ok=l[i],d=i===2?1.45:1;c.fillStyle=ok?'#fff6dd':'#8d959b';c.fillRect(x-13*s*d,y-17*s,26*s*d,17*s);c.fillStyle=ok?'#b8412f':'#646d74';c.beginPath();c.moveTo(x-17*s*d,y-16*s);c.lineTo(x,y-31*s);c.lineTo(x+17*s*d,y-16*s);c.fill();c.fillStyle=ok?'#ffcf5c':'#4d565d';c.fillRect(x-8*s*d,y-12*s,6*s,6*s);c.fillRect(x+3*s*d,y-12*s,6*s,6*s);if (ok) glow(c,x,y-9*s,26*s,'#ffd76a',.55);bars(c,x-13*s,y-37*s,.95*s,ok?4:0,{on:'#1f7a48',off:'#0f172a55'});label(c,r.name,clamp(x,24*s,w-22*s),y+13*s,{size:clamp(14*s,11.5,16)});});
        for (const i of active2?[0,1]:[0]) {const x=v.X(at[i]),y=v.Y(ridge(at[i]))+4*s,k=tall*h*.98/146;mast(c,x,y,k,{color:'#f8fbfd',dark:'#50616e'});rings(c,x,v.Y(top(at[i])),time,{reach:56*s,gap:16*s,start:10*s,speed:30*s,from:0,to:tau,color:i?'#c2410c':'#e05a1f',width:2.4*s,strength:.8});if (!moved&&i===active) {c.fillStyle='#fff';c.strokeStyle='#16202b';c.lineWidth=1.5;for (const d of [-1,1]) {const px=x+d*30*s,py=y-26*s;c.beginPath();c.moveTo(px+d*9*s,py);c.lineTo(px-d*4*s,py-8*s);c.lineTo(px-d*4*s,py+8*s);c.closePath();c.fill();c.stroke();}}}
      }
    });
    stage.describe('Et landskap med to fjell, en gård, et hus, en skole og en hytte. Masta kan flyttes langs bakken med piltastene.');
    return ()=>stage.dispose();
  },
  answer:'<p>Radiobølger går omtrent rett fram, og fjell stopper dem. Derfor står mastene høyt.</p><p>En mast som tar imot et signal og sender det videre, er et <strong>relé</strong>. En satellitt kan gjøre det samme.</p><p>Bølger bøyer seg mest når bølgelengden er stor. Mobilnett på lave frekvenser når derfor lenger i kupert terreng.</p>'
};

// ---------- Far from the mast ----------
const need=km=>Math.min(1,(km/12)**2),hours=km=>km>20?9:lerp(30,8,need(km));
const hike={
  id:'ko-tur',type:'reaction',level:'Bruk',
  prompt:'Mobilen sender så svakt som mulig, men sterkt nok til at masta hører den.',
  reaction:workHtml({goals:['Gå så langt at mobilen må sende med full styrke.','Hva skjer med batteriet her?','Lenger inne er det ingen dekning. Hva sparer mest strøm der?'],controls:range('km','Avstand til masta',{min:0,max:1000,value:60})}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3);let u=.06,shown=.06,held=0,flight=false;const kmAt=v=>.3+v*24.7;
    const knob=inputs(card,(name,value)=>{u=value/1000;held=0;knob.km.setAttribute('aria-valuetext',numberText(kmAt(u),1)+' kilometer');stage.wake();});
    const stage=scene(card,{
      step(dt){shown+=(u-shown)*Math.min(1,dt*(stage.reduced?99:6));const km=kmAt(u);held=km>=11.7&&km<20?held+dt:0;if (run.at===0&&held>.6) {run.reach('Nå kan ikke mobilen sende sterkere.');run.choose(['Det tømmes raskere','Det varer lenger','Det er ingen forskjell'],0,()=>{run.reach('Mobilen bruker mye mer strøm på å sende.');knob.km.value=1000;u=1;run.choose(['Å slå på flymodus','Å slå av lyden','Å låse skjermen'],0,()=>{flight=true;run.reach('I flymodus slutter mobilen å lete etter master.');},'Uten dekning leter mobilen etter en mast hele tida. Hva stopper letingen?');},'Se på hvor lenge batteriet varer.');}},
      draw(c,w,h) {
        const s=Math.min(w/640,h/390),km=kmAt(shown),time=stage.reduced?.4:stage.time,ground=h*.6;hills(c,w,ground+14*s,h,{sky:['#5aa8d3','#f3e3c8'],far:'#7f9fb0',near:'#5f8f7c',seed:1.4});
        const path=x=>ground+18*s-26*s*Math.sin(x/w*2.4)-10*s*Math.sin(x/w*9);c.fillStyle='#4f8a50';c.beginPath();c.moveTo(0,h);for (let x=0;x<=w+4;x+=4) c.lineTo(x,path(x));c.lineTo(w+4,h);c.fill();c.strokeStyle='#d9c08d';c.lineWidth=5*s;c.beginPath();for (let x=0;x<=w+4;x+=4) c[x?'lineTo':'moveTo'](x,path(x)+7*s);c.stroke();
        const mx=w*.08,px=lerp(w*.16,w*.93,shown),py=path(px)+7*s,p=km>20?0:need(km);mast(c,mx,path(mx)+6*s,.95*s,{color:'#f3f7f9',dark:'#5d7586'});
        // A person with a backpack.
        const q=s*.62,step=Math.sin(time*0+shown*90)*9;c.save();c.translate(px,py);c.scale(q,q);c.lineCap=c.lineJoin='round';c.strokeStyle='#2f3b52';c.lineWidth=11;c.beginPath();c.moveTo(0,-46);c.lineTo(-8-step,-3);c.moveTo(0,-46);c.lineTo(9+step,-3);c.stroke();c.fillStyle='#d9682c';c.beginPath();c.roundRect(-27,-92,18,40,7);c.fill();c.strokeStyle='#2f7d8f';c.lineWidth=22;c.beginPath();c.moveTo(0,-58);c.lineTo(1,-84);c.stroke();c.fillStyle='#e8b48c';c.beginPath();c.arc(4,-110,13,0,tau);c.fill();c.fillStyle='#b8412f';c.beginPath();c.arc(3,-114,14,Math.PI,tau);c.fill();c.strokeStyle='#2f7d8f';c.lineWidth=8;c.beginPath();c.moveTo(2,-82);c.lineTo(12,-66);c.lineTo(24,-76);c.stroke();c.fillStyle='#16202b';c.beginPath();c.roundRect(21,-92,9,17,2);c.fill();c.restore();
        if (!flight) rings(c,px+16*q,py-84*q,time*(km>20?1.6:1),{reach:(30+90*(km>20?1:p))*s,gap:18*s,start:10*s,speed:44*s,from:Math.PI*.82,to:Math.PI*1.22,color:km>20?'#8a939c':'#e05a1f',width:(2+2.4*(km>20?.5:p))*s});label(c,`${numberText(km,km<10?1:0)} km`,px,Math.min(h*.7,py+16*s),{size:clamp(15*s,12.5,17)});
        // What the phone does right now.
        const X=w*.03,Y=h*.76,W=w*.94,H=h*.21;c.fillStyle='#0f1c26f0';c.beginPath();c.roundRect(X,Y,W,H,10*s);c.fill();const fs=clamp(14.5*s,11.5,17),half=W/2,row=Y+H*.33,bar=Y+H*.68;label(c,'sendestyrke',X+14*s,row,{size:fs,align:'left',halo:false});const pw=half-30*s,power=flight?0:km>20?1:Math.max(.02,p);c.fillStyle='#ffffff26';c.beginPath();c.roundRect(X+14*s,bar-7*s,pw,14*s,7*s);c.fill();c.fillStyle=km>20?'#8a939c':p>.97?'#ff5a3c':'#ffcf5c';c.beginPath();c.roundRect(X+14*s,bar-7*s,Math.max(power*pw,14*s*(power>0)),14*s,7*s);c.fill();
        label(c,flight?'flymodus':km>20?'leter etter mast':p>.97?'full':'',X+14*s+pw,row,{size:fs,align:'right',halo:false,color:'#ffe08a'});const bx=X+half+14*s,hrs=flight?48:hours(km);label(c,'batteriet varer',bx,row,{size:fs,align:'left',halo:false});c.strokeStyle='#fff';c.lineWidth=2*s;c.beginPath();c.roundRect(bx,bar-10*s,54*s,20*s,4*s);c.stroke();c.fillStyle='#fff';c.fillRect(bx+56*s,bar-4*s,4*s,8*s);c.fillStyle=hrs<12?'#ff5a3c':'#5fd38d';c.fillRect(bx+3*s,bar-7*s,48*s*clamp(hrs/48),14*s);label(c,`${Math.round(hrs)} timer`,bx+70*s,bar,{size:fs*1.25,weight:780,align:'left',halo:false});
      }
    });
    stage.describe('En turgåer på vei bort fra en mobilmast. Under vises hvor sterkt mobilen sender og hvor lenge batteriet varer.');
    return ()=>stage.dispose();
  },
  answer:'<p>Når avstanden dobles, blir signalet fire ganger så svakt. Mobilen må sende fire ganger så sterkt for at masta skal høre den like godt.</p><p>Timene er eksempler. Batteritida avhenger også av skjermen, alderen på batteriet og hva du bruker mobilen til.</p>'
};

// ---------- Three copies with errors ----------
const replies=['JA','OK','DU','VI'];
const repair={
  id:'ko-rett',type:'reaction',level:'Bruk',
  prompt:'Et svar på to bokstaver er sendt tre ganger. Støy har ødelagt noen av bitene.',
  reaction:workHtml({goals:['Finn den første bokstaven. La flertallet bestemme hver bit.','Finn den andre bokstaven.','Støyen ødelegger den samme biten i to av de tre sendingene. Hva skjer da?'],controls:`<div class="ko-bits" role="group" aria-label="Riktige biter">${[0,1,2,3,4].map(i=>`<button type="button" data-fix="${i}" aria-label="Bit ${i+4}">?</button>`).join('')}</div>`}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),reply=replies[Math.floor(Math.random()*replies.length)],host=card.querySelector('.ko-bits');let set=[],rows=[],bits='',done='',seed=1;
    function load(){bits=byteOf(reply[run.at]);set=[];rows=[0,1,2].map(()=>[...bits]);const places=[3,4,5,6,7].sort(()=>Math.random()-.5);places.slice(0,4).forEach((k,i)=>{const r=(i+Math.floor(Math.random()*2))%3;rows[r][k]=rows[r][k]==='1'?'0':'1';});seed=Math.floor(Math.random()*999);show();}
    const show=()=>{[...host.children].forEach((b,i)=>{b.textContent=set[i]??'?';b.toggleAttribute('data-one',set[i]==='1');});};
    host.addEventListener('click',event=>{const b=event.target.closest('[data-fix]');if (!b||run.at>1) return;const i=+b.dataset.fix;set[i]=set[i]==='1'?'0':'1';show();stage.wake();
      if ([0,1,2,3,4].some(k=>set[k]===undefined)) return;const wrong=[0,1,2,3,4].find(k=>set[k]!==bits[k+3]);if (wrong!==undefined) {run.say(`Se på kolonne ${wrong+4}. Hva står det i to av de tre radene?`,false);return;}
      done+=reply[run.at];if (run.at===0) {run.reach(`Den første bokstaven er ${done}.`);load();} else {run.reach(`Svaret er ${done}.`);host.hidden=true;run.choose(['Flertallet tar feil, og biten blir gal','Biten blir riktig likevel','Meldingen stopper'],0,()=>run.reach('Da må meldingen sendes flere ganger, eller signalet må bli sterkere.'),'To rader har samme feil, og én er riktig. Hvem er flertallet?');}stage.wake();});
    const stage=scene(card,{
      draw(c,w,h) {
        const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b1830');g.addColorStop(1,'#183651');c.fillStyle=g;c.fillRect(0,0,w,h);const x=w*.05,W=w*.9,f=W/8,rh=h*.215,random=seeded(seed),fs=clamp(f*.4,17,30);
        for (let r=0;r<3;r++) {const y=h*.05+r*rh;for (let k=0;k<8;k++) {const bit=rows[r][k];c.fillStyle=k<3?'#ffffff0a':k%2?'#ffffff14':'#ffffff22';c.fillRect(x+k*f+1,y,f-2,rh*.88);c.strokeStyle='#ffe08a99';c.lineWidth=1.6;c.beginPath();for (let i=0;i<=26;i++) {const u=i/26,q=(bit==='1'?1:.32)*Math.sin(u*3*tau)+(random()-.5)*.9;c[i?'lineTo':'moveTo'](x+(k+u)*f,y+rh*.27-q*rh*.17);}c.stroke();c.fillStyle=k<3?'#ffffff70':'#fff';c.font=`760 ${fs}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(bit,x+(k+.5)*f,y+rh*.67);}}
        const y=h*.72;for (let k=0;k<8;k++) {const v=k<3?bits[k]:set[k-3];c.fillStyle=v==='1'?(k<3?'#ffe08a66':'#ffe08a'):'#ffffff1f';c.beginPath();c.roundRect(x+k*f+3,y,f-6,h*.105,6);c.fill();c.fillStyle=v==='1'?'#2a2100':k<3?'#ffffff80':'#fff';c.font=`780 ${fs}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(v??'?',x+(k+.5)*f,y+h*.055);}
        const z=clamp(h*.085,24,36);[0,1].forEach(i=>{const bx=w/2+(i-.5)*z*1.7,by=h*.915;c.fillStyle=done[i]?'#2f9c6c':'#ffffff1a';c.beginPath();c.roundRect(bx-z*.7,by-z*.66,z*1.4,z*1.32,7);c.fill();if (done[i]) {c.fillStyle='#fff';c.font=`780 ${z}px system-ui`;c.fillText(done[i],bx,by+1);}});
      }
    });
    load();stage.describe('Tre rader med åtte biter hver. Bitene er lik i de fleste kolonnene, men noen steder er én rad annerledes enn de to andre.');
    return ()=>stage.dispose();
  },
  answer:'<p>Når meldingen sendes tre ganger, kan mottakeren sammenlikne. En feil i én av sendingene blir rettet av de to andre.</p><p>Mobiler bruker smartere metoder, men ideen er den samme: De sender noen ekstra biter, slik at feil kan oppdages og rettes.</p>'
};

// ---------- How high should the satellite be? ----------
const earthR=6371,period=km=>2*Math.PI*Math.sqrt((earthR+km)**3/398600)/3600,wait=km=>4*km/3e5,highAt=u=>400*(36500/400)**u,uAt=km=>Math.log(km/400)/Math.log(36500/400);
export const satellite={
  id:'ko-satellitt',type:'reaction',level:'Utfordring',
  prompt:'To venner snakker sammen via en satellitt. Du bestemmer hvor høyt den går.',
  reaction:workHtml({goals:['Finn høyden der satellitten går rundt på 24 timer, akkurat som jorda.','Signalet går opp, ned, opp og ned før du hører svaret. Hvor lenge må du minst vente?','Senk satellitten til ventetida er under 0,01 sekunder.'],controls:range('height','Høyde over bakken',{min:0,max:1000,value:420})}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),sky=makeSky(120,63);let u=.42,shown=.42,held=0,signal=0;
    const knob=inputs(card,(name,value)=>{u=value/1000;if (run.at===0&&Math.abs(period(highAt(u))-23.93)<.55) u=uAt(35786);held=0;knob.height.setAttribute('aria-valuetext',numberText(highAt(u))+' kilometer');stage.wake();});
    const stage=scene(card,{
      step(dt){shown+=(u-shown)*Math.min(1,dt*(stage.reduced?99:7));const km=highAt(u);signal=(signal+dt/clamp(wait(km)*9,.5,4.6))%1;held=(run.at===0&&Math.abs(km-35786)<20)||(run.at===2&&wait(km)<.01)?held+dt:0;if (held<.7) return;held=0;if (run.at===0) {run.reach('Her står satellitten stille over samme sted på jorda. Parabolene på hus peker mot slike satellitter.');run.choose(['0,05 sekunder','0,5 sekunder','5 sekunder'],1,()=>run.reach('Fire turer på 36 000 km er 144 000 km. Lyset går 300 000 km på ett sekund.'),i=>i?'Lyset går 300 000 km på ett sekund. Hvor langt går signalet til sammen?':'Høyden er 36 000 km, og signalet går den veien fire ganger.');} else run.reach('Satellitten går rundt jorda på halvannen time. Den er bare noen minutter over deg, så det trengs hundrevis eller tusenvis av dem.');},
      draw(c,w,h) {
        paintSky(c,w,h,sky,{top:'#040812',bottom:'#0c1a33'});const s=Math.min(w/640,h/390),km=highAt(shown),cx=w*.3,cy=h*.56,R=h*.135,orbit=R*(1+km/earthR),a=-.32,time=stage.reduced?0:stage.time;
        c.strokeStyle='#ffffff30';c.lineWidth=1.4;c.setLineDash([4,6]);c.beginPath();c.arc(cx,cy,orbit,0,tau);c.stroke();c.setLineDash([]);drawEarth(c,cx,cy,R);
        const sx=cx+Math.cos(a)*orbit,sy=cy+Math.sin(a)*orbit,v=Math.min(.42,Math.acos(R/orbit)*.88),p1=[cx+Math.cos(a-v)*R,cy+Math.sin(a-v)*R],p2=[cx+Math.cos(a+v)*R,cy+Math.sin(a+v)*R];c.strokeStyle='#ffe08a';c.lineWidth=2*s;c.globalAlpha=.55;c.beginPath();c.moveTo(...p1);c.lineTo(sx,sy);c.lineTo(...p2);c.stroke();c.globalAlpha=1;for (const [x,y] of [p1,p2]) {c.fillStyle='#ff6a3c';c.beginPath();c.arc(x,y,5*s,0,tau);c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();}
        const leg=Math.floor(signal*4),q=signal*4-leg,ends=[[p1,[sx,sy]],[[sx,sy],p2],[p2,[sx,sy]],[[sx,sy],p1]][leg],x=lerp(ends[0][0],ends[1][0],q),y=lerp(ends[0][1],ends[1][1],q);glow(c,x,y,17*s,leg<2?'#ffd76a':'#7fd6ff',1);c.fillStyle='#fff';c.beginPath();c.arc(x,y,4*s,0,tau);c.fill();
        c.save();c.translate(sx,sy);c.rotate(a+Math.PI/2);c.scale(s,s);c.fillStyle='#3f7fb5';c.strokeStyle='#cfe6f5';c.lineWidth=1.2;for (const d of [-1,1]) {c.fillRect(d*8+(d<0?-20:0),-6,20,12);c.strokeRect(d*8+(d<0?-20:0),-6,20,12);}c.fillStyle='#e9eef2';c.fillRect(-7,-8,14,16);c.restore();
        const fs=clamp(15*s,12.5,18),X=w-16*s;const rows=[['høyde',`${numberText(Math.round(km/(km<2000?10:100))*(km<2000?10:100))} km`],['én runde',period(km)<3?`${Math.round(period(km)*60)} minutter`:`${numberText(period(km),0)} timer`],...(run.at>1?[['ventetid',`${numberText(wait(km),wait(km)<.1?3:2)} s`]]:[])];c.fillStyle='#0b1526d9';c.beginPath();c.roundRect(X-fs*11.4,12*s,fs*11.9,rows.length*fs*1.65+10*s,8*s);c.fill();rows.forEach(([name,value],i)=>{const yy=12*s+fs*(1.1+i*1.65);label(c,name,X-fs*10.9,yy,{size:fs,align:'left',halo:false,color:'#c9d8ea'});label(c,value,X-fs*.1,yy,{size:fs,align:'right',halo:false,weight:760,color:'#ffe08a'});});
      }
    });
    stage.describe('Jorda med to venner på overflaten og en satellitt i bane. Et signal går opp til satellitten og ned igjen. Høyden og tiden for én runde vises.');knob.height.setAttribute('aria-valuetext',numberText(highAt(u))+' kilometer');
    return ()=>stage.dispose();
  },
  answer:'<p>36&nbsp;000&nbsp;km over ekvator bruker satellitten ett døgn på en runde. Da står den stille på himmelen, og en parabol kan peke fast mot den. Ulempen er at svaret kommer et halvt sekund for sent.</p><p>Satellitter for internett går bare 550&nbsp;km over bakken. Ventetida gjelder reisen til signalet. Datamaskinene på bakken bruker litt tid i tillegg.</p>'
};
export const doTasks=[channel,home,mountain,hike,repair,satellite];
