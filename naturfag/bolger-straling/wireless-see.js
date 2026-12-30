// Exercises about wireless communication where pictures or letters are placed.
import {glow,lerp,seeded} from './nucleon-engine.js?v=20261230-bf1';
import {placeHtml,mountPlace} from './task-kit.js?v=20261230-bf1';
import {pictures,pic,picChip} from './universet-see.js?v=20261230-bf1';
import {tau,byteOf,alphabet,carrier,drawWave,phone,mast,rings,hills} from './kommunikasjon-start/radio-kit.js?v=20261230-bf1';

const still=.35;
const night=(c,w,h,a='#12263c',b='#22455a')=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h);};
const digits=(c,text,x,y,size,color='#ffe08a')=>{c.fillStyle=color;c.font=`760 ${size}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y);};
const field=(c,w,h)=>{hills(c,w,h*.8,h);c.fillStyle='#5da35a';c.fillRect(0,h*.8,w,h*.2);};
const paint={
  biter(c,w,h){night(c,w,h);phone(c,w*.27,h*.5,h/78,{text:'HEI'});digits(c,'→',w*.46,h*.5,h*.2,'#fff');digits(c,'0100',w*.73,h*.36,h*.21);digits(c,'1000',w*.73,h*.64,h*.21);},
  sender(c,w,h){field(c,w,h);phone(c,w*.24,h*.52,h/88,{text:'HEI'});rings(c,w*.24,h*.44,still,{reach:w*.72,gap:h*.17,start:h*.2,from:-.62,to:.42,color:'#e05a1f',width:h*.035});},
  mast(c,w,h){field(c,w,h);mast(c,w*.7,h*.95,h/182,{color:'#f3f7f9',dark:'#5d7586'});c.save();c.translate(w,0);c.scale(-1,1);c.restore();rings(c,w*.02,h*.72,still,{reach:w*.6,gap:h*.17,start:h*.12,from:-.66,to:.16,color:'#e05a1f',width:h*.035});},
  fiber(c,w,h){c.fillStyle='#4b3726';c.fillRect(0,0,w,h);c.fillStyle='#ffffff14';const r=seeded(4);for (let i=0;i<26;i++) {c.beginPath();c.ellipse(r()*w,r()*h,h*.03,h*.02,r()*3,0,tau);c.fill();}const y=x=>h*(.5+.1*Math.sin(x/w*5));for (const [color,width] of [['#17110d',.34],['#26363f',.25],['#8fd9f2',.13],['#d9f5ff',.05]]) {c.strokeStyle=color;c.lineWidth=h*width;c.beginPath();for (let x=-4;x<=w+4;x+=4) c[x<0?'moveTo':'lineTo'](x,y(x));c.stroke();}for (const u of [.2,.38,.74]) {glow(c,u*w,y(u*w),h*.24,'#ff8a5c',1);c.fillStyle='#fff';c.beginPath();c.arc(u*w,y(u*w),h*.05,0,tau);c.fill();}},
  ut(c,w,h){field(c,w,h);mast(c,w*.26,h*.95,h/182,{color:'#f3f7f9',dark:'#5d7586'});rings(c,w*.3,h*.2,still,{reach:w*.72,gap:h*.17,start:h*.14,from:-.1,to:.85,color:'#e05a1f',width:h*.035});},
  leser(c,w,h){night(c,w,h);digits(c,'0100',w*.25,h*.36,h*.21);digits(c,'1000',w*.25,h*.64,h*.21);digits(c,'→',w*.53,h*.5,h*.2,'#fff');phone(c,w*.75,h*.5,h/78,{text:'HEI',mine:false});}
};
const route=[['biter','Noras mobil gjør teksten om til 0 og 1'],['sender','Antenna sender radiobølger'],['mast','Nærmeste mast tar imot'],['fiber','Lysblink går i en fiberkabel'],['ut','Masta nær Ali sender radiobølger'],['leser','Alis mobil viser teksten']];
const way={
  id:'ko-vei',type:'reaction',level:'Start',
  prompt:'Nora sender «HEI» til Ali i en annen by. Sett bildene i rekkefølge.',
  reaction:placeHtml({chips:route.map(([id,name])=>picChip(id,name)),board:`<ol class="pl-board un-row un-six" style="--n:6">${route.map(([id],i)=>`<li class="pl-slot"><span>${i+1}</span><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="plass ${i+1}"></div></li>`).join('')}</ol>`}),
  mountFigure(card,api){const stop=pictures(card,paint),end=mountPlace(card,Object.fromEntries(route.map(([id])=>[id,id])),{...api,done:'Riktig! Bare de to korte veiene til og fra mastene er trådløse.',hint:n=>`${n} bilder ligger feil. Hvor går meldingen gjennom lufta, og hvor går den i kabel?`});return ()=>{stop();end();};},
  answer:'<p>Mobilene sender ikke direkte til hverandre. Radiobølgene går til nærmeste mast, og derfra går meldingen i kabel. Den siste veien er trådløs igjen.</p><p>Antenna i mobilen lager radiobølger når elektronene i den svinger.</p>'
};

// ---------- What takes most data? ----------
const amounts={
  tekst(c,w,h){night(c,w,h);c.fillStyle='#2f9c6c';c.beginPath();c.roundRect(w*.2,h*.26,w*.6,h*.4,h*.13);c.fill();c.beginPath();c.moveTo(w*.66,h*.62);c.lineTo(w*.76,h*.82);c.lineTo(w*.74,h*.6);c.fill();c.fillStyle='#fff';for (const [y,q] of [[.38,.46],[.5,.3]]) {c.beginPath();c.roundRect(w*.27,h*y,w*q,h*.05,2);c.fill();}},
  tale(c,w,h){night(c,w,h);c.fillStyle='#fff';c.beginPath();c.moveTo(w*.17,h*.34);c.lineTo(w*.17,h*.66);c.lineTo(w*.31,h*.5);c.fill();c.strokeStyle='#ffe08a';c.lineWidth=h*.045;c.lineCap='round';c.beginPath();for (let i=0;i<11;i++) {const x=w*(.4+i*.046),q=h*(.06+.2*Math.abs(Math.sin(i*1.9+.6)));c.moveTo(x,h*.5-q);c.lineTo(x,h*.5+q);}c.stroke();},
  bilde(c,w,h){c.fillStyle='#22455a';c.fillRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.rotate(-.05);const W=h*1.12,H=h*.76;c.fillStyle='#fff';c.fillRect(-W/2,-H/2,W,H);c.beginPath();c.rect(-W*.46,-H*.44,W*.92,H*.88);c.clip();c.fillStyle='#8fcdea';c.fillRect(-W/2,-H/2,W,H);c.fillStyle='#ffd76a';c.beginPath();c.arc(W*.24,-H*.2,H*.12,0,tau);c.fill();for (const [x,q,color] of [[-.2,.62,'#5d7f73'],[.2,.46,'#3f6457']]) {c.fillStyle=color;c.beginPath();c.moveTo(W*(x-.36),H*.46);c.lineTo(W*x,H*(.46-q));c.lineTo(W*(x+.36),H*.46);c.fill();}c.restore();},
  video(c,w,h){night(c,w,h);c.save();c.translate(w/2,h/2);c.fillStyle='#0c1420';c.beginPath();c.roundRect(-h*.62,-h*.33,h*1.24,h*.66,h*.08);c.fill();c.fillStyle='#3f7fb5';c.fillRect(-h*.55,-h*.26,h*1.1,h*.52);c.fillStyle='#fff';c.beginPath();c.moveTo(-h*.1,-h*.15);c.lineTo(h*.16,0);c.lineTo(-h*.1,h*.15);c.fill();c.fillStyle='#ffffff66';c.fillRect(-h*.48,h*.19,h*.96,h*.025);c.fillStyle='#e05a1f';c.fillRect(-h*.48,h*.19,h*.3,h*.025);c.restore();},
  film(c,w,h){c.fillStyle='#2a1216';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#7b1e25');g.addColorStop(.17,'#a92d35');g.addColorStop(.2,'#2a1216');g.addColorStop(.8,'#2a1216');g.addColorStop(.83,'#a92d35');g.addColorStop(1,'#7b1e25');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#f4f0e4';c.fillRect(w*.22,h*.13,w*.56,h*.46);c.fillStyle='#5a7f9c';c.fillRect(w*.24,h*.16,w*.52,h*.4);c.fillStyle='#ffd76a';c.beginPath();c.arc(w*.5,h*.4,h*.1,0,tau);c.fill();c.fillStyle='#120a0c';for (let i=0;i<7;i++) {const x=w*(.14+i*.12);c.beginPath();c.arc(x,h*.79,h*.075,0,tau);c.fill();c.fillRect(x-h*.11,h*.86,h*.22,h*.2);}}
};
const loads=[['tekst','Tekstmelding'],['tale','Talemelding på 10 sekunder'],['bilde','Bilde fra mobilen'],['video','Video på ett minutt'],['film','En hel film']];
const data={
  id:'ko-data',type:'reaction',level:'Start',
  prompt:'Hvor mye data må sendes? Sett i rekkefølge fra minst til mest.',
  reaction:placeHtml({chips:loads.map(([id,name])=>picChip(id,name)),board:`<ol class="pl-board un-row un-five" style="--n:5">${loads.map(([id],i)=>`<li class="pl-slot"><span>${i===0?'Minst':i===4?'Mest':'&nbsp;'}</span><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="plass ${i+1}"></div></li>`).join('')}</ol>`}),
  mountFigure(card,api){const stop=pictures(card,amounts),end=mountPlace(card,Object.fromEntries(loads.map(([id])=>[id,id])),{...api,done:'Riktig! Filmen er like mye data som 40 millioner tekstmeldinger.',hint:n=>`${n} bilder ligger feil. En video er mange bilder etter hverandre.`});return ()=>{stop();end();};},
  answer:'<p>Omtrentlige størrelser:</p><ul><li>Tekstmelding: 100&nbsp;byte</li><li>Talemelding på 10&nbsp;sekunder: 30&nbsp;000&nbsp;byte (30&nbsp;kB)</li><li>Bilde: 3&nbsp;millioner byte (3&nbsp;MB)</li><li>Video på ett minutt: 100&nbsp;millioner byte (100&nbsp;MB)</li><li>Film: 4&nbsp;milliarder byte (4&nbsp;GB)</li></ul><p>En byte er åtte biter.</p>'
};

// ---------- Which word is on its way? ----------
const secret=['SOL','HAV','TUR','SKI','BIL','HUS','TOG','LYS','MAT','SKO','FLY','GUL'];
const five=letter=>byteOf(letter).slice(3);
// Letters that differ from the right ones by one bit are the hardest to tell apart.
function decoys(word) {const near=[...alphabet.slice(0,26)].filter(l=>!word.includes(l)&&[...word].some(q=>[...five(q)].filter((b,i)=>b!==five(l)[i]).length===1)).sort(()=>Math.random()-.5);return near.slice(0,3);}
const word={
  id:'ko-les',type:'reaction',level:'Bruk',
  prompt:'Hver bølge er én bokstav. Høy bølge er 1, og lav bølge er 0. Hvilket ord kommer med radiobølgene?',
  reaction:'<div class="ko-word"></div>',
  mountFigure(card,api) {
    const picked=secret[Math.floor(Math.random()*secret.length)],letters=[...picked],extra=decoys(picked),host=card.querySelector('.ko-word');
    host.innerHTML=placeHtml({chips:[...letters,...extra].map(l=>`<button type="button" class="pl-chip ko-letter" data-pl-chip="${l}" aria-pressed="false"><b>${l}</b><span>${five(l)}</span></button>`),board:`<div class="pl-board ko-read"><ol class="un-row un-shots" style="--n:3">${letters.map((l,i)=>`<li class="pl-slot">${pic('b'+i,`Bølge ${i+1}`)}<div class="pl-target pl-drop" data-pl-target="${l}" data-pl-one data-pl-name="bokstav ${i+1}"></div></li>`).join('')}</ol><div class="pl-target pl-bin" data-pl-target="rest" data-pl-name="ikke i meldingen"><h3>Ikke i meldingen</h3></div></div>`});
    const waves=Object.fromEntries(letters.map((l,i)=>['b'+i,(c,w,h)=>{night(c,w,h,'#0b1830','#183651');const x=w*.05,W=w*.9;for (let k=0;k<5;k++) {c.fillStyle=k%2?'#ffffff0b':'#ffffff1c';c.fillRect(x+k*W/5,h*.08,W/5,h*.84);}drawWave(c,x,h*.5,W,h*.36,5,carrier(five(l)),{width:2.2});}]));
    const stop=pictures(card,waves),end=mountPlace(host,Object.fromEntries([...letters.map(l=>[l,l]),...extra.map(l=>[l,'rest'])]),{...api,draft:undefined,onDraft:undefined,done:`Riktig! Ordet er ${picked}.`,hint:n=>`${n} bokstaver ligger feil. Les ett felt om gangen fra venstre.`});
    return ()=>{stop();end();};
  },
  answer:'<p>Les bølgen felt for felt. Høy, lav, lav, høy og høy blir 10011. Det er bokstaven S.</p><p>Å forandre høyden på bølgen i takt med bitene er <strong>modulasjon</strong>. Høyden heter amplitude.</p>'
};
export const placeTasks=[way,data,word];
