// Exercises about light from atoms where pictures are sorted, placed or compared.
import {glow,label,clamp,lerp,seeded,drawBall,streak} from './nucleon-engine.js?v=20261230-at1';
import {placeHtml,mountPlace,speak} from './task-kit.js?v=20261230-at1';
import {pictures,pic,picChip} from './universet-see.js?v=20261230-at1';
import {tau,Atom,arrow,drawAtom,drawLadder,drawSpectrum,drawElectron,energyOf,heightOf,hue,ringOf,wavePacket} from './atomer-start/atom-kit.js?v=20261230-at1';

const night=(c,w,h,a='#14364a',b='#07131d')=>{const g=c.createRadialGradient(w*.45,h*.4,0,w*.5,h*.5,Math.max(w,h)*.7);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h);};
const still=(level,angle=-.7)=>{const a=new Atom(level);a.angle=angle;a.still=true;return a;};
const four=n=>n<5?1:0,radius=h=>h*.44/ringOf(4);

// ---------- Ground state, excited or ionised ----------
const inAtom=(n,angle)=>(c,w,h)=>{night(c,w,h);drawAtom(c,{x:w/2,y:h/2,R:radius(h)},still(n,angle),{seen:four,numbers:false});};
const onLadder=n=>(c,w,h)=>{night(c,w,h);const box={x:w*.27,y:h*.25,w:w*.48,h:h*.64};drawLadder(c,box,still(n||1),{seen:four,electron:!!n,free:1,ball:.5,title:''});if (!n) drawElectron(c,box.x+box.w*.14,h*.115,7.5);};
const states={
  a:inAtom(1,-2.4),b:onLadder(1),c:inAtom(3,-.5),d:onLadder(2),
  e:(c,w,h)=>{night(c,w,h);const R=radius(h),x=w*.4,y=h*.56;drawAtom(c,{x,y,R:R*.92},still(1),{seen:four,numbers:false,electron:false});streak(c,x+R*.44,y-R*.3,w*.86,h*.17,'#76eea4',5,.8);drawElectron(c,w*.87,h*.165,8);},
  f:onLadder(0)
};
const stateNames={a:'Atom med elektronet på den innerste ringen',b:'Energitrapp med elektronet på nivå 1',c:'Atom med elektronet på den tredje ringen',d:'Energitrapp med elektronet på nivå 2',e:'Atom der elektronet er på vei bort',f:'Energitrapp med elektronet over alle nivåene'};
const bare=(id,name)=>`<button type="button" class="pl-chip un-pic at-pic" data-pl-chip="${id}" aria-pressed="false" aria-label="${name}">${pic(id)}</button>`;
const bin=(id,title,extra='')=>`<div class="pl-target pl-bin" data-pl-target="${id}" data-pl-name="${title}"><h3>${title}</h3>${extra}</div>`;
const sorting={
  id:'atom-02',type:'reaction',level:'Start',
  prompt:'Hva har skjedd med hydrogenatomet på hvert bilde? Bildene viser enten atomet eller energien.',
  reaction:placeHtml({chips:Object.entries(stateNames).map(([id,name])=>bare(id,name)),board:`<div class="pl-board pl-bins at-states" style="--bins:3">${bin('grunn','Grunntilstand')}${bin('eksitert','Eksitert')}${bin('ion','Ionisert')}</div>`}),
  mountFigure(card,api){const stop=pictures(card,states),end=mountPlace(card,{a:'grunn',b:'grunn',c:'eksitert',d:'eksitert',e:'ion',f:'ion'},{...api,done:'Riktig! Ring og trappetrinn viser det samme nivået.',hint:n=>`${n===1?'Ett bilde ligger':n+' bilder ligger'} feil. Se om elektronet er på laveste nivå, på et høyere nivå eller helt fritt.`});return ()=>{stop();end();};},
  answer:'<p>I <strong>grunntilstanden</strong> er elektronet på det laveste nivået. Når atomet får energi og elektronet går til et høyere nivå, er atomet <strong>eksitert</strong>. Får det så mye energi at elektronet slipper fri, blir atomet <strong>ionisert</strong>. Da er det et positivt ion igjen.</p>'
};

// ---------- How a neon sign lights up ----------
const tube=(c,w,h,lit=0)=>{night(c,w,h,'#1a2433','#0a1019');if (lit) glow(c,w/2,h/2,w*.62,'#ff5a2a',.55*lit);const y=h*.5,q=h*.3;c.fillStyle=lit?'#ff6a3533':'#9cc5d81c';c.strokeStyle='#b9d6e2aa';c.lineWidth=2;c.beginPath();c.roundRect(w*.05,y-q,w*.9,q*2,q);c.fill();c.stroke();};
const neon=(c,x,y,r,level,angle=-.8)=>{c.strokeStyle='#8fb2c4';c.lineWidth=1.2;for (const k of [.52,1]) {c.globalAlpha=.65;c.beginPath();c.arc(x,y,r*k,0,tau);c.stroke();}c.globalAlpha=1;glow(c,x,y,r*.6,'#ff9a5c',.7);drawBall(c,'p',x,y,r*.22);const q=r*lerp(.52,1,level),px=x+Math.cos(angle)*q,py=y+Math.sin(angle)*q;drawElectron(c,px,py,Math.max(4.5,r*.13));return [px,py];};
const steps={
  fart(c,w,h){tube(c,w,h);for (const [x,y] of [[.3,.38],[.52,.57],[.74,.42]]) {streak(c,w*(x-.17),h*y,w*x,h*y,'#76eea4',4,.85);drawElectron(c,w*x,h*y,6);}for (const [t,x] of [['−',.1],['+',.9]]) label(c,t,w*x,h*.5,{size:h*.2,color:'#ffe08a'});},
  treff(c,w,h){night(c,w,h);neon(c,w*.64,h*.5,h*.36,0,-2.5);streak(c,w*.06,h*.62,w*.42,h*.42,'#76eea4',5,.85);drawElectron(c,w*.44,h*.4,7);c.strokeStyle='#ffe08a';c.lineWidth=2.4;for (const a of [-2.7,-2.1,-1.5,2.7]) {c.beginPath();c.moveTo(w*.5+Math.cos(a)*h*.1,h*.37+Math.sin(a)*h*.1);c.lineTo(w*.5+Math.cos(a)*h*.19,h*.37+Math.sin(a)*h*.19);c.stroke();}},
  opp(c,w,h){night(c,w,h);const x=w*.5,y=h*.52,r=h*.4;neon(c,x,y,r,1,-.6);arrow(c,x+Math.cos(-.6)*r*.55,y+Math.sin(-.6)*r*.55,x+Math.cos(-.6)*r*.84,y+Math.sin(-.6)*r*.84,'#ffe08a',{width:3.4,head:8});},
  ned(c,w,h){night(c,w,h);const x=w*.34,y=h*.54,r=h*.38;neon(c,x,y,r,0,-.6);arrow(c,x+Math.cos(-.6)*r*.98,y+Math.sin(-.6)*r*.98,x+Math.cos(-.6)*r*.7,y+Math.sin(-.6)*r*.7,'#ffe08a',{width:3.4,head:8});wavePacket(c,w*.79,h*.3,-.3,w*.13,640);},
  skilt(c,w,h){c.fillStyle='#1d1418';c.fillRect(0,0,w,h);c.strokeStyle='#ffffff0d';c.lineWidth=1;for (let y=0;y<h;y+=h/7) {c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}glow(c,w/2,h/2,w*.6,'#ff4a20',.6);c.font=`700 ${Math.min(h*.36,w*.23)}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#ff5a2a';c.lineWidth=h*.06;c.strokeText('ÅPENT',w/2,h*.53);c.strokeStyle='#ffd9c4';c.lineWidth=h*.022;c.strokeText('ÅPENT',w/2,h*.53);}
};
const story=[['fart','Strømmen gir elektroner fart gjennom røret'],['treff','Et elektron kolliderer med et neonatom'],['opp','Et elektron i atomet hopper opp'],['ned','Elektronet faller, og et foton går ut'],['skilt','Fotoner fra mange atomer lyser opp skiltet']];
const sign={
  id:'atom-08',type:'reaction',level:'Start',
  prompt:'Et neonskilt blir slått på. Sett bildene i rekkefølge.',
  reaction:placeHtml({chips:story.map(([id,name])=>picChip(id,name)),board:`<ol class="pl-board un-row un-five" style="--n:5">${story.map(([id],i)=>`<li class="pl-slot"><span>${i+1}</span><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="plass ${i+1}"></div></li>`).join('')}</ol>`}),
  mountFigure(card,api){const stop=pictures(card,steps),end=mountPlace(card,Object.fromEntries(story.map(([id])=>[id,id])),{...api,done:'Riktig! Kollisjonen gir energien, og fallet gir lyset.',hint:n=>`${n} bilder ligger feil. Hva må skje før elektronet i atomet kan falle ned?`});return ()=>{stop();end();};},
  answer:'<p>Strømmen gir elektroner fart. Når ett av dem kolliderer med et atom, kan atomet få energi og bli <strong>eksitert</strong>. Når elektronet i atomet faller ned igjen, sendes det ut et <strong>foton</strong>.</p><p>Neon lyser rødoransje. Skilt med andre farger har andre gasser i seg.</p>'
};

// ---------- Four drawings ----------
const sketch=(from,to,extra)=>(c,w,h)=>{night(c,w,h);const R=radius(h)*.94,x=w*.38,y=h*.53;drawAtom(c,{x,y,R},still(to??1,-.55),{seen:n=>n<4?1:0,numbers:false,electron:to!==null});if (from) {const a=-.16,p=ringOf(from)*R,q=ringOf(to)*R;arrow(c,x+Math.cos(a)*p,y+Math.sin(a)*p,x+Math.cos(a)*q,y+Math.sin(a)*q,'#ffe08a',{width:3.6,head:9});}extra(c,x,y,R,w,h);};
const out=(c,x,y,R,w,h)=>wavePacket(c,w*.83,h*.27,-.35,w*.12,600);
const drawings={
  opp:sketch(1,3,out),
  ned:sketch(3,1,out),
  kjerne:sketch(null,1,(c,x,y,R,w,h)=>{wavePacket(c,x+R*.5,y+R*.38,.62,w*.09,600);arrow(c,x+R*.72,y+R*.54,x+R*.92,y+R*.69,'#ffcf5c',{width:3,head:8});}),
  bort:sketch(null,null,(c,x,y,R,w,h)=>{streak(c,x+R*.3,y-R*.18,w*.82,h*.22,'#ffcf5c',7,.85);drawElectron(c,w*.84,h*.2,8);})
};
const voices={
  opp:['Nora','Elektronet hopper opp, og et foton går ut','Når elektronet hopper opp, <strong>får</strong> atomet energi. Da kan det ikke sende ut et foton samtidig.'],
  ned:['Ali','Elektronet faller, og et foton går ut',''],
  kjerne:['Emma','Fotonet kommer ut fra kjernen','Synlig lys kommer ikke fra kjernen. Det kommer når et elektron skifter nivå.'],
  bort:['Jonas','Elektronet flyr ut som lys','Elektronet blir ikke til lys. Det blir i atomet, og det er et foton som går ut.']
};
const mix=list=>[...list].sort(()=>Math.random()-.5);
const cartoon={
  id:'at-tegning',type:'reaction',level:'Start',
  prompt:'Fire elever har tegnet hvordan et atom sender ut lys. Hvem har tegnet riktig?',
  reaction:'<div class="tk at-cards"></div>',
  mountFigure(card,{onCheck}) {
    const host=card.querySelector('.at-cards');host.innerHTML=`<div class="at-four">${mix(Object.keys(voices)).map(id=>`<button type="button" data-voice="${id}" aria-label="${voices[id][0]}: ${voices[id][1]}">${pic(id)}<b>${voices[id][0]}</b><span>${voices[id][1]}</span></button>`).join('')}</div><p class="tk-say" role="status"></p>`;
    const say=host.querySelector('.tk-say'),stop=pictures(card,drawings);
    host.addEventListener('click',event=>{const b=event.target.closest('[data-voice]');if (!b) return;const right=b.dataset.voice==='ned';b.dataset.ok=String(right);speak(say,right?'Riktig! Atomet mister energi når elektronet faller. Fotonet tar med seg den energien.':voices[b.dataset.voice][2],right);if (right) onCheck(true);});
    return stop;
  },
  answer:'<p>Atomet sender ut lys når et elektron faller fra et høyere til et lavere nivå. Fotonet får energien som atomet mister.</p>'
};

// ---------- What kind of spectrum? ----------
const candle=(c,x,y,s)=>{c.fillStyle='#e9dfc8';c.beginPath();c.roundRect(x-11*s,y,22*s,46*s,3*s);c.fill();c.strokeStyle='#3a2c20';c.lineWidth=2.4*s;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-9*s);c.stroke();glow(c,x,y-26*s,56*s,'#ffb648',.9);c.fillStyle='#ffd873';c.beginPath();c.moveTo(x,y-58*s);c.bezierCurveTo(x+17*s,y-30*s,x+14*s,y-7*s,x,y-6*s);c.bezierCurveTo(x-14*s,y-7*s,x-17*s,y-30*s,x,y-58*s);c.fill();c.fillStyle='#fff6d8';c.beginPath();c.ellipse(x,y-20*s,5.5*s,12*s,0,0,tau);c.fill();};
const sources={
  pare(c,w,h){night(c,w,h,'#2d2a24','#12100d');const x=w/2,y=h*.43,s=h/100;glow(c,x,y,h*.72,'#ffcf7a',.8);c.fillStyle='#fff0c21f';c.strokeStyle='#fff0c2cc';c.lineWidth=2*s;c.beginPath();c.arc(x,y,27*s,Math.PI*.7,Math.PI*2.3);c.lineTo(x+10*s,y+38*s);c.lineTo(x-10*s,y+38*s);c.closePath();c.fill();c.stroke();c.strokeStyle='#fff8df';c.lineWidth=2.8*s;c.beginPath();c.moveTo(x-6*s,y+34*s);c.lineTo(x-11*s,y-2*s);for (let i=0;i<5;i++) c.lineTo(x-8*s+i*4*s,y+(i%2?-3:-11)*s);c.lineTo(x+11*s,y-2*s);c.lineTo(x+6*s,y+34*s);c.stroke();c.fillStyle='#9aa4ab';c.fillRect(x-10*s,y+38*s,20*s,14*s);},
  lys(c,w,h){night(c,w,h,'#33221a','#120b08');candle(c,w/2,h*.6,h/108);},
  neon:steps.skilt,
  gate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#141a30');g.addColorStop(1,'#33302c');c.fillStyle=g;c.fillRect(0,0,w,h);const x=w*.34,s=h/100;c.fillStyle='#ffb52e2e';c.beginPath();c.moveTo(x+34*s,20*s);c.lineTo(x-6*s,h);c.lineTo(x+82*s,h);c.fill();c.strokeStyle='#77828c';c.lineWidth=4*s;c.beginPath();c.moveTo(x,h);c.lineTo(x,24*s);c.quadraticCurveTo(x,14*s,x+16*s,14*s);c.lineTo(x+26*s,15*s);c.stroke();glow(c,x+36*s,18*s,44*s,'#ffb52e',1);c.fillStyle='#ffe2a0';c.beginPath();c.roundRect(x+24*s,12*s,26*s,9*s,4*s);c.fill();c.fillStyle='#8a6a2f';c.fillRect(0,h*.93,w,h*.07);},
  nord(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#071329');g.addColorStop(1,'#123244');c.fillStyle=g;c.fillRect(0,0,w,h);const r=seeded(5);c.fillStyle='#fff';for (let i=0;i<28;i++) c.fillRect(r()*w,r()*h*.6,1.2,1.2);for (let x=0;x<w;x+=2) {const y=h*(.5+.14*Math.sin(x/w*5+1)),q=h*(.34+.09*Math.sin(x/w*17)),g=c.createLinearGradient(0,y-q,0,y);g.addColorStop(0,'#c04a9a00');g.addColorStop(.4,'#5dff9a55');g.addColorStop(1,'#8dffb8dd');c.fillStyle=g;c.fillRect(x,y-q,2,q);}c.fillStyle='#050c14';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.8);c.lineTo(w*.2,h*.66);c.lineTo(w*.36,h*.8);c.lineTo(w*.6,h*.62);c.lineTo(w*.82,h*.82);c.lineTo(w,h*.7);c.lineTo(w,h);c.fill();},
  sol(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4aa3d8');g.addColorStop(1,'#cdeaf2');c.fillStyle=g;c.fillRect(0,0,w,h);glow(c,w*.5,h*.4,h*.62,'#fff3b8',1);c.fillStyle='#fff6cf';c.beginPath();c.arc(w*.5,h*.4,h*.19,0,tau);c.fill();c.fillStyle='#4d8b57';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.84);c.quadraticCurveTo(w*.5,h*.68,w,h*.86);c.lineTo(w,h);c.fill();},
  stjerne(c,w,h){night(c,w,h,'#101b3c','#050914');const r=seeded(8);c.fillStyle='#fff';for (let i=0;i<34;i++) {c.globalAlpha=.4+.5*r();c.fillRect(r()*w,r()*h,1.3,1.3);}c.globalAlpha=1;const x=w*.5,y=h*.46;glow(c,x,y,h*.46,'#a9c8ff',1);c.strokeStyle='#dbe8ff';c.lineWidth=1.8;for (const [a,b] of [[h*.36,0],[0,h*.36]]) {c.beginPath();c.moveTo(x-a,y-b);c.lineTo(x+a,y+b);c.stroke();}c.fillStyle='#fff';c.beginPath();c.arc(x,y,h*.055,0,tau);c.fill();},
  alle(c,w,h){drawSpectrum(c,{x:1,y:1,w:w-2,h:h-2},{full:1});},
  linjer(c,w,h){drawSpectrum(c,{x:1,y:1,w:w-2,h:h-2},{lines:[434,500,546,588,640,692].map(nm=>({nm}))});},
  morke(c,w,h){drawSpectrum(c,{x:1,y:1,w:w-2,h:h-2},{full:1,dark:[397,434,486,517,589,656].map(nm=>({nm,depth:.9,wide:3}))});}
};
const light=[['pare','Glødepære'],['lys','Stearinlys'],['neon','Neonskilt'],['gate','Gul gatelykt (natrium)'],['nord','Nordlys'],['sol','Sola'],['stjerne','En stjerne']];
const lightBin=(id,title)=>bin(id,title,`<div class="at-band">${pic(id)}</div>`);
const kinds={
  id:'at-kilder',type:'reaction',level:'Bruk',
  prompt:'Hvilket spekter gir hver lyskilde?',
  reaction:placeHtml({chips:light.map(([id,name])=>picChip(id,name)),board:`<div class="pl-board pl-bins at-kinds" style="--bins:3">${lightBin('alle','Alle farger')}${lightBin('linjer','Bare lyse linjer')}${lightBin('morke','Alle farger med mørke linjer')}</div>`}),
  mountFigure(card,api){const stop=pictures(card,sources),end=mountPlace(card,{pare:'alle',lys:'alle',neon:'linjer',gate:'linjer',nord:'linjer',sol:'morke',stjerne:'morke'},{...api,done:'Riktig! Det kommer an på om noe gløder, om en gass lyser, eller om lyset går gjennom en gass.',hint:n=>`${n===1?'Ett bilde ligger':n+' bilder ligger'} feil. Er det noe fast som gløder, en gass som lyser, eller lys som har gått gjennom en gass?`});return ()=>{stop();end();};},
  answer:'<ul><li><strong>Noe som gløder</strong>, sender ut alle farger. I stearinlyset er det små sotkorn som gløder.</li><li><strong>En gass som lyser</strong>, sender bare ut fargene til sine egne atomer.</li><li><strong>Sola og stjernene</strong> gløder innerst, men lyset går gjennom et kjøligere ytre lag. Atomene der tar bort noen av fargene.</li></ul>'
};

// ---------- Three cameras ----------
const H=[410.2,434,486.1,656.3];
const views={
  hel(c,w,h){drawSpectrum(c,{x:1,y:1,w:w-2,h:h-2},{full:1});},
  mork(c,w,h){drawSpectrum(c,{x:1,y:1,w:w-2,h:h-2},{full:1,dark:H.map(nm=>({nm,wide:4}))});},
  lyse(c,w,h){drawSpectrum(c,{x:1,y:1,w:w-2,h:h-2},{lines:H.map(nm=>({nm}))});},
  tom(c,w,h){drawSpectrum(c,{x:1,y:1,w:w-2,h:h-2},{});},
  rigg(c,w,h){
    night(c,w,h);const s=Math.min(w/640,h/178),y=h*.36,lx=w*.07,g0=w*.4,g1=w*.62,cam=(x,yy,turn,name)=>{c.save();c.translate(x,yy);c.rotate(turn);c.fillStyle='#5d717e';c.beginPath();c.roundRect(-4*s,-19*s,46*s,38*s,6*s);c.fill();c.fillStyle='#2a3a45';c.fillRect(-16*s,-12*s,14*s,24*s);c.fillStyle='#9fd4ea';c.beginPath();c.ellipse(-16*s,0,4*s,11*s,0,0,tau);c.fill();c.restore();label(c,name,x+Math.cos(turn)*19*s,yy+Math.sin(turn)*19*s,{size:clamp(22*s,14,26),weight:780});};
    const beam=(x1,x2,a)=>{const g=c.createLinearGradient(0,y-16*s,0,y+16*s);['#ff5a4a','#ffd24a','#7dff8a','#5ab4ff','#a06bff'].forEach((q,i)=>g.addColorStop(i/4,q));c.globalAlpha=a*.3;c.fillStyle='#fff';c.fillRect(x1,y-15*s,x2-x1,30*s);c.globalAlpha=a*.35;c.fillStyle=g;c.fillRect(x1,y-15*s,x2-x1,30*s);c.globalAlpha=1;};
    beam(lx+20*s,g0,1);beam(g0,g1,.8);beam(g1,w*.88,.7);glow(c,lx,y,72*s,'#fff0c2',1);c.fillStyle='#fff6da';c.beginPath();c.arc(lx,y,21*s,0,tau);c.fill();c.fillStyle='#8a98a2';c.fillRect(lx-10*s,y+20*s,20*s,17*s);label(c,'hvit lampe',Math.max(lx+4*s,42),y+53*s,{size:clamp(17*s,12.5,18)});
    c.fillStyle='#ff7ac92b';c.strokeStyle='#cfe3ec';c.lineWidth=2;c.beginPath();c.roundRect(g0,y-31*s,g1-g0,62*s,31*s);c.fill();c.stroke();const r=seeded(6);for (let i=0;i<26;i++) {c.fillStyle='#ffb6dd';c.globalAlpha=.75;c.beginPath();c.arc(lerp(g0+22*s,g1-22*s,r()),y+(r()-.5)*42*s,2.6*s,0,tau);c.fill();}c.globalAlpha=1;label(c,'hydrogengass',(g0+g1)/2,y-45*s,{size:clamp(17*s,12.5,18)});
    // Mirror glass that sends a little of the light to camera A.
    const mx=w*.25;c.strokeStyle='#cfe9f5';c.lineWidth=3*s;c.beginPath();c.moveTo(mx-19*s,y-19*s);c.lineTo(mx+19*s,y+19*s);c.stroke();c.globalAlpha=.25;c.fillStyle='#fff';c.fillRect(mx-9*s,y,18*s,h*.27);c.globalAlpha=1;cam(mx,h*.72,Math.PI/2,'A');cam(w*.89,y,0,'B');cam((g0+g1)/2,h*.77,Math.PI/2,'C');
  }
};
const cameras={
  id:'atom-15',type:'reaction',level:'Utfordring',
  prompt:'Hvitt lys går gjennom et rør med hydrogengass. Hvilket spekter tar hvert kamera bilde av?',
  reaction:placeHtml({chips:[['hel','Alle farger'],['mork','Alle farger med mørke linjer'],['lyse','Lyse linjer'],['tom','Helt mørkt']].map(([id,name])=>bare(id,name)),board:`<div class="pl-board at-lab"><div class="at-rig">${pic('rigg','En lampe lyser gjennom et rør med hydrogengass. Kamera A ser lyset før gassen, kamera B ser det etter gassen, og kamera C ser på gassen fra siden.')}</div><ol class="un-row" style="--n:4">${[['hel','A: lyset før gassen'],['mork','B: rett gjennom gassen'],['lyse','C: gassen fra siden'],['tom','Passer ikke']].map(([id,name])=>`<li class="pl-slot"><span>${name}</span><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="${name}"></div></li>`).join('')}</ol></div>`}),
  mountFigure(card,api){const stop=pictures(card,views),end=mountPlace(card,{hel:'hel',mork:'mork',lyse:'lyse',tom:'tom'},{...api,done:'Riktig! Lyset som mangler i B, finner du igjen i C.',hint:n=>`${n} bilder ligger feil. Hva gjør atomene med fotonene de tar opp?`});return ()=>{stop();end();};},
  answer:'<p>A ser det hvite lyset fra lampa. Atomene i gassen tar opp noen få bølgelengder, så B ser <strong>mørke linjer</strong>. Atomene sender lyset ut igjen i alle retninger. Derfor ser C <strong>lyse linjer</strong> på de samme plassene.</p>'
};

// ---------- Two photons ----------
const scale=[['radiobølger',1],['mikrobølger',2],['infrarød stråling',3],['rødt lys',4],['gult lys',5],['grønt lys',6],['blått lys',7],['fiolett lys',8],['UV-stråling',9],['røntgenstråling',10]],nmOf={4:650,5:585,6:535,7:460,8:420};
const between=(a,b)=>a+Math.random()*(b-a),two=(a,b,gap)=>{let p,q;do {p=between(a,b);q=between(a,b);} while (Math.abs(p-q)<gap);return [p,q];};
const rounds=[
  ()=>{const [a,b]=mix([4,5,6,7,8]);return {cards:[a,b].map(i=>({text:scale[i-1][0],nm:nmOf[i],wave:1,score:i})),why:'Lys nærmere fiolett har mer energi per foton. Lys nærmere rødt har mindre.'};},
  ()=>{const list=two(420,680,90);return {cards:list.map(nm=>({text:'',nm,wave:2,score:-nm})),why:'Tettere bølgetopper betyr kortere bølgelengde og mer energi.'};},
  ()=>{const list=two(400,700,50).map(v=>Math.round(v/10)*10);return {cards:list.map(nm=>({text:nm+' nm',score:-nm})),why:'Kortere bølgelengde gir mer energi per foton.'};},
  ()=>{const list=two(4,7.5,.5).map(v=>Math.round(v*10)/10);return {cards:list.map(f=>({text:`${String(f).replace('.',',')} · 10<sup>14</sup> Hz`,score:f})),why:'Høyere frekvens gir mer energi per foton.'};},
  ()=>{const [a,b]=mix([1,2,3,6,9,10]);return {cards:[a,b].map(i=>({text:i===6?'synlig lys':scale[i-1][0],score:i})),why:'Rekkefølgen er radiobølger, mikrobølger, infrarødt, synlig lys, UV og røntgen. Energien per foton øker hele veien.'};},
  ()=>{const i=[4,6,7][Math.floor(Math.random()*3)],nm=nmOf[i]+(Math.random()<.5?-1:1)*Math.round(between(8,12))*10;return {cards:mix([{text:scale[i-1][0],nm:nmOf[i],wave:1,score:-nmOf[i]},{text:nm+' nm',score:-nm}]),why:`${scale[i-1][0][0].toUpperCase()+scale[i-1][0].slice(1)} har en bølgelengde på omtrent ${nmOf[i]} nm. Kortere bølgelengde gir mer energi.`};}
];
const duel={
  id:'at-duell',type:'reaction',level:'Start',
  prompt:'Hvilket foton har mest energi? Klarer du fem på rad?',
  reaction:'<div class="tk at-duel"><div class="at-pair"></div><div class="at-foot"><ol class="at-row" aria-label="Riktige på rad">'+'<li></li>'.repeat(5)+'</ol><p class="tk-say" role="status"></p><button type="button" class="tk-check" hidden>Neste par</button></div></div>',
  mountFigure(card,{onCheck}) {
    const pair=card.querySelector('.at-pair'),say=card.querySelector('.tk-say'),next=card.querySelector('.tk-check'),dots=[...card.querySelectorAll('.at-row li')];let row=0,round=null,stop=null,last=-1,won=false,missed=false;
    const show=()=>{dots.forEach((d,i)=>d.toggleAttribute('data-on',i<row));card.querySelector('.at-row').setAttribute('aria-label',`${row} av 5 riktige på rad`);};
    function deal() {
      // The first pairs are the easiest. After that all kinds are mixed.
      let i=won||row>4?Math.floor(Math.random()*rounds.length):Math.min(row,rounds.length-1);if (i===last) i=(i+1)%rounds.length;last=i;round=rounds[i]();missed=false;stop?.();
      pair.innerHTML=round.cards.map((q,k)=>`<button type="button" data-side="${k}"${q.text?'':` aria-label="Bølge ${k+1}: ${Math.round(q.nm)} nanometer"`}>${q.wave?pic('p'+k):''}${q.text?`<b${q.wave?'':' data-big'}>${q.text}</b>`:''}</button>`).join('');
      stop=pictures(card,Object.fromEntries(round.cards.map((q,k)=>['p'+k,(c,w,h)=>{night(c,w,h);const color=q.wave===1?hue(q.nm):'#e6f0f4',n=w/lerp(26,58,clamp((q.nm-400)/300));glow(c,w/2,h/2,w*.4,color,.28);c.strokeStyle=color;c.lineWidth=3.4;c.lineCap='round';c.beginPath();for (let x=w*.07;x<=w*.93;x+=1.5) {const u=(x/w-.07)/.86;c.lineTo(x,h/2+Math.sin(u*n*tau*.86)*h*.27*Math.sin(u*Math.PI)**.4);}c.stroke();}])));
      speak(say,'');next.hidden=true;show();
    }
    pair.addEventListener('click',event=>{const b=event.target.closest('[data-side]');if (!b||!next.hidden) return;const k=+b.dataset.side,right=round.cards[k].score>round.cards[1-k].score;b.dataset.ok=String(right);
      if (!right) {row=0;missed=true;speak(say,round.why,false);show();return;}
      if (!missed) row=Math.min(5,row+1);show();next.hidden=false;if (row===5&&!won) {won=true;onCheck(true);speak(say,'Fem på rad! Du kan fortsette så lenge du vil.',true);} else speak(say,'Riktig! '+round.why,true);
    });
    next.addEventListener('click',()=>{if (row===5) row=0;deal();pair.querySelector('button').focus({preventScroll:true});});
    deal();return ()=>stop?.();
  },
  answer:'<p>Kort bølgelengde og høy frekvens gir mye energi per foton. I synlig lys har fiolett mest og rødt minst.</p>'
};
export const seeTasks={sorting,sign,cartoon,kinds,cameras,duel};
