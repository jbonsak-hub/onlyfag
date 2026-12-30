// Exercises about stars and the universe where pictures are placed or sorted.
import {glow,label,clamp,seeded} from './nucleon-engine.js?v=20261230-bf1';
import {placeHtml,mountPlace} from './task-kit.js?v=20261230-bf1';
import {tau,drawStar,drawEarth,drawGalaxy,ball,starColor,makeSky,paintSky} from './universet-start/star-kit.js?v=20261230-bf1';
import {hue} from './atomer-start/atom-kit.js?v=20261230-bf1';
import {starLines} from './universet-start/chapters-motion.js?v=20261230-bf1';

const sky=makeSky(46,7);
// Small still pictures that follow the size of their card.
export function pictures(card,paint) {
  const watch=new ResizeObserver(entries=>{for (const {target:canvas} of entries) {const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio||1);if (!w) continue;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);const c=canvas.getContext('2d');c.scale(d,d);paint[canvas.dataset.pic](c,w,h);}});
  for (const canvas of card.querySelectorAll('[data-pic]')) watch.observe(canvas);return ()=>watch.disconnect();
}
export const pic=(id,text='')=>`<canvas data-pic="${id}"${text?` role="img" aria-label="${text}"`:' aria-hidden="true"'}></canvas>`;
export const picChip=(id,name)=>`<button type="button" class="pl-chip un-pic" data-pl-chip="${id}" aria-pressed="false">${pic(id)}<span>${name}</span></button>`;
const night=(c,w,h)=>paintSky(c,w,h,sky,{alpha:.7});
const planets=[[.22,.022,'#b9b0a6'],[.32,.032,'#f1d9a3'],[.43,.034,'#6fb7ff'],[.54,.026,'#e07a4f'],[.74,.06,'#e6c08e'],[.94,.052,'#ead9a5']];
const paint={
  jorda(c,w,h){night(c,w,h);drawEarth(c,w/2,h/2,h*.34);},
  sola(c,w,h){night(c,w,h);drawStar(c,w/2,h/2,h*.34,5800);},
  solsystemet(c,w,h){night(c,w,h);const x=w*.5,y=h*.5,R=Math.min(w*.49,h*.98);c.strokeStyle='#ffffff40';c.lineWidth=1;for (const [d] of planets) {c.beginPath();c.ellipse(x,y,R*d,R*d*.44,0,0,tau);c.stroke();}drawStar(c,x,y,h*.075,5800);planets.forEach(([d,r,color],i)=>{const a=i*2.1+.6;ball(c,x+Math.cos(a)*R*d,y+Math.sin(a)*R*d*.44,Math.max(1.8,h*r*.8),'#fff',color);});},
  melkeveien(c,w,h){night(c,w,h);drawGalaxy(c,w/2,h/2,Math.min(w*.52,h*.74),{tilt:.56,turn:-.3,seed:3});},
  universet(c,w,h){c.fillStyle='#04070f';c.fillRect(0,0,w,h);const random=seeded(8);for (let i=0;i<34;i++) {const near=random()**2;drawGalaxy(c,random()*w,random()*h,h*(.05+.16*near),{tilt:.3+.6*random(),turn:random()*3,tint:['#9db9ff','#ffd2a1','#c4b4ff'][i%3],seed:3+i%3,alpha:.55+.45*near});}},
  mane(c,w,h){night(c,w,h);const x=w/2,y=h/2,r=h*.33;ball(c,x,y,r,'#f6f5ef','#8d8d88');c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();c.fillStyle='#8f908c66';for (const [dx,dy,k] of [[-.3,-.35,.34],[.2,-.3,.26],[-.4,.15,.3],[.35,.35,.15],[.05,.55,.12],[.45,-.05,.17]]) {c.beginPath();c.ellipse(x+dx*r,y+dy*r,k*r,k*r*.82,dx,0,tau);c.fill();}c.restore();},
  neptun(c,w,h){night(c,w,h);const x=w/2,y=h/2,r=h*.3;glow(c,x,y,r*1.7,'#4f7bff',.4);ball(c,x,y,r,'#9cc3ff','#2446ab');c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();c.strokeStyle='#cfe2ff55';c.lineWidth=r*.09;for (const d of [-.45,-.1,.4]) {c.beginPath();c.ellipse(x,y+d*r,r*1.1,r*.14,-.1,0,tau);c.stroke();}c.fillStyle='#1c378e99';c.beginPath();c.ellipse(x-r*.25,y+r*.15,r*.24,r*.12,-.1,0,tau);c.fill();c.restore();},
  proxima(c,w,h){night(c,w,h);drawStar(c,w/2,h/2,h*.12,3000);},
  sentrum(c,w,h){c.fillStyle='#04070f';c.fillRect(0,0,w,h);drawGalaxy(c,w*.5,h*.5,w*.95,{tilt:.6,turn:-.3,seed:3,fine:true});c.strokeStyle='#ffe89a';c.lineWidth=2;c.beginPath();c.arc(w/2,h/2,h*.2,0,tau);c.stroke();},
  andromeda(c,w,h){night(c,w,h);drawGalaxy(c,w/2,h/2,Math.min(w*.56,h*.8),{tilt:.32,turn:-.5,tint:'#c4b4ff',seed:12});}
};

// ---------- From small to large ----------
const steps=[['jorda','Jorda'],['sola','Sola'],['solsystemet','Solsystemet'],['melkeveien','Melkeveien'],['universet','Universet']];
const size={
  id:'un-sted',type:'reaction',level:'Start',
  prompt:'Sett bildene i rekkefølge fra minst til størst.',
  reaction:placeHtml({chips:steps.map(([id,name])=>picChip(id,name)),board:`<ol class="pl-board un-row un-five" style="--n:5">${steps.map(([id],i)=>`<li class="pl-slot"><span>${i===0?'Minst':i===4?'Størst':'&nbsp;'}</span><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="plass ${i+1}"></div></li>`).join('')}</ol>`}),
  mountFigure(card,api){const stop=pictures(card,paint),end=mountPlace(card,Object.fromEntries(steps.map(([id])=>[id,id])),{...api,done:'Riktig! Hvert bilde får plass inni det neste.',hint:n=>`${n} bilder ligger feil. Tenk på hva som får plass inni hva.`});return ()=>{stop();end();};},
  answer:'<p>Sola er en <strong>stjerne</strong>. Den er så stor at jorda får plass 109&nbsp;ganger på rad tvers over. Sola og planetene rundt er solsystemet.</p><p>Melkeveien er en <strong>galakse</strong>: over hundre milliarder stjerner, gass og støv som holdes sammen av tyngdekraften. Sola er bare én av stjernene. Det finnes milliarder av galakser i universet.</p>'
};

// ---------- How long has the light travelled? ----------
const trips=[['mane','månen','1,3 sekunder'],['sola','sola','8 minutter'],['neptun','Neptun','4 timer'],['proxima','den nærmeste stjerna utenfor solsystemet','4 år'],['sentrum','midten av Melkeveien','26 000 år'],['andromeda','Andromeda&shy;galaksen','2,5 millioner år']];
const mixRows=board=>{const rows=[...board.children];for (let i=rows.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]];}board.append(...rows);};
const distance={
  id:'un-avstand',type:'reaction',level:'Start',
  prompt:'Hvor lenge har lyset vært på vei til oss fra hvert sted?',
  reaction:placeHtml({chips:trips.map(([id,,time])=>`<button type="button" class="pl-chip" data-pl-chip="${id}" aria-pressed="false"><span>${time}</span></button>`),board:`<ol class="pl-board un-row un-shots" style="--n:6">${trips.map(([id,name])=>`<li class="pl-slot">${pic(id)}<span>${name}</span><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="${name.replace('&shy;','')}"></div></li>`).join('')}</ol>`}),
  mountFigure(card,api){mixRows(card.querySelector('.un-shots'));const stop=pictures(card,paint),end=mountPlace(card,Object.fromEntries(trips.map(([id])=>[id,id])),{...api,done:'Riktig! Jo lenger unna, desto eldre er lyset vi ser.',hint:n=>`${n} tider ligger feil. Begynn med det som er nærmest oss.`});return ()=>{stop();end();};},
  answer:'<p>Lyset går 300&nbsp;000&nbsp;km på ett sekund. Et <strong>lysår</strong> er avstanden lyset går på ett år, omtrent 9500&nbsp;milliarder&nbsp;km. Den nærmeste stjerna utenfor solsystemet er 4,2&nbsp;lysår unna.</p><p>Lyset fra Andromedagalaksen startet for 2,5&nbsp;millioner år siden. Du kan se galaksen uten kikkert på en mørk høstkveld.</p>'
};

// ---------- Two lives ----------
const life=[['giant','Rød kjempe',0],['nebula','Planetarisk tåke',0],['white','Hvit dverg',0],['supergiant','Rød superkjempe',1],['explosion','Supernova',1],['neutron','Nøytronstjerne',1]];
const image=name=>`<img src="${new URL(`./stellar-art/${name}.webp`,import.meta.url).href}" width="320" height="320" alt="" draggable="false">`;
const lives={
  id:'un-liv',type:'reaction',level:'Bruk',
  prompt:'Hva skjer med de to stjernene når hydrogenet i kjernen tar slutt? Sett bildene i riktig rekkefølge.',
  reaction:placeHtml({chips:life.map(([id,name])=>`<button type="button" class="pl-chip un-pic" data-pl-chip="${id}" aria-pressed="false">${image(id)}<span>${name}</span></button>`),board:`<div class="pl-board un-lives">${[['sun','Stjerne som sola'],['massive','20 ganger så stor masse']].map(([id,name],row)=>`<div class="un-life"><figure>${image(id)}<figcaption>${name}</figcaption></figure>${life.filter(s=>s[2]===row).map(([key],i)=>`<div class="pl-target pl-drop" data-pl-target="${key}" data-pl-one data-pl-name="${name}, plass ${i+1}"></div>`).join('')}</div>`).join('')}</div>`}),
  mountFigure:(card,api)=>mountPlace(card,Object.fromEntries(life.map(([id])=>[id,id])),{...api,done:'Riktig! Massen avgjør hvordan stjerna ender.',hint:n=>`${n} bilder ligger feil. Bare den tunge stjerna eksploderer.`}),
  answer:'<p>En stjerne som sola blir en rød kjempe. Så driver de ytre lagene bort, og en hvit dverg ligger igjen.</p><p>En stjerne med mer enn omtrent 8&nbsp;ganger massen til sola blir en rød superkjempe og ender som supernova. Etterpå ligger det igjen en nøytronstjerne. De aller tyngste blir sorte hull.</p>'
};

// ---------- Towards us or away? The colour does not tell ----------
const movers=[['rod',3400,-1],['hvit',7000,-1],['bla',18000,1],['gul',4700,1]];
function starCard(c,w,h,kelvin,way) {
  night(c,w,h);drawStar(c,w*.5,h*.27,h*.15,kelvin);const x=w*.05,W=w*.9,bh=h*.17,X=nm=>x+(nm-380)/400*W,y1=h*.52,y2=h*.77;
  for (const [y,shift] of [[y1,1],[y2,1+way*.034]]) {for (let nm=380;nm<780;nm+=4) {c.fillStyle=hue(Math.min(779,nm+2),.03);c.fillRect(X(nm),y,X(nm+4)-X(nm)+.6,bh);}c.fillStyle='#060a12';for (const nm of starLines) c.fillRect(X(nm*shift)-1.3,y,2.6,bh);}
}
for (const [id,kelvin,way] of movers) paint[id]=(c,w,h)=>starCard(c,w,h,kelvin,way);
const directions={
  id:'un-ferd',type:'reaction',level:'Utfordring',
  prompt:'Hvilke stjerner er på vei mot oss? Under hver stjerne ser du linjene i laboratoriet øverst og linjene fra stjerna nederst.',
  reaction:placeHtml({chips:movers.map(([id],i)=>`<button type="button" class="pl-chip un-star" data-pl-chip="${id}" aria-pressed="false" aria-label="Stjerne ${i+1}">${pic(id)}</button>`),board:`<div class="pl-board un-ways">${[['mot','Mot oss'],['fra','Bort fra oss']].map(([id,name])=>`<div class="pl-target pl-bin" data-pl-target="${id}" data-pl-name="${name}"><h3>${name}</h3></div>`).join('')}</div>`}),
  mountFigure(card,api){const stop=pictures(card,paint),end=mountPlace(card,Object.fromEntries(movers.map(([id,,way])=>[id,way<0?'mot':'fra'])),{...api,done:'Riktig! Det er linjene som viser bevegelsen, ikke fargen på stjerna.',hint:n=>`${n===1?'Én stjerne':`${n} stjerner`} ligger feil. Se om linjene er flyttet mot blått eller rødt.`});return ()=>{stop();end();};},
  answer:'<p>Fargen på stjerna viser temperaturen. En rød stjerne kan godt være på vei mot oss, og en blå stjerne kan være på vei bort.</p><p>Linjer som er flyttet mot blått, heter <strong>blåforskyvning</strong>. Da er stjerna på vei mot oss. Linjer som er flyttet mot rødt, heter <strong>rødforskyvning</strong>. Flyttingen er tegnet større enn i virkeligheten.</p>'
};

// ---------- The history of the universe as one year ----------
const scenes={
  start(c,w,h){c.fillStyle='#1a0a06';c.fillRect(0,0,w,h);glow(c,w/2,h/2,h*.95,'#ff8a3a',1);glow(c,w/2,h/2,h*.5,'#fff0c8',1);c.strokeStyle='#ffe6b0';c.lineWidth=1.6;for (let i=0;i<22;i++) {const a=i/22*tau;c.globalAlpha=.7;c.beginPath();c.moveTo(w/2+Math.cos(a)*h*.24,h/2+Math.sin(a)*h*.24);c.lineTo(w/2+Math.cos(a)*h*(.4+.12*(i%3)),h/2+Math.sin(a)*h*(.4+.12*(i%3)));c.stroke();}c.globalAlpha=1;},
  atomer(c,w,h){c.fillStyle='#3a2210';c.fillRect(0,0,w,h);glow(c,w/2,h/2,h,'#ffb067',.5);for (const [x,y,r] of [[.3,.38,.2],[.7,.6,.22],[.72,.2,.11],[.24,.8,.12]]) {c.strokeStyle='#a9dcff';c.lineWidth=1.5;c.beginPath();c.arc(x*w,y*h,r*h,0,tau);c.stroke();ball(c,x*w,y*h,r*h*.32,'#ffd0ab','#c4551b');ball(c,x*w+r*h*.8,y*h-r*h*.6,r*h*.22,'#d2ecff','#2a7fc4');}},
  stjerner(c,w,h){c.fillStyle='#050914';c.fillRect(0,0,w,h);for (const [x,y,r] of [[.3,.4,.12],[.65,.3,.08],[.55,.68,.14],[.84,.62,.06],[.15,.75,.06]]) drawStar(c,x*w,y*h,r*h,20000);},
  sola(c,w,h){night(c,w,h);drawStar(c,w*.12,h*.5,h*.42,5800);drawEarth(c,w*.74,h*.5,h*.14);},
  dino(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5b2a1c');g.addColorStop(1,'#f0a04c');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#ffe9b0';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(w*.98,h*.04);c.lineTo(w*.78,h*.27);c.stroke();glow(c,w*.77,h*.28,h*.2,'#fff3c4',1);c.fillStyle='#3a2416';c.fillRect(0,h*.86,w,h*.14);rex(c,w*.42,h*.88,h*.0074,'#22150d');},
  menneske(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1b2340');g.addColorStop(1,'#5a3d3a');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#2a1c18';c.fillRect(0,h*.84,w,h*.16);glow(c,w*.66,h*.74,h*.42,'#ff9a3a',.9);c.fillStyle='#ffc35a';c.beginPath();c.moveTo(w*.6,h*.86);c.quadraticCurveTo(w*.6,h*.66,w*.665,h*.52);c.quadraticCurveTo(w*.73,h*.68,w*.72,h*.86);c.fill();person(c,w*.34,h*.88,h*.0062,'#120c0a');},
  viking(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7fb4cf');g.addColorStop(1,'#d6e8ea');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#6f8f9a';c.beginPath();c.moveTo(0,h*.66);c.lineTo(w*.2,h*.36);c.lineTo(w*.38,h*.6);c.lineTo(w*.62,h*.3);c.lineTo(w,h*.64);c.lineTo(w,h);c.lineTo(0,h);c.fill();ship(c,w*.5,h*.8,h*.0078);c.fillStyle='#2f6b86';c.fillRect(0,h*.8,w,h*.2);}
};
// Silhouettes that are drawn from the ground up.
export function rex(c,x,y,s,color) {c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=c.strokeStyle=color;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-78,-52);c.quadraticCurveTo(-46,-52,-26,-66);c.quadraticCurveTo(-4,-80,14,-74);c.quadraticCurveTo(22,-94,34,-100);c.quadraticCurveTo(48,-104,64,-95);c.lineTo(66,-88);c.lineTo(48,-84);c.lineTo(62,-79);c.quadraticCurveTo(46,-72,36,-76);c.quadraticCurveTo(32,-52,14,-42);c.quadraticCurveTo(-8,-32,-26,-42);c.quadraticCurveTo(-46,-46,-78,-52);c.fill();c.lineWidth=11;c.beginPath();c.moveTo(-10,-42);c.lineTo(-2,-24);c.lineTo(-13,-4);c.lineTo(0,-3);c.moveTo(4,-42);c.lineTo(17,-24);c.lineTo(9,-4);c.lineTo(22,-3);c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(26,-62);c.lineTo(35,-55);c.lineTo(32,-50);c.stroke();c.restore();}
export function person(c,x,y,s,color) {c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=c.strokeStyle=color;c.lineCap=c.lineJoin='round';c.beginPath();c.arc(0,-86,10,0,tau);c.fill();c.lineWidth=19;c.beginPath();c.moveTo(0,-65);c.lineTo(0,-43);c.stroke();c.lineWidth=9;c.beginPath();c.moveTo(-3,-38);c.lineTo(-10,-2);c.moveTo(3,-38);c.lineTo(11,-2);c.moveTo(6,-66);c.lineTo(20,-50);c.lineTo(30,-60);c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(30,0);c.lineTo(30,-98);c.stroke();c.restore();}
export function ship(c,x,y,s) {c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#4a2c18';c.lineWidth=4;c.beginPath();c.moveTo(0,-8);c.lineTo(0,-86);c.stroke();for (let i=0;i<6;i++) {c.fillStyle=i%2?'#f4efe2':'#b8352c';c.fillRect(-36+i*12,-80,12.4,44);}c.strokeStyle='#5a3820';c.lineWidth=3;c.beginPath();c.moveTo(-38,-81);c.lineTo(38,-81);c.stroke();c.fillStyle='#5a3820';c.beginPath();c.moveTo(-70,-34);c.quadraticCurveTo(-60,-14,-44,-13);c.lineTo(44,-13);c.quadraticCurveTo(60,-14,70,-38);c.quadraticCurveTo(66,6,40,9);c.lineTo(-40,9);c.quadraticCurveTo(-66,6,-70,-34);c.fill();for (let i=0;i<6;i++) {c.fillStyle=['#e0b23c','#b8352c','#2f6b86'][i%3];c.beginPath();c.arc(-38+i*15,-11,7,0,tau);c.fill();}c.restore();}
const dates=[['start','Big Bang','1. januar'],['atomer','De første atomene','1. januar kl. 00.15'],['stjerner','De første stjernene','6. januar'],['sola','Sola og jorda blir til','2. september'],['dino','Dinosaurene dør ut','30. desember'],['menneske','De første menneskene','31. desember kl. 23.48'],['viking','Vikingtida','to sekunder før midnatt']];
const calendar={
  id:'un-kalender',type:'reaction',level:'Bruk',
  prompt:'Tenk deg at hele historien til universet varte i ett år, fra Big Bang 1. januar til i dag 31. desember. Når skjedde dette?',
  reaction:placeHtml({chips:dates.map(([id,name])=>picChip(id,name)),board:`<ol class="pl-board un-row un-seven" style="--n:7">${dates.map(([id,,date])=>`<li class="pl-slot"><span>${date}</span><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="${date}"></div></li>`).join('')}</ol>`}),
  mountFigure(card,api){const stop=pictures(card,scenes),end=mountPlace(card,Object.fromEntries(dates.map(([id])=>[id,id])),{...api,done:'Riktig! Menneskene kom i de siste minuttene av året.',hint:n=>`${n} bilder ligger feil. Atomene måtte finnes før stjernene.`});return ()=>{stop();end();};},
  answer:'<p>Universet er 13,8&nbsp;milliarder år gammelt. I kalenderen er én dag nesten 38&nbsp;millioner år.</p><p>De første atomene ble til 380&nbsp;000&nbsp;år etter Big Bang. Da var universet kaldt nok til at atomkjernene kunne fange elektroner. Lyset slapp fri, og vi ser det ennå som kosmisk bakgrunnsstråling.</p>'
};

// ---------- Three traces ----------
const clueArt={
  linjer(c,w,h){c.fillStyle='#070d1a';c.fillRect(0,0,w,h);const x=w*.06,W=w*.88,X=nm=>x+(nm-380)/400*W;drawGalaxy(c,w*.5,h*.24,h*.34,{tilt:.5,turn:-.4});[[.5,1],[.75,1.09]].forEach(([y,shift])=>{for (let nm=380;nm<780;nm+=4) {c.fillStyle=hue(Math.min(779,nm+2),.03);c.fillRect(X(nm),h*y,X(nm+4)-X(nm)+.6,h*.15);}c.fillStyle='#060a12';for (const nm of starLines) if (nm*shift<778) c.fillRect(X(nm*shift)-1.5,h*y,3,h*.15);});},
  gass(c,w,h){c.fillStyle='#070d1a';c.fillRect(0,0,w,h);const random=seeded(21);glow(c,w/2,h/2,h*.8,'#5a4fb0',.5);for (let i=0;i<52;i++) {const heavy=i%13===0,x=w*(.05+.9*((i%10+.5+.5*(random()-.5))/10)),y=h*(.1+.8*((Math.floor(i/10)+.5+.6*(random()-.5))/5.2));if (heavy) {for (const [dx,dy,k] of [[-3,-3,0],[3,-3,1],[-3,3,1],[3,3,0]]) ball(c,x+dx,y+dy,4,k?'#cbe7ff':'#ffd0ab',k?'#1f6fae':'#c4551b');} else ball(c,x,y,3.4,'#ffd0ab','#c4551b');}},
  himmel(c,w,h,map){c.fillStyle='#070d1a';c.fillRect(0,0,w,h);if (!map) return;const k=Math.min(w*.94/map.naturalWidth,h*.9/map.naturalHeight),mw=map.naturalWidth*k,mh=map.naturalHeight*k;c.save();c.beginPath();c.ellipse(w/2,h/2,mw/2-1.5,mh/2-1.5,0,0,tau);c.clip();c.drawImage(map,(w-mw)/2,(h-mh)/2,mw,mh);c.restore();}
};
const clues=[['linjer','Lyset fra fjerne galakser er rødforskjøvet.','Avstanden mellom galaksene vokser'],['himmel','Det kommer mikrobølger fra hele himmelen.','Hele universet har vært glovarmt'],['gass','Den eldste gassen er omtrent ¾ hydrogen og ¼ helium.','Det var varmt nok til fusjon de første minuttene']];
const traces={
  id:'un-spor',type:'reaction',level:'Bruk',
  prompt:'Astronomene har funnet tre spor etter Big Bang. Hva forteller hvert av dem?',
  reaction:placeHtml({chips:clues.map(([id,,text])=>`<button type="button" class="pl-chip" data-pl-chip="${id}" aria-pressed="false"><span>${text}</span></button>`),board:`<ol class="pl-board un-row un-shots un-clues" style="--n:3">${clues.map(([id,text],i)=>`<li class="pl-slot">${pic(id)}<span>${text}</span><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="spor ${i+1}"></div></li>`).join('')}</ol>`}),
  mountFigure(card,api){const map=new Image();let stop=()=>{},gone=false;const start=()=>{if (gone) return;stop();stop=pictures(card,{...clueArt,himmel:(c,w,h)=>clueArt.himmel(c,w,h,map.naturalWidth?map:null)});};map.onload=start;map.src=new URL('./planck-cmb.webp',import.meta.url).href;start();const end=mountPlace(card,Object.fromEntries(clues.map(([id])=>[id,id])),{...api,done:'Riktig! De tre sporene passer sammen med Big Bang.',hint:n=>`${n} forklaringer ligger feil. Se på bildene en gang til.`});return ()=>{gone=true;stop();end();};},
  answer:'<p><strong>Rødforskyvning:</strong> Lyset strekkes når rommet utvider seg. Spoler vi bakover, var alt tettere.</p><p><strong>Kosmisk bakgrunnsstråling:</strong> Dette er gløden fra det unge universet. Bølgene er strukket fra synlig lys til mikrobølger. Bildet er fra ESA og Planck Collaboration.</p><p><strong>Hydrogen og helium:</strong> I de første minuttene var hele universet varmt nok til at hydrogenkjerner smeltet sammen til helium. Mengden passer med det vi måler. Brøkene gjelder massen av gassen.</p>'
};
export const placeTasks=[size,distance,lives,directions,calendar,traces];
