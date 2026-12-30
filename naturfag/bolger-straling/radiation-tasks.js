// Exercises about ionising radiation, solved by testing, sorting and planning.
import {createStage,backdrop,glow,photon,label,clamp,lerp,smooth,drawBall} from './nucleon-engine.js?v=20261230-ko1';
import {rays,drawRay} from './rays.js?v=20261230-ko1';
import {drawPerson,drawIcon,iconSvg} from './figures.js?v=20261230-ko1';
import {sceneFigure,ionisingScene} from './atom-scenes.js?v=20261230-ko1';
import {countsAt} from './background-radiation.js?v=20261230-ko1';
import {chip,bin,placeHtml,mountPlace,goalsHtml,tickGoal,speak,shuffled} from './task-kit.js?v=20261230-ko1';

const stageHtml=(text,attributes='')=>`<div class="nk-stage rt-stage"><canvas role="img" aria-label="${text}"${attributes}></canvas></div>`;
const say=(text='')=>`<p class="tk-say" role="status">${text}</p>`;
const place=(answers,options={})=>(card,api)=>mountPlace(card,answers,{...api,...options});
const drop=(id,name)=>`<div class="pl-target pl-drop" data-pl-target="${id}" data-pl-one data-pl-name="${name}"></div>`;
const poisson=mean=>{const L=Math.exp(-mean);let k=0,p=1;do {k++;p*=Math.random();} while (p>L);return k-1;};
const table=c=>{c.fillStyle='#17303f';};

// ---------- Ionising ----------
const sortSources={
  id:'sv-q1',type:'reaction',level:'Start',
  prompt:'Alle disse sender ut stråling. Hvilke sender ut stråling som kan slå elektroner løs fra atomer?',
  reaction:placeHtml({
    chips:[chip('phone','Mobiltelefon','phone'),chip('bulb','Lyspære','bulb'),chip('micro','Mikrobølgeovn','microwave'),chip('remote','Fjernkontroll','remote'),chip('xray','Røntgenapparat','chest'),chip('radon','Radongass','gas'),chip('source','Radioaktiv stein','stone')],
    board:`<div class="pl-bins">${bin('yes','Ioniserende stråling','atom')}${bin('no','Ikke ioniserende','bulb')}</div>`
  }),
  mountFigure:place({phone:'no',bulb:'no',micro:'no',remote:'no',xray:'yes',radon:'yes',source:'yes'}),
  answer:'<p>Radiobølger, mikrobølger, infrarød stråling og synlig lys har for lite energi i hvert foton til å slå løs et elektron. Det hjelper ikke å sende ut flere fotoner.</p><p>Røntgenstråling, og stråling fra radioaktive stoffer som radon og uran, har nok energi. Et røntgenapparat er ikke radioaktivt. Det sender bare ut stråling når det er slått på.</p>'
};
const makeIon={
  id:'sv-q2',type:'mcq',level:'Start',
  figure:`${sceneFigure('ion','Et atom med tre protoner og tre elektroner.')}<div class="rt-buttons" style="margin-top:10px"><button type="button" data-hit>Send inn en betapartikkel</button></div>`,
  prompt:'Atomet har tre protoner og tre elektroner. Send inn en betapartikkel. Hvilken ladning har atomet etterpå?',
  choices:['+1','0','−1'],correct:0,
  mountFigure(root) {
    const button=root.querySelector('[data-hit]'),scene=ionisingScene(root.querySelector('canvas'),{once:true,onEnd(){button.disabled=false;button.textContent='Se en gang til';}});
    button.addEventListener('click',()=>{button.disabled=true;scene.hit();if (scene.stage.reduced) button.disabled=false;});
    return scene.dispose;
  },
  answer:'<strong>+1.</strong> Atomet har fortsatt tre protoner, men bare to elektroner igjen. Et atom med ladning kalles et <strong>ion</strong>. Derfor sier vi at strålingen er ioniserende.'
};

// ---------- Radiation and shielding ----------
const shields={none:'Ingen',paper:'Papir',metal:'Aluminium',lead:'Bly'};
const rates={alpha:{none:486,paper:21,metal:20,lead:19},beta:{none:512,paper:468,metal:24,lead:20},gamma:{none:498,paper:496,metal:471,lead:148}};
const mystery={
  id:'sv-q3',type:'reaction',level:'Bruk',
  prompt:'Merkelappene har falt av tre radioaktive kilder. Test dem, og finn ut hva de sender ut.',
  reaction:`<div class="tk pl"><div class="rt-test"><div><div class="rt-buttons" role="group" aria-label="Kilde"><span>Kilde</span>${['A','B','C'].map(k=>`<button type="button" data-source="${k}">${k}</button>`).join('')}</div>${stageHtml('')}<div class="rt-buttons" role="group" aria-label="Skjerm"><span>Skjerm</span>${Object.entries(shields).map(([k,name])=>`<button type="button" data-shield="${k}">${name}</button>`).join('')}</div></div>
    <div><div class="pl-tray" role="group" aria-label="Brikker">${['alpha','beta','gamma'].map(k=>chip(k,`${rays[k].name} (${rays[k].symbol})`)).join('')}</div>
    <table class="rt-log"><caption class="sr-only">Tellinger per minutt</caption><thead><tr><th></th>${Object.values(shields).map(s=>`<th scope="col">${s}</th>`).join('')}<th scope="col">Sender ut</th></tr></thead><tbody>${['A','B','C'].map(k=>`<tr><th scope="row">${k}</th>${Object.keys(shields).map(s=>`<td data-log="${k}${s}"></td>`).join('')}<td>${drop(k,`kilde ${k}`)}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="tk-row"><button type="button" class="tk-check" disabled>Sjekk</button>${say()}</div></div>`,
  mountFigure(card,api) {
    const canvas=card.querySelector('canvas'),types=shuffled(['alpha','beta','gamma']),secret={A:types[0],B:types[1],C:types[2]};
    let source='A',shield='none',bits=[],shown=0,time=0,geo;
    const target=()=>rates[secret[source]][shield],cell=()=>card.querySelector(`[data-log="${source}${shield}"]`);
    const release=mountPlace(card,Object.fromEntries(Object.entries(secret).map(([k,v])=>[v,k])),{...api,draft:null,onDraft:null,hint:()=>'Sammenlign tallene med og uten skjerm. Hvilken stråling stopper hvor?'});
    const stage=createStage(canvas,null,{
      resize(w,h) {geo={w,h,sx:Math.max(58,w*.12),px:w*.5,gx:w-Math.max(66,w*.12)};},
      step(dt) {
        time+=dt;shown+=(target()-shown)*Math.min(1,dt*5);
        const share=(target()-18)/500;
        if (Math.random()<dt*17) bits.push({x:geo.sx+22,y:geo.h*.5+(Math.random()-.5)*geo.h*.3,pass:Math.random()<share});
        for (const b of bits) {b.x+=dt*geo.w*.62;if (!b.pass&&b.x>geo.px-6) b.fade=(b.fade||0)+dt*7;}
        bits=bits.filter(b=>b.x<geo.gx-26&&(b.fade||0)<1);
        if (time>.9&&!cell().textContent) cell().textContent=target()+Math.round((Math.random()-.5)*8);
      },
      draw(c,w,h) {
        backdrop(c,w,h);const y=h*.5,{sx,px,gx}=geo;table(c);c.fillRect(0,h*.86,w,h);
        for (const b of bits) {c.globalAlpha=1-(b.fade||0);c.strokeStyle='#f6e6b4';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(b.x-13,b.y);c.lineTo(b.x,b.y);c.stroke();c.globalAlpha=1;}
        glow(c,sx,y,h*.42,'#ffd46a',.45);c.fillStyle='#d8dfe3';c.beginPath();c.roundRect(sx-27,y-h*.3,46,h*.66,8);c.fill();c.fillStyle='#8c9aa3';c.fillRect(sx+13,y-h*.17,9,h*.36);label(c,source,sx-6,y,{size:25,weight:800,color:'#16323f',halo:false});
        if (shield!=='none') {const [bw,color]={paper:[4,'#f5f0e2'],metal:[11,'#aebcc6'],lead:[34,'#55616b']}[shield];c.fillStyle=color;c.beginPath();c.roundRect(px-bw/2,y-h*.38,bw,h*.74,2);c.fill();c.strokeStyle='#ffffff44';c.lineWidth=1;c.stroke();}
        c.fillStyle='#e2a92d';c.beginPath();c.roundRect(gx-30,y-h*.35,64,h*.71,9);c.fill();c.fillStyle='#0a1b14';c.beginPath();c.roundRect(gx-24,y-h*.25,52,h*.29,5);c.fill();label(c,Math.round(shown+Math.sin(time*9)*2.4),gx+2,y-h*.1,{size:19,weight:750,color:'#8df0b4',halo:false});c.fillStyle='#7a5a12';for (let i=0;i<6;i++) {c.beginPath();c.arc(gx-9+(i%3)*11,y+h*.14+Math.floor(i/3)*10,2.7,0,7);c.fill();}
        c.fillStyle='#8a6a1c';c.fillRect(gx-40,y-h*.07,11,h*.15);
      }
    });
    function choose() {
      time=0;bits=[];
      for (const b of card.querySelectorAll('[data-source]')) b.setAttribute('aria-pressed',String(b.dataset.source===source));
      for (const b of card.querySelectorAll('[data-shield]')) b.setAttribute('aria-pressed',String(b.dataset.shield===shield));
      card.querySelector('[data-now]')?.removeAttribute('data-now');cell().setAttribute('data-now','');
      canvas.setAttribute('aria-label',`Kilde ${source}, skjerm: ${shields[shield].toLowerCase()}. Geigertelleren viser omtrent ${target()} tellinger per minutt.`);
      if (stage.reduced) {shown=target();cell().textContent||=target();}
      stage.wake();
    }
    card.querySelector('.rt-test').addEventListener('click',event=>{const b=event.target.closest('[data-source],[data-shield]');if (!b) return;if (b.dataset.source) source=b.dataset.source;else shield=b.dataset.shield;choose();});
    choose();
    return ()=>{release();stage.dispose();};
  },
  answer:'<p><strong>Alfa</strong> stoppes av et papirark. <strong>Beta minus</strong> går gjennom papiret, men stoppes av aluminium. <strong>Gamma</strong> går gjennom begge deler, og selv blyet slipper noe igjennom.</p><p>Telleren viser rundt 20 selv når all strålingen fra kilden er stoppet. Det er bakgrunnsstråling.</p>'
};
const tracks={beta:{y:.1,k:1},gamma:{y:.46,k:0},alpha:{y:.74,k:-1}};
const deflect={
  id:'sv-q4',type:'reaction',level:'Bruk',
  prompt:'Én kilde sender ut tre typer stråling mellom to ladde plater. Hvilken stråling havner hvor?',
  reaction:placeHtml({
    chips:['alpha','beta','gamma'].map(k=>chip(k,`${rays[k].name} (${rays[k].symbol})`)),
    board:`<div class="rt-tracks"><div class="nk-stage rt-stage"><canvas role="img" aria-label="Tre stråler går mellom en positiv plate øverst og en negativ plate nederst. Den øverste strålen bøyes mye opp, den midterste går rett fram, og den nederste bøyes litt ned."></canvas></div><div>${[['beta','øverste spor'],['gamma','midterste spor'],['alpha','nederste spor']].map(([k,name])=>drop(`t-${k}`,name).replace('class="',`style="top:${tracks[k].y*100}%" class="`)).join('')}</div></div>`
  }),
  mountFigure(card,api) {
    const canvas=card.querySelector('canvas');let bits=[],wait=0;
    const path=(key,u)=>{const {y}=tracks[key],a=.2,b=.7,v=clamp((u-a)/(b-a)),late=Math.max(0,u-b)/(b-a),bend=v*v+2*late;return .46+(y-.46)*bend/(1+2*(1-b)/(b-a));};
    const stage=createStage(canvas,null,{
      step(dt) {wait-=dt;if (wait<0) {wait=.42;for (const key of Object.keys(tracks)) bits.push({key,u:.05-Math.random()*.03});}for (const b of bits) b.u+=dt*.3;bits=bits.filter(b=>b.u<1.05);},
      draw(c,w,h) {
        backdrop(c,w,h);const plate=(y,sign,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(w*.2,y,w*.5,11,5);c.fill();for (let i=0;i<6;i++) label(c,sign,w*(.24+i*.084),y+(y<h/2?24:-13),{size:18,weight:750,color,halo:false});};
        plate(5,'+','#f08a5c');plate(h-16,'−','#6fb4ee');
        for (const key of Object.keys(tracks)) {c.strokeStyle='#f2e8c4';c.globalAlpha=.28;c.lineWidth=2;c.beginPath();for (let i=0;i<=40;i++) {const u=.05+i/40*.97;c[i?'lineTo':'moveTo'](u*w,path(key,u)*h);}c.stroke();c.globalAlpha=1;}
        for (const b of bits) {const x=b.u*w,y=path(b.key,b.u)*h;glow(c,x,y,13,'#ffe9a8',.8);c.fillStyle='#fff6d8';c.beginPath();c.arc(x,y,3.6,0,7);c.fill();}
        glow(c,w*.05,h*.46,h*.16,'#ffd46a',.9);c.fillStyle='#ffc44d';c.beginPath();c.arc(w*.05,h*.46,h*.036,0,7);c.fill();
      }
    });
    const release=mountPlace(card,{alpha:'t-alpha',beta:'t-beta',gamma:'t-gamma'},{...api,hint:()=>'Hvilken ladning har strålingen? Ulike ladninger tiltrekker hverandre.'});
    return ()=>{release();stage.dispose();};
  },
  answer:'<p><strong>Beta minus</strong> er negative elektroner og trekkes mot den positive plata. <strong>Alfa</strong> er positiv og trekkes mot den negative. <strong>Gamma</strong> har ingen ladning og går rett fram.</p><p>Elektronene bøyes mest fordi de har mye mindre masse enn alfapartiklene.</p>'
};
const leadLayers={
  id:'sv-q5',type:'number',level:'Bruk',value:4,tolerance:0,unit:'plater',
  figure:`${stageHtml('Gammastråling treffer blyplater. Hver plate stopper omtrent halvparten.')}<div class="rt-buttons" style="margin-top:10px" role="group" aria-label="Antall blyplater">${[0,1,2].map(n=>`<button type="button" data-plates="${n}">${['Ingen plate','1 plate','2 plater'][n]}</button>`).join('')}</div>`,
  prompt:'<p>Hver blyplate stopper omtrent halvparten av gammastrålingen som treffer den. På laben er det bare to plater.</p><p><strong>Hvor mange like plater må du bestille for at mindre enn en tidel skal slippe gjennom?</strong></p>',
  mountFigure(root) {
    const canvas=root.querySelector('canvas');let n=0,bits=[];
    const at=(w,i)=>w*(.36+i*.15);
    const stage=createStage(canvas,null,{
      step(dt) {
        if (Math.random()<dt*34) bits.push({x:.08,y:.24+Math.random()*.46,stop:Math.random()<.5?0:Math.random()<.5?1:9});
        for (const b of bits) {b.x+=dt*.42;if (b.stop<n&&b.x>.36+b.stop*.15) b.end=(b.end||0)+dt*5;}
        bits=bits.filter(b=>b.x<1.05&&!(b.end>1));
      },
      draw(c,w,h) {
        backdrop(c,w,h);
        for (let i=0;i<n;i++) {const x=at(w,i),g=c.createLinearGradient(x-10,0,x+12,0);g.addColorStop(0,'#94a4b1');g.addColorStop(.5,'#5a6873');g.addColorStop(1,'#303a43');c.fillStyle=g;c.beginPath();c.roundRect(x-9,h*.14,21,h*.66,4);c.fill();}
        for (const b of bits) if (b.end) glow(c,b.x*w,b.y*h,16,'#bfe9f6',1-b.end);else photon(c,b.x*w,b.y*h,0,11,rays.gamma.color,.95,stage.time*14);
        glow(c,w*.06,h*.47,h*.24,'#ffd46a',.9);c.fillStyle='#ffc44d';c.beginPath();c.arc(w*.06,h*.47,h*.05,0,7);c.fill();
        ['100 %','50 %','25 %'].slice(0,n+1).forEach((t,i)=>label(c,t,i===0?w*.21:i===n?w*.84:at(w,i)-w*.068,h*.9,{size:i===n?19:14,weight:750,halo:false,color:i===n?'#ffe9a8':'#c7dae2'}));
      }
    });
    const set=v=>{n=v;for (const b of root.querySelectorAll('[data-plates]')) b.setAttribute('aria-pressed',String(Number(b.dataset.plates)===n));stage.wake();};
    root.addEventListener('click',event=>{const b=event.target.closest('[data-plates]');if (b) set(Number(b.dataset.plates));});set(0);
    return ()=>stage.dispose();
  },
  answer:'<p>Du trenger <strong>4 plater</strong>. Med tre plater slipper 12,5 % gjennom, og det er mer enn en tidel.</p><p>Uansett hvor mange plater du legger til, kan litt stråling slippe gjennom. Derfor sier vi at bly <strong>demper</strong> gammastråling.</p>'
};
const cookies={
  id:'sv-q6',type:'reaction',level:'Utfordring',
  prompt:'<p>Et tankeeksperiment: Du får tre radioaktive kjeks. De er like aktive, men sender ut hver sin type stråling. Hvordan får du minst mulig dose?</p>',
  reaction:placeHtml({
    chips:[['alpha','Alfakjeks'],['beta','Betakjeks'],['gamma','Gammakjeks']].map(([k,name])=>chip(k,name,'cookie')),
    board:`<div class="rt-cards">${[['eat','Én må du spise','mouth','spise'],['hold','Én må du holde i hånda','fingers','holde i hånda'],['box','Én legger du i en metallboks','box','metallboks']].map(([id,text,icon,name])=>`<div class="rt-card">${iconSvg(icon)}<span>${text}</span>${drop(id,name)}</div>`).join('')}</div>`
  }),
  mountFigure:place({alpha:'hold',beta:'box',gamma:'eat'},{hint:()=>'Ikke helt. Hva stopper hver av strålingstypene, og hvor havner energien?'}),
  answer:'<p><strong>Spis gammakjeksen.</strong> Det meste av gammastrålingen går ut av kroppen uten å avsette energi.</p><p><strong>Hold alfakjeksen.</strong> Det ytterste laget av huden stopper alfapartiklene. Inne i kroppen ville de ha avsatt all energien i levende celler.</p><p><strong>Legg betakjeksen i boksen.</strong> Metallet stopper elektronene.</p>'
};

// ---------- Radiation around us ----------
const body={
  id:'sv-q7',type:'mcq',level:'Start',
  figure:stageHtml('En voksen person.'),
  prompt:'Omtrent hvor mange radioaktive kjerner henfaller inne i kroppen din hvert sekund?',
  choices:['Ingen','Omtrent ti','Flere tusen'],correct:2,
  mountFigure(root) {
    const card=root.closest('.q-card'),life=new AbortController();let on=false,flashes=[];
    const inside=()=>{const v=Math.random();return v<.16?[(Math.random()-.5)*44,-155+(Math.random()-.5)*58]:v<.68?[(Math.random()-.5)*86,-95+Math.random()*140]:[(Math.random()<.5?-20:20)+(Math.random()-.5)*20,50+Math.random()*125];};
    const stage=createStage(root.querySelector('canvas'),null,{
      step(dt) {if (on) for (let i=0;i<5;i++) if (Math.random()<dt*46) flashes.push({p:inside(),age:0});for (const f of flashes) f.age+=dt*2.6;flashes=flashes.filter(f=>f.age<1);},
      draw(c,w,h) {backdrop(c,w,h);const s=h*.9/400;c.globalAlpha=on?.5:1;drawPerson(c,w/2,h/2,h*.9);c.globalAlpha=1;for (const f of flashes) glow(c,w/2+f.p[0]*s,h/2+f.p[1]*s,h*.045*(1+f.age),'#ffd873',1-f.age);}
    });
    card.addEventListener('click',event=>{if (event.target.closest('.q-choice')) {on=true;stage.wake();}},{signal:life.signal});
    return ()=>{life.abort();stage.dispose();};
  },
  answer:'<strong>Flere tusen hos en voksen.</strong> Kroppen trenger kalium og karbon fra maten. En liten del er de radioaktive isotopene kalium‑40 og karbon‑14. Dette er en naturlig del av bakgrunnsstrålingen, og alle mennesker har det slik.'
};
const placeNames={plane:['I et fly','plane'],cellar:['I en kjeller','cellar'],boat:['I en båt','boat'],mountain:['På et fjell av granitt','mountain']};
const whereRounds=[
  {key:'plane',right:'Nesten all strålingen kommer fra verdensrommet. Så høyt oppe er det lite luft som stopper den.'},
  {key:'cellar',right:'Radon siver inn fra bakken og samler seg i rom med lite utlufting.'},
  {key:'boat',right:'Vannet stopper strålingen fra bakken. Da er det mest stråling fra verdensrommet igjen.'}
];
const whereAmI={
  id:'sv-q8',type:'reaction',level:'Bruk',
  prompt:'En geigerteller er på reise. Finn ut hvor den er.',
  reaction:`<div class="tk rt-split"><div class="rt-meter"><output><span></span><small>tellinger per minutt</small></output><dl>${[['space','Verdensrommet','#a18ff0'],['ground','Grunn og bygninger','#e39a48'],['radon','Radon i lufta','#4cc495']].map(([k,name,color])=>`<dt>${name}</dt><dd><i data-bar="${k}" style="--bar:${color}"></i></dd>`).join('')}</dl></div>
    <div class="rt-side"><div class="rt-places" role="group" aria-label="Hvor er geigertelleren?">${Object.entries(placeNames).map(([k,[name,icon]])=>`<button type="button" data-place="${k}">${iconSvg(icon)}${name}</button>`).join('')}</div><div class="tk-row">${say()}<button type="button" class="tk-check" hidden>Neste sted</button></div></div></div>`,
  mountFigure(card,{onCheck}) {
    const out=card.querySelector('output span'),status=card.querySelector('.tk-say'),next=card.querySelector('.tk-check'),buttons=[...card.querySelectorAll('[data-place]')];let at=0,done=false;
    function show() {
      const v=countsAt(whereRounds[at].key),total=v.space+v.ground+v.radon;done=false;next.hidden=true;speak(status,`Sted ${at+1} av 3`);out.textContent=Math.round(total);
      for (const bar of card.querySelectorAll('[data-bar]')) bar.style.width=`${Math.min(100,v[bar.dataset.bar]/(total>120?total:70)*100)}%`;
      for (const b of buttons) delete b.dataset.ok;
    }
    card.querySelector('.rt-places').addEventListener('click',event=>{
      const b=event.target.closest('[data-place]');if (!b||done) return;
      done=b.dataset.place===whereRounds[at].key;b.dataset.ok=String(done);
      if (!done) {speak(status,{plane:'I et fly kommer det mye mer stråling fra verdensrommet.',cellar:'I en kjeller venter vi mer radon i lufta.',boat:'På sjøen stopper vannet strålingen fra bakken.',mountain:'På granittfjellet kommer det mye stråling fra bakken.'}[b.dataset.place],false);return;}
      speak(status,whereRounds[at].right,true);if (at===2) onCheck(true);else next.hidden=false;
    });
    next.addEventListener('click',()=>{at++;show();});show();
  },
  answer:'<p>Bakgrunnsstrålingen kommer fra verdensrommet, fra berggrunn og byggematerialer og fra radon i lufta. Hvor mye du får fra hver av dem, avhenger av hvor du er.</p>'
};
const stoneLab={
  id:'sv-q9',type:'reaction',level:'Bruk',
  prompt:'<p>Marie har funnet en rar stein. Geigertelleren tikker, men det gjør den uten steinen også. Er steinen radioaktiv?</p><p>Mål i ti sekunder av gangen, minst tre ganger med stein og tre ganger uten.</p>',
  reaction:`<div class="tk rt-split"><div>${stageHtml('En geigerteller på et bord.')}<div class="rt-buttons" style="margin-top:12px"><button type="button" data-measure="0">Mål uten stein</button><button type="button" data-measure="1">Mål med stein</button></div></div>
    <div class="rt-side"><div class="nt-ask"><p><strong>Hva kan Marie si ut fra målingene?</strong></p><div class="q-choices">${shuffled([['a','Steinen er radioaktiv, for telleren tikker når den ligger der.'],['b','Steinen er trolig radioaktiv, for tallene er stort sett høyere med stein enn uten.'],['c','Steinen er ikke radioaktiv, for telleren tikker uten stein også.']]).map(([k,t],i)=>`<button type="button" class="q-choice" data-verdict="${k}" disabled><span class="choice-letter">${'ABC'[i]}</span><span>${t}</span></button>`).join('')}</div></div>${say()}</div></div>`,
  mountFigure(card,{onCheck,explain}) {
    const canvas=card.querySelector('canvas'),status=card.querySelector('.tk-say'),verdicts=[...card.querySelectorAll('[data-verdict]')],results=[[],[]],mean=[20,42];
    let busy=null,shown=0,with_=0,slide=0,ticks=[];
    const stage=createStage(canvas,null,{
      step(dt) {
        slide+=(with_-slide)*Math.min(1,dt*8);
        if (busy) {busy.t+=dt/1.5;const now=Math.round(busy.n*clamp(busy.t));if (now>shown) ticks.push({a:Math.random()*6.3,age:0});shown=now;if (busy.t>=1) finish();}
        for (const k of ticks) k.age+=dt*3;ticks=ticks.filter(k=>k.age<1);
      },
      draw(c,w,h) {
        backdrop(c,w,h);const top=h*.5;table(c);c.fillRect(0,top,w,4);
        const gx=w*.3,gy=top-h*.2;c.fillStyle='#e2a92d';c.beginPath();c.roundRect(gx-w*.11,gy-h*.18,w*.22,h*.38,10);c.fill();c.fillStyle='#0a1b14';c.beginPath();c.roundRect(gx-w*.09,gy-h*.13,w*.18,h*.18,6);c.fill();label(c,shown,gx,gy-h*.04,{size:h*.12,weight:750,color:'#8df0b4',halo:false});c.fillStyle='#8a6a1c';c.beginPath();c.roundRect(gx+w*.11,gy-h*.03,w*.09,h*.08,4);c.fill();for (const k of ticks) glow(c,gx+w*.2,gy+h*.01,h*.1*(1+k.age),'#ffe08a',.7*(1-k.age));
        if (slide>.02) {c.save();c.translate(w*.66+(1-slide)*w*.4,top-h*.085);const g=c.createLinearGradient(-30,-30,20,30);g.addColorStop(0,'#a9b99a');g.addColorStop(1,'#4b5a45');c.fillStyle=g;const u=h*.0042;c.scale(u*1.3,u*1.3);c.beginPath();c.moveTo(-26,16);c.lineTo(-30,0);c.lineTo(-16,-17);c.lineTo(4,-20);c.lineTo(24,-10);c.lineTo(29,6);c.lineTo(20,16);c.closePath();c.fill();c.fillStyle='#e8e27a';for (const [x,y,q] of [[-12,-4,4],[8,2,5],[14,-7,3],[-4,9,3]]) {c.beginPath();c.arc(x,y,q,0,7);c.fill();}c.restore();}
        const x0=w*.27,x1=w-22,scale=v=>lerp(x0,x1,v/60),rows=[h*.665,h*.81];
        rows.forEach((y,i)=>{label(c,i?'med stein':'uten stein',x0-12,y,{size:13.5,align:'right',halo:false});c.strokeStyle='#ffffff2c';c.lineWidth=1.5;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();for (const v of results[i]) {c.globalAlpha=.85;c.fillStyle=i?'#ffc04d':'#8fc4f0';c.beginPath();c.arc(scale(v),y,6,0,7);c.fill();c.globalAlpha=1;}});
        for (let v=0;v<=60;v+=20) label(c,v,scale(v),h*.93,{size:12.5,halo:false,color:'#a9c1cd'});
      }
    });
    function finish() {
      results[with_].push(busy.n);busy=null;for (const b of card.querySelectorAll('[data-measure]')) b.disabled=false;
      if (!verdicts[0].disabled) return;
      const need=results.map(r=>Math.max(0,3-r.length));
      if (need[0]+need[1]) speak(status,`${with_?'Med':'Uten'} stein: ${results[with_].at(-1)} tellinger. ${need[0]?`Mål ${need[0]} til uten stein.`:''} ${need[1]?`Mål ${need[1]} til med stein.`:''}`);
      else {for (const b of verdicts) b.disabled=false;speak(status,'');}
    }
    card.addEventListener('click',event=>{
      const m=event.target.closest('[data-measure]'),v=event.target.closest('[data-verdict]');
      if (m&&!busy) {with_=Number(m.dataset.measure);shown=0;busy={n:Math.min(58,poisson(mean[with_])),t:0};for (const b of card.querySelectorAll('[data-measure]')) b.disabled=true;if (stage.reduced) {slide=with_;shown=busy.n;finish();}stage.wake();}
      if (v) {
        event.stopPropagation();const ok=v.dataset.verdict==='b';
        for (const b of verdicts) {b.classList.toggle('correct',b===v&&ok);b.classList.toggle('incorrect',b===v&&!ok);}
        speak(status,ok?'Riktig!':v.dataset.verdict==='a'?'Telleren tikker også uten steinen. Hva må hun sammenligne med?':'Bakgrunnsstrålingen er der hele tiden. Se på forskjellen mellom de to radene.',ok);if (ok) {onCheck(true);explain();}
      }
    });
    return ()=>stage.dispose();
  },
  answer:'<p>Telleren registrerer alltid litt bakgrunnsstråling. Marie må derfor sammenligne målinger med og uten stein. Avstanden og måletiden må være den samme hver gang.</p><p>Tallene varierer tilfeldig fra måling til måling. Én måling av hver er derfor for lite. Vil hun vite hvilken type stråling steinen sender ut, kan hun prøve med papir, aluminium og bly imellom.</p>'
};
const radonFigure=`<svg viewBox="50 0 300 300" role="img" aria-labelledby="sv-house"><title id="sv-house">Et hus med tre målinger av radon: soverommet øverst 50, stua 120 og kjelleren 410 becquerel per kubikkmeter.</title>
  <defs><linearGradient id="sv-sky" x2="0" y2="1"><stop stop-color="#bfe0ee"/><stop offset="1" stop-color="#eef6f2"/></linearGradient><linearGradient id="sv-soil" x2="0" y2="1"><stop stop-color="#8a6a4e"/><stop offset="1" stop-color="#4f3a2a"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#sv-sky)"/><path d="M0 196H400V300H0Z" fill="url(#sv-soil)"/><path d="M0 190H400V199H0Z" fill="#6da167"/>
  <path d="M82 96 200 22 318 96Z" fill="#7d3b33"/><path d="M104 88H296V196H104Z" fill="#fbf4e4"/><path d="M200 34 288 90H112Z" fill="#f2e6cf"/><path d="M104 88H296V94H104ZM104 192H296V198H104Z" fill="#9b8870"/><path d="M104 88V196M296 88V196" stroke="#9b8870" stroke-width="6"/>
  <path d="M101 198H299V272H101Z" fill="#cfd3d1"/><path d="M107 198H293V266H107Z" fill="#e9ecea"/>
  <g fill="#8cc4dd" stroke="#fff" stroke-width="3"><path d="M124 112H160V146H124ZM240 112H276V146H240Z"/></g>
  <path d="M150 272l5-7-4-5 4-5M246 272l-5-7 5-5-4-6" stroke="#3b2c22" stroke-width="2.6" fill="none"/>
  <g fill="#1f9d6d">${Array.from({length:34},(_,i)=>`<circle cx="${(114+(i*.618034%1)*172).toFixed(1)}" cy="${(205+(i*.7548777%1)*56).toFixed(1)}" r="2.8"/>`).join('')}${[[120,164],[178,176],[262,170],[214,106],[284,182],[136,100]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3"/>`).join('')}<circle cx="170" cy="72" r="3"/><circle cx="236" cy="78" r="3"/></g>
  <g font-family="Inter,system-ui,sans-serif" text-anchor="middle" font-weight="750">${[[200,69,50],[200,146,120],[200,238,410]].map(([x,y,v])=>`<rect x="${x-52}" y="${y-19}" width="104" height="30" rx="15" fill="#12352c"/><text x="${x}" y="${y+2}" font-size="16" fill="#fff">${v} Bq/m³</text>`).join('')}</g></svg>`;
const radonHouse={
  id:'sv-q10',type:'matrix',layout:'choices',level:'Bruk',figure:radonFigure,
  prompt:'Figuren viser radonmålinger i et hus. Radonnivået bør være under 100 Bq/m³ i rom der folk oppholder seg.',
  rows:[
    {label:'a) Hvor kommer radonet fra?',choices:['Lufta utenfor','Bakken under huset','Vinduene'],correct:1},
    {label:'b) Halveringstiden er bare 3,8 døgn. Hvorfor blir det likevel ikke borte?',choices:['Ny gass siver inn hele tiden','Radon henfaller ikke innendørs'],correct:0},
    {label:'c) Hva bør eieren gjøre?',choices:['Dekke veggene med bly','Tette sprekker og lufte','Male kjelleren'],correct:1}
  ],
  answer:'<p>Radon dannes når uran i berggrunnen henfaller. Gassen siver inn gjennom sprekker i gulv og vegger. Derfor er nivået høyest i kjelleren.</p><p>Når sprekkene tettes, kommer det mindre gass inn. Utlufting fjerner den som allerede er der. Da kan nivået i stua også synke.</p>'
};

// ---------- Dose ----------
const activity={
  id:'sv-q11',type:'number',level:'Start',value:5000,tolerance:0,unit:'henfall',
  figure:`${stageHtml('En radioaktiv prøve. Hvert glimt er et henfall.')}<div class="rt-buttons" style="margin-top:10px"><button type="button" data-second>Se ett sekund</button></div>`,
  prompt:'Prøven har aktiviteten 250 Bq. Omtrent hvor mange kjerner henfaller på 20 sekunder?',
  mountFigure(root) {
    const button=root.querySelector('[data-second]');let t=1,count=0,flashes=[];const dots=Array.from({length:190},()=>[Math.sqrt(Math.random()),Math.random()*6.283]);
    const stage=createStage(root.querySelector('canvas'),null,{
      step(dt) {
        if (t<1) {t=Math.min(1,t+dt/2.2);const goal=Math.round(250*t);while (count<goal) {count++;const [r,a]=dots[Math.floor(Math.random()*dots.length)];flashes.push({r,a,age:0});}if (t===1) {button.disabled=false;button.textContent='Se ett sekund til';}}
        for (const f of flashes) f.age+=dt*2.2;flashes=flashes.filter(f=>f.age<1);
      },
      draw(c,w,h) {
        backdrop(c,w,h);const x=w*.38,y=h*.5,R=Math.min(w*.27,h*.38);c.fillStyle='#ffffff10';c.strokeStyle='#ffffff40';c.lineWidth=2;c.beginPath();c.arc(x,y,R*1.12,0,7);c.fill();c.stroke();
        for (const [r,a] of dots) {c.fillStyle='#d98b45';c.beginPath();c.arc(x+Math.cos(a)*r*R,y+Math.sin(a)*r*R,2.8,0,7);c.fill();}
        for (const f of flashes) glow(c,x+Math.cos(f.a)*f.r*R,y+Math.sin(f.a)*f.r*R,R*.17*(1+f.age),'#ffe08a',1-f.age);
        label(c,`${(t===1&&!count?0:t).toLocaleString('nb-NO',{minimumFractionDigits:1,maximumFractionDigits:1})} s`,w*.81,h*.36,{size:20,halo:false,color:'#b9d0da'});label(c,count,w*.81,h*.52,{size:38,weight:800,halo:false,color:'#ffe08a'});label(c,'henfall',w*.81,h*.65,{size:14,halo:false,color:'#b9d0da'});
      }
    });
    button.addEventListener('click',()=>{t=0;count=0;button.disabled=true;if (stage.reduced) {t=1;count=250;button.disabled=false;}stage.wake();});
    return ()=>stage.dispose();
  },
  answer:'<p>250 Bq betyr omtrent 250 henfall hvert sekund.</p><p>Aktiviteten sier ikke hvor stor dose noen får. Det avhenger også av avstanden, tiden og hva slags stråling det er.</p>'
};
const doseOrder={
  id:'sv-q12',type:'reaction',level:'Start',
  prompt:'Hva gir størst stråledose? Sett dem i rekkefølge.',
  reaction:placeHtml({
    chips:[chip('banana','Å spise en banan','banana'),chip('tooth','Røntgenbilde av en tann','tooth'),chip('plane','Flytur over Atlanteren','plane'),chip('year','Ett år med naturlig stråling','house'),chip('ct','CT av magen','scanner')],
    board:`<div class="rt-line">${[1,2,3,4,5].map(n=>drop(`n${n}`,`plass ${n}`)).join('')}</div><div class="rt-ends" aria-hidden="true"><span>minst</span><span>størst</span></div>`
  }),
  mountFigure:place({banana:'n1',tooth:'n2',plane:'n3',year:'n4',ct:'n5'},{hint:n=>`${5-n} av 5 står riktig. Bytt om på de røde.`}),
  answer:'<p>Omtrentlige doser: banan 0,0001 mSv, tannbilde 0,01 mSv, flytur over Atlanteren 0,05 mSv, ett år med naturlig stråling i Norge 4 mSv og CT av magen 10 mSv.</p><p>CT gir mye mer enn et vanlig røntgenbilde fordi maskinen tar bilder fra mange vinkler.</p>'
};
const bananas={
  id:'sv-q13',type:'number',level:'Bruk',value:1000,tolerance:0,unit:'bananer',
  figure:stageHtml('En vekt med et røntgenbilde på den ene siden og én banan på den andre. Røntgenbildet er tyngst.'),
  prompt:'En banan gir omtrent 0,0001 mSv. Et røntgenbilde av brystet gir omtrent 0,1 mSv. Hvor mange bananer gir like stor dose som røntgenbildet?',
  mountFigure(root) {
    const card=root.closest('.q-card'),life=new AbortController();let tilt=1,goal=1,pile=[],full=false;
    const stage=createStage(root.querySelector('canvas'),null,{
      step(dt) {tilt+=(goal-tilt)*Math.min(1,dt*(full?1.1:4));if (full&&pile.length<150) for (let i=0;i<4;i++) pile.push({x:(Math.random()+Math.random()-1),fall:1.2+Math.random()*.6,k:pile.length/150,turn:Math.random()*6});for (const b of pile) b.fall=Math.max(0,b.fall-dt*1.7);},
      draw(c,w,h) {
        backdrop(c,w,h);const x=w*.5,y=h*.34,arm=w*.29,a=tilt*.21;c.strokeStyle='#8ea5b2';c.lineCap='round';c.lineWidth=7;c.beginPath();c.moveTo(x,y);c.lineTo(x,h*.9);c.stroke();c.lineWidth=9;c.beginPath();c.moveTo(x-w*.11,h*.91);c.lineTo(x+w*.11,h*.91);c.stroke();
        c.strokeStyle='#c4d4dc';c.lineWidth=6;const p=side=>[x-side*Math.cos(a)*arm,y+side*Math.sin(a)*arm];c.beginPath();c.moveTo(...p(1));c.lineTo(...p(-1));c.stroke();c.fillStyle='#e2a92d';c.beginPath();c.arc(x,y,8,0,7);c.fill();
        for (const side of [1,-1]) {
          const [px,py]=p(side),bottom=py+h*.3,pan=w*.17;c.strokeStyle='#8ea5b2';c.lineWidth=1.6;c.beginPath();c.moveTo(px-pan*.8,bottom);c.lineTo(px,py);c.lineTo(px+pan*.8,bottom);c.stroke();
          if (side===1) {c.fillStyle='#0a1c28';c.strokeStyle='#a9d3ee';c.lineWidth=2;const s=h*.2;c.beginPath();c.roundRect(px-s/2,bottom-s,s,s,5);c.fill();c.stroke();drawIcon(c,'chest',px,bottom-s/2,s*.86,'#d8efff',1.3);}
          else {drawIcon(c,'banana',px,bottom-h*.055,h*.1,'#ffd95a',2.6);for (const b of pile) {const height=h*.17*(1-Math.abs(b.x))*b.k;c.save();c.translate(px+b.x*pan*.72,bottom-6-height-b.fall*h*.7);c.rotate(b.turn);c.strokeStyle='#ffd34a';c.lineWidth=3.4;c.beginPath();c.arc(0,0,5,.3,2.6);c.stroke();c.restore();}}
          c.fillStyle='#c4d4dc';c.beginPath();c.moveTo(px-pan,bottom);c.quadraticCurveTo(px,bottom+h*.1,px+pan,bottom);c.closePath();c.fill();
        }
      }
    });
    card.addEventListener('onlyfag:solved',event=>{if (event.detail&&!full) {full=true;goal=0;if (stage.reduced) {tilt=0;stage.pause(false);}stage.wake();}},{signal:life.signal});
    return ()=>{life.abort();stage.dispose();};
  },
  answer:'<p>Dosen fra én banan er altså svært liten. Dessuten kvitter kroppen seg med overflødig kalium, så dosen hoper seg ikke opp om du spiser mange.</p>'
};
const base={distance:1,time:10,lead:0},limit=10;
const keepLow={
  id:'sv-q14',type:'reaction',level:'Bruk',
  prompt:'<p>Du skal arbeide i nærheten av en gammakilde. Slik det er nå, får du 40 µSv.</p><p>Få dosen ned til 10 µSv på tre ulike måter. Endre bare én ting om gangen.</p>',
  reaction:`<div class="tk rt-split"><div>${stageHtml('En person står i nærheten av en radioaktiv kilde.')}</div><div class="rt-side">
    <div class="rt-sliders"><label>Avstand<input type="range" data-k="distance" min="1" max="4" step="0.5" value="1"><output></output></label><label>Tid<input type="range" data-k="time" min="1" max="10" step="0.5" value="10"><output></output></label><label>Blyplater<input type="range" data-k="lead" min="0" max="4" step="1" value="0"><output></output></label></div>
    ${goalsHtml(['Bare med større avstand','Bare med kortere tid','Bare med bly imellom'])}
    <div class="tk-row"><div class="rt-buttons"><button type="button" data-reset>Tilbake til start</button></div>${say()}</div></div></div>`,
  mountFigure(card,{onCheck,explain}) {
    const canvas=card.querySelector('canvas'),status=card.querySelector('.tk-say'),inputs=[...card.querySelectorAll('[data-k]')],met=new Set(),v={...base};let bits=[],x=0,geo,shown=40;
    const dose=()=>40*(v.time/10)/v.distance**2*.5**v.lead,spot=()=>lerp(geo.w*.36,geo.w*.88,(v.distance-1)/3);
    const stage=createStage(canvas,null,{
      resize(w,h) {geo={w,h,sx:w*.1,sy:h*.56};x=spot();},
      step(dt) {
        x+=(spot()-x)*Math.min(1,dt*8);shown+=(dose()-shown)*Math.min(1,dt*7);
        if (Math.random()<dt*38) bits.push({a:Math.random()*6.283,d:8,pass:Math.random()<.5**v.lead});
        for (const b of bits) {b.d+=dt*geo.h*1.3;const px=geo.sx+Math.cos(b.a)*b.d,py=geo.sy+Math.sin(b.a)*b.d;if (Math.cos(b.a)>0&&((v.lead&&!b.pass&&px>geo.sx+geo.w*.07&&Math.abs(py-geo.sy)<geo.h*.36)||(Math.abs(px-x)<geo.h*.07&&Math.abs(py-geo.sy)<geo.h*.38))) {b.hit=(b.hit||0)+dt*4;b.d-=dt*geo.h*1.3;}}
        bits=bits.filter(b=>b.d<geo.w*1.1&&!(b.hit>1));
      },
      draw(c,w,h) {
        backdrop(c,w,h);const {sx,sy}=geo;table(c);c.fillRect(0,sy+h*.37,w,h);
        for (const b of bits) {const px=sx+Math.cos(b.a)*b.d,py=sy+Math.sin(b.a)*b.d;if (!b.hit) photon(c,px,py,b.a,9,rays.gamma.color,.9,stage.time*14);}
        drawPerson(c,x,sy-h*.005,h*.76);for (const b of bits) if (b.hit) glow(c,sx+Math.cos(b.a)*b.d,sy+Math.sin(b.a)*b.d,13*(1+b.hit),'#ffe08a',1-b.hit);
        for (let i=0;i<v.lead;i++) {c.fillStyle=i%2?'#6d7b86':'#8c9ba7';c.fillRect(sx+w*.07+i*9,sy-h*.36,8,h*.73);}
        glow(c,sx,sy,h*.17,'#ffd46a',.9);c.fillStyle='#ffc44d';c.beginPath();c.arc(sx,sy,h*.04,0,7);c.fill();
        const bw=w-32,k=clamp(shown/40),ok=shown<=limit+.05;c.fillStyle='#ffffff1c';c.beginPath();c.roundRect(16,15,bw,17,8);c.fill();c.fillStyle=ok?'#6fdc9a':'#ffb347';c.beginPath();c.roundRect(16,15,Math.max(16,bw*k),17,8);c.fill();c.fillStyle='#fff';c.fillRect(16+bw*.25-1,10,2.5,27);label(c,'10 µSv',16+bw*.25,47,{size:12.5,halo:false});label(c,`${shown.toLocaleString('nb-NO',{maximumFractionDigits:shown<10?1:0})} µSv`,w-18,49,{size:19,weight:800,align:'right',color:ok?'#9ff0bf':'#ffd08a'});
      }
    });
    function read() {
      for (const i of inputs) i.nextElementSibling.textContent=`${v[i.dataset.k].toLocaleString('nb-NO')}${{distance:' m',time:' min',lead:''}[i.dataset.k]}`;
      const changed=Object.keys(base).filter(k=>v[k]!==base[k]),low=dose()<=limit+.001;
      if (changed.length>1) speak(status,'Nå har du endret flere ting. Sett alt tilbake til start.',false);
      else if (low) {
        const k=changed[0],first=!met.has(k);met.add(k);tickGoal(card,['distance','time','lead'].indexOf(k),false);
        speak(status,`${{distance:'Lenger unna treffer færre fotoner deg.',time:'Med en firedel av tiden blir dosen en firedel.',lead:'Hver plate stopper omtrent halvparten.'}[k]}${met.size<3?' Gå tilbake til start og prøv en ny måte.':''}`,true);
        if (first&&met.size===3) {onCheck(true);explain();}
      } else speak(status,'');
      if (stage.reduced) {shown=dose();if (geo) x=spot();}stage.wake();
    }
    for (const i of inputs) i.addEventListener('input',()=>{v[i.dataset.k]=Number(i.value);read();});
    card.querySelector('[data-reset]').addEventListener('click',()=>{Object.assign(v,base);for (const i of inputs) i.value=v[i.dataset.k];read();});read();
    return ()=>stage.dispose();
  },
  answer:'<p>De som arbeider med stråling, beskytter seg på de samme tre måtene: <strong>større avstand</strong>, <strong>kortere tid</strong> og <strong>skjerming</strong>.</p><p>Kilden er like aktiv hele tiden. Antallet becquerel er uendret, men dosen i sievert blir mindre.</p>'
};
const contaminated={
  id:'sv-q15',type:'reaction',level:'Bruk',
  prompt:'En elev sier: «Når jeg tar røntgenbilde, blir jeg radioaktiv.» Sorter situasjonene, og finn ut om eleven har rett.',
  reaction:placeHtml({
    chips:[chip('tooth','Røntgenbilde hos tannlegen','tooth'),chip('ct','CT av hodet','head'),chip('plane','Lang flytur','plane'),chip('dust','Radioaktivt støv på hendene','hand'),chip('mush','Spist sopp med cesium‑137','mushroom'),chip('radon','Pustet inn radongass','gas')],
    board:`<div class="pl-bins">${bin('ray','Bestrålt utenfra','source')}${bin('on','Radioaktivt stoff på eller i kroppen','drop')}</div>`
  }),
  mountFigure:place({tooth:'ray',ct:'ray',plane:'ray',dust:'on',mush:'on',radon:'on'},{hint:n=>`${6-n} av 6 er riktige. Hvor er det radioaktive stoffet i de røde?`}),
  answer:'<p>Eleven tar feil. Ved <strong>bestråling</strong> treffer strålingen kroppen, og så er det over. Kroppen blir ikke radioaktiv av et røntgenbilde.</p><p>Ved <strong>radioaktiv forurensning</strong> følger det radioaktive stoffet med. Det fortsetter å sende ut stråling til det er vasket bort, har forlatt kroppen eller har henfalt.</p>'
};

// ---------- Use ----------
const methods={
  id:'sv-q16',type:'reaction',level:'Bruk',
  prompt:'Du har ansvaret for sykehusets strålingsutstyr. Hva trengs i hvert tilfelle?',
  reaction:placeHtml({
    chips:[['xray','Røntgen'],['ct','CT'],['pet','PET'],['beam','Strålebehandling'],['target','Målrettet behandling'],['clean','Sterilisering']].map(([k,t])=>chip(k,t)),
    board:`<div class="rt-cards is-cases">${[['xray','Nora har falt på ski og har kanskje brukket håndleddet.','brudd'],['ct','Kirurgen trenger et detaljert snittbilde gjennom magen.','snittbilde'],['pet','Legen vil se hvor i kroppen et radioaktivt sporstoff samler seg.','sporstoff'],['beam','En svulst skal treffes av stråler fra mange kanter.','svulst'],['target','Små svulster mange steder skal behandles med et stoff som finner kreftcellene selv.','mange svulster'],['clean','Tusen innpakkede sprøyter må være helt fri for bakterier.','sprøyter']].map(([id,text,name])=>`<div class="rt-card"><span>${text}</span>${drop(id,name)}</div>`).join('')}</div>`
  }),
  mountFigure:place({xray:'xray',ct:'ct',pet:'pet',beam:'beam',target:'target',clean:'clean'}),
  answer:'<p><strong>Røntgen, CT og PET</strong> brukes til å undersøke. Ved røntgen og CT kommer strålingen fra et apparat utenfor kroppen. Ved PET kommer den fra et sporstoff inne i kroppen.</p><p><strong>Strålebehandling og målrettet behandling</strong> skal ødelegge kreftceller. Da må dosen være mye større, men bare der svulsten er.</p>'
};
const tumour=[.2,.02],cord=[0,.55],beamWidth=.12,directions=12;
const beamPlan={
  id:'sv-q17',type:'reaction',level:'Utfordring',
  prompt:'<p>Planlegg strålebehandlingen. Klikk rundt kroppen for å slå stråler av og på.</p><p>Svulsten får alltid full dose til sammen. Fordel den slik at pasienten tåler behandlingen.</p>',
  reaction:`<div class="tk rt-split"><div>${stageHtml('Et snitt gjennom kroppen med en svulst og ryggmargen. Tolv mulige retninger for stråler ligger rundt kroppen.',' data-pick').replace('rt-stage"','rt-stage" style="height:clamp(290px,50svh,420px)"')}</div>
    <div class="rt-side">${goalsHtml(['Ryggmargen får ingen stråling','Friskt vev får høyst en firedel av dosen'])}<div class="rt-meter" style="padding:15px 18px"><dl>${[['tumour','Svulst','#ffc04d'],['cord','Ryggmarg','#ee7f86'],['healthy','Friskt vev','#8fc4f0']].map(([k,name,color])=>`<dt>${name}</dt><dd><i data-dose="${k}" style="--bar:${color}"></i></dd>`).join('')}</dl></div>
    <div class="rt-buttons" role="group" aria-label="Stråleretninger" data-dirs>${Array.from({length:directions},(_,i)=>`<button type="button" data-dir="${i}" class="sr-only" aria-pressed="false">Retning ${i+1}</button>`).join('')}<button type="button" data-clear>Fjern alle</button></div>${say()}</div></div>`,
  mountFigure(card,{onCheck,explain}) {
    const canvas=card.querySelector('canvas'),status=card.querySelector('.tk-say'),on=new Set([9]),angle=i=>i*Math.PI/6;let geo,map=null,done=false,focus=-1;
    const across=(p,a)=>Math.abs((p[0]-tumour[0])*Math.sin(a)-(p[1]-tumour[1])*Math.cos(a));
    function doses() {
      const n=on.size||1;let worst=0,c=0;
      for (const i of on) {const twin=on.has((i+6)%12);worst=Math.max(worst,(twin?2:1)/n);if (across(cord,angle(i))<beamWidth+.055) c+=1/n;}
      return {tumour:on.size?1:0,cord:c,healthy:worst};
    }
    function compute() {
      const W=160,H=116;map=document.createElement('canvas');map.width=W;map.height=H;const c=map.getContext('2d'),image=c.createImageData(W,H),n=on.size||1;
      for (let j=0;j<H;j++) for (let i=0;i<W;i++) {
        const x=(i/W-.5)*2.5,y=(j/H-.5)*1.812;if ((x/1.13)**2+(y/.77)**2>1) continue;
        let v=0;for (const k of on) v+=(1-smooth(beamWidth*.85,beamWidth*1.2,across([x,y],angle(k))))/n;
        const at=(i+j*W)*4,q=Math.min(1,v);image.data[at]=lerp(70,255,Math.min(1,q*1.7));image.data[at+1]=lerp(130,q>.6?230:125,q);image.data[at+2]=lerp(255,40,Math.min(1,q*1.5));image.data[at+3]=235*Math.min(1,q*.95+(q>.02?.14:0));
      }
      c.putImageData(image,0,0);
    }
    const knob=i=>[geo.x+Math.cos(angle(i))*geo.R,geo.y+Math.sin(angle(i))*geo.R*geo.squash];
    const stage=createStage(canvas,null,{
      resize(w,h) {const s=Math.min(w*.36/1.13,h*.335/.77);geo={w,h,s,x:w/2,y:h/2,R:Math.min(w*.455,s*1.5),squash:Math.min(1,h*.432/Math.min(w*.455,s*1.5))};},
      draw(c,w,h) {
        const {s,x,y}=geo,tx=x+tumour[0]*s,ty=y+tumour[1]*s;backdrop(c,w,h);
        for (const i of on) {const [kx,ky]=knob(i);c.strokeStyle=rays.xray.color;c.globalAlpha=.2;c.lineWidth=beamWidth*2*s;c.beginPath();c.moveTo(kx,ky);c.lineTo(tx,ty);c.stroke();c.globalAlpha=1;for (let q=0;q<3;q++) {const u=(stage.time*.55+q/3)%1;photon(c,lerp(kx,tx,u),lerp(ky,ty,u),Math.atan2(ty-ky,tx-kx),s*.06,'#e8f5ff',.85*Math.sin(u*Math.PI),stage.time*14);}}
        c.fillStyle='#e6b18c';c.beginPath();c.ellipse(x,y,s*1.17,s*.81,0,0,7);c.fill();c.fillStyle='#7c4a43';c.beginPath();c.ellipse(x,y,s*1.11,s*.75,0,0,7);c.fill();c.fillStyle='#4f6d86';for (const [a,b,r,q,k] of [[-.58,-.1,.36,.47,.1],[.64,-.08,.33,.47,-.1]]) {c.beginPath();c.ellipse(x+a*s,y+b*s,r*s,q*s,k,0,7);c.fill();}c.fillStyle='#a34d4d';c.beginPath();c.ellipse(x-.1*s,y-.22*s,.23*s,.27*s,.5,0,7);c.fill();c.fillStyle='#efe6d2';c.beginPath();c.arc(x+cord[0]*s,y+cord[1]*s,.13*s,0,7);c.fill();
        c.drawImage(map,x-1.25*s,y-.906*s,2.5*s,1.812*s);
        c.fillStyle=doses().cord?'#ff5a67':'#e7bd4f';c.beginPath();c.arc(x+cord[0]*s,y+cord[1]*s,.06*s,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2.4;c.beginPath();c.arc(tx,ty,beamWidth*s,0,7);c.stroke();label(c,'svulst',tx,ty-beamWidth*s-12,{size:13.5});label(c,'ryggmarg',x+cord[0]*s-s*.17,y+cord[1]*s,{size:13.5,align:'right'});
        for (let i=0;i<directions;i++) {const [kx,ky]=knob(i),active=on.has(i),r=s*.075+5;c.fillStyle=active?'#9fd0ff':'#20445a';c.strokeStyle=i===focus?'#fff':active?'#e8f5ff':'#6f94a8';c.lineWidth=i===focus?3.5:2;c.beginPath();c.arc(kx,ky,r,0,7);c.fill();c.stroke();if (active) glow(c,kx,ky,r*2.2,'#9fd0ff',.55);}
      }
    });
    function update() {
      compute();const d=doses();for (const bar of card.querySelectorAll('[data-dose]')) bar.style.width=`${Math.round(d[bar.dataset.dose]*100)}%`;
      for (const b of card.querySelectorAll('[data-dir]')) b.setAttribute('aria-pressed',String(on.has(Number(b.dataset.dir))));
      const ok=[on.size>0&&d.cord===0,on.size>0&&d.healthy<=.2501];card.querySelectorAll('.tk-goals li').forEach((li,i)=>{li.toggleAttribute('data-done',ok[i]);li.querySelector('i').textContent=ok[i]?'✓':'ab'[i];});
      if (ok[0]&&ok[1]) {speak(status,'Planen er godkjent!',true);if (!done) {done=true;onCheck(true);explain();}}
      else speak(status,!on.size?'Slå på minst én stråle.':d.cord?'En av strålene går gjennom ryggmargen.':[...on].some(i=>on.has((i+6)%12))?'To av strålene kommer fra hver sin kant og går gjennom det samme vevet.':'Del dosen på flere stråler.');
      stage.wake();
    }
    const toggle=i=>{on.has(i)?on.delete(i):on.add(i);update();};
    canvas.addEventListener('click',event=>{const r=canvas.getBoundingClientRect(),x=event.clientX-r.left,y=event.clientY-r.top;let best=-1,d=40;for (let i=0;i<directions;i++) {const [kx,ky]=knob(i),q=Math.hypot(kx-x,ky-y);if (q<d) {d=q;best=i;}}if (best>=0) toggle(best);});
    const box=card.querySelector('[data-dirs]');box.addEventListener('click',event=>{const b=event.target.closest('[data-dir]');if (b) toggle(Number(b.dataset.dir));else if (event.target.closest('[data-clear]')) {on.clear();update();}});
    box.addEventListener('focusin',event=>{focus=Number(event.target.dataset.dir??-1);stage.wake();});box.addEventListener('focusout',()=>{focus=-1;stage.wake();});
    update();
    return ()=>stage.dispose();
  },
  answer:'<p>Strålene krysser hverandre i svulsten. Der blir dosene lagt sammen, mens det friske vevet bare blir truffet av én stråle. Med fire stråler får det en firedel hver gang.</p><p>To stråler rett mot hverandre går gjennom det samme vevet. Da får vevet dobbelt så mye. Noen organer, som ryggmargen, tåler lite og må skånes helt.</p>'
};

// ---------- Nuclear energy ----------
const fissionFusion={
  id:'sv-q18',type:'reaction',level:'Start',
  prompt:'To måter å hente energi fra atomkjerner på. Hva hører til hvor?',
  reaction:placeHtml({
    chips:[chip('sun','Skjer i sola','sun'),chip('plant','Skjer i kjernekraftverk','reactor'),chip('split','En tung kjerne deler seg'),chip('join','Lette kjerner slår seg sammen'),chip('u','Uran‑235'),chip('h','Hydrogen‑2'),chip('n','Startes av et nøytron'),chip('hot','Krever ekstremt høy temperatur')],
    board:`<div class="pl-bins">${bin('fission','Fisjon')}${bin('fusion','Fusjon')}</div>`
  }),
  mountFigure:place({sun:'fusion',plant:'fission',split:'fission',join:'fusion',u:'fission',h:'fusion',n:'fission',hot:'fusion'}),
  answer:'<p><strong>Fisjon</strong> er spalting av en tung kjerne, for eksempel uran‑235 som blir truffet av et nøytron.</p><p><strong>Fusjon</strong> er sammensmelting av lette kjerner. Kjernene er positive og frastøter hverandre. Derfor må temperaturen være ekstremt høy før de kommer nær nok.</p>'
};
const chain={
  id:'sv-q19',type:'number',level:'Bruk',
  figure:`${stageHtml('En kjedereaksjon vist i tre runder. Runde fire er skjult.')}<div class="rt-buttons" style="margin-top:10px" role="group" aria-label="Velg kjedereaksjon"><button type="button" data-rods="0" aria-pressed="true">Uten kontrollstaver</button><button type="button" data-rods="1" aria-pressed="false">Med kontrollstaver</button></div>`,
  prompt:'Hver spalting sender ut tre nøytroner. Én kjerne spaltes i runde 1. Hvor mange kjerner spaltes i runde 4?',
  fields:[{label:'Alle nøytronene treffer',value:27,tolerance:0,unit:''},{label:'Kontrollstavene tar to av tre',value:1,tolerance:0,unit:''}],
  mountFigure(root) {
    let rods=false,t=0;
    const stage=createStage(root.querySelector('canvas'),null,{
      step(dt) {t=Math.min(6,t+dt);},idle:()=>t>=6,
      draw(c,w,h) {
        backdrop(c,w,h);const X=i=>w*(.1+i*.265),top=h*.18,span=h*.76,now=stage.reduced?6:t;
        for (let i=0;i<4;i++) label(c,`runde ${i+1}`,X(i),h*.08,{size:13,halo:false,color:'#a9c1cd'});
        const y=(level,k)=>top+span*((k+.5)/3**level),line=(a,b,u,color)=>{if (u<=0) return;const x=lerp(a[0],b[0],u),yy=lerp(a[1],b[1],u);c.strokeStyle=color;c.lineWidth=1.8;c.globalAlpha=.55;c.beginPath();c.moveTo(...a);c.lineTo(x,yy);c.stroke();c.globalAlpha=1;if (u<1) drawBall(c,'n',x,yy,h*.017);};
        const hit=(x,yy,r,u)=>{if (u<=0) return;glow(c,x,yy,r*(3+u),'#ffcf6a',.9-.45*clamp(u));for (const d of [-1,1]) {c.fillStyle=d<0?'#f0a35e':'#7fbdf0';c.beginPath();c.arc(x+d*r*.62*clamp(u*2),yy,r*.76,0,7);c.fill();}};
        for (let level=0;level<3;level++) {
          const count=rods?1:3**level,r=h*[.055,.042,.024][level];
          for (let k=0;k<count;k++) {
            const yy=rods?h*.56:y(level,k),start=level*1.6;hit(X(level),yy,r,now-start-.1);
            for (let q=0;q<3;q++) {
              const u=clamp((now-start-.5)/1.1);
              if (rods) {const caught=q!==1,ty=yy+(q-1)*h*.2,end=[lerp(X(level),X(level+1),caught?.55:.9),caught?ty:yy];line([X(level)+r,yy],end,u,caught?'#8fa3b0':'#ffe08a');if (caught&&u>=1) drawBall(c,'n',...end,h*.014);}
              else if (level<2) line([X(level)+r,yy],[X(level+1)-h*[.05,.03][level],y(level+1,k*3+q)],u,'#ffe08a');
              else line([X(2)+r,yy],[X(3)-w*.085,yy+(q-1)*h*.022],u,'#ffe08a');
            }
          }
          if (rods) {const rx=lerp(X(level),X(level+1),.55);c.fillStyle='#53636f';for (const [a,b] of [[.16,.44],[.68,.96]]) {c.beginPath();c.roundRect(rx-5,h*a,12,h*(b-a),4);c.fill();}}
        }
        c.fillStyle='#1d4055';c.strokeStyle='#8fb4c6';c.setLineDash([6,5]);c.lineWidth=2;c.beginPath();c.roundRect(X(3)-w*.07,h*.34,w*.14,h*.44,14);c.fill();c.stroke();c.setLineDash([]);label(c,'?',X(3),h*.56,{size:h*.17,weight:800,halo:false});
      }
    });
    root.addEventListener('click',event=>{const b=event.target.closest('[data-rods]');if (!b) return;rods=b.dataset.rods==='1';t=0;for (const o of root.querySelectorAll('[data-rods]')) o.setAttribute('aria-pressed',String(o===b));stage.wake();});
    return ()=>stage.dispose();
  },
  answer:'<p>Når alle nøytronene treffer, blir antallet tre ganger så stort for hver runde. Etter noen titalls runder er det snakk om en eksplosjon.</p><p>I et kjernekraftverk tar kontrollstavene opp nøytroner, slik at antallet holder seg jevnt. Skyves stavene lenger inn, stopper reaksjonen.</p>'
};
const debate={
  id:'sv-q20',type:'reaction',level:'Utfordring',
  prompt:'Bør Norge bygge kjernekraftverk? Sorter argumentene for og imot.',
  reaction:placeHtml({
    chips:[chip('co2','Lave utslipp av CO₂ når verket er i drift','leaf'),chip('fuel','Mye energi fra lite brensel','atom'),chip('steady','Gir strøm også når det ikke blåser','bulb'),chip('waste','Avfallet må lagres trygt i svært lang tid','barrel'),chip('risk','En ulykke er lite sannsynlig, men kan bli svært alvorlig','warning'),chip('cost','Dyrt og tar mange år å bygge','coin')],
    board:`<div class="pl-bins">${bin('pro','For')}${bin('con','Mot')}</div>`
  }).replace(/<\/div>$/,'<label class="rt-own" hidden>Hva mener du selv? Bruk minst ett argument fra hver side.<textarea class="q-open" placeholder="Jeg mener at …"></textarea></label></div>'),
  mountFigure(card,api) {
    const own=card.querySelector('.rt-own');
    return mountPlace(card,{co2:'pro',fuel:'pro',steady:'pro',waste:'con',risk:'con',cost:'con'},{...api,explain(){own.hidden=false;own.scrollIntoView({block:'nearest',behavior:'smooth'});}});
  },
  answer:'<p>Et godt svar bruker argumenter fra begge sider og forklarer hva som veier tyngst. For eksempel:</p><p>«Kjernekraft gir mye energi med lave utslipp, for en spalting frigjør langt mer energi enn en forbrenning. Men kjernene som dannes, er radioaktive. Derfor må vi ha en trygg plan for avfallet før vi bygger.»</p><p>Det finnes ikke ett riktig standpunkt. Det viktige er at du begrunner ditt eget.</p>'
};

export const radiationQuestions=[
  ['Ionisering',[sortSources,makeIon]],
  ['Skjerming',[mystery,deflect,leadLayers,cookies]],
  ['Stråling rundt oss',[body,whereAmI,stoneLab,radonHouse]],
  ['Dose',[activity,doseOrder,bananas,keepLow,contaminated]],
  ['Bruk',[methods,beamPlan]],
  ['Fisjon og fusjon',[fissionFusion,chain,debate]]
].flatMap(([group,list])=>list.map(q=>({...q,group})));
