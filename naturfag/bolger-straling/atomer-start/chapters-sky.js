import {backdrop,glow,label,clamp,lerp,smooth,easeInOut,easeOut,seeded,drawBall} from '../nucleon-engine.js?v=20261230-em1';
import {drawSpectrum,across,hue,wavePacket,wavelength,colourName,ringOf,tau} from './atom-kit.js?v=20261230-em1';
import {speaker,setTask} from './chapters-atom.js?v=20261230-em1';

// Mountains around a fjord at night. Drawn once for each size of the picture.
function ridge(random,count,rough) {
  let line=[random(),random()];
  for (let size=rough;line.length<count;size*=.52) line=line.flatMap((v,i)=>i<line.length-1?[v,(v+line[i+1])/2+(random()-.5)*size]:[v]);
  // Folding the line gives sharp peaks.
  return line.map(v=>(1-Math.abs(2*(((v%1)+1)%1)-1))**1.15);
}
function landscape(w,h,horizon,seed) {
  const canvas=document.createElement('canvas'),dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  const c=canvas.getContext('2d');c.scale(dpr,dpr);
  const random=seeded(seed);
  const water=c.createLinearGradient(0,horizon,0,h);
  water.addColorStop(0,'#0e2a3b');water.addColorStop(.35,'#081a27');water.addColorStop(1,'#050f18');
  c.fillStyle=water;c.fillRect(0,horizon,w,h-horizon);
  for (const [height,color,snow,edge] of [[h*.27,'#19384d','#a9c6d438',.3],[h*.2,'#0c2130','#86a6b62b',.6]]) {
    const line=ridge(random,130,1.15),top=x=>{
      const u=x/w*(line.length-1),i=Math.min(line.length-2,Math.floor(u)),v=lerp(line[i],line[i+1],u-i);
      // The fjord opens in the middle.
      return horizon-height*(.16+v*.84)*lerp(1,clamp(Math.abs(x/w-.54)*2.2+.05),edge+.25);
    };
    c.fillStyle=color;c.beginPath();c.moveTo(0,horizon);for (let x=0;x<=w+2;x+=2) c.lineTo(x,top(x));c.lineTo(w,horizon);c.fill();
    // Snow lies on the high parts and reaches further down in the gullies.
    const depth=ridge(random,90,.9);
    c.fillStyle=snow;c.beginPath();c.moveTo(0,top(0));for (let x=0;x<=w+2;x+=2) c.lineTo(x,top(x));
    for (let x=w+2;x>=0;x-=2) {const y=top(x),up=clamp((horizon-y)/height-.22);c.lineTo(x,y+height*up*(.12+.62*depth[Math.min(depth.length-1,Math.floor(x/w*(depth.length-1)))]));}
    c.fill();
    c.save();c.beginPath();c.rect(0,horizon,w,h);c.clip();c.globalAlpha=.32;c.fillStyle=color;
    c.beginPath();c.moveTo(0,horizon);for (let x=0;x<=w+2;x+=2) c.lineTo(x,horizon+(horizon-top(x))*.72);c.lineTo(w,horizon);c.fill();c.restore();
  }
  // A few cabins with light in the windows.
  const s=clamp(h*.016,5,9);
  for (const [x,k] of [[.1,1],[.145,.85],[.19,1.1],[.82,.9],[.865,1.05]]) {
    const px=w*x,ph=s*k,y=horizon+1;
    c.fillStyle='#4a1f20';c.fillRect(px,y-ph,ph*1.7,ph);
    c.fillStyle='#162431';c.beginPath();c.moveTo(px-ph*.2,y-ph);c.lineTo(px+ph*.85,y-ph*1.75);c.lineTo(px+ph*1.9,y-ph);c.fill();
    c.fillStyle='#ffd58a';c.fillRect(px+ph*.35,y-ph*.68,ph*.32,ph*.36);c.fillRect(px+ph*1,y-ph*.68,ph*.32,ph*.36);
    const shine=c.createLinearGradient(0,y,0,y+ph*4);shine.addColorStop(0,'#ffd58a55');shine.addColorStop(1,'#ffd58a00');
    c.fillStyle=shine;c.fillRect(px+ph*.25,y+2,ph*1.15,ph*4);
  }
  return canvas;
}
export function makeStars(count,seed) {
  const random=seeded(seed);
  return Array.from({length:count},()=>({x:random(),y:random()**1.15,r:.35+random()**5*1.25,phase:random()*6.3,color:['#cfe0ff','#ffffff','#ffe9cf','#ffd3b0'][Math.floor(random()**1.5*4)]}));
}
function drawSky(c,w,h,horizon,stars,time,{alpha=1,still=false}={}) {
  const g=c.createLinearGradient(0,0,0,horizon);
  g.addColorStop(0,'#050d1a');g.addColorStop(.6,'#0b2036');g.addColorStop(1,'#1a4256');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.save();c.globalAlpha=alpha;
  for (let i=0;i<9;i++) glow(c,w*(.05+i*.115),horizon*(.92-i*.1),h*(.15+.05*Math.sin(i*2.1)),i%3?'#3a5a8c':'#6a5a86',.22);
  for (const {x,y,r,phase,color} of stars) {
    c.globalAlpha=alpha*(still?.85:.62+.38*Math.sin(time*1.7+phase));
    c.fillStyle=color;c.beginPath();c.arc(x*w,y*horizon*.97,r,0,tau);c.fill();
  }
  c.restore();
}
export function brightStar(c,x,y,size,time,{still=false,alpha=1,color='#8fbcff'}={}) {
  const beat=still?1:1+.09*Math.sin(time*5.3)+.05*Math.sin(time*11.1);
  c.save();c.globalAlpha=alpha;
  glow(c,x,y,size*5*beat,color,.85);glow(c,x,y,size*2.1,'#ffffff',1);
  c.translate(x,y);c.globalCompositeOperation='lighter';
  for (const [a,l] of [[0,1],[Math.PI/2,1],[Math.PI/4,.42],[-Math.PI/4,.42]]) {
    c.save();c.rotate(a);const g=c.createLinearGradient(-size*4*l,0,size*4*l,0);g.addColorStop(0,'#9cc4ff00');g.addColorStop(.5,'#ffffffdd');g.addColorStop(1,'#9cc4ff00');
    c.fillStyle=g;c.fillRect(-size*4*l*beat,-.8,size*8*l*beat,1.6);c.restore();
  }
  c.restore();
}
export function drawPrism(c,x,y,r,alpha=1) {
  c.save();c.globalAlpha*=alpha;c.translate(x,y);
  c.beginPath();for (let i=0;i<3;i++) {const a=-Math.PI/2+i*tau/3;c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}c.closePath();
  const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#d9f1ff55');g.addColorStop(.5,'#7fb3cc2e');g.addColorStop(1,'#e8f8ff44');
  c.fillStyle=g;c.fill();c.strokeStyle='#d5eefb';c.lineWidth=1.8;c.lineJoin='round';c.stroke();
  c.globalAlpha*=.5;c.lineWidth=1;c.beginPath();c.moveTo(-r*.55,r*.3);c.lineTo(-r*.05,-r*.62);c.stroke();
  c.restore();
}
// The light fans out from the prism to the spectrum.
export function drawFan(c,x,y,box,alpha,missing=[]) {
  if (alpha<=0) return;
  const {from=380,to=780}=box,parts=64,wide=box.w/parts;
  c.save();c.globalCompositeOperation='lighter';
  for (let i=0;i<parts;i++) {
    const nm=lerp(from,to,(i+.5)/parts),gap=missing.some(m=>Math.abs(m-nm)<(to-from)/parts*.6);
    c.globalAlpha=alpha*(gap?.08:.26);c.fillStyle=hue(nm,.05);
    c.beginPath();c.moveTo(x-1,y);c.lineTo(x+1,y);c.lineTo(box.x+(i+1)*wide,box.y);c.lineTo(box.x+i*wide,box.y);c.fill();
  }
  c.restore();
}

const balmer=[3,4,5,6].map(n=>wavelength(n,2));
export const starlightChapter={id:'stjernelys',nav:'Stjernelys',title:'Hva er en stjerne laget av?',mount(ctx) {
  const {stage}=ctx,stars=makeStars(230,41),found=new Set();
  let land=null,size='',phase='sky',t=0,lens=560,target=560,held=false,moved=false,task,range;
  ctx.describe('Stjernehimmel over en fjord. Sirius er den klareste stjerna.');
  ctx.say('<p>Sirius er den klareste stjerna på nattehimmelen. Den er 80 000 milliarder kilometer unna. Ingen har noen gang vært der.</p><p>Likevel vet vi hva Sirius er laget av. Hvordan kan vi vite det?</p>');
  const say=speaker(ctx);
  const button=ctx.over('<div class="r2-stagebuttons"><button type="button" id="a2-catch">Fang lyset fra Sirius</button></div>','r2-bottom');
  button.querySelector('button').addEventListener('click',capture);
  const spots=()=>{
    const w=stage.width,h=stage.height,horizon=h*.8,box={x:w*.06,y:h*.6,w:w*.88,h:h*.2,from:392,to:688};
    return {horizon,star:[w*.24,h*.2],prism:[w*.58,h*.35],box};
  };
  function capture() {
    if (phase!=='sky') return;
    phase='light';t=0;button.remove();ctx.say('<p>Lyset du ser nå, forlot Sirius for nesten ni år siden. Siden da har det reist gjennom tomt rom, 300 000 kilometer hvert sekund.</p>');stage.wake();
  }
  function search() {
    phase='search';
    ctx.heading('Regnbuen har hull');
    ctx.describe('Lyset fra Sirius er delt i farger. Fire steder i regnbuen er det mørke striper.');
    ctx.say('<p>Et prisme deler lyset i farger. Da får vi et <strong>spekter</strong>. Se nøye på det. Noen farger er nesten borte.</p>');
    range=ctx.controls('<label class="r2-range">Flytt lupa<input type="range" id="a2-lens" min="394" max="686" step="1" value="560"></label>').querySelector('input');
    range.addEventListener('input',()=>place(Number(range.value)));
    task=ctx.task(count());
    ctx.lesson('<p>Noe i stjerna har stoppet akkurat disse fargene. Mønsteret er som en strekkode, og den forteller hva stjerna er laget av.</p><p>For å lese strekkoden må vi helt inn i atomet.</p>');
    stage.canvas.dataset.grab='';stage.wake();
  }
  const count=()=>`Finn de fire fargene som mangler. <strong>${found.size}&nbsp;av&nbsp;4</strong>`;
  function place(nm) {
    target=clamp(nm,394,686);moved=true;if (stage.reduced) lens=target;
    range.value=Math.round(target);range.setAttribute('aria-valuetext',colourName(target));
    stage.wake();
  }
  function look() {
    for (const nm of balmer) if (!found.has(nm)&&Math.abs(lens-nm)<3.2) {
      found.add(nm);setTask(task,count());say(`Her mangler det ${colourName(nm)} lys.`);
      if (found.size===4) {task.complete('Du fant alle de fire.');ctx.reveal();ctx.finish();}
    }
  }
  const nmAt=x=>{const {box}=spots();return lerp(box.from,box.to,(x-box.x)/box.w);};
  return {
    pointer:{
      down(x,y) {
        if (phase==='sky') {const [sx,sy]=spots().star;if (Math.hypot(x-sx,y-sy)<44) capture();return;}
        const {box}=spots();if (phase==='search'&&y>box.y-box.h*.6) {held=true;place(nmAt(x));}
      },
      move(x) {if (held) place(nmAt(x));},up() {held=false;},cancel() {held=false;}
    },
    key(event) {
      const by={ArrowLeft:-3,ArrowRight:3}[event.key];
      if (by&&phase==='search') {place(target+by);return true;}
      if (phase==='sky'&&event.key==='Enter') {capture();return true;}
      return false;
    },
    step(dt) {
      if (phase==='light') {t=stage.reduced?1:Math.min(1,t+dt/3.1);if (t>=1) search();}
      if (phase==='search') {lens+=(target-lens)*Math.min(1,dt*18);if (moved) look();}
    },
    draw(c,w,h) {
      const {horizon,star,prism,box}=spots(),time=stage.time,still=stage.reduced;
      if (size!==w+'/'+h) {size=w+'/'+h;land=landscape(w,h,horizon,5);}
      const dim=phase==='sky'?0:smooth(.1,.45,phase==='search'?1:t);
      drawSky(c,w,h,horizon,stars,time,{alpha:1-dim*.45,still});
      c.drawImage(land,0,0,w,h);
      if (dim) {c.fillStyle=`rgba(4,12,20,${dim*.72})`;c.fillRect(0,0,w,h);}
      const s=clamp(Math.min(w,h)*.022,7,12);
      const go=phase==='search'?1:t,reach=easeInOut(go/.4),fan=smooth(.42,.72,go),band=smooth(.55,.95,go);
      if (phase!=='sky') {
        const [x1,y1]=star,[x2,y2]=prism,ex=lerp(x1,x2,reach),ey=lerp(y1,y2,reach);
        c.save();c.lineCap='round';c.globalCompositeOperation='lighter';
        for (const [width,a] of [[13,.1],[6,.25],[2.4,.95]]) {c.globalAlpha=a;c.lineWidth=width;c.strokeStyle='#dcebff';c.beginPath();c.moveTo(x1,y1);c.lineTo(ex,ey);c.stroke();}
        c.restore();
        drawFan(c,x2,y2,{...box,y:lerp(y2,box.y,fan)},fan,balmer);
        drawPrism(c,x2,y2,clamp(h*.075,24,42),smooth(.08,.3,go));
        if (band>0) {c.save();c.globalAlpha=band;drawSpectrum(c,box,{full:1,dark:balmer.map(nm=>({nm,wide:3.2,depth:.92}))});c.restore();}
      }
      brightStar(c,...star,s,time,{still});
      label(c,'Sirius',star[0],star[1]+s*3.2+10,{size:14.5});
      if (phase==='search') {
        for (const nm of found) {
          const x=across(box,nm),y=box.y+box.h+15;
          c.fillStyle='#8fe3c4';c.beginPath();c.arc(x,y,8.5,0,tau);c.fill();
          c.strokeStyle='#06322a';c.lineWidth=2.2;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-3.6,y+.3);c.lineTo(x-.8,y+3);c.lineTo(x+3.8,y-3);c.stroke();
        }
        lensGlass(c,box,moved||still?0:Math.sin(time*2.2)*7);
      }
    }
  };
  function lensGlass(c,box,sway) {
    const x=across(box,lens)+sway,y=box.y+box.h/2,r=box.h*.68,zoom=2.7;
    c.save();c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle='#02070b';c.fill();c.clip();
    drawSpectrum(c,{...box,x:x-(x-box.x)*zoom,y:y-r,w:box.w*zoom,h:r*2},{full:1,dark:balmer.map(nm=>({nm,wide:3.2,depth:.95})),radius:0});
    c.restore();
    c.save();c.shadowColor='#000a';c.shadowBlur=14;c.strokeStyle='#e9f6fb';c.lineWidth=4;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();c.restore();
    c.save();c.translate(x,y);c.rotate(Math.PI*.27);c.fillStyle='#c9dde6';c.beginPath();c.roundRect(r+1,-5,r*.75,10,5);c.fill();c.restore();
  }
}};

// The colours at each height: oxygen gives red above 200 km and green below,
// nitrogen gives the pink edge under 100 km.
function auroraColumn(energy) {
  const canvas=document.createElement('canvas');canvas.width=1;canvas.height=200;
  const c=canvas.getContext('2d'),image=c.createImageData(1,200),cut=lerp(212,86,energy);
  for (let i=0;i<200;i++) {
    const km=lerp(380,70,i/199),red=smooth(175,245,km),pink=1-smooth(94,110,km),green=(1-red)*(1-pink);
    const shape=smooth(cut-7,cut+11,km)*(Math.exp(-(km-cut)/lerp(60,42,energy))*.95+.2*(1-smooth(260,380,km)));
    const mix=[255*red+88*green+255*pink,58*red+255*green+104*pink,98*red+150*green+226*pink];
    image.data.set([...mix,255*clamp(shape*(red*.75+green+pink*1.15))],i*4);
  }
  c.putImageData(image,0,0);
  return canvas;
}
export const auroraChapter={id:'nordlys',nav:'Nordlys',title:'Himmelen som lyser',mount(ctx) {
  const {stage}=ctx,stars=makeStars(190,8);
  const random=seeded(77),parts=Array.from({length:30},()=>({u:random(),t:random(),s:.75+random()*.5}));
  let land=null,size='',on=false,power=0,energy=.08,shown=.08,column=null,columnFor=-1,beat=0,task,follow,moved=false;
  ctx.describe('En mørk stjernehimmel over en fjord i Nord-Norge.');
  ctx.say('<p>Et atom kan også få energi når noe <strong>kolliderer</strong> med det. Hver vinter kan du se det skje på himmelen.</p><p>Sola sender ut elektroner. Magnetfeltet rundt jorda gir dem stor fart og styrer dem ned mot polene.</p>');
  const button=ctx.over('<div class="r2-stagebuttons"><button type="button" id="a2-solar">Send elektroner ned i lufta</button></div>','r2-bottom');
  const say=speaker(ctx);
  button.querySelector('button').addEventListener('click',()=>{
    on=true;button.remove();
    ctx.describe('Nordlys over fjorden. En forstørrelse viser et elektron som treffer et atom i lufta.');
    const range=ctx.controls('<label class="r2-range">Farten til elektronene<input type="range" id="a2-speed" min="0" max="100" step="1" value="8"></label>').querySelector('input');
    range.addEventListener('input',()=>{energy=Number(range.value)/100;moved=true;tell(range);stage.wake();});
    tell(range);
    task=ctx.task('Større fart gjør at elektronene kommer lenger ned. Få fram den <strong>rosa</strong> kanten nederst i nordlyset.');
    ctx.lesson('<p>Elektronene krasjer med atomer i lufta og gir dem energi. Så sender atomene ut fotoner.</p><p><b class="a2-green">Grønt</b> og <b class="a2-red">rødt</b> er oksygen. <b class="a2-pink">Rosa</b> er nitrogen.</p>');
    stage.wake();
  });
  const zone=()=>energy<.36?'red':energy<.84?'green':'pink';
  function tell(range) {
    const text={red:'Elektronene stopper mer enn 200 km over bakken.',green:'Elektronene når ned til mellom 100 og 200 km.',pink:'Elektronene når ned til under 100 km.'}[zone()];
    say(text);range.setAttribute('aria-valuetext',text);
    if (moved&&zone()==='pink'&&task&&!task.done) {
      task.complete('Der er den rosa kanten.');ctx.clear('text');ctx.reveal();
      follow=ctx.task('Lufta på Saturn er mest <strong>hydrogen</strong>. Får nordlyset der de samme fargene som her?',{slot:'extra',choices:['Ja, nordlys er alltid likt','Nei, hydrogen har andre nivåer','Nei, Saturn er lenger unna sola'],correct:1,
        wrong:i=>i?'Avstanden påvirker hvor sterkt det lyser, ikke hvilke farger atomene kan lage.':'Fargen kommer fra hoppene i atomet. Er de like i oksygen og hydrogen?',
        onRight(){follow.complete('Nordlyset på Saturn er rødt og lilla. Fargen røper hvilket stoff som lyser.');ctx.finish();}});
    }
  }
  return {
    step(dt) {
      if (on) power=Math.min(1,power+dt*(stage.reduced?99:.55));
      shown+=(energy-shown)*Math.min(1,dt*(stage.reduced?99:4));
      if (!stage.reduced) {beat=(beat+dt/2.7)%1;for (const p of parts) p.t=(p.t+dt*p.s*(.45+energy*.9))%1;}
    },
    draw(c,w,h) {
      const horizon=h*.84,time=stage.reduced?3:stage.time,high=h*.03;
      const heightAt=km=>lerp(horizon-h*.1,high,(km-70)/310);
      if (size!==w+'/'+h) {size=w+'/'+h;land=landscape(w,h,horizon,19);}
      if (Math.abs(columnFor-shown)>.004) {column=auroraColumn(shown);columnFor=shown;}
      drawSky(c,w,h,horizon,stars,stage.time,{alpha:1-power*.35,still:stage.reduced});
      const curtain=(flip)=>{
        c.save();c.globalCompositeOperation='lighter';
        for (let k=0;k<3;k++) for (let x=-4;x<w+4;x+=3) {
          const u=x/w,wave=Math.sin(u*5.1+time*.22+k*2.4)*.05+Math.sin(u*11.3-time*.31+k)*.022;
          const folds=.55+.45*Math.sin(u*(17+k*5)+Math.sin(u*7+time*.4)*2.2+time*.5+k*1.7),fine=.78+.22*Math.sin(u*150+k*40+Math.sin(time*.8+u*30)*2);
          const patch=clamp(.62+.6*Math.sin(u*(2.6+k)+time*.13+k*2.1));
          const a=power*folds*fine*patch*[.8,.5,.36][k];
          if (a<.015) continue;
          const shift=h*wave+(k-1)*h*.02,stretch=1+.12*Math.sin(u*23+time*.7+k);
          const y1=high+shift-(stretch-1)*h*.3,y2=horizon-h*.1+shift;
          c.globalAlpha=a*(flip?.2:1);
          if (flip) c.drawImage(column,0,0,1,200,x,horizon+(horizon-y2)*.5,3.2,-(-(y2-y1)*.5)*-1*-1);
          else c.drawImage(column,0,0,1,200,x,y1,3.2,y2-y1);
        }
        c.restore();
      };
      if (power>0) {glow(c,w*.5,h*.42,w*.6,shown<.36?'#7a2338':'#1f8a5a',.35*power);curtain(false);}
      c.drawImage(land,0,0,w,h);
      if (power>0) {
        c.save();c.globalAlpha=power*.2;const g=c.createLinearGradient(0,horizon,0,h);
        g.addColorStop(0,shown<.36?'#a8324f':'#4be092');g.addColorStop(1,'#4be09200');c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(0,horizon,w,h-horizon);c.restore();
        c.save();c.globalCompositeOperation='lighter';
        const low=heightAt(lerp(212,86,shown));
        for (const {u,t} of parts) {
          const x=w*(.04+.92*u),y=lerp(-20,low,t),l=16+shown*30;
          const g=c.createLinearGradient(0,y-l,0,y);g.addColorStop(0,'#bff7d800');g.addColorStop(1,'#d8ffeb');
          c.globalAlpha=power*.75*(1-smooth(.86,1,t));c.strokeStyle=g;c.lineWidth=2;c.beginPath();c.moveTo(x+l*.1,y-l);c.lineTo(x,y);c.stroke();
        }
        c.restore();
        c.save();c.globalAlpha=power*.9;
        for (const km of [100,200,300]) {
          const y=heightAt(km);c.strokeStyle='#e4f1f566';c.lineWidth=1;c.setLineDash([2,5]);c.beginPath();c.moveTo(0,y);c.lineTo(w*.12,y);c.stroke();
          label(c,km+' km',8,y-9,{size:12,align:'left',color:'#e4f1f5'});
        }
        c.restore();
        closeup(c,w,h,low);
      }
    }
  };
  // One collision, over and over again.
  function closeup(c,w,h,low) {
    const kind=zone(),r=clamp(Math.min(w,h)*.165,48,92),x=w-r-14,y=clamp(low+r*.2,r+34,h*.84-r-6),b=stage.reduced?.42:beat;
    const color={red:'#ff5a72',green:'#6dffa0',pink:'#ff8be0'}[kind],nm={red:630,green:558,pink:440}[kind];
    c.save();c.globalAlpha=power;
    c.strokeStyle='#ffffff88';c.lineWidth=1.3;c.beginPath();c.moveTo(x-r*2.1,low);c.lineTo(x-r*.94,y-r*.32);c.stroke();
    c.fillStyle='#fff';c.beginPath();c.arc(x-r*2.1,low,3,0,tau);c.fill();
    c.fillStyle='#06121ce8';c.beginPath();c.arc(x,y,r,0,tau);c.fill();
    c.strokeStyle='#dcebf2';c.lineWidth=2.4;c.stroke();
    label(c,kind==='pink'?'nitrogen':'oksygen',x,y-r-13,{size:14});
    c.beginPath();c.arc(x,y,r-1,0,tau);c.clip();
    const cx=x+r*.1,cy=y+r*.08,inner=r*.36,outer=r*.66,hit=.3,fall=.6;
    glow(c,cx,cy,r*.3,'#ff9a5c',.9);drawBall(c,'p',cx-3,cy-2,5.5);drawBall(c,'n',cx+3,cy+1,5.5);drawBall(c,'p',cx,cy+4,5.5);
    for (const ring of [inner,outer]) {c.strokeStyle='#54788c';c.lineWidth=1.3;c.beginPath();c.arc(cx,cy,ring,0,tau);c.stroke();}
    const at=-2.35,up=smooth(hit,hit+.05,b)*(1-smooth(fall,fall+.05,b)),d=lerp(inner,outer,up),ex=cx+Math.cos(at)*d,ey=cy+Math.sin(at)*d;
    const px=cx+Math.cos(at)*inner,py=cy+Math.sin(at)*inner;
    if (b<hit) {const u=easeOut(b/hit)*.94,sx=x-r*1.1,sy=y-r*1.1,qx=lerp(sx,px,u),qy=lerp(sy,py,u);c.strokeStyle='#bfffd8aa';c.lineWidth=2.4;c.beginPath();c.moveTo(qx-16,qy-16);c.lineTo(qx,qy);c.stroke();drawBall(c,'e',qx,qy,5);}
    else if (b<hit+.35) {const u=(b-hit)/.35;drawBall(c,'e',px+u*r*1.6,py-u*r*.9,5);if (u<.35) glow(c,px,py,r*.4*(1-u*2.8),'#ffffff',1);}
    glow(c,ex,ey,18,'#76eea4',.8);drawBall(c,'e',ex,ey,6);
    if (b>fall+.03) {const u=(b-fall-.03)/(.97-fall);wavePacket(c,px+u*r*1.75,py+u*r*1.45,Math.atan2(1.45,1.75),r*.2,nm,{color,phase:stage.time*20});}
    c.restore();
  }
}};
