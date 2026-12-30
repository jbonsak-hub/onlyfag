// Exercises where the learner sends radiation, listens, heats and drives.
import {glow,label,clamp,lerp,smooth,seeded} from './nucleon-engine.js?v=20261230-at1';
import {placeHtml,mountPlace} from './task-kit.js?v=20261230-at1';
import {tau,workHtml,range,buttons,goalRunner,scene,inputs,tones,glide,numberText} from './phenomena-kit.js?v=20261230-at1';

// ---------- Photons with more and more energy ----------
const photons=[['ir',1000,'#a8432f'],['rod',680,'#f0392f'],['gronn',530,'#25a84a'],['fiolett',410,'#8a4be0'],['uv',250,'#5b3b8f']];
const photonSvg=(length,color)=>{const n=300,L=length/1000*46;let d='';for (let i=0;i<=n;i++) {const x=4+i/n*92;d+=(i?'L':'M')+x.toFixed(1)+' '+(20-13*Math.sin((x-4)/L*tau)*Math.sin(Math.PI*i/n)**.6).toFixed(1);}return `<svg viewBox="0 0 104 40" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/></svg>`;};
const energy={
  id:'em-energi',type:'reaction',level:'Start',
  prompt:'Hver bølge viser ett foton. Ordne fotonene etter hvor mye energi de har.',
  reaction:placeHtml({chips:photons.map(([id,length,color],i)=>`<button type="button" class="pl-chip em-photon" data-pl-chip="${id}" aria-pressed="false" aria-label="Foton med ${['svært lang','lang','middels','kort','svært kort'][i]} bølgelengde">${photonSvg(length,color)}</button>`),board:`<ol class="pl-board em-ranks">${photons.map(([id],i)=>`<li class="pl-slot"><span>${i===0?'Minst energi':i===4?'Mest energi':'&nbsp;'}</span><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="plass ${i+1}"></div></li>`).join('')}</ol>`}),
  mountFigure:(card,api)=>mountPlace(card,Object.fromEntries(photons.map(([id])=>[id,id])),{...api,done:'Riktig! Kort bølgelengde betyr mye energi.',hint:n=>`${n} fotoner ligger feil. Se på bølgelengden.`}),
  answer:'<p>Kort bølgelengde betyr høy frekvens og mye energi i hvert foton. Derfor har et fiolett foton mer energi enn et rødt.</p><p>Rekkefølgen her er infrarødt, rødt, grønt, fiolett og ultrafiolett. Røntgen og gamma har enda mer energi.</p>'
};

// ---------- Knock an electron out of an atom ----------
const shots=[['radio','Radiobølger',{waves:.7,color:'#8fc3e6'}],['mikro','Mikrobølger',{waves:1.3,color:'#59c9b8'}],['synlig','Synlig lys',{waves:3,color:'#ffe27a'}],['rontgen','Røntgen',{waves:9,color:'#9db8ff',strong:true}],['gamma','Gamma',{waves:14,color:'#d3f06a',strong:true}]];
const atomTask={
  id:'em-atom',type:'reaction',level:'Bruk',
  prompt:'Du sender fotoner mot et atom. Klarer du å slå løs et elektron?',
  reaction:workHtml({
    goals:['Finn to typer stråling som slår løs et elektron.','Send 1000 fotoner av synlig lys. Slår de løs et elektron?','Hva avgjør om strålingen kan slå løs elektroner?'],
    controls:`${buttons('ray','Stråling',shots.map(([id,name])=>[id,name]))}<button type="button" class="tk-check" data-run>Send ett foton</button>`
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),row=card.querySelector('.ph-buttons'),go=card.querySelector('[data-run]'),found=new Set();let ray='radio',flying=[],loose=null,jolt=0,spin=0,left=0,refill=1,tried=0;
    const mark=()=>{for (const b of row.children) b.setAttribute('aria-pressed',String(b.dataset.ray===ray));};mark();
    row.addEventListener('click',event=>{const b=event.target.closest('[data-ray]');if (!b||left||flying.length) return;ray=b.dataset.ray;mark();stage.wake();});
    go.addEventListener('click',()=>{if (flying.length||loose||left) return;go.disabled=true;run.say('');if (run.at===1) left=1000;else flying.push({u:0,off:0,ray});stage.wake();});
    function hit(p) {
      const kind=shots.find(([id])=>id===p.ray);if (p.many) {jolt=Math.min(1,jolt+.05);return;}
      if (kind[2].strong) {loose={u:0,a:-.65};found.add(p.ray);if (run.at===0) {if (found.size===2) {run.reach('Både røntgenstråling og gammastråling slår løs elektroner. Atomet som er igjen, kalles et ion.');ray='synlig';mark();row.hidden=true;go.textContent='Send 1000 fotoner';} else run.say(`${kind[1]==='Gamma'?'Gammastrålingen':'Røntgenstrålingen'} slo løs et elektron! Finn én type til.`,true);}}
      else {jolt=1;tried++;go.disabled=false;run.say(`${kind[1]}: Fotonet har for lite energi. Elektronet sitter fast.`,false);}
    }
    const stage=scene(card,{
      step(dt) {
        spin+=dt*1.5;jolt=Math.max(0,jolt-dt*1.4);
        if (left>0) {const n=stage.reduced?40:7;for (let i=0;i<n&&left>0;i++) {left-=stage.reduced?1:1000/420;if (flying.length<130) flying.push({u:-Math.random()*.05,off:(Math.random()-.5)*2,ray:'synlig',many:true});}if (left<=0) left=-1;}
        for (const p of flying) p.u+=dt*1.15;const done=flying.filter(p=>p.u>=1);flying=flying.filter(p=>p.u<1);done.forEach(hit);
        if (left<0&&!flying.length) {left=0;go.hidden=true;run.reach('Nei. Tusen svake fotoner hjelper ikke når elektronet må ha all energien fra ett foton.');run.choose(['Energien i hvert foton','Hvor mange fotoner som treffer','Hvor fort fotonene går'],0,()=>run.reach('Stråling med nok energi i hvert foton kalles <strong>ioniserende stråling</strong>.'),i=>i===1?'Du sendte nettopp 1000 fotoner. Hva skjedde?':'Alle fotoner går med lysfarten.');}
        if (loose) {loose.u+=dt*.85;if (loose.u>1) {loose=null;refill=0;go.disabled=false;}}refill=Math.min(1,refill+dt*2);
      },
      draw(c,w,h) {
        const s=Math.min(w/610,h/380),x=w*.62,y=h*.5,shake=stage.reduced?0:Math.sin(stage.time*46)*jolt*4*s;c.fillStyle='#081724';c.fillRect(0,0,w,h);const random=seeded(5);for (let i=0;i<60;i++) {c.fillStyle=`rgba(160,200,230,${.05+.14*random()})`;c.fillRect(random()*w,random()*h,2,2);}
        glow(c,x,y,150*s,'#2f77b8',.35);const shells=[[48,2],[98,4]];c.strokeStyle='#8fb6d666';c.lineWidth=1.6;for (const [r] of shells) {c.beginPath();c.arc(x,y,r*s,0,tau);c.stroke();}
        glow(c,x,y,42*s,'#ffb27a',.7);for (const [dx,dy,k] of [[-7,-5,0],[7,-4,1],[0,7,0],[-6,6,1],[6,6,0],[0,-8,1],[0,0,0]]) {const g=c.createRadialGradient(x+(dx-3)*s,y+(dy-3)*s,1,x+dx*s,y+dy*s,8*s);g.addColorStop(0,k?'#cbe7ff':'#ffd0ab');g.addColorStop(1,k?'#1f6fae':'#c4551b');c.fillStyle=g;c.beginPath();c.arc(x+dx*s,y+dy*s,8*s,0,tau);c.fill();}
        const electron=(ex,ey,a=1)=>{c.globalAlpha=a;glow(c,ex,ey,20*s,'#6fd3ff',.8*a);c.fillStyle='#bff0ff';c.beginPath();c.arc(ex,ey,7*s,0,tau);c.fill();c.fillStyle='#0d3b52';c.fillRect(ex-3.6*s,ey-1*s,7.2*s,2*s);c.globalAlpha=1;};
        const turn=stage.reduced?.6:spin;shells.forEach(([r,n],q)=>{for (let i=0;i<n;i++) {const a=i/n*tau+turn*(q?.5:1.1)+q,target=q===1&&i===0;if (target&&loose) continue;electron(x+Math.cos(a)*r*s+shake,y+Math.sin(a)*r*s-shake,target?refill:1);}});
        if (loose) {const a=turn*.5+1,u=loose.u,sx=x+Math.cos(a)*98*s,sy=y+Math.sin(a)*98*s,tx=w+30,ty=h*.1;if (u<.25) glow(c,sx,sy,(60+200*u)*s,'#fff2c0',1-u*4);electron(lerp(sx,tx,u**1.3),lerp(sy,ty,u**1.3));c.strokeStyle='#6fd3ff66';c.lineWidth=3*s;c.beginPath();c.moveTo(sx,sy);c.lineTo(lerp(sx,tx,u**1.3),lerp(sy,ty,u**1.3));c.stroke();}
        // The source, and the photons on their way.
        const kind=shots.find(([id])=>id===ray),sx=52*s;c.fillStyle='#8d9ba5';c.beginPath();c.roundRect(-10,y-38*s,sx,76*s,10*s);c.fill();c.fillStyle=kind[2].color;c.beginPath();c.roundRect(sx-14*s,y-27*s,13*s,54*s,5*s);c.fill();glow(c,sx,y,46*s,kind[2].color,.5);
        for (const p of flying) {if (p.u<0) continue;const k=shots.find(([id])=>id===p.ray)[2],a=turn*.5+1,tx=x+Math.cos(a)*98*s,ty=y+Math.sin(a)*98*s,px=lerp(sx+8,p.many?x+Math.cos(p.off*40)*98*s:tx,p.u),py=lerp(y+p.off*22*s,p.many?y+Math.sin(p.off*40)*98*s:ty,p.u),L=(p.many?34:72)*s,A=(p.many?6:13)*s;c.strokeStyle=k.color;c.lineWidth=(p.many?2:3.4)*s;c.lineCap='round';c.beginPath();for (let i=0;i<=90;i++) {const q=i/90;c[i?'lineTo':'moveTo'](px-q*L,py+Math.sin(q*k.waves*tau*(p.many?.5:1))*A*Math.sin(Math.PI*q));}c.stroke();if (!p.many) glow(c,px,py,(k.strong?30:16)*s,k.color,.9);}
        label(c,kind[1],14,h-22*s,{size:16,align:'left',color:kind[2].color});if (left>0) label(c,`${numberText(1000-Math.floor(left))} fotoner`,14,h-44*s,{size:16,align:'left'});
      }
    });
    stage.describe('Et atom med elektroner rundt kjernen. Til venstre er det en strålekilde som sender fotoner mot atomet.');
    return ()=>stage.dispose();
  },
  answer:'<p>Et foton gir all energien sin til ett elektron. Har fotonet for lite energi, blir elektronet sittende. Da hjelper det ikke å sende flere.</p><p>Røntgenstråling og gammastråling er <strong>ioniserende</strong>. Det er også UV med de korteste bølgelengdene. Radiobølger, mikrobølger, infrarød stråling og synlig lys er ikke ioniserende.</p>'
};

// ---------- A bell without air ----------
const bell={
  id:'em-klokke',type:'reaction',level:'Bruk',
  prompt:'En vekkerklokke ringer og blinker inne i en glassklokke.',
  reaction:workHtml({
    goals:['Pump ut lufta. Hva skjer?','I en film eksploderer et romskip med et kraftig smell. Hva ville en astronaut på avstand ha merket?','Hvordan kan to astronauter snakke sammen på månen, der det ikke er luft?'],
    controls:range('air','Luft i glasset',{min:0,max:100,value:100})+'<button type="button" class="secondary" data-sound></button>'
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),canvas=card.querySelector('canvas');let air=1,shown=1,film=0,boom=0;
    const knob=inputs(card,(_,v)=>{air=v/100;sound.refresh();aria();if (air<.02&&!run.at&&!card.querySelector('.ph-ask').childElementCount) ask();stage.wake();}).air;
    const aria=()=>{knob.setAttribute('aria-valuetext',`${Math.round(air*100)} prosent luft. ${air<.02?'Du hører ingenting, men lampa blinker like sterkt.':air<.5?'Lyden er svak.':'Du hører klokka godt.'}`);};
    // The button leaves so that the choices fit beside the picture. The slider still controls the sound.
    function ask() {card.querySelector('[data-sound]').hidden=true;run.choose(['Lyden forsvinner, men lyset er like sterkt','Lyset forsvinner, men lyden er like sterk','Både lyden og lyset forsvinner'],0,()=>{run.reach('Lyd trenger et stoff å gå gjennom. Lys trenger ingenting.');film=1;boom=0;card.querySelector('.ph-controls').hidden=true;sound.stop();stage.wake();
      run.choose(['Astronauten hadde sett lyset, men ikke hørt smellet','Astronauten hadde hørt smellet, men ikke sett lyset','Astronauten hadde først sett lyset og så hørt smellet'],0,()=>{run.reach('Lyset går gjennom det tomme rommet. Det gjør ikke lyden.');run.choose(['De roper høyt','De bruker radio','De bruker megafon'],1,()=>run.reach('Radiobølger er elektromagnetiske bølger. De trenger ikke luft.'),'Uten luft kommer ikke lyden fram, uansett hvor sterk den er.');},i=>i===2?'Slik er det med lyn og torden på jorda. I verdensrommet er det ikke luft.':'Tenk på klokka i glasset uten luft.');},'Se på lampa, og se på lydbølgene utenfor glasset.');}
    const sound=tones(card.querySelector('[data-sound]'),canvas,audio=>{const out=audio.createGain(),beat=audio.createGain(),lfo=audio.createOscillator(),depth=audio.createGain();out.gain.value=0;beat.gain.value=.5;lfo.type='square';lfo.frequency.value=11;depth.gain.value=.5;lfo.connect(depth).connect(beat.gain);for (const [f,g] of [[1870,.5],[2630,.28],[3410,.15]]) {const o=audio.createOscillator(),k=audio.createGain();o.frequency.value=f;k.gain.value=g;o.connect(k).connect(beat);o.start();}beat.connect(out).connect(audio.destination);lfo.start();return {out};});
    sound.update=(nodes,audio)=>glide(nodes.out.gain,.075*air**1.6,audio,.06);
    const random=seeded(8),dots=Array.from({length:150},()=>[random(),random(),random(),random()]),stars=Array.from({length:90},()=>[random(),random(),random()]);
    const stage=scene(card,{
      step(dt){shown+=(air-shown)*Math.min(1,dt*6);if (film) boom+=dt;},
      draw(c,w,h) {
        const s=Math.min(w/610,h/380),t=stage.reduced?.3:stage.time;
        if (film) {
          c.fillStyle='#040912';c.fillRect(0,0,w,h);for (const [x,y,q] of stars) {c.fillStyle=`rgba(255,255,255,${.2+.6*q})`;c.fillRect(x*w,y*h,1.8,1.8);}
          const x=w*.7,y=h*.34,u=clamp((stage.reduced?2.2:boom%5.4-.9)/3.2);if (u<=0) {c.save();c.translate(x,y);c.rotate(-.2);c.scale(s,s);c.fillStyle='#b9c6cf';c.beginPath();c.moveTo(-58,0);c.quadraticCurveTo(-20,-25,52,-11);c.lineTo(66,0);c.lineTo(52,11);c.quadraticCurveTo(-20,25,-58,0);c.fill();c.fillStyle='#6b7c88';c.fillRect(30,-24,24,9);c.fillRect(30,15,24,9);c.fillStyle='#bff0ff';c.beginPath();c.ellipse(-24,-4,12,5,-.2,0,tau);c.fill();c.restore();glow(c,x+72*s,y-15*s,26*s,'#ff9a3c',.8);}
          else {glow(c,x,y,(60+330*u**.5)*s,'#ffd98a',(1-u)*1.2);glow(c,x,y,(40+150*u**.5)*s,'#ff7a35',1-u);const spark=seeded(4);for (let i=0;i<46;i++) {const a=spark()*tau,r=(20+190*spark())*u**.55*s;c.fillStyle=['#fff3c4','#ffb14a','#ff6a3a','#aebac4'][i%4];c.globalAlpha=1-u*.8;c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,(1.4+3*spark())*s,0,tau);c.fill();}c.globalAlpha=1;}
          // The astronaut, seen from behind the visor side.
          c.save();c.translate(w*.2,h*.68);c.rotate(-.12);c.scale(s*1.15,s*1.15);c.strokeStyle='#dfe7ec';c.lineCap='round';c.lineWidth=21;c.beginPath();c.moveTo(-10,42);c.lineTo(-18,78);c.moveTo(12,42);c.lineTo(24,74);c.moveTo(-20,4);c.lineTo(-44,28);c.moveTo(20,4);c.lineTo(46,-12);c.stroke();c.fillStyle='#b9c6cf';c.beginPath();c.roundRect(-31,-14,62,54,10);c.fill();c.fillStyle='#f2f6f8';c.beginPath();c.roundRect(-24,-14,48,62,15);c.fill();c.fillStyle='#e2574c';c.fillRect(-13,8,12,8);c.fillStyle='#4d9bd6';c.fillRect(2,8,12,8);c.fillStyle='#f2f6f8';c.beginPath();c.arc(0,-36,27,0,tau);c.fill();c.fillStyle='#2b3a55';c.beginPath();c.ellipse(5,-36,19,17,0,0,tau);c.fill();if (u>0) {c.globalAlpha=1-u;c.fillStyle='#ffc868';c.beginPath();c.arc(14,-42,6,0,tau);c.fill();c.globalAlpha=1;}c.restore();
          return;
        }
        const wall=c.createLinearGradient(0,0,0,h);wall.addColorStop(0,'#1b3546');wall.addColorStop(1,'#2d5163');c.fillStyle=wall;c.fillRect(0,0,w,h);c.fillStyle='#8a5f3e';c.fillRect(0,h*.83,w,h*.17);c.fillStyle='#a5744d';c.fillRect(0,h*.83,w,7*s);
        const x=w*.4,base=h*.83,R=104*s,top=base-246*s,cy=base-88*s,ring=stage.reduced?0:Math.sin(t*50)*2.2*s*(t%2<1.5?1:0);
        // Light rays pass through the glass with and without air.
        const on=stage.reduced||t%.8<.45;if (on) {glow(c,x,cy-93*s,290*s,'#ffd23c',.5);c.strokeStyle='#ffe27a';c.lineWidth=3.4*s;c.lineCap='round';for (let i=0;i<13;i++) {const a=Math.PI+(i+.5)/13*Math.PI;c.beginPath();c.moveTo(x+Math.cos(a)*24*s,cy-93*s+Math.sin(a)*24*s);c.lineTo(x+Math.cos(a)*(i%2?172:150)*s,cy-93*s+Math.sin(a)*(i%2?172:150)*s*.72);c.stroke();}}
        // Sound rings fade when the air is gone.
        for (let i=0;i<6;i++) {const u=(t*.55+i/6)%1,r=(48+u*290)*s,a=shown**1.5*(1-u)*.85;if (a<.02) continue;c.globalAlpha=a;c.strokeStyle='#8be4ff';c.lineWidth=3.2*s;for (const d of [0,Math.PI]) {c.beginPath();c.arc(x,cy,r,d-.62,d+.62);c.stroke();}}c.globalAlpha=1;
        c.save();c.beginPath();c.moveTo(x-R,base);c.lineTo(x-R,top+R);c.arc(x,top+R,R,Math.PI,0);c.lineTo(x+R,base);c.closePath();c.fillStyle='#d8f2ff1f';c.fill();c.clip();dots.forEach(([a,b,p,q],i)=>{if (i/dots.length>shown-.004) return;const m=stage.reduced?0:1;c.fillStyle='#d3f1ff99';c.beginPath();c.arc(x+(a*2-1)*R*.93+Math.sin(t*2*p+q*9)*7*s*m,top+14*s+b*(base-top-24*s)+Math.cos(t*2*q+p*9)*7*s*m,2.1*s,0,tau);c.fill();});c.restore();
        // Alarm clock with a lamp on top.
        c.save();c.translate(x+ring,cy);c.scale(s,s);c.strokeStyle='#5d2b26';c.lineWidth=9;c.lineCap='round';for (const d of [-1,1]) {c.beginPath();c.moveTo(d*32,42);c.lineTo(d*45,68);c.stroke();}c.fillStyle='#ffce54';for (const d of [-1,1]) {c.save();c.rotate(d*.62);c.beginPath();c.arc(0,-60,21,Math.PI,0);c.fill();c.restore();}c.fillStyle='#d9493c';c.beginPath();c.arc(0,0,55,0,tau);c.fill();c.fillStyle='#fff9ec';c.beginPath();c.arc(0,0,43,0,tau);c.fill();c.fillStyle='#2b2f38';for (let i=0;i<12;i++) {const a=i/12*tau;c.beginPath();c.arc(Math.cos(a)*36,Math.sin(a)*36,i%3?1.8:3.4,0,tau);c.fill();}c.strokeStyle='#2b2f38';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(-17,-13);c.moveTo(0,0);c.lineTo(3,-29);c.stroke();c.fillStyle='#8d9ba5';c.fillRect(-6,-80,12,18);c.fillStyle=on?'#fff3b0':'#8a7a45';c.beginPath();c.arc(0,-93,15,0,tau);c.fill();c.restore();
        c.strokeStyle='#e2f6ff';c.lineWidth=4*s;c.globalAlpha=.85;c.beginPath();c.moveTo(x-R,base);c.lineTo(x-R,top+R);c.arc(x,top+R,R,Math.PI,0);c.lineTo(x+R,base);c.stroke();c.globalAlpha=.4;c.lineWidth=7*s;c.beginPath();c.arc(x,top+R,R-14*s,Math.PI*1.08,Math.PI*1.36);c.stroke();c.globalAlpha=1;c.fillStyle='#48565f';c.beginPath();c.roundRect(x-R-14*s,base-7*s,2*R+28*s,14*s,5*s);c.fill();
        // Pump with a gauge, and a person who listens.
        c.strokeStyle='#48565f';c.lineWidth=9*s;c.beginPath();c.moveTo(x+R+8*s,base);c.lineTo(w*.68,base);c.stroke();const gx=w*.71,gy=base-34*s;c.fillStyle='#48565f';c.beginPath();c.roundRect(gx-31*s,gy-32*s,62*s,68*s,8*s);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(gx,gy-1*s,24*s,0,tau);c.fill();c.strokeStyle='#c6d2d9';c.lineWidth=3*s;c.beginPath();c.arc(gx,gy-1*s,19*s,Math.PI*.8,Math.PI*2.2);c.stroke();c.save();c.translate(gx,gy-1*s);c.rotate(lerp(-2.2,2.2,shown));c.strokeStyle='#d9493c';c.lineWidth=3.4*s;c.beginPath();c.moveTo(0,4*s);c.lineTo(0,-17*s);c.stroke();c.restore();
        const kx=w*.895,ky=base-150*s;c.fillStyle='#3f7f9c';c.beginPath();c.moveTo(kx-46*s,base);c.quadraticCurveTo(kx-46*s,base-94*s,kx,base-94*s);c.quadraticCurveTo(kx+46*s,base-94*s,kx+46*s,base);c.fill();c.fillStyle='#e8b48c';c.fillRect(kx-9*s,ky+20*s,18*s,40*s);c.beginPath();c.arc(kx,ky,31*s,0,tau);c.fill();c.fillStyle='#4c3324';c.beginPath();c.arc(kx+3*s,ky-6*s,33*s,Math.PI*1.12,.55);c.quadraticCurveTo(kx+8*s,ky-6*s,kx-14*s,ky-18*s);c.fill();c.fillStyle='#2a2622';c.beginPath();c.arc(kx-17*s,ky+1*s,3.4*s,0,tau);c.fill();c.strokeStyle='#8a4a3a';c.lineWidth=2.6*s;c.beginPath();if (shown>.35) {c.arc(kx-16*s,ky+14*s,4*s,0,tau);} else {c.moveTo(kx-24*s,ky+14*s);c.lineTo(kx-10*s,ky+15*s);}c.stroke();
        // Hand behind the ear.
        c.fillStyle='#dba47c';c.beginPath();c.ellipse(kx+7*s,ky+5*s,7*s,10*s,0,0,tau);c.fill();
      }
    });
    aria();stage.describe('En vekkerklokke med en blinkende lampe står under en glassklokke. Lydbølger og lys går ut til en person som ser på.');
    return ()=>{sound.dispose();stage.dispose();};
  },
  answer:'<p>Lyd er svingninger i et stoff. Når lufta er borte, er det ingenting som kan svinge mellom klokka og øret. Lys er en elektromagnetisk bølge og går fint gjennom tomt rom. Slik når sollyset jorda.</p><p>Astronautene på månen brukte radio, selv når de sto rett ved siden av hverandre.</p>'
};

// ---------- Oven and phone ----------
export const heating=(watts,seconds,kilos=.25)=>watts*seconds/(kilos*4180);
const cup={
  id:'em-ovn',type:'reaction',level:'Utfordring',
  prompt:'Mikrobølgeovnen og mobilen sender ut nesten samme type bølger. Hvor mye varmer de?',
  reaction:workHtml({
    goals:['Varm koppen i ovnen i ett minutt.','Prøv det samme med mobilen.','«Å bruke mobilen er som å ha en mikrobølgeovn ved hodet.» Hva er feil med den sammenlikningen?'],
    controls:`${buttons('source','Kilde',[['ovn','Ovn, 800 watt'],['mobil','Mobil, 0,2 watt']])}<button type="button" class="tk-check" data-run>Slå på i 1 minutt</button>`
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),row=card.querySelector('.ph-buttons'),go=card.querySelector('[data-run]');let source='ovn',clock=-1,warm=0;const power={ovn:800,mobil:.2},seconds=60;
    const mark=()=>{for (const b of row.children) b.setAttribute('aria-pressed',String(b.dataset.source===source));};mark();
    row.addEventListener('click',event=>{const b=event.target.closest('[data-source]');if (!b||clock>=0) return;source=b.dataset.source;warm=0;mark();aria();stage.wake();});
    go.addEventListener('click',()=>{if (clock>=0) return;clock=0;warm=0;go.disabled=true;run.say('');stage.wake();});
    const aria=()=>stage.describe(`En kopp med vann ${source==='ovn'?'i en mikrobølgeovn':'ved siden av en mobil'}. Vannet er ${numberText(20+warm,source==='ovn'?0:2)} grader.`);
    function finish() {
      clock=-1;go.disabled=false;aria();if (source==='ovn') {if (run.at===0) {run.reach('Vannet gikk fra 20 til 66 grader på ett minutt.');} else run.say('66 grader på ett minutt.');}
      else if (run.at===0) run.say('Det ble bare 0,01 grad varmere. Prøv ovnen.');
      else if (run.at===1) {go.hidden=true;row.hidden=true;run.reach('Vannet ble 0,01 grad varmere. Mobilen sender ut 4000 ganger mindre energi hvert sekund.');run.choose(['Mobilen sender ut en helt annen type stråling','Ovnen sender ut tusenvis av ganger mer energi','Bølgene fra mobilen treffer ikke hodet'],1,()=>run.reach('Bølgene er nesten like. Det er mengden energi som er forskjellig.'),i=>i===0?'Begge bruker mikrobølger.':'Noen av bølgene treffer hodet. Tenk på hvor mye energi de har med seg.');}
    }
    const stage=scene(card,{
      step(dt){if (clock>=0) {clock=Math.min(seconds,clock+dt*(stage.reduced?120:19));warm=heating(power[source],clock);if (clock>=seconds) finish();}},
      draw(c,w,h) {
        const s=Math.min(w/610,h/380),oven=source==='ovn',on=clock>=0,t=stage.reduced?.4:stage.time;const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e6ece8');g.addColorStop(1,'#cbd8d3');c.fillStyle=g;c.fillRect(0,0,w,h);const base=h*.8;c.fillStyle='#8a5f3e';c.fillRect(0,base,w,h);c.fillStyle='#a5744d';c.fillRect(0,base,w,8*s);
        const cx=w*(oven?.35:.4),cy=base-(oven?42:0)*s;
        if (oven) {const x=w*.36-190*s,y=base-226*s;c.fillStyle='#55646c';c.beginPath();c.roundRect(x,y,400*s,226*s,14*s);c.fill();c.fillStyle=on?'#ffdf9c':'#2a343a';c.beginPath();c.roundRect(x+22*s,y+24*s,276*s,170*s,8*s);c.fill();if (on) glow(c,x+160*s,y+70*s,150*s,'#fff2c4',.8);c.fillStyle='#dfe7ea';c.beginPath();c.roundRect(x+318*s,y+30*s,62*s,32*s,5*s);c.fill();label(c,on?`0:${String(60-Math.floor(clock)).padStart(2,'0')}`.replace('0:60','1:00'):'1:00',x+349*s,y+47*s,{size:16*Math.max(.8,s),halo:false,color:'#14323f'});for (let i=0;i<6;i++) {c.fillStyle='#8fa0aa';c.beginPath();c.arc(x+(331+i%3*18)*s,y+(92+Math.floor(i/3)*22)*s,6*s,0,tau);c.fill();}c.fillStyle='#c6d4da88';c.beginPath();c.ellipse(cx,cy+1*s,88*s,9*s,0,0,tau);c.fill();}
        else {c.save();c.translate(cx+128*s,base-66*s);c.rotate(.1);c.scale(s,s);c.fillStyle='#1b2227';c.beginPath();c.roundRect(-32,-64,64,130,11);c.fill();c.fillStyle='#4aa3e0';c.beginPath();c.roundRect(-27,-55,54,111,5);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(0,-18,13,0,tau);c.fill();c.fillStyle='#2fae62';c.beginPath();c.arc(0,32,11,0,tau);c.fill();c.restore();}
        // Waves towards the cup. Their number shows how much energy is sent.
        if (on) {const n=oven?26:1,random=seeded(3);c.lineCap='round';for (let i=0;i<n;i++) {const u=(t*(oven?1.5:.8)+random())%1,a=random()*tau,from=oven?[cx+Math.cos(a)*125*s,cy-84*s+Math.sin(a)*76*s]:[cx+98*s,cy-74*s],to=[cx+(oven?0:20*s),cy-(oven?42:52)*s],x=lerp(from[0],to[0],u),y=lerp(from[1],to[1],u),q=Math.atan2(to[1]-from[1],to[0]-from[0]);c.save();c.translate(x,y);c.rotate(q);c.globalAlpha=Math.sin(Math.PI*u);c.strokeStyle='#12a594';c.lineWidth=3*s;c.beginPath();for (let k=0;k<=24;k++) c[k?'lineTo':'moveTo']((k/24-1)*36*s,Math.sin(k/24*tau*1.5)*7*s);c.stroke();c.restore();}c.globalAlpha=1;}
        const hot=clamp(warm/60);c.save();c.translate(cx,cy);c.scale(s,s);if (hot>.25) {c.strokeStyle=`rgba(120,140,150,${hot*.8})`;c.lineWidth=4;c.lineCap='round';for (const d of [-16,0,16]) {c.beginPath();for (let i=0;i<=12;i++) {const y=-92-i*4;c[i?'lineTo':'moveTo'](d+Math.sin(i*.6+t*3+d)*5,y);}c.stroke();}}c.strokeStyle='#f6f8f8';c.lineWidth=9;c.beginPath();c.arc(37,-42,19,-1.4,1.4);c.stroke();c.fillStyle='#f6f8f8';c.beginPath();c.roundRect(-37,-80,74,80,[4,4,17,17]);c.fill();c.fillStyle=`rgb(${Math.round(lerp(108,226,hot))},${Math.round(lerp(186,110,hot))},${Math.round(lerp(220,84,hot))})`;c.beginPath();c.ellipse(0,-77,33,7,0,0,tau);c.fill();c.restore();
        // Thermometer beside the cup.
        const tx=w*.84,ty=base-24*s,H=214*s,v=clamp((20+warm)/100);c.strokeStyle='#14323f55';c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();c.moveTo(cx+30*s,cy-60*s);c.lineTo(tx-20*s,ty);c.stroke();c.setLineDash([]);c.fillStyle='#fff';c.strokeStyle='#5b6a72';c.lineWidth=2.4;c.beginPath();c.roundRect(tx-12*s,ty-H,24*s,H,12*s);c.fill();c.stroke();c.beginPath();c.arc(tx,ty,21*s,0,tau);c.fill();c.stroke();c.fillStyle='#e0362b';c.beginPath();c.arc(tx,ty,15*s,0,tau);c.fill();const top=ty-20*s-(H-34*s)*v;c.fillRect(tx-5*s,top,10*s,ty-top);for (const mark of [0,20,40,60,80,100]) {const y=ty-20*s-(H-34*s)*mark/100;c.fillStyle='#14323f';c.fillRect(tx+15*s,y-.8,8*s,1.6);label(c,String(mark),tx+27*s,y,{size:13,align:'left',halo:false,color:'#14323f'});}
        label(c,numberText(20+warm,oven?0:2)+' °C',tx,ty-H-20*s,{size:22,weight:780,halo:false,color:'#14323f'});if (!oven&&on) label(c,`${Math.round(clock)} s`,cx+128*s,base-150*s,{size:18,halo:false,color:'#14323f'});
      }
    });
    aria();return ()=>stage.dispose();
  },
  answer:'<p>Ovnen har en <strong>effekt</strong> på 800&nbsp;watt. Det betyr at den sender ut 800&nbsp;joule energi hvert sekund, inne i en lukket metallboks. En mobil sender ut høyst omtrent 0,2&nbsp;watt, og bare en del av det treffer hodet.</p><p>Fotonene fra begge har for lite energi til å skade DNA-et i cellene. De kan bare varme.</p>'
};

// ---------- Drive a car on the moon ----------
const delay=1.3;
const rover={
  id:'em-bil',type:'reaction',level:'Utfordring',
  prompt:'Du sitter på jorda og styrer en bil på månen. Signalene går med lysfarten og bruker 1,3&nbsp;sekunder hver vei.',
  reaction:workHtml({
    goals:['Kjør til flagget, og stopp før krateret.','Hvor lang tid går det fra du trykker på «Stopp», til du <strong>ser</strong> at bilen stopper?','Til mars kan signalet bruke 10&nbsp;minutter hver vei. Hvordan bør en bil på mars styres?'],
    controls:'<div class="ph-buttons rt-buttons"><button type="button" class="em-drive" data-drive="1">Kjør</button><button type="button" class="em-stop" data-drive="0">Stopp</button></div>'
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),row=card.querySelector('.ph-buttons');let x=.95,v=0,want=0,fallen=0,orders=[],pictures=[],now=0,still=0,seen={x:.95,fallen:0},signals=[];const speed=1.15,flag=[6.5,8.4],edge=9;
    row.addEventListener('click',event=>{const b=event.target.closest('[data-drive]');if (!b||run.at||fallen) return;const go=b.dataset.drive==='1';orders.push([now+delay,go]);signals.push({at:now,up:true,go});run.say(go?'Startsignalet er på vei …':'Stoppsignalet er på vei …');stage.wake();});
    const reset=()=>{x=.95;v=0;want=0;fallen=0;orders=[];pictures=[];signals=[];still=0;seen={x:.95,fallen:0};};
    const stage=scene(card,{
      step(dt) {
        now+=dt;while (orders.length&&orders[0][0]<=now) {want=orders.shift()[1]?1:0;}
        if (!fallen) {v+=(want*speed-v)*Math.min(1,dt*9);if (want===0&&v<.02) v=0;x+=v*dt;if (x>edge+.2) fallen=.01;} else fallen=Math.min(1,fallen+dt*.8);
        pictures.push([now+delay,x,fallen]);while (pictures.length>1&&pictures[1][0]<=now) pictures.shift();if (pictures[0][0]<=now) {const moving=pictures[0][1]!==seen.x;seen={x:pictures[0][1],fallen:pictures[0][2]};still=moving||seen.fallen?0:still+dt;}
        signals=signals.filter(q=>now-q.at<delay);
        if (run.at) return;
        if (seen.fallen>=1) {run.say('Bilen falt i krateret. Stoppsignalet kom for sent fram. Prøv igjen.',false);reset();}
        else if (!orders.length&&!want&&still>.35&&seen.x>1.2) {
          if (seen.x>=flag[0]) {row.hidden=true;run.reach('Du stoppet ved flagget!');run.choose(['1,3 sekunder','2,6 sekunder','0 sekunder'],1,()=>{run.reach('Først må signalet opp til månen. Så må bildet tilbake til deg.');run.choose(['Den får en plan, og kjører resten selv','Med spak og direktebilder fra jorda','Med sterkere radiosignaler, så de går fortere'],0,()=>run.reach('Bilene på mars kjører selv etter en plan fra jorda.'),i=>i===1?'Fra du ser et hinder, tar det 20 minutter før bilen gjør det du vil.':'Alle elektromagnetiske bølger går med lysfarten, også sterke signaler.');},i=>i===0?'Da er signalet framme på månen. Når ser du det?':'Selv lys bruker tid på en så lang vei.');}
          else {run.say('Du stoppet for tidlig. Kjør litt til.',false);still=-99;}
        }
      },
      draw(c,w,h) {
        const s=Math.min(w/610,h/380),top=h*.23,k=w/10.4,ground=h*.76,X=q=>q*k,random=seeded(6);
        // The way between the earth and the moon.
        c.fillStyle='#0a1421';c.fillRect(0,0,w,top);const ex=52*s,mx=w-46*s,ly=top*.46;c.strokeStyle='#ffffff38';c.setLineDash([3,7]);c.lineWidth=2;c.beginPath();c.moveTo(ex,ly);c.lineTo(mx,ly);c.stroke();c.setLineDash([]);const e=c.createRadialGradient(ex-6*s,ly-6*s,1,ex,ly,19*s);e.addColorStop(0,'#8fd0ff');e.addColorStop(1,'#1b5fa8');c.fillStyle=e;c.beginPath();c.arc(ex,ly,19*s,0,tau);c.fill();c.fillStyle='#5fb36a';c.beginPath();c.arc(ex-5*s,ly-3*s,7*s,0,tau);c.arc(ex+7*s,ly+8*s,5*s,0,tau);c.fill();c.fillStyle='#c9c9c2';c.beginPath();c.arc(mx,ly,9*s,0,tau);c.fill();label(c,'jorda',ex,ly+31*s,{size:13});label(c,'månen',mx,ly+31*s,{size:13});
        // Pictures come back all the time. Orders go up.
        const wave=(px,dir,color)=>{c.strokeStyle=color;c.lineWidth=3;c.lineCap='round';c.beginPath();for (let i=0;i<=26;i++) c[i?'lineTo':'moveTo'](px-dir*i/26*34*s,ly+Math.sin(i/26*tau*2)*6*s*Math.sin(Math.PI*i/26));c.stroke();};if (!stage.reduced||now) for (let i=0;i<3;i++) {const u=(now/delay+i/3)%1;c.globalAlpha=.5;wave(lerp(mx-14*s,ex+24*s,u),-1,'#7fc4e8');c.globalAlpha=1;}
        for (const q of signals) {const u=(now-q.at)/delay,px=lerp(ex+24*s,mx-14*s,u),color=q.go?'#5ce08a':'#ff6b5e';glow(c,px,ly,24*s,color,.8);wave(px,1,color);label(c,q.go?'kjør':'stopp',px-12*s,ly-19*s,{size:14,color});}
        // The picture from the moon is 1.3 seconds old.
        c.save();c.beginPath();c.rect(0,top,w,h-top);c.clip();c.fillStyle='#05080d';c.fillRect(0,top,w,h);for (let i=0;i<70;i++) {c.fillStyle=`rgba(255,255,255,${.2+.6*random()})`;c.fillRect(random()*w,top+random()*(ground-top),1.6,1.6);}
        c.fillStyle='#4c4f54';c.beginPath();c.moveTo(0,ground);for (let i=0;i<=24;i++) c.lineTo(i/24*w,ground-(18+14*Math.sin(i*.9)+11*Math.sin(i*.37+1))*s);c.lineTo(w,ground);c.fill();
        const g=c.createLinearGradient(0,ground,0,h);g.addColorStop(0,'#a4a6a8');g.addColorStop(1,'#66696d');c.fillStyle=g;const e0=X(edge),bottom=h*.97;c.beginPath();c.moveTo(0,h+2);c.lineTo(0,ground);c.lineTo(e0,ground);c.quadraticCurveTo(e0+.12*k,ground+30*s,e0+.3*k,bottom);c.lineTo(w,bottom);c.lineTo(w,h+2);c.fill();c.fillStyle='#2a2d31';c.beginPath();c.moveTo(e0,ground);c.quadraticCurveTo(e0+.12*k,ground+30*s,e0+.3*k,bottom);c.lineTo(w,bottom);c.lineTo(w,ground+6*s);c.closePath();c.globalAlpha=.75;c.fill();c.globalAlpha=1;
        for (let i=0;i<13;i++) {const px=random()*X(edge-.4),py=ground+(14+random()*46)*s,r=(4+random()*12)*s;c.fillStyle='#6f7276';c.beginPath();c.ellipse(px,py,r,r*.32,0,0,tau);c.fill();c.fillStyle='#b9bbbd';c.beginPath();c.ellipse(px,py+r*.12,r*.9,r*.22,0,0,tau);c.fill();}
        // The target area.
        c.fillStyle='#ffd23c5c';c.fillRect(X(flag[0]),ground,X(flag[1])-X(flag[0]),7*s);const fx=X(7.5);c.strokeStyle='#e8ecee';c.lineWidth=3*s;c.beginPath();c.moveTo(fx,ground);c.lineTo(fx,ground-92*s);c.stroke();c.fillStyle='#ffd23c';c.beginPath();c.moveTo(fx,ground-92*s);c.lineTo(fx+36*s,ground-80*s);c.lineTo(fx,ground-68*s);c.fill();
        const f=seen.fallen,px=X(seen.x)+f*30*s,py=ground+f*f*(h-ground)*.8,roll=stage.reduced?0:seen.x*k/(11*s);c.save();c.translate(px,py);c.rotate(f*1.5);c.scale(s,s);c.fillStyle='#d9a93c';c.beginPath();c.roundRect(-40,-37,68,17,4);c.fill();c.fillStyle='#e8ecee';c.fillRect(-34,-45,40,8);c.strokeStyle='#cfd8dd';c.lineWidth=3.4;c.beginPath();c.moveTo(16,-37);c.lineTo(16,-68);c.moveTo(-26,-45);c.lineTo(-26,-58);c.stroke();c.fillStyle='#3a464e';c.beginPath();c.roundRect(8,-79,24,13,3);c.fill();c.fillStyle='#8fd0ff';c.beginPath();c.arc(31,-72.500,4.500,0,tau);c.fill();c.fillStyle='#e8ecee';c.beginPath();c.moveTo(-41,-66);c.quadraticCurveTo(-26,-48,-11,-66);c.fill();for (const wx of [-32,-6,20]) {c.fillStyle='#3a464e';c.beginPath();c.arc(wx,-11,11,0,tau);c.fill();c.strokeStyle='#c3cdd3';c.lineWidth=2.4;for (let i=0;i<3;i++) {const a=roll+i*Math.PI/3;c.beginPath();c.moveTo(wx-Math.cos(a)*8,-11-Math.sin(a)*8);c.lineTo(wx+Math.cos(a)*8,-11+Math.sin(a)*8);c.stroke();}}c.restore();c.restore();
        c.fillStyle='#0b151fcc';c.beginPath();c.roundRect(10*s,top+10*s,Math.max(150,176*s),30,8);c.fill();c.fillStyle=stage.reduced||now%1<.6?'#ff5247':'#5a2320';c.beginPath();c.arc(10*s+15,top+10*s+15,5,0,tau);c.fill();label(c,'bilde fra månen',10*s+28,top+10*s+16,{size:14,align:'left',halo:false,color:'#eef6fa'});c.fillStyle='#dbe6ee';c.fillRect(0,top-2,w,2);
      }
    });
    stage.describe('Øverst ser du jorda, månen og signalene mellom dem. Under er bildet fra månen: en bil med seks hjul, et flagg og et krater.');
    return ()=>stage.dispose();
  },
  answer:'<p>Signalet bruker 1,3&nbsp;s opp og bildet 1,3&nbsp;s ned. Du ser alltid det som skjedde for 1,3&nbsp;sekunder siden.</p><p>I 1970 styrte et mannskap på jorda den sovjetiske bilen Lunokhod&nbsp;1 på månen. De måtte lære seg å trykke på bremsen før det så nødvendig ut. Bilene på mars får en plan om morgenen og finner veien rundt steinene selv.</p>'
};
export const doTasks=[energy,atomTask,bell,cup,rover];
