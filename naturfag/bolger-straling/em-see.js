// Exercises about what we can see with different kinds of radiation.
import {glow,label,clamp,lerp,smooth,seeded} from './nucleon-engine.js?v=20261230-ko1';
import {placeHtml,mountPlace} from './task-kit.js?v=20261230-ko1';
import {tau,workHtml,range,buttons,goalRunner,scene,inputs} from './phenomena-kit.js?v=20261230-ko1';
import {heat,bands} from './em-start/em-kit.js?v=20261230-ko1';
import {paintRoom} from './em-start/chapters-camera.js?v=20261230-ko1';

// ---------- Which radiation do these things use? ----------
const icon=body=>`<svg viewBox="0 0 64 52" aria-hidden="true">${body}</svg>`;
const things=[
  ['radio','radio','FM-radio',icon('<path d="M16 16 46 4" stroke="#5b6a72" stroke-width="3"/><rect x="8" y="15" width="48" height="32" rx="6" fill="#c3553f"/><circle cx="22" cy="31" r="10" fill="#4b2620"/><circle cx="22" cy="31" r="5" fill="#8d4a3c"/><rect x="37" y="21" width="14" height="7" rx="2" fill="#ffe7b0"/><circle cx="41" cy="38" r="3.4" fill="#f4d6cd"/><circle cx="50" cy="38" r="3.4" fill="#f4d6cd"/>')],
  ['ovn','mikro','mikrobølgeovn',icon('<rect x="4" y="9" width="56" height="36" rx="5" fill="#5f7078"/><rect x="9" y="14" width="34" height="26" rx="3" fill="#ffd98a"/><path d="M19 26h14v9a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3z" fill="#fff"/><rect x="47" y="14" width="9" height="6" rx="1.5" fill="#bfe6c9"/><circle cx="51.500" cy="28" r="3" fill="#dfe7ea"/><circle cx="51.500" cy="37" r="3" fill="#dfe7ea"/>')],
  ['fjern','ir','fjernkontroll',icon('<g transform="rotate(38 32 26)"><rect x="22" y="2" width="20" height="48" rx="6" fill="#46545c" stroke="#8fa0aa" stroke-width="1.5"/><circle cx="32" cy="11" r="4" fill="#e2574c"/><g fill="#dfe7ea"><circle cx="27.500" cy="21" r="2.500"/><circle cx="36.500" cy="21" r="2.500"/><circle cx="27.500" cy="29" r="2.500"/><circle cx="36.500" cy="29" r="2.500"/><circle cx="27.500" cy="37" r="2.500"/><circle cx="36.500" cy="37" r="2.500"/></g></g>')],
  ['lykt','synlig','lommelykt',icon('<path d="M38 15 62 4v44L38 37z" fill="#ffe27a"/><path d="M26 18 38 13v26l-12-5z" fill="#3a5f86"/><rect x="4" y="18" width="23" height="16" rx="4" fill="#4d7fb3"/><rect x="12" y="15" width="8" height="4" rx="1.500" fill="#e2574c"/>')],
  ['solarium','uv','solarium',icon('<rect x="5" y="33" width="54" height="11" rx="5" fill="#8f9fb0"/><path d="M6 25C8 9 56 9 58 25z" fill="#8f9fb0"/><path d="M11 25h42" stroke="#b58bff" stroke-width="5" stroke-linecap="round"/><path d="M12 31h34" stroke="#e0a47c" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="29.500" r="4.500" fill="#e0a47c"/>')],
  ['hand','rontgen','bilde av beinbrudd',icon('<rect x="10" y="3" width="44" height="46" rx="4" fill="#0c1c2b"/><g stroke="#e6f2ff" stroke-linecap="round" fill="none"><path d="M25 7v15M26 28v17" stroke-width="6"/><path d="M39 7v38" stroke-width="5"/></g><circle cx="25" cy="25" r="8" fill="none" stroke="#ff7a6b" stroke-width="2.500"/>')],
  ['stoff','gamma','radioaktivt stoff',icon('<path d="M32 4 60 47H4z" fill="#ffd23c" stroke="#2a2a22" stroke-width="3" stroke-linejoin="round"/><g transform="translate(32 33)" fill="#2a2a22"><circle r="2.600"/><path id="em-blade" d="M2.500-4.300 6-10.400A12 12 0 0 0-6-10.400L-2.500-4.300A5 5 0 0 1 2.500-4.300z"/><use href="#em-blade" transform="rotate(120)"/><use href="#em-blade" transform="rotate(240)"/></g>')]
];
const short={radio:'Radio&shy;bølger',mikro:'Mikro&shy;bølger',ir:'Infrarød stråling',synlig:'Synlig lys',uv:'Ultrafiolett stråling',rontgen:'Røntgen&shy;stråling',gamma:'Gamma&shy;stråling'};
const sorting={
  id:'em-ting',type:'reaction',level:'Start',
  prompt:'Hvilken type stråling hører til hver ting?',
  reaction:placeHtml({chips:things.map(([id,,name,svg])=>`<button type="button" class="pl-chip em-thing" data-pl-chip="${id}" aria-pressed="false">${svg}<span>${name}</span></button>`),board:`<ol class="pl-board em-bands">${bands.map(b=>`<li class="pl-slot" data-band="${b.id}"><span>${short[b.id]}</span><div class="pl-target pl-drop" data-pl-target="${b.id}" data-pl-one data-pl-name="${b.name}"></div></li>`).join('')}</ol>`}),
  mountFigure:(card,api)=>mountPlace(card,Object.fromEntries(things.map(([id,band])=>[id,band])),{...api,done:'Riktig! Du bruker stråling fra hele spekteret i hverdagen.',hint:n=>`${n===1?'Én ting':`${n} ting`} ligger feil. Flytt ${n===1?'den røde':'de røde'}.`}),
  answer:'<p>Fjernkontrollen sender blink av infrarød stråling til TV-en. Øyet ser dem ikke, men mange mobilkameraer gjør det.</p><p>Solariet sender ut UV, som skader DNA-et i huden. Røntgenstråling går gjennom muskler og hud, men beina stopper mer av den. Gammastråling kommer fra kjernen i radioaktive atomer.</p>'
};

// ---------- One room, four cameras ----------
const shots=[['radio','Radiobølger'],['ir','Infrarød stråling'],['uv','Ultrafiolett stråling'],['rontgen','Røntgenstråling']];
const pictures={
  id:'em-bilder',type:'reaction',level:'Start',
  prompt:'Fire kameraer har tatt bilde av det samme rommet. Hvilken stråling har hvert kamera brukt?',
  reaction:placeHtml({chips:shots.map(([id,name])=>`<button type="button" class="pl-chip" data-pl-chip="${id}" aria-pressed="false"><span>${name}</span></button>`),board:`<ol class="pl-board em-shots">${['uv','radio','rontgen','ir'].map((id,i)=>`<li class="pl-slot"><canvas data-room="${id}" role="img" aria-label="Bilde ${i+1}"></canvas><div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="Bilde ${i+1}"></div></li>`).join('')}</ol>`}),
  mountFigure(card,api) {
    const board=card.querySelector('.em-shots'),rows=[...board.children];for (let i=rows.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]];}board.append(...rows);
    rows.forEach((row,i)=>{row.querySelector('canvas').setAttribute('aria-label',`Bilde ${i+1}`);row.querySelector('.pl-target').dataset.plName=`Bilde ${i+1}`;});
    const watch=new ResizeObserver(entries=>{for (const {target:canvas} of entries) {const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio||1);if (!w) continue;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);const c=canvas.getContext('2d');c.scale(d,d);paintRoom(c,w,h,canvas.dataset.room,{still:true,hot:1,real:0});}});
    for (const canvas of card.querySelectorAll('[data-room]')) watch.observe(canvas);
    const stop=mountPlace(card,Object.fromEntries(shots.map(([id])=>[id,id])),{...api,done:'Riktig! Hvert kamera ser noe de andre ikke ser.',hint:n=>`${n} navn ligger feil. Se etter hva som lyser mest i bildet.`});
    return ()=>{watch.disconnect();stop();};
  },
  answer:'<p><strong>Radiobølger:</strong> Bare det som sender ut signaler, lyser. Her er det en ruter på hylla og en mobil i lomma.</p><p><strong>Infrarød stråling:</strong> Det varme lyser mest. <strong>UV:</strong> Solkrem ser svart ut, og tråder i ekte sedler lyser. <strong>Røntgenstråling:</strong> Bein og metall synes best, fordi de stopper mest.</p>'
};

// ---------- Search with a thermal camera ----------
function forest(c,w,h,s,view,o) {
  const t=view==='ir'?v=>heat(v):null,random=seeded(12),ground=h*.7;
  const sky=c.createLinearGradient(0,0,0,ground);sky.addColorStop(0,t?heat(1):'#050b14');sky.addColorStop(1,t?heat(9):'#0d1d29');c.fillStyle=sky;c.fillRect(0,0,w,h);
  if (!t) for (let i=0;i<46;i++) {c.fillStyle=`rgba(255,255,255,${.12+.4*random()})`;c.fillRect(random()*w,random()*h*.4,1.5,1.5);}
  const tree=(x,y,k,color,trunk)=>{c.fillStyle=trunk;c.fillRect(x-4*k,y-20*k,8*k,22*k);c.fillStyle=color;for (let i=0;i<4;i++) {c.beginPath();c.moveTo(x,y-(150-i*30)*k);c.lineTo(x-(20+i*11)*k,y-(92-i*26)*k);c.lineTo(x+(20+i*11)*k,y-(92-i*26)*k);c.fill();}};
  for (let i=0;i<13;i++) tree((i+.5)*w/12.5,ground+(random()*8-3)*s,(.55+.3*random())*s,t?heat(10+random()*3):'#0b1c1d',t?heat(13):'#0b1617');
  const land=c.createLinearGradient(0,ground,0,h);land.addColorStop(0,t?heat(12):'#0b1a18');land.addColorStop(1,t?heat(15):'#08120f');c.fillStyle=land;c.fillRect(0,ground,w,h-ground);
  // Animals and the lost person. Each one is drawn from the ground up.
  const fill=v=>{c.fillStyle=t?heat(v):'#0a1513';};
  const [ex,ey]=[o.elk*w,h*.775];c.save();c.translate(ex,ey);c.scale(s*1.05*o.turn,s*1.05);fill(31);c.beginPath();c.ellipse(0,-62,42,21,0,0,tau);c.fill();fill(28);for (const x of [-32,-22,20,31]) c.fillRect(x-3.5,-55,7,55);fill(33);c.beginPath();c.moveTo(28,-74);c.lineTo(52,-104);c.lineTo(66,-96);c.lineTo(42,-54);c.fill();c.beginPath();c.ellipse(68,-97,17,8.5,.45,0,tau);c.fill();c.strokeStyle=t?heat(17):'#0a1513';c.lineWidth=5;c.lineCap='round';for (const d of [0,1]) {c.beginPath();c.moveTo(56,-105);c.quadraticCurveTo(48-d*12,-125,30-d*4,-124);c.moveTo(52-d*6,-116);c.lineTo(50-d*8,-131);c.moveTo(42-d*8,-122);c.lineTo(37-d*8,-135);c.stroke();}c.restore();
  const [fx,fy]=[o.fox*w,h*.85];c.save();c.translate(fx,fy);c.scale(s*.92*o.turn,s*.92);fill(27);c.beginPath();c.ellipse(0,-19,24,9.5,0,0,tau);c.fill();for (const x of [-17,-11,11,17]) c.fillRect(x-2,-16,4,16);c.beginPath();c.moveTo(-20,-22);c.quadraticCurveTo(-48,-34,-54,-12);c.quadraticCurveTo(-38,-14,-20,-14);c.fill();fill(32);c.beginPath();c.moveTo(18,-29);c.lineTo(23,-39);c.lineTo(27,-31);c.lineTo(33,-39);c.lineTo(35,-29);c.lineTo(48,-20);c.lineTo(26,-15);c.fill();c.restore();
  const [px,py]=[o.person*w,h*.83];c.save();c.translate(px,py);c.scale(s*1.08,s*1.08);
  // The person sits with bent knees. A foil blanket keeps the heat radiation inside.
  fill(21);c.lineWidth=13;c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle;c.beginPath();c.moveTo(-3,-9);c.lineTo(22,-30);c.lineTo(30,-5);c.stroke();fill(24);c.beginPath();c.roundRect(-17,-52,27,49,12);c.fill();fill(26);c.lineWidth=10;c.strokeStyle=c.fillStyle;c.beginPath();c.moveTo(-3,-42);c.lineTo(9,-23);c.lineTo(23,-27);c.stroke();fill(33);c.beginPath();c.arc(24,-28,4.5,0,tau);c.fill();
  if (o.wrap>0) {c.globalAlpha=o.wrap;c.fillStyle=t?heat(11):'#6d7a6a';c.beginPath();c.moveTo(-6,-60);c.lineTo(-24,-4);c.lineTo(36,-2);c.lineTo(30,-34);c.lineTo(9,-60);c.closePath();c.fill();c.strokeStyle=t?heat(15):'#aab59d';c.lineWidth=1.6;for (const [a,b,d,e] of [[-4,-52,-10,-8],[4,-55,8,-6],[9,-52,26,-8]]) {c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();}c.globalAlpha=1;}
  fill(35);c.beginPath();c.arc(-1,-66,12.5,0,tau);c.fill();fill(18);c.beginPath();c.arc(-1,-69,13,Math.PI*1.02,-.02);c.fill();c.restore();
  for (const [x,k] of [[.03,1.25],[.985,1.4]]) tree(x*w,h*1.03,k*1.5*s,t?heat(12):'#07110f',t?heat(13):'#07110f');
  return {person:[px,py-34*s],elk:[ex,ey-62*s],fox:[fx,fy-20*s]};
}
const night={
  id:'em-natt',type:'reaction',level:'Bruk',
  prompt:'En person har gått seg vill i skogen om natta. Du leter med et varmekamera.',
  reaction:workHtml({
    goals:['Finn personen. Dra kameraet, og ta et bilde.','Det er helt mørkt. Hva er det kameraet ser?','Personen pakker seg inn i et redningsteppe av folie. Hvorfor er det vanskelig å se kroppen nå?'],
    controls:'<button type="button" class="tk-check" data-run>Ta bilde</button>'
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),go=card.querySelector('[data-run]'),spots=[.2,.5,.79].sort(()=>Math.random()-.5),o={elk:spots[0],fox:spots[1],person:spots[2],turn:Math.random()<.5?1:-1,wrap:0};let at=[.5,.33],held=[0,0],where=null,flash=0,wrap=0;
    const size=()=>{const {width:w,height:h}=stage;return [w*.36,h*.42];},set=(x,y)=>{at=[clamp(x,.17,.83),clamp(y,.2,.77)];};
    const inside=(key)=>{const [x,y]=where[key],[lw,lh]=size();return Math.abs(x-at[0]*stage.width)<lw*.46&&Math.abs(y-at[1]*stage.height)<lh*.47;};
    go.addEventListener('click',()=>{
      if (!where) return;flash=1;stage.wake();const seen=['person','elk','fox'].filter(inside);
      if (seen.includes('person')) {go.hidden=true;run.reach('Der er personen!');run.choose(['Infrarød stråling fra den varme kroppen','Lyset fra en lykt','Radiobølger fra klærne'],0,()=>{wrap=1;run.reach('Alt som er varmt, sender ut infrarød stråling. Huden er varmere enn klærne, og lyser mest.');stage.wake();run.choose(['Folien stopper den infrarøde strålingen','Personen er blitt kald','Folien lyser sterkere enn kroppen'],0,()=>run.reach('Folien kaster varmestrålingen tilbake til kroppen. Derfor holder teppet deg varm.'),i=>i===1?'Se på ansiktet. Er det kaldt?':'Se på fargen til folien i kameraet.');},i=>i===1?'Det er ingen lykt her, og kameraet virker i stummende mørke.':'Klær sender ikke ut radiobølger. Tenk på hva som skiller personen fra trærne.');}
      else run.say(seen[0]==='elk'?'Det er en elg.':seen[0]==='fox'?'Det er en rev.':'Her er det ingen. Let videre.',false);
    });
    const stage=scene(card,{
      grabs:(x,y)=>{const [lw,lh]=size();return Math.abs(x-at[0]*stage.width)<lw/2+14&&Math.abs(y-at[1]*stage.height)<lh/2+14;},hover(x,y){return this.grabs(x,y)?'grab':'';},
      down(x,y){held=this.grabs(x,y)?[x-at[0]*stage.width,y-at[1]*stage.height]:[0,0];this.move(x,y);},move(x,y){set((x-held[0])/stage.width,(y-held[1])/stage.height);},nudge(dx,dy){set(at[0]+dx*.04,at[1]+dy*.05);},
      step(dt){flash=Math.max(0,flash-dt*3);o.wrap+=(wrap-o.wrap)*Math.min(1,dt*4);},
      draw(c,w,h) {
        const s=Math.min(w/640,h/380);where=forest(c,w,h,s,'eye',o);const [lw,lh]=size(),x=at[0]*w-lw/2,y=at[1]*h-lh/2;
        c.save();c.shadowColor='#000c';c.shadowBlur=20;c.fillStyle='#27333b';c.beginPath();c.roundRect(x-8,y-8,lw+16,lh+16,13);c.fill();c.restore();c.save();c.beginPath();c.roundRect(x,y,lw,lh,7);c.clip();forest(c,w,h,s,'ir',o);if (flash>0) {c.fillStyle=`rgba(255,255,255,${flash*.8})`;c.fillRect(x,y,lw,lh);}
        const bx=x+lw-15,by=y+12,bh=lh-24,g=c.createLinearGradient(0,by+bh,0,by);for (let i=0;i<=8;i++) g.addColorStop(i/8,heat(5+i*4.4));c.fillStyle=g;c.fillRect(bx,by,7,bh);c.restore();label(c,'varmt',bx-5,by+5,{size:12.5,align:'right'});label(c,'kaldt',bx-5,by+bh-4,{size:12.5,align:'right'});
      }
    });
    stage.describe('Mørk skog om natta. Et varmekamera viser en del av skogen. Ett sted sitter en person, og det er også dyr i skogen.');
    return ()=>stage.dispose();
  },
  answer:'<p>Alt sender ut infrarød stråling, og varme ting sender ut mest. Varmekameraet gjør strålingen om til et bilde vi kan se. Det trenger ikke noe lys.</p><p>Redningsmannskaper bruker varmekamera når de leter fra helikopter. Er du savnet og har på et redningsteppe, bør du vise ansikt og hender når du hører et helikopter.</p>'
};

// ---------- A code hidden with colours ----------
const lights=[['hvit','Hvitt',[1,1,1]],['rod','Rødt',[1,.03,.03]],['gronn','Grønt',[.03,1,.05]],['bla','Blått',[.1,.17,1]]];
const codes={
  id:'em-kode',type:'reaction',level:'Bruk',
  prompt:'Tre sifre er gjemt under fargede streker. Du kan bytte lys i rommet.',
  reaction:workHtml({
    goals:['Finn koden, og åpne låsen.','De røde strekene forsvant i rødt lys. Hvorfor?','En rød genser henger i et rom med bare blått lys. Hvordan ser den ut?'],
    controls:`${buttons('light','Lys i rommet',lights.map(([id,name])=>[id,name]))}<form class="em-lock"><label>Kode<input inputmode="numeric" autocomplete="off" maxlength="3" pattern="[0-9]*"></label><button type="submit" class="tk-check">Åpne</button></form>`
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),digits=[2,3,4,5,6,7,9].sort(()=>Math.random()-.5).slice(0,3),code=digits.join(''),seed=Math.floor(Math.random()*900),form=card.querySelector('.em-lock'),field=form.querySelector('input'),row=card.querySelector('.ph-buttons');
    let light=[1,1,1],goal=lights[0][2],open=0,paper=null;
    const mark=id=>{for (const b of row.children) b.setAttribute('aria-pressed',String(b.dataset.light===id));};mark('hvit');
    row.addEventListener('click',event=>{const b=event.target.closest('[data-light]');if (!b) return;goal=lights.find(([id])=>id===b.dataset.light)[2];mark(b.dataset.light);describe(b.dataset.light);stage.wake();});
    form.addEventListener('submit',event=>{
      event.preventDefault();if (run.at) return;const typed=field.value.replace(/\D/g,'');
      if (typed===code) {form.hidden=true;open=1;run.reach('Låsen gikk opp!');stage.wake();run.choose(['De kaster tilbake like mye rødt lys som det hvite arket','De tar opp alt det røde lyset','Det røde lyset vasker bort blekket'],0,()=>{run.reach('Rødt blekk og hvitt papir ser like ut i rødt lys. Sifferet tar opp det røde lyset, og blir mørkt.');run.choose(['Rød','Blå','Nesten svart'],2,()=>{row.querySelector('[data-light=bla]').click();run.reach('Genseren kaster bare tilbake rødt lys, og det finnes ikke i rommet.');},i=>i===0?'Kan genseren kaste tilbake lys som ikke finnes i rommet?':'Genseren tar opp det blå lyset. Da kommer det ikke tilbake til øyet.');},i=>i===1?'Ting som tar opp lyset, blir mørke. Strekene ble usynlige.':'Slå på hvitt lys igjen. Er strekene borte?');}
      else run.say(typed.length<3?'Koden har tre sifre. Prøv alle lampene.':`${[...typed].filter((d,i)=>d===code[i]).length} av 3 sifre er riktige.`,false);
    });
    const names={hvit:'hvitt',rod:'rødt',gronn:'grønt',bla:'blått'},describe=id=>stage.describe(`Et ark i ${names[id]} lys. ${id==='hvit'?'Sifrene er dekket av røde, grønne og blå streker.':`Sifferet ${id==='rod'?'til venstre':id==='gronn'?'i midten':'til høyre'} er lett å se. Det er ${digits[{rod:0,gronn:1,bla:2}[id]]}.`}`);
    // The ink in a digit absorbs a little of one colour. The noise on top only varies in the other two, so it is gone in light of that colour.
    const inks=[['#b4ffff',['#ff2020','#ff8f8f','#ffd0b0','#ff5a30','#ffffff']],['#ffcfff',['#00ff10','#90ff90','#d8ff60','#40ffb0','#ffffff']],['#ffff4c',['#2038ff','#8fa0ff','#40b0ff','#b060ff','#ffffff']]];
    function sheet(w,h) {
      const canvas=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);canvas.width=w*d;canvas.height=h*d;const c=canvas.getContext('2d');c.scale(d,d);c.fillStyle='#fff';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.lineCap='round';
      digits.forEach((digit,i)=>{const random=seeded(seed+i*7),x=w*(i+.5)/3,size=Math.min(h*.66,w*.34),X=()=>x+(random()-.5)*w*.27,Y=()=>h*(.1+.8*random());
        for (let k=0;k<170;k++) {const px=X(),py=Y(),a=random()*tau,r=size*(.08+.2*random());c.strokeStyle=c.fillStyle=inks[i][1][k%5];c.lineWidth=h*(.022+.036*random());c.beginPath();if (k%7===0) {c.font=`800 ${size*(.35+.6*random())}px Inter,system-ui,sans-serif`;c.fillText(Math.floor(random()*10),px,py);continue;}if (k%3) {c.moveTo(px-Math.cos(a)*r,py-Math.sin(a)*r);c.quadraticCurveTo(px+(random()-.5)*r,py+(random()-.5)*r,px+Math.cos(a)*r,py+Math.sin(a)*r);} else c.arc(px,py,r*.6,a,a+3.4);c.stroke();}
        c.globalCompositeOperation='multiply';c.fillStyle=inks[i][0];c.font=`800 ${size}px Inter,system-ui,sans-serif`;c.fillText(digit,x,h*.52);c.globalCompositeOperation='source-over';});
      return canvas;
    }
    const stage=scene(card,{
      resize(w,h){paper=sheet(Math.round(w*.86),Math.round(h*.62));},
      step(dt){light=light.map((v,i)=>v+(goal[i]-v)*Math.min(1,dt*9));},
      draw(c,w,h) {
        const rgb=k=>`rgb(${light.map(v=>Math.round(255*clamp(v*k))).join()})`;c.fillStyle='#4a5560';c.fillRect(0,0,w,h);const pw=w*.86,ph=h*.62,x=(w-pw)/2,y=h*.2;c.save();c.shadowColor='#0008';c.shadowBlur=18;c.shadowOffsetY=6;c.fillStyle='#fff';c.fillRect(x,y,pw,ph);c.restore();c.drawImage(paper,x,y,pw,ph);
        c.save();c.globalCompositeOperation='multiply';c.fillStyle=rgb(1);c.fillRect(0,0,w,h);const v=c.createRadialGradient(w/2,h*.4,h*.2,w/2,h*.45,w*.7);v.addColorStop(0,'#fff');v.addColorStop(1,'#77777d');c.fillStyle=v;c.fillRect(0,0,w,h);c.restore();
        glow(c,w/2,2,h*.3,'#ffffff',.25);c.fillStyle='#232b32';c.beginPath();c.moveTo(w/2-10,0);c.lineTo(w/2+10,0);c.lineTo(w/2+34,h*.075);c.lineTo(w/2-34,h*.075);c.fill();c.fillStyle=rgb(1);c.beginPath();c.ellipse(w/2,h*.078,30,8,0,0,tau);c.fill();
        if (open) {label(c,'Koden er '+code,w/2,h*.92,{size:19,weight:760});}
      }
    });
    describe('hvit');return ()=>stage.dispose();
  },
  answer:'<p>En ting får farge av lyset den kaster tilbake. Hvitt papir kaster tilbake alt. Rødt blekk kaster tilbake rødt lys og tar opp resten.</p><p>I rødt lys sender både papiret og det røde blekket rødt lys til øyet. Da ser du ingen forskjell. Samme triks brukes i leker med hemmelig skrift og rød plastfilm.</p>'
};

// ---------- Zoom in on a screen ----------
const nx=66,ny=108,spotsOnScreen={sol:[47,20],sky:[18,31],katt:[33,86]};
function wallpaper() {
  const canvas=document.createElement('canvas');canvas.width=nx;canvas.height=ny;const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,0,ny);g.addColorStop(0,'#2a7bff');g.addColorStop(.62,'#9adcff');c.fillStyle=g;c.fillRect(0,0,nx,ny);
  c.fillStyle='#ffff00';c.beginPath();c.arc(47,20,10,0,tau);c.fill();c.fillStyle='#fff';for (const [x,y,r] of [[11,33,7],[19,29,9],[27,33,7]]) {c.beginPath();c.arc(x,y,r,0,tau);c.fill();}c.fillRect(11,32,16,8);
  c.fillStyle='#22b14c';c.beginPath();c.ellipse(20,108,46,38,0,0,tau);c.fill();c.fillStyle='#1c9a41';c.beginPath();c.ellipse(58,112,36,34,0,0,tau);c.fill();
  c.fillStyle='#000';c.beginPath();c.ellipse(33,90,12,14,0,0,tau);c.fill();c.beginPath();c.arc(33,71,9,0,tau);c.fill();for (const d of [-1,1]) {c.beginPath();c.moveTo(33+d*9,71);c.lineTo(33+d*8,58);c.lineTo(33+d*1.5,64);c.fill();}c.lineWidth=4;c.lineCap='round';c.strokeStyle='#000';c.beginPath();c.moveTo(43,98);c.quadraticCurveTo(56,98,53,82);c.stroke();c.fillStyle='#c8ff00';for (const d of [-1,1]) {c.beginPath();c.arc(33+d*4,71,1.7,0,tau);c.fill();}
  return canvas;
}
const pixels={
  id:'em-piksel',type:'reaction',level:'Bruk',
  prompt:'En mobilskjerm er laget av små lamper. Zoom inn, og se hvilke som lyser.',
  reaction:workHtml({
    goals:['Hvilke lamper lyser i den <strong>gule</strong> sola?','Hvilke lamper lyser i den <strong>hvite</strong> skya?','Hvilke lamper lyser i den <strong>svarte</strong> katten?'],
    controls:buttons('spot','Hvor du zoomer inn',[['sol','Sola'],['sky','Skya'],['katt','Katten']])+range('zoom','Zoom',{min:0,max:100,value:0})
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),picture=wallpaper(),data=picture.getContext('2d').getImageData(0,0,nx,ny).data,order=['sol','sky','katt'],row=card.querySelector('.ph-buttons');let zoom=0,near=0,to=[...spotsOnScreen.sol],eye=[...to];const looked=new Set();let spot='sol';
    const knob=inputs(card,(_,v)=>{zoom=v/100;look();stage.wake();}).zoom;
    const look=()=>{if (zoom>.86) looked.add(spot);knob.setAttribute('aria-valuetext',zoom>.86?`Du ser lampene. ${{sol:'Røde og grønne lamper lyser.',sky:'Røde, grønne og blå lamper lyser.',katt:'Alle lampene er slukket.'}[spot]}`:`${Math.round(zoom*100)} prosent`);};
    const choose=id=>{spot=id;to=[...spotsOnScreen[id]];for (const b of row.children) b.setAttribute('aria-pressed',String(b.dataset.spot===id));look();stage.wake();};
    row.addEventListener('click',event=>{const b=event.target.closest('[data-spot]');if (b) choose(b.dataset.spot);});
    const check=(id,right,wrong)=>i=>looked.has(id)?wrong:`Zoom helt inn på ${{sol:'sola',sky:'skya',katt:'katten'}[id]} først.`;
    run.choose(['Rød og grønn','Bare gul','Rød og blå'],0,()=>{run.reach('Rødt og grønt lys blir gult for øyet. Skjermen har ingen gule lamper.');run.choose(['Rød, grønn og blå','Bare hvit','Ingen'],0,()=>{run.reach('Rødt, grønt og blått lys blir hvitt til sammen.');run.choose(['Rød, grønn og blå','Bare svart','Ingen'],2,()=>run.reach('Svart er ikke en lysfarge. Lampene er slukket.'),check('katt',2,'Se en gang til. Lyser noen av lampene?'));},check('sky',0,'Se en gang til. Hvilke farger har lampene?'));},check('sol',0,'Se en gang til. Hvilke farger har lampene?'));
    const stage=scene(card,{
      step(dt){const k=Math.min(1,dt*(stage.reduced?99:7));near+=(zoom-near)*k;eye=eye.map((v,i)=>v+(to[i]-v)*k);},
      draw(c,w,h) {
        const base=h*.9/ny,px=base*(h*.17/base)**(near**.9),mid=smooth(0,.35,near),cx=lerp(nx/2,eye[0]+.5,mid),cy=lerp(ny/2,eye[1]+.5,mid),X=x=>w/2+(x-cx)*px,Y=y=>h/2+(y-cy)*px;c.fillStyle='#c9d6d4';c.fillRect(0,0,w,h);
        c.fillStyle='#1b2227';c.beginPath();c.roundRect(X(-2.6),Y(-4),(nx+5.2)*px,(ny+8)*px,7*px);c.fill();const lamps=smooth(7,16,px);
        c.save();c.beginPath();c.rect(Math.max(0,X(0)),Math.max(0,Y(0)),Math.min(w,X(nx))-Math.max(0,X(0)),Math.min(h,Y(ny))-Math.max(0,Y(0)));c.clip();
        if (lamps<1) {c.imageSmoothingEnabled=false;c.drawImage(picture,X(0),Y(0),nx*px,ny*px);}
        if (lamps>0) {
          c.globalAlpha=lamps;const i0=Math.max(0,Math.floor(cx-w/2/px)),i1=Math.min(nx-1,Math.ceil(cx+w/2/px)),j0=Math.max(0,Math.floor(cy-h/2/px)),j1=Math.min(ny-1,Math.ceil(cy+h/2/px));c.fillStyle='#0a0d10';c.fillRect(0,0,w,h);
          for (let j=j0;j<=j1;j++) for (let i=i0;i<=i1;i++) {const p=(j*nx+i)*4,x=X(i),y=Y(j);for (let q=0;q<3;q++) {const v=data[p+q]/255,lx=x+px*(.07+q*.3),lw=px*.24,ly=y+px*.1,lh=px*.8;c.fillStyle='#1b2125';c.beginPath();c.roundRect(lx,ly,lw,lh,lw*.35);c.fill();if (v>.03) {c.globalAlpha=lamps*v;c.fillStyle=['#ff2f2f','#27e34a','#3a6bff'][q];c.beginPath();c.roundRect(lx,ly,lw,lh,lw*.35);c.fill();c.globalAlpha=lamps*v*.5;c.fillStyle='#fff';c.beginPath();c.roundRect(lx+lw*.3,ly+lh*.1,lw*.4,lh*.8,lw*.2);c.fill();c.globalAlpha=lamps;}}}
        }
        c.restore();
      }
    });
    choose('sol');stage.describe('En mobilskjerm med et bilde av en gul sol, en hvit sky og en svart katt. Når du zoomer helt inn, ser du røde, grønne og blå lamper.');
    return ()=>stage.dispose();
  },
  answer:'<p>Hver piksel har en rød, en grønn og en blå lampe. Lampene er så små og tette at øyet blander lyset. Ved å skru dem opp og ned kan skjermen lage millioner av farger.</p><p>På en skjerm der hver piksel lyser selv (OLED), bruker et svart bilde mindre strøm, fordi lampene er slått av.</p>'
};
export const seeTasks=[sorting,pictures,night,codes,pixels];
