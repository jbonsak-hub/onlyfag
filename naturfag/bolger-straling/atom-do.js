// Exercises about light from atoms where the learner changes something and sees what happens.
import {glow,label,clamp,lerp,smooth,easeInOut,seeded} from './nucleon-engine.js?v=20261230-at1';
import {workHtml,range,buttons,goalRunner,scene,inputs,numberText} from './phenomena-kit.js?v=20261230-at1';
import {tau,Atom,Rays,arrange,arrow,drawAtom,drawLadder,drawSpectrum,drawElectron,across,energyOf,heightOf,hue,ringOf,wavelength,wavePacket,zoneOf,colourName} from './atomer-start/atom-kit.js?v=20261230-at1';
import {elementById} from './atomer-start/elements.js?v=20261230-at1';

const pickOne=list=>list[Math.floor(Math.random()*list.length)];
const dark=(c,w,h,a='#123044',b='#07131d')=>{const g=c.createRadialGradient(w*.42,h*.4,0,w*.5,h*.5,Math.max(w,h)*.75);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h);};
const capital=text=>text[0].toUpperCase()+text.slice(1);
const pressed=(host,name,value)=>{for (const b of host.querySelectorAll(`[data-${name}]`)) b.setAttribute('aria-pressed',String(b.dataset[name]===String(value)));};

// ---------- Two ways down ----------
const ways={
  id:'atom-16',type:'reaction',level:'Bruk',
  prompt:'Et hydrogenatom har fått energi, og elektronet er på nivå 4. Det kan falle ned på flere måter.',
  reaction:workHtml({goals:['La elektronet falle til nivå 1 og sende ut bare ett foton.','Fall fra 4 til 1 igjen, men send ut så mange fotoner som mulig.','Hvilken vei ga fotonene mest energi til sammen?'],controls:buttons('to','La elektronet falle til',[[3,'Til nivå 3'],[2,'Til nivå 2'],[1,'Til nivå 1']])}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),host=card.querySelector('.ph-buttons'),atom=new Atom(4),rays=new Rays(),rows=[[],[]];let path=[],place=null,wait=0,join=0;
    const lock=()=>{for (const b of host.querySelectorAll('button')) b.disabled=run.at>1||!!atom.move||wait>0||+b.dataset.to>=atom.level;};
    function fall(to) {
      if (run.at>1||atom.move||wait||to>=atom.level) return;const from=atom.level,nm=wavelength(from,to);
      atom.go(to,.42,()=>{path.push([from,to]);rows[run.at]=path;rays.add({nm,seconds:.8,size:15,fade:true,path:()=>{const [x,y]=atom.electron(place);return [[x,y],[x+(x>place.x?1:-1)*place.R*1.6,y-place.R*.5]];}});if (to===1) landed();lock();});lock();stage.wake();
    }
    function landed() {
      const n=path.length;
      if (run.at===0&&n===1) {run.reach('Ett langt fall ga ett foton med mye energi.');wait=1.3;}
      else if (run.at===1&&n===3) {run.reach('Tre korte fall ga tre fotoner.');run.choose(['Det lange fallet','De tre korte fallene','Begge ga like mye'],2,()=>run.reach('Atomet mister like mye energi begge veier. Fotonene deler den bare opp ulikt.'),'Se på trappa. Hvor starter og slutter elektronet på de to veiene?');}
      else {run.say(run.at?`Du sendte ut ${n===1?'ett foton':n+' fotoner'}. Det går an å sende ut flere.`:`Du sendte ut ${n} fotoner. Prøv å falle hele veien på én gang.`,false);wait=1.5;}
    }
    host.addEventListener('click',event=>{const b=event.target.closest('[data-to]');if (b) fall(+b.dataset.to);});
    const stage=scene(card,{
      step(dt){atom.step(dt,stage.reduced);rays.step(dt);if (run.done) join=Math.min(1,join+dt*(stage.reduced?9:.9));if (wait>0&&(wait-=dt)<=0) {wait=0;path=[];rows[Math.min(run.at,1)]=[];atom.level=4;atom.flash=1;lock();}},
      draw(c,w,h) {
        dark(c,w,h);const s=Math.min(w/640,h/390),foot=h*.25;place=arrange(w,h,{foot,head:16*s});place.R*=.97/ringOf(4);const seen=n=>n<5?1:0;drawAtom(c,place,atom,{seen});drawLadder(c,place.box,atom,{seen});
        path.forEach(([a,b],i)=>arrow(c,place.box.x+place.box.w*(.42+i*.2),heightOf(place.box,energyOf(a)),place.box.x+place.box.w*(.42+i*.2),heightOf(place.box,energyOf(b))-2,hue(wavelength(a,b)),{width:3.4*s,head:9*s}));rays.draw(c,stage.time);
        // The photons of each way, as bars. A longer bar is more energy.
        const x=w*.2,W=w*.74/energyOf(4),bh=foot*.27;[0,1].forEach(i=>{const y=h-foot+foot*(.12+i*.43),list=rows[i];label(c,i?'vei 2':'vei 1',w*.05,y+bh/2,{size:clamp(14*s,12,17),align:'left',color:list.length?'#e9f2f5':'#7d97a5'});if (!list.length) {c.strokeStyle='#ffffff26';c.setLineDash([4,5]);c.strokeRect(x,y,W*energyOf(4),bh);c.setLineDash([]);return;}
          let at=x;list.forEach(([a,b],k)=>{const q=(energyOf(a)-energyOf(b))*W,gap=i&&run.at===2?0:0;const scatter=(1-join)*(i?k*9*s:0),color=hue(wavelength(a,b));c.fillStyle=color;c.globalAlpha=.24;c.beginPath();c.roundRect(at+scatter,y,q-2,bh,5);c.fill();c.globalAlpha=1;c.strokeStyle=color;c.lineWidth=1.6;c.stroke();wavePacket(c,at+scatter+q/2,y+bh/2,0,Math.min(q*.42,24*s),wavelength(a,b),{phase:stage.reduced?0:stage.time*6});at+=q+gap;});});
        if (join>0) {const X=x+energyOf(4)*W;c.globalAlpha=join;c.strokeStyle='#7fe3b0';c.lineWidth=2.4;c.beginPath();c.moveTo(X,h-foot*.95);c.lineTo(X,h-foot*.08);c.stroke();c.globalAlpha=1;}
      }
    });
    lock();stage.describe('Et hydrogenatom og en energitrapp med fire nivåer. Elektronet står på nivå 4. Under vises fotonene fra hver vei som streker, der lengden er energien.');
    return ()=>stage.dispose();
  },
  answer:'<p>Fra nivå 4 til nivå 1 mister atomet like mye energi uansett vei. Ett langt fall gir ett foton med all energien. Flere korte fall gir flere fotoner som deler den.</p><p>Slik virker et lysrør. Gassen i røret lager UV-fotoner. Et hvitt pulver på glasset tar opp hvert UV-foton og sender energien ut igjen i mindre porsjoner, blant annet som synlig lys.</p>'
};

// ---------- Send exactly these photons ----------
const kind=nm=>zoneOf(nm)==='uv'?'UV':zoneOf(nm)==='ir'?'IR':colourName(nm);
const want=(text,nm,fits=v=>kind(v)===text)=>({text,nm,fits});
const uv=()=>want('UV',121),ir=()=>want('IR',1500),unseen=()=>want('usynlig',null,v=>zoneOf(v)!=='visible');
const colours=[['rødt',656],['turkis',486],['blått',434]];
const trail={
  id:'at-sti',type:'reaction',level:'Utfordring',
  prompt:'Få hydrogenatomet til å sende ut akkurat de fotonene som er bestilt, i riktig rekkefølge.',
  reaction:workHtml({goals:['Send ut to fotoner.','Send ut tre fotoner.','Finn en vei som gir to usynlige fotoner først, og så et rødt.'],controls:`${buttons('level','Velg nivå',[1,2,3,4,5,6].map(n=>[n,n]))}`}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),host=card.querySelector('.ph-buttons'),atom=new Atom(1),rays=new Rays(),[one,two]=[...colours].sort(()=>Math.random()-.5);
    const orders=[[want(...one),uv()],[ir(),want(...two),uv()],[unseen(),unseen(),want('rødt',656)]];let placed=false,sent=[],place=null,later=0;
    const order=()=>orders[Math.min(run.at,2)],help='Velg nivået elektronet skal starte på.',tell=()=>stage.describe(`Et hydrogenatom og en energitrapp med seks nivåer. Bestilling: ${order().map(t=>t.text).join(', ')}.`);
    function go(n) {
      if (run.done||atom.move||later) return;
      if (!placed||n>=atom.level) {if (placed&&n===atom.level) return;placed=true;sent=[];atom.level=n;atom.flash=1;run.say(n===1?'På nivå 1 kan elektronet ikke falle lenger. Start høyere.':'Velg nivået det skal falle til.',n===1?false:undefined);if (n===1) placed=false;stage.wake();return;}
      const from=atom.level,nm=wavelength(from,n);atom.go(n,.36,()=>{
        const target=order()[sent.length],ok=target.fits(nm);rays.add({nm,seconds:.75,size:16,fade:true,path:()=>[atom.electron(place),[stage.width*(.5+(sent.length-order().length/2)*.17),stage.height*.13]]});sent.push({nm,ok});
        if (!ok) {run.say(`Fallet fra ${from} til ${n} ga ${kind(nm)==='UV'||kind(nm)==='IR'?`et ${kind(nm)}-foton`:`${kind(nm)} lys`}. Velg et nytt startnivå.`,false);placed=false;}
        else if (sent.length===order().length) {later=1.4;const at=run.at;run.reach(['Fargen forteller hvilket nivå du måtte starte på.','Riktig vei. Den siste biten ned til nivå 1 gir alltid UV.','Det finnes flere veier som passer. Alle må ende med fallet fra 3 til 2.'][at]);}
      });stage.wake();
    }
    host.addEventListener('click',event=>{const b=event.target.closest('[data-level]');if (b) go(+b.dataset.level);});
    const levelAt=(x,y)=>{if (!place) return;const b=place.box;if (x>b.x-14&&x<b.x+b.w+26) {let best=0,near=16;for (let n=1;n<7;n++) {const d=Math.abs(y-heightOf(b,energyOf(n)));if (d<near) {near=d;best=n;}}return best||undefined;}};
    const stage=scene(card,{
      grabs:(x,y)=>!!levelAt(x,y),hover:(x,y)=>levelAt(x,y)?'pointer':'',down(x,y){const n=levelAt(x,y);if (!n) return false;go(n);},
      step(dt){atom.step(dt,stage.reduced);rays.step(dt);if (later>0&&(later-=dt)<=0) {later=0;if (!run.done) {sent=[];placed=false;run.say(help);tell();}}},
      draw(c,w,h) {
        dark(c,w,h);const s=Math.min(w/640,h/390);place=arrange(w,h,{head:h*.25,foot:8*s});drawAtom(c,place,atom,{electron:placed||sent.length>0});drawLadder(c,place.box,atom,{electron:placed||sent.length>0});rays.draw(c,stage.time);
        const list=order(),bw=clamp(w*.16,66,118),bh=h*.17;list.forEach((t,i)=>{const x=w*.5+(i-(list.length-1)/2)*(bw+16*s),y=h*.045,got=sent[i],nm=got?.nm??t.nm,color=nm?hue(nm):'#c9d8e0';c.fillStyle=got?(got.ok?'#1c5a3c':'#5c2430'):'#0b1c28';c.strokeStyle=got?(got.ok?'#7fe3b0':'#ff9a9a'):'#54788c';c.lineWidth=got?2.4:1.4;c.setLineDash(got?[]:[5,4]);c.beginPath();c.roundRect(x-bw/2,y,bw,bh,9);c.fill();c.stroke();c.setLineDash([]);wavePacket(c,x,y+bh*.36,0,bw*.3,nm??600,{color,alpha:nm?1:.55,phase:stage.reduced?0:stage.time*5});label(c,t.text,x,y+bh*.77,{size:clamp(14.5*s,12,17),color:'#fff'});if (i) label(c,'→',x-bw/2-8*s,y+bh*.5,{size:16*s,color:'#a9c3cf'});});
      }
    });
    run.say(help);tell();
    return ()=>stage.dispose();
  },
  answer:'<p>Les bestillingen bakfra. Synlig lys kommer når elektronet lander på nivå 2, UV når det lander på nivå 1, og IR når det lander på nivå 3 eller høyere.</p><p>Rødt er fallet 3 → 2, turkis er 4 → 2 og blått er 5 → 2.</p>'
};

// ---------- The flame that casts a shadow ----------
const lamps={hvit:['Hvit lampe','#fff3d6'],natrium:['Gul natriumlampe','#ffc21f'],rod:['Rød lampe','#ff4a37']};
const flames={ingen:['Uten salt','#5f9dff',null],Na:['Med natrium','#ffc93a',589],Li:['Med litium','#ff4c55',671]};
function drawFlame(c,x,y,s,color,time) {
  const lean=Math.sin(time*7)*3+Math.sin(time*11.3)*2,tip=-138+Math.sin(time*9)*5,shape=(k,t)=>{c.beginPath();c.moveTo(-17*k,0);c.bezierCurveTo(-40*k,-34*t,-24*k,-78*t,lean*t,tip*t);c.bezierCurveTo(24*k,-78*t,40*k,-34*t,17*k,0);c.closePath();};
  c.save();c.translate(x,y);c.scale(s,s);glow(c,0,-62,112,color,.75);let g=c.createLinearGradient(0,0,0,-138);g.addColorStop(0,color+'77');g.addColorStop(.35,color+'ee');g.addColorStop(1,color+'22');c.fillStyle=g;shape(1,1);c.fill();g=c.createLinearGradient(0,0,0,-60);g.addColorStop(0,'#9fd0ff');g.addColorStop(1,'#4a86ff22');c.fillStyle=g;shape(.62,.46);c.fill();
  g=c.createLinearGradient(-14,0,14,0);g.addColorStop(0,'#5d6d78');g.addColorStop(.4,'#c6d2d9');g.addColorStop(1,'#4a5963');c.fillStyle=g;c.fillRect(-13,0,26,74);c.fillRect(-18,14,36,9);c.fillStyle='#37454f';c.beginPath();c.roundRect(-42,72,84,13,5);c.fill();c.restore();
}
const shadow={
  id:'atom-06',type:'reaction',level:'Bruk',
  prompt:'En gassflamme pleier ikke å kaste skygge. Med riktig lampe og salt i flammen går det.',
  reaction:workHtml({goals:['Få flammen til å kaste en mørk skygge på veggen.','Hvorfor stopper flammen akkurat dette lyset?','Hva skjer med skyggen hvis du bytter til litiumsalt?'],controls:buttons('lamp','Lampe',Object.entries(lamps).map(([id,[name]])=>[id,name]))+buttons('salt','Flamme',[['ingen','Uten salt'],['Na','Med natriumsalt']])}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3);let lamp='hvit',salt='ingen',deep=0,held=0,inset=0;const show=()=>{pressed(card,'lamp',lamp);pressed(card,'salt',salt);};show();
    card.querySelector('.ph-controls').addEventListener('click',event=>{const b=event.target.closest('[data-lamp],[data-salt]');if (!b) return;if (b.dataset.lamp) lamp=b.dataset.lamp;else salt=b.dataset.salt;held=0;show();stage.wake();});
    const stops=()=>lamp==='natrium'&&salt==='Na';
    const stage=scene(card,{
      step(dt){deep+=((stops()?1:0)-deep)*Math.min(1,dt*(stage.reduced?99:4));if (run.at>1) inset=Math.min(1,inset+dt*(stage.reduced?9:1.2));held=stops()?held+dt:0;if (run.at===0&&held>.9) {run.reach('Natriumatomene i flammen stopper det gule lyset.');run.choose(['Fotonene har akkurat den energien atomene kan ta opp','Gult lys er for svakt til å gå gjennom flammen','Flammen er varmere når den er gul'],0,()=>{run.reach('Natrium sender ut og tar opp lys med samme bølgelengde. Hoppet er like langt begge veier.');run.choose(['Den blir borte','Den blir mørkere','Den blir rød'],0,()=>{salt='Li';lamp='natrium';card.querySelector('[data-salt=Na]').textContent='Med litiumsalt';card.querySelector('[data-salt=Na]').dataset.salt='Li';show();run.reach('Litium har andre nivåer. Det gule fotonet passer ikke og går rett gjennom.');},'Kan litium ta opp det samme fotonet som natrium?');},'Bytt til en annen lampe. Blir skyggen like mørk?');}},
      draw(c,w,h) {
        const s=Math.min(w/640,h/390),time=stage.reduced?.3:stage.time,color=lamps[lamp][1],[,fire,line]=flames[salt];const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#101a26');g.addColorStop(1,'#1b2733');c.fillStyle=g;c.fillRect(0,0,w,h);const table=h*.86;c.fillStyle='#3b2b20';c.fillRect(0,table,w,h-table);c.fillStyle='#5a4230';c.fillRect(0,table,w,5*s);
        // The wall that the lamp shines on.
        const wx=w*.71,wall=()=>{c.beginPath();c.moveTo(wx,h*.17);c.lineTo(w*.97,h*.06);c.lineTo(w*.97,h*.95);c.lineTo(wx,table);c.closePath();};c.fillStyle='#8a8f93';wall();c.fill();c.save();wall();c.clip();const cy=h*.48,lit=c.createRadialGradient(w*.84,cy,10,w*.84,cy,h*.58);lit.addColorStop(0,color);lit.addColorStop(1,color+'55');c.fillStyle='#1c2026';c.fillRect(wx,0,w,h);c.fillStyle=lit;c.fillRect(wx,0,w,h);
        c.translate(w*.84,table+10*s);c.scale(1.32*s,1.32*s);c.fillStyle='#15120ecc';c.fillRect(-13,-74,26,90);c.fillRect(-18,-60,36,9);const lean=Math.sin(time*7)*3;c.globalAlpha=lerp(.05,.86,deep)*(salt==='ingen'?.6:1);c.filter='blur(2px)';c.beginPath();c.moveTo(-17,-74);c.bezierCurveTo(-40,-108,-24,-152,lean,-208);c.bezierCurveTo(24,-152,40,-108,17,-74);c.fill();c.filter='none';c.restore();c.strokeStyle='#4c5860';c.lineWidth=3*s;wall();c.stroke();
        // The lamp and its beam.
        const lx=w*.12,ly=h*.42,beam=c.createLinearGradient(lx,0,wx,0);beam.addColorStop(0,color+'66');beam.addColorStop(1,color+'1c');c.fillStyle=beam;c.beginPath();c.moveTo(lx+20*s,ly-20*s);c.lineTo(wx,h*.19);c.lineTo(wx,h*.82);c.lineTo(lx+20*s,ly+20*s);c.fill();glow(c,lx+22*s,ly,70*s,color,1);c.fillStyle='#2b3a45';c.beginPath();c.roundRect(lx-36*s,ly-27*s,52*s,54*s,9*s);c.fill();c.fillRect(lx-13*s,ly+26*s,9*s,table-ly-26*s);c.fillRect(lx-34*s,table-7*s,52*s,8*s);c.fillStyle=color;c.beginPath();c.ellipse(lx+17*s,ly,8*s,24*s,0,0,tau);c.fill();
        drawFlame(c,w*.43,table-83*s,s,fire,time);
        if (inset>0&&line) {const r=clamp(h*.17,48,76),x=w*.3,y=h*.23;c.save();c.globalAlpha=inset;c.fillStyle='#081620f2';c.strokeStyle='#7fa3b5';c.lineWidth=2;c.beginPath();c.roundRect(x-r*1.25,y-r*.98,r*2.5,r*1.96,12);c.fill();c.stroke();const lo=y+r*.52,gap=r*.78*589/line,hi=lo-gap,u=(time*.55)%1,fits=line===589,climb=fits?smooth(.45,.6,u)*(1-smooth(.9,1,u)):0;for (const q of [lo,hi]) {c.strokeStyle='#8fb0c0';c.lineWidth=2.4;c.beginPath();c.moveTo(x-r*.1,q);c.lineTo(x+r*.95,q);c.stroke();}arrow(c,x-r*.62,lo,x-r*.62,lo-r*.78,color,{width:3});if (!fits||u<.5) wavePacket(c,x+lerp(-r*1.05,r*1.05,fits?u*1.05:u),lo-r*.24,0,r*.24,589,{phase:time*14});drawElectron(c,x+r*.5,lerp(lo,hi,climb),7);label(c,salt==='Na'?'natrium':'litium',x+r*.42,y-r*.78,{size:12.5});c.restore();}
      }
    });
    stage.describe('En lampe lyser på en gassflamme foran en vegg. Du velger lampe og hva som er i flammen, og ser om flammen kaster skygge.');
    return ()=>stage.dispose();
  },
  answer:'<p>Gulfargen i flammen kommer fra natriumatomer som sender ut lys med bølgelengden 589&nbsp;nm. De samme atomene kan ta opp lys med akkurat den bølgelengden. Derfor stopper de lyset fra en natriumlampe, men ikke lys med andre farger.</p><p>Fotonene atomene tok opp, sendes ut igjen i alle retninger. Da når lite av lyset fram til veggen. Det samme skjer i en stjerne og gir mørke linjer i stjernelyset.</p>'
};

// ---------- Fireworks to order ----------
const metals=['Li','Na','Ba','K'];
const rocket={
  id:'at-rakett',type:'reaction',level:'Start',
  prompt:'Fargene i fyrverkeri kommer fra metallatomer. Bland raketten og skyt den opp.',
  reaction:workHtml({goals:['Lag en grønn rakett.','Lag en rakett som gir spekteret i bestillingen.','De hvite gnistene er små biter av magnesium som gløder. Hvilket spekter gir de?'],controls:buttons('metal','Metaller i raketten',metals.map(id=>[id,capital(elementById[id].name)]))+'<button type="button" class="tk-check" data-fire disabled>Skyt opp</button>'}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),fire=card.querySelector('[data-fire]'),on=new Set(),target=pickOne([['Li','Na'],['Na','K'],['Li','Ba'],['K','Ba']]),random=seeded(9),stars=Array.from({length:70},()=>[random(),random()*.7,.5+random()]);let shots=[],white=0;
    const linesOf=ids=>ids.flatMap(id=>elementById[id].lines.map(([nm,power])=>({nm,power})));
    const show=()=>{for (const b of card.querySelectorAll('[data-metal]')) b.setAttribute('aria-pressed',String(on.has(b.dataset.metal)));fire.disabled=!on.size||run.at>1||shots.some(q=>q.t<1.2);};
    card.querySelector('.ph-controls').addEventListener('click',event=>{const b=event.target.closest('[data-metal]');if (b&&run.at<2) {const id=b.dataset.metal;if (on.has(id)) on.delete(id);else {if (run.at===0) on.clear();on.add(id);}show();stage.wake();}if (event.target.closest('[data-fire]')) {launch([...on]);show();stage.wake();}});
    const launch=(ids,x=.5,quiet=false)=>shots.push({ids,x,y:.2+Math.random()*.1,t:0,quiet,seed:Math.floor(Math.random()*999),told:false});
    function burst(q) {
      if (q.quiet) return;
      if (run.at===0) {if (q.ids[0]==='Ba') {run.reach('Barium har en sterk grønn linje.');on.clear();stage.describe(`Nattehimmel med fyrverkeri. Bestillingen har linjer ved ${linesOf(target).map(l=>Math.round(l.nm)).join(', ')} nanometer.`);} else run.say(`${capital(elementById[q.ids[0]].name)} gir ${{Li:'rødt',Na:'gult',K:'lilla'}[q.ids[0]]} lys. Prøv et annet metall.`,false);}
      else if (run.at===1) {const ok=q.ids.length===target.length&&target.every(id=>q.ids.includes(id));if (ok) {run.reach('Alle linjene stemmer.');white=1;launch(['hvit'],.5,true);run.choose(['Alle fargene','Bare én linje','Ingen farger'],0,()=>run.reach('Faste stoffer som gløder, sender ut alle farger, akkurat som en glødepære.'),'Hvitt lys er en blanding. Hva er det en blanding av?');} else run.say(q.ids.some(id=>!target.includes(id))?`${capital(elementById[q.ids.find(id=>!target.includes(id))].name)} gir linjer som ikke er i bestillingen.`:'Det mangler et metall. Sammenlign linjene.',false);}
      show();
    }
    const stage=scene(card,{
      step(dt){for (const q of shots) {q.t+=dt;if (!q.told&&q.t>1) {q.told=true;burst(q);}}if (white&&!shots.length) launch(['hvit'],.3+Math.random()*.4,true);const n=shots.length;shots=shots.filter(q=>q.t<4.2);if (n!==shots.length||shots.some(q=>q.t>1.2&&q.t<1.3)) show();},
      draw(c,w,h) {
        const s=Math.min(w/640,h/390),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#050a1a');g.addColorStop(1,'#1b2748');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff';for (const [x,y,r] of stars) {c.globalAlpha=.25+.3*r;c.fillRect(x*w,y*h,r*1.5,r*1.5);}c.globalAlpha=1;
        const ground=h*.7;c.fillStyle='#0d1428';c.beginPath();c.moveTo(0,h);c.lineTo(0,ground);for (let x=0;x<=1.001;x+=.02) c.lineTo(x*w,ground-(18+13*Math.sin(x*9)+7*Math.sin(x*21))*s);c.lineTo(w,h);c.fill();c.fillStyle='#ffd98a';for (let i=0;i<9;i++) c.fillRect((.06+i*.11)*w,ground+(i*37%13)*s,4*s,4*s);
        const pad=h-(run.at===1?2:1)*(h*.075+9*s)-15*s;if (!run.done&&run.at<2&&!shots.some(q=>q.t<1.6)) {c.save();c.translate(w*.5,pad);c.scale(s,s);c.strokeStyle='#8a97b8';c.lineWidth=3;c.beginPath();c.moveTo(17,0);c.lineTo(17,-86);c.stroke();c.fillStyle='#c9a36a';c.fillRect(-1.5,-34,3,32);c.fillStyle='#e8ecf5';c.beginPath();c.roundRect(-11,-92,22,60,3);c.fill();[...on].forEach((id,i)=>{c.fillStyle=elementById[id].glow;c.fillRect(-11,-86+i*(48/on.size),22,48/on.size-2);});c.fillStyle='#d2445a';c.beginPath();c.moveTo(-14,-91);c.lineTo(0,-116);c.lineTo(14,-91);c.fill();c.restore();}
        for (const q of shots) {const X=q.x*w,Y=q.y*h,r=seeded(q.seed+1);if (q.t<1) {const u=easeInOut(q.t)*.9+.1*q.t,y=lerp(pad-60*s,Y,u);glow(c,X,y,16*s,'#ffe2a8',.9);c.strokeStyle='#ffd89a88';c.lineWidth=2*s;c.beginPath();c.moveTo(X,y);c.lineTo(X-2*s,y+44*s*(1-u)+8*s);c.stroke();continue;}
          const u=(q.t-1)/3.2,spread=(1-Math.exp(-u*4.4))*h*.27,fade=1-smooth(.55,1,u);const flash=1-smooth(0,.16,u);const paint=id=>id==='hvit'?'#ffffff':elementById[id].glow;if (flash>0) glow(c,X,Y,h*.5*flash,paint(q.ids[0]),flash);for (let i=0;i<72;i++) {const a=r()*tau,k=Math.sqrt(r())*.55+.45,color=paint(q.ids[i%q.ids.length]),x=X+Math.cos(a)*spread*k,y=Y+Math.sin(a)*spread*k*.92+u*u*h*.13;c.globalAlpha=fade*(q.ids[0]==='hvit'?.5+.5*Math.sin(stage.time*30+i*7):1);c.strokeStyle=color;c.lineWidth=2.2*s;c.lineCap='round';c.beginPath();c.moveTo(lerp(x,X,.16),lerp(y,Y,.16)-1);c.lineTo(x,y);c.stroke();c.fillStyle='#fff';c.fillRect(x-1,y-1,2*s,2*s);}c.globalAlpha=fade*.55;glow(c,X,Y,spread*1.5,paint(q.ids[0]),.35);c.globalAlpha=1;}
        // What was ordered, and what the mixture gives.
        const bx=w*.27,bw=w*.69,bh=h*.075,rows=run.at===1?[['bestilling',linesOf(target)],['raketten',linesOf([...on])]]:run.at===0?[['raketten',linesOf([...on])]]:run.done?[['gnistene','alt']]:[['bestilling',linesOf(target)],['raketten',linesOf([...on])]];c.fillStyle='#060c18d9';const total=rows.length*(bh+9*s)+15*s;c.fillRect(0,h-total,w,total);rows.forEach(([name,lines],i)=>{const y=h-total+9*s+i*(bh+9*s);label(c,name,w*.035,y+bh/2,{size:clamp(14*s,12,17),align:'left',halo:false});drawSpectrum(c,{x:bx,y,w:bw,h:bh},lines==='alt'?{full:1}:{lines});});
      }
    });
    show();stage.describe('Nattehimmel med fyrverkeri. Under vises spekteret til metallene du har valgt.');
    return ()=>stage.dispose();
  },
  answer:'<p>Varmen i raketten løfter elektronene i metallatomene. Når de faller ned igjen, sender hvert metall ut sine egne farger: litium rødt, natrium gult, barium grønt og kalium lilla.</p><p>I ekte raketter kommer noe av fargen fra molekyler. De gir brede bånd i stedet for tynne linjer. Strontium er vanligst i røde raketter.</p>'
};

// ---------- The same lines from another ladder ----------
const recipes=[[190,150],[230,130],[210,140],[260,125]],nmOf=e=>124000/e;
export const sameLines=(a,b)=>{const lines=([x,y])=>[x,y,y-x].sort((p,q)=>p-q);return lines(a).join()===lines(b).join();};
const copy={
  id:'at-kopi',type:'reaction',level:'Utfordring',
  prompt:'Et ukjent atom har tre nivåer og gir tre linjer. Bygg trappa som gir de samme linjene.',
  reaction:workHtml({tall:true,goals:['Flytt nivå 2 og 3 til spekteret ditt er likt det øverste.','Finn en annen trapp som gir akkurat de samme linjene.','Hvordan kan to ulike trapper gi samme spekter?'],controls:range('e3','Nivå 3',{min:130,max:390,step:5,value:300})+range('e2','Nivå 2',{min:100,max:360,step:5,value:110})}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),[a,b]=pickOne(recipes),goal=[a,a+b];let at=[110,300],first=null,held=0,grab=null,view=null;
    const knob=inputs(card,(name,value)=>set(name==='e2'?0:1,value));
    function set(i,value) {if (run.at>1) return;value=Math.round(value/5)*5;at[i]=i?clamp(value,at[0]+20,390):clamp(value,100,at[1]-20);held=0;sync();stage.wake();}
    const sync=()=>{knob.e2.value=at[0];knob.e3.value=at[1];};
    const ok=()=>sameLines(at,goal)&&(!first||first!==at[0]);
    const hit=(x,y)=>view?[1,0].find(i=>x>view.x-10&&x<view.x+view.w+50&&Math.abs(y-view.Y(at[i]))<17):undefined;
    const stage=scene(card,{
      grabs:(x,y)=>hit(x,y)!==undefined,hover:(x,y)=>run.at<2&&hit(x,y)!==undefined?'ns-resize':'',down(x,y){const i=hit(x,y);if (i===undefined||run.at>1) return false;grab={i,d:view.Y(at[i])-y};},move(x,y){set(grab.i,view.E(y+grab.d));},up(){grab=null;},
      step(dt){if (grab||run.at>1) return;held=ok()?held+dt:0;if (held<.6) return;held=0;if (!first) {first=at[0];run.reach('Alle tre linjene stemmer.');} else {run.reach('Trappa er en annen, men linjene er de samme.');run.choose(['De to korte hoppene har byttet plass','Elektronet har fått mer energi','Linjene har skiftet farge'],0,()=>run.reach('Spekteret viser hvor lange hoppene er, men ikke i hvilken rekkefølge de ligger.'),'Se på de to korte pilene. Hva har skjedd med dem?');}},
      draw(c,w,h) {
        dark(c,w,h);const s=Math.min(w/640,h/440),low=h*.62,high=h*.09,Y=e=>low-(low-high)*e/400;view={x:w*.13,w:w*(first?.42:.6),Y,E:y=>(low-y)/(low-high)*400};
        const ladder=(x,width,levels,alpha,names)=>{c.save();c.globalAlpha=alpha;const E=[0,...levels];E.forEach((e,i)=>{c.strokeStyle=names&&i?'#9fe9c6':'#7d9dac';c.lineWidth=(names&&i?3.4:2.4)*s;c.beginPath();c.moveTo(x,Y(e));c.lineTo(x+width,Y(e));c.stroke();label(c,i+1,x-15*s,Y(e),{size:clamp(14*s,12,17),color:'#c3d6df'});if (names&&i&&run.at<2) {c.fillStyle='#9fe9c6';c.beginPath();c.arc(x+width+16*s,Y(e),11*s,0,tau);c.fill();c.fillStyle='#0b2a1c';for (const d of [-1,1]) {c.beginPath();c.moveTo(x+width+16*s,Y(e)+d*7.5*s);c.lineTo(x+width+11.5*s,Y(e)+d*2*s);c.lineTo(x+width+20.5*s,Y(e)+d*2*s);c.fill();}}});[[2,0],[1,0],[2,1]].forEach(([p,q],i)=>{const nm=nmOf(E[p]-E[q]),X=x+width*(.2+i*.3);arrow(c,X,Y(E[p]),X,Y(E[q])-2,hue(nm),{width:3.6*s,head:9*s});});c.restore();};
        ladder(view.x,view.w,at,1,true);if (first&&run.at>0) {ladder(w*.75,w*.2,[first,goal[1]],.62,false);label(c,'din første',w*.85,h*.05,{size:clamp(13*s,11.5,16),color:'#a9c3cf'});}
        const band={x:w*.2,w:w*.77,h:h*.082,from:310,to:1060},rows=[['ukjent',goal],['ditt',at]];for (const [text,nm] of [['UV',345],['synlig',580],['IR',920]]) label(c,text,across(band,nm),h*.695,{size:clamp(12.5*s,11.5,15),color:'#a9c3cf'});rows.forEach(([name,[p,q]],i)=>{const y=h*(.73+i*.12);label(c,name,w*.035,y+band.h/2,{size:clamp(14.5*s,12.5,17),align:'left'});drawSpectrum(c,{...band,y},{lines:[p,q,q-p].map(e=>({nm:nmOf(e)}))});c.strokeStyle='#ffffff3d';c.lineWidth=1;for (const nm of [380,780]) {c.beginPath();c.moveTo(across(band,nm),y);c.lineTo(across(band,nm),y+band.h);c.stroke();}});
      }
    });
    stage.describe(`En energitrapp med tre nivåer og to spektre. Linjene fra det ukjente atomet ligger ved ${[a+b,a,b].map(e=>Math.round(nmOf(e))).join(', ')} nanometer. Det nederste spekteret er fra trappa du bygger.`);
    return ()=>stage.dispose();
  },
  answer:'<p>Tre nivåer gir to korte hopp og ett langt. Det lange er summen av de to korte. Derfor gir trappa de samme linjene om de to korte hoppene bytter plass.</p><p>Forskere må derfor bruke flere spor for å finne nivåene i et atom. De kan for eksempel se hvilke linjer som også er mørke i lys som har gått gjennom kald gass. Der starter alle elektronene på nivå 1.</p>'
};

// ---------- Stars on the ceiling ----------
const bulbs={rod:['Rød','#ff4438',650],gul:['Gul','#ffd23c',585],bla:['Blå','#4d7dff',450],uv:['UV','#8f5bff',365]},needed=490;
const ceiling={
  id:'at-stjerner',type:'reaction',level:'Bruk',
  prompt:'Selvlysende stjerner må lades med lys før de kan lyse i mørket.',
  reaction:workHtml({goals:['Lys på stjernene, og slukk lampa. Finn en lampe som får dem til å lyse etterpå.','Kan en sterkere rød lampe hjelpe? Prøv med full styrke, og slukk.','Hvorfor virker ikke rødt lys?'],controls:buttons('bulb','Lampe',Object.entries(bulbs).map(([id,[name]])=>[id,name]))+range('power','Styrke',{min:10,max:100,value:40})+'<button type="button" class="tk-check" data-switch>Tenn lampa</button>'}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),button=card.querySelector('[data-switch]'),random=seeded(21),spots=Array.from({length:17},(_,i)=>({x:.1+.82*((i*.618)%1),y:.07+.4*random(),r:7+random()*8,a:random()}));let bulb='rod',power=40,on=false,charge=0,used=0,dim=0,reveal=0;
    const show=()=>{pressed(card,'bulb',bulb);button.textContent=on?'Slukk lampa':'Tenn lampa';},works=()=>bulbs[bulb][2]<needed;show();
    const knob=inputs(card,(name,value)=>{power=value;used=0;stage.wake();});knob.power.setAttribute('aria-valuetext','40 prosent');
    card.querySelector('.ph-controls').addEventListener('click',event=>{const b=event.target.closest('[data-bulb]');if (b) {bulb=b.dataset.bulb;used=0;charge*=on?1:.0;show();stage.wake();}if (event.target.closest('[data-switch]')) {on=!on;show();if (on) {used=0;charge=0;if (run.at<2) run.say('');} else judge();stage.wake();}});
    function judge() {
      if (used<.7) {run.say('La lampa lyse litt lenger før du slukker.',false);return;}
      if (run.at===0) {if (works()) run.reach(bulb==='uv'?'UV-lyset ladet stjernene.':'Det blå lyset ladet stjernene.');else run.say(`Stjernene er mørke. ${bulbs[bulb][0]}t lys ladet dem ikke.`,false);}
      else if (run.at===1) {if (bulb!=='rod') run.say('Velg den røde lampa.',false);else if (power<95) run.say('Skru styrken helt opp før du slukker.',false);else {run.reach('Fortsatt helt mørkt.');run.choose(['Hvert rødt foton har for lite energi','Det er for få røde fotoner','Rødt lys når ikke opp til taket'],0,()=>run.reach('Sterkere lys gir flere fotoner, men hvert foton er like svakt som før.'),'Lampa lyste med full styrke. Da var det mange fotoner.');}}
    }
    const star=(c,x,y,r,a)=>{c.beginPath();for (let i=0;i<10;i++) {const q=i*Math.PI/5+a,k=i%2?r*.45:r;c[i?'lineTo':'moveTo'](x+Math.sin(q)*k,y-Math.cos(q)*k);}c.closePath();};
    const stage=scene(card,{
      step(dt){dim+=((on?1:0)-dim)*Math.min(1,dt*(stage.reduced?99:7));if (on) {used+=dt;if (works()) charge=Math.min(1,charge+dt*(.5+power/60));} else charge*=Math.exp(-dt/26);if (run.done) reveal=Math.min(1,reveal+dt*(stage.reduced?9:1.1));},
      draw(c,w,h) {
        const s=Math.min(w/640,h/390),color=bulbs[bulb][1],k=dim*(.35+.65*power/100);c.fillStyle='#0b1120';c.fillRect(0,0,w,h);const wall=c.createLinearGradient(0,0,0,h);wall.addColorStop(0,'#1d2947');wall.addColorStop(1,'#141c33');c.fillStyle=wall;c.fillRect(0,0,w,h*.8);
        const lx=w*.2,ly=h*.66;c.save();c.globalAlpha=k;const beam=c.createRadialGradient(lx,ly,0,lx+w*.18,h*.1,w*.86);beam.addColorStop(0,color+'cc');beam.addColorStop(.6,color+'66');beam.addColorStop(1,color+'22');c.fillStyle=beam;c.fillRect(0,0,w,h);c.restore();
        c.fillStyle='#1c1410';c.fillRect(0,h*.86,w,h*.14);
        // The stars, and how they glow when it is dark.
        const shine=charge*(1-dim);for (const p of spots) {const x=p.x*w,y=p.y*h*1.05,r=p.r*s*1.15;if (shine>.02) glow(c,x,y,r*3.2,'#8dffb0',shine*.9);star(c,x,y,r,p.a);c.fillStyle=shine>.02?`rgba(${lerp(60,190,shine)},${lerp(80,255,shine)},${lerp(80,200,shine)},1)`:dim>.2?'#e8efd9':'#5b6885';c.globalAlpha=shine>.02?1:.5+.5*dim;c.fill();c.globalAlpha=1;}
        // The bed and the lamp.
        c.fillStyle='#33251c';c.fillRect(w*.42,h*.62,w*.035,h*.3);c.fillRect(w*.93,h*.7,w*.03,h*.22);c.fillStyle='#d9dee6';c.beginPath();c.roundRect(w*.46,h*.69,w*.13,h*.08,9*s);c.fill();c.fillStyle='#4d6a9c';c.beginPath();c.moveTo(w*.45,h*.86);c.lineTo(w*.45,h*.77);c.quadraticCurveTo(w*.6,h*.7,w*.75,h*.74);c.quadraticCurveTo(w*.86,h*.72,w*.935,h*.77);c.lineTo(w*.935,h*.86);c.fill();c.fillStyle='#e6b48e';c.beginPath();c.arc(w*.535,h*.69,15*s,0,tau);c.fill();c.fillStyle='#5b3a24';c.beginPath();c.arc(w*.53,h*.685,16*s,Math.PI*.85,Math.PI*1.95);c.fill();
        c.fillStyle='#4b3628';c.fillRect(w*.09,h*.79,w*.22,h*.035);c.fillRect(w*.11,h*.82,w*.018,h*.12);c.fillRect(w*.27,h*.82,w*.018,h*.12);if (k>.05) glow(c,lx,ly,60*s,color,k*1.3);c.fillStyle='#8792a0';c.fillRect(lx-3*s,ly+6*s,6*s,h*.79-ly-6*s);c.fillRect(lx-17*s,h*.775,34*s,7*s);c.fillStyle='#5d6876';c.beginPath();c.moveTo(lx-22*s,ly-9*s);c.lineTo(lx+22*s,ly-9*s);c.lineTo(lx+12*s,ly+13*s);c.lineTo(lx-12*s,ly+13*s);c.fill();c.fillStyle=k>.05?color:'#3a4452';c.beginPath();c.ellipse(lx,ly-9*s,22*s,6*s,0,0,tau);c.fill();
        // How far each photon can lift an electron.
        if (reveal>0) {const x=w*.55,W=w*.42,y=h*.06,H=h*.5;c.save();c.globalAlpha=reveal;c.fillStyle='#081620f5';c.strokeStyle='#7fa3b5';c.lineWidth=1.6;c.beginPath();c.roundRect(x,y,W,H,12);c.fill();c.stroke();const lo=y+H*.79,full=H*.66,Y=nm=>lo-full*365/nm;c.strokeStyle='#8fb0c0';c.lineWidth=2.6;c.beginPath();c.moveTo(x+W*.06,lo);c.lineTo(x+W*.94,lo);c.stroke();c.strokeStyle='#8dffb0';c.setLineDash([6,5]);c.beginPath();c.moveTo(x+W*.06,Y(needed));c.lineTo(x+W*.94,Y(needed));c.stroke();c.setLineDash([]);label(c,'nok energi',x+W*.07,Y(needed)-11,{size:clamp(12.5*s,11,15),color:'#b8ffcf',align:'left'});Object.values(bulbs).forEach(([name,q,nm],i)=>{const X=x+W*(.17+i*.22);arrow(c,X,lo,X,lerp(lo,Y(nm),easeInOut(reveal)),q==='#8f5bff'?'#b99bff':q,{width:4*s,head:9*s});label(c,name.toLowerCase().replace('uv','UV'),X,lo+15*s,{size:clamp(13*s,11.5,16)});});c.restore();}
      }
    });
    stage.describe('Et soverom om natta med selvlysende stjerner i taket. En lampe kan lyse på dem med ulike farger.');
    return ()=>stage.dispose();
  },
  answer:'<p>Elektronene i stoffet må løftes et bestemt stykke opp. Et blått foton eller UV-foton har nok energi til det. Et rødt foton har for lite, og fotonene kan ikke slå seg sammen.</p><p>Etterpå faller elektronene ned litt etter litt og sender ut grønt lys. Derfor lyser stjernene lenge etter at lampa er slukket.</p><p>Av samme grunn blir du solbrent av UV-stråling, men ikke av sterkt rødt lys.</p>'
};

// ---------- From a wavelength to a jump ----------
const levelsAJ=[-2.18,-.54,-.24,-.14,-.09],measured=[[656,3,2],[486,4,2],[434,5,2],[122,2,1]];
export const photonAJ=nm=>6.63e-34*3e8/(nm*1e-9)/1e-18;
const trace={
  id:'at-linje',course:'Fysikk 1',type:'reaction',level:'Utfordring',
  prompt:'En linje i lyset fra hydrogen er målt. Finn ut hvilket hopp den kommer fra. Bruk E&nbsp;=&nbsp;hc/λ, der h&nbsp;=&nbsp;6,63&nbsp;·&nbsp;10<sup>−34</sup>&nbsp;J&nbsp;s og c&nbsp;=&nbsp;3,00&nbsp;·&nbsp;10<sup>8</sup>&nbsp;m/s.',
  reaction:workHtml({goals:['Regn ut energien til fotonet i attojoule. 1 aJ = 10<sup>−18</sup> J.','Hvilket hopp passer med energien?'],controls:'<form class="at-number"><label>Energi <input inputmode="decimal" autocomplete="off" aria-label="Energi i attojoule"></label><span>aJ</span><button class="tk-check">Sjekk</button></form>'}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,2),[nm,from,to]=pickOne(measured),value=photonAJ(nm),form=card.querySelector('.at-number'),input=form.querySelector('input');let shown=0;
    form.addEventListener('submit',event=>{event.preventDefault();if (run.at) return;const v=Number(input.value.trim().replace(',','.').replace('−','-'));if (!input.value.trim()||!Number.isFinite(v)) {run.say('Skriv energien som et tall.',false);return;}
      if (Math.abs(v-value)>value*.03) {const p=v/value;run.say(p>0&&Math.abs(Math.log10(p)-Math.round(Math.log10(p)))<.02?'Tallene stemmer, men ikke tierpotensen. Husk at 1 nm = 10<sup>−9</sup> m.':`Sett inn λ = ${nm} · 10<sup>−9</sup> m, og del svaret på 10<sup>−18</sup>.`,false);return;}
      form.hidden=true;run.reach(`Fotonet har energien ${numberText(value,2)} aJ.`);const options=measured.map(([,a,b])=>`${a} → ${b}`);run.choose(options,measured.findIndex(q=>q[0]===nm),()=>run.reach(`Fra nivå ${from} til nivå ${to} mister atomet ${numberText(levelsAJ[from-1]-levelsAJ[to-1],2)} aJ.`),i=>{const [,a,b]=measured[i];return `Fallet ${a} → ${b} gir ${numberText(levelsAJ[a-1]-levelsAJ[b-1],2)} aJ. Finn to nivåer med riktig forskjell.`;});stage.wake();});
    const stage=scene(card,{
      step(dt){if (run.done) shown=Math.min(1,shown+dt*(stage.reduced?9:1.3));},
      draw(c,w,h) {
        dark(c,w,h);const s=Math.min(w/640,h/390),x=w*.5,W=w*.22,ys=[.87,.6,.4,.25,.12].map(v=>v*h);
        // The instrument with the measured wavelength.
        const bx=w*.06,by=h*.3,bw=w*.3,bh=h*.36;const g=c.createLinearGradient(0,by,0,by+bh);g.addColorStop(0,'#5f7280');g.addColorStop(1,'#394954');c.fillStyle=g;c.beginPath();c.roundRect(bx,by,bw,bh,12*s);c.fill();c.strokeStyle='#8ba0ad';c.lineWidth=1.5;c.stroke();c.fillStyle='#06141a';c.beginPath();c.roundRect(bx+bw*.09,by+bh*.13,bw*.82,bh*.42,7*s);c.fill();label(c,`${nm} nm`,bx+bw/2,by+bh*.34,{size:clamp(29*s,20,36),weight:760,color:'#8dffb8',halo:false});label(c,'bølgelengde',bx+bw/2,by+bh*.76,{size:clamp(14*s,12,17),halo:false});wavePacket(c,bx+bw/2,by-34*s,Math.PI/2,26*s,nm,{phase:stage.reduced?0:stage.time*9});
        c.strokeStyle='#6d8d9d';c.lineWidth=1.8;c.beginPath();c.moveTo(x-20*s,ys[0]);c.lineTo(x-20*s,h*.07);c.moveTo(x-25*s,h*.07+8);c.lineTo(x-20*s,h*.07);c.lineTo(x-15*s,h*.07+8);c.stroke();levelsAJ.forEach((e,i)=>{const lit=run.done&&(i===from-1||i===to-1);c.strokeStyle=lit?'#9fe9c6':'#8fb0c0';c.lineWidth=(lit?3.4:2.3)*s;c.beginPath();c.moveTo(x,ys[i]);c.lineTo(x+W,ys[i]);c.stroke();label(c,i+1,x+W+15*s,ys[i],{size:clamp(15*s,12,18),color:'#c3d6df'});label(c,numberText(e,2)+' aJ',x+W+(w<430?70:86)*s+8,ys[i],{size:clamp(15*s,12.5,18),color:'#fff',weight:600});});
        if (shown) arrow(c,x+W*.5,ys[from-1],x+W*.5,lerp(ys[from-1],ys[to-1]-3,easeInOut(shown)),hue(nm),{width:4*s,head:11*s});
      }
    });
    stage.describe(`Et måleinstrument viser bølgelengden ${nm} nanometer. Ved siden av er fem nivåer i hydrogen: ${levelsAJ.map((e,i)=>`nivå ${i+1} har ${numberText(e,2)} attojoule`).join(', ')}.`);
    return ()=>stage.dispose();
  },
  answer:'<p>Eksempel med 486&nbsp;nm: E = hc/λ = 6,63 · 10<sup>−34</sup> J s · 3,00 · 10<sup>8</sup> m/s / (486 · 10<sup>−9</sup> m) = 4,09 · 10<sup>−19</sup> J = <strong>0,41 aJ</strong>.</p><p>Fallet 4 → 2 gir −0,14 aJ − (−0,54 aJ) = 0,40 aJ. Forskjellen kommer av at nivåene i figuren er avrundet.</p>'
};
export const doTasks={ways,trail,shadow,rocket,copy,ceiling,trace};
