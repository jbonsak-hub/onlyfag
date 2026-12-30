// Exercises about resonance and the Doppler effect, and one that brings all
// the phenomena together.
import {backdrop,glow,label,clamp,lerp,smooth,seeded} from './nucleon-engine.js?v=20261230-un1';
import {chip,slot,placeHtml,mountPlace,shuffled} from './task-kit.js?v=20261230-un1';
import {tau,soundSpeed,workHtml,range,buttons,goalRunner,scene,inputs,numberText,tones,glide} from './phenomena-kit.js?v=20261230-un1';

const degrees=Math.PI/180;
// ---------- The swing ----------
const swing={
  id:'wf-huske',type:'reaction',level:'Start',
  prompt:'Dyttene er små og like sterke. Finn den riktige rytmen, og få huska høyt.',
  reaction:workHtml({
    goals:['Få huska opp til det gule merket.','Nå er tauene mye kortere. Hvordan må du dytte?','Få den korte huska opp til merket.'],
    controls:'<button type="button" class="tk-check ph-push" data-push>Dytt</button>'
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),push=card.querySelector('[data-push]'),canvas=card.querySelector('canvas');
    const mark=40*degrees;let long=1,goal=1,angle=0,speed=0,best=0,arm=0,pushes=0,flash=0,good=false,force=0;
    const omega=()=>2.45/Math.sqrt(long);
    function shove() {
      // One push lasts for about a sixth of a swing and always points away from you.
      if (run.done||force>0) return;
      const w=omega();arm=1;flash=1;pushes++;force=1/w;good=speed>=-.3*w*Math.hypot(angle,speed/w);
      run.say(pushes===1?'Huska er i gang. Dytt en gang til når den er på vei bort fra deg.':good?'Dyttet hjalp huska videre.':'Huska var på vei mot deg. Dyttet bremset den.',good||undefined);
      stage.wake();
    }
    push.addEventListener('click',shove);
    const stage=scene(card,{
      step(dt) {
        if (Math.abs(goal-long)>.002) long+=(goal-long)*Math.min(1,dt*(stage.reduced?99:2.2));
        for (let i=0;i<4;i++) {const w=omega();speed+=(-w*w*Math.sin(angle)-.03*w*speed+(force>0?.2*w*w:0))*dt/4;angle+=speed*dt/4;force-=dt/4;}
        canvas.dataset.way=speed>=0?'out':'in';
        arm=Math.max(0,arm-dt*2.6);flash=Math.max(0,flash-dt*1.6);
        const w=omega(),top=Math.acos(clamp(Math.cos(angle)-speed*speed/(2*w*w),-1,1));best=top;
        if (run.at!==1&&!run.done&&Math.abs(angle)>=mark&&angle>0) {
          if (run.at===0) {
            run.reach(`Det tok ${pushes} små dytt. Når dyttene følger rytmen til huska, blir svingningene større og større.`);push.hidden=true;
            setTimeout(()=>{if (!card.isConnected) return;goal=.42;run.choose(['Oftere enn før','Like ofte som før','Sjeldnere enn før'],0,()=>{run.reach('En kort huske svinger raskere fram og tilbake.');pushes=0;angle*=.1;speed*=.1;push.hidden=false;stage.wake();},'Se på huska. Hvor lang tid bruker den fram og tilbake nå?');angle=.3;speed=0;stage.wake();},1500);
          } else {run.reach('Alt som kan svinge, har en egen rytme. Dytter du i den rytmen, får du resonans.');push.hidden=true;}
        }
      },
      draw(c,w,h) {
        const s=Math.min(h/300,w/430),cx=w*.52,ground=h-26*s,top=ground-232*s,L=(long*178)*s,px=cx,py=ground-18*s-178*s+(178*s-L);
        const g=c.createLinearGradient(0,0,0,ground);g.addColorStop(0,'#234a78');g.addColorStop(.62,'#d98a6a');g.addColorStop(1,'#f3c386');c.fillStyle=g;c.fillRect(0,0,w,h);
        glow(c,w*.84,ground-34*s,110*s,'#ffe2a0',.9);c.fillStyle='#fff0c4';c.beginPath();c.arc(w*.84,ground-34*s,19*s,0,tau);c.fill();
        c.fillStyle='#4d5673';c.beginPath();c.moveTo(0,ground);for (let x=0;x<=w;x+=6) c.lineTo(x,ground-(26+15*Math.sin(x*.011/s+1)+7*Math.sin(x*.031/s))*s);c.lineTo(w,ground);c.fill();
        c.fillStyle='#2d5242';c.fillRect(0,ground,w,h-ground);c.fillStyle='#37634f';c.fillRect(0,ground,w,4*s);
        // Frame and the mark.
        c.strokeStyle='#2a2f3d';c.lineCap='round';c.lineWidth=7*s;const beamY=py;for (const e of [-1,1]) {c.beginPath();c.moveTo(cx+e*8*s,beamY);c.lineTo(cx+e*72*s,ground+4*s);c.stroke();}
        c.lineWidth=5*s;c.beginPath();c.arc(cx,beamY,5*s,0,tau);c.stroke();
        const mx=px+Math.sin(mark)*(L+16*s),my=py+Math.cos(mark)*(L+16*s);
        c.save();c.setLineDash([4,6]);c.strokeStyle='#fff5cc8c';c.lineWidth=1.8;c.beginPath();c.arc(px,py,L+16*s,Math.PI/2-mark-.12,Math.PI/2-.02);c.stroke();c.restore();
        c.fillStyle='#ffd23c';c.strokeStyle='#5d4500';c.lineWidth=1.5;c.beginPath();c.arc(mx,my,7.5*s,0,tau);c.fill();c.stroke();
        const reached=Math.min(best,1.2);if (reached>.06) {c.strokeStyle='#ffffffb8';c.lineWidth=3;c.beginPath();c.arc(px,py,L+16*s,Math.PI/2-reached-.02,Math.PI/2-reached+.02);c.stroke();}
        // Child on the swing.
        const sx=px+Math.sin(angle)*L,sy=py+Math.cos(angle)*L;c.strokeStyle='#e9e2d2';c.lineWidth=2.2*s;c.beginPath();c.moveTo(px,py);c.lineTo(sx,sy);c.stroke();
        c.save();c.translate(sx,sy);c.rotate(-angle);
        c.fillStyle='#8a5a33';c.beginPath();c.roundRect(-17*s,-3*s,34*s,6*s,2*s);c.fill();
        const kick=clamp(speed*.45,-.6,.9);c.strokeStyle='#31518a';c.lineWidth=9*s;c.lineJoin='round';c.beginPath();c.moveTo(-5*s,-9*s);c.lineTo(13*s,-8*s);c.lineTo((17+9*kick)*s,(12-9*kick)*s);c.stroke();
        c.strokeStyle='#e4574c';c.lineWidth=15*s;c.beginPath();c.moveTo(-5*s,-14*s);c.lineTo(-7*s,-32*s);c.stroke();c.strokeStyle='#e8b48c';c.lineWidth=5*s;c.beginPath();c.moveTo(-6*s,-32*s);c.lineTo(2*s,-37*s);c.stroke();
        c.fillStyle='#e8b48c';c.beginPath();c.arc(-6*s,-50*s,10*s,0,tau);c.fill();c.fillStyle='#5a3a26';c.beginPath();c.arc(-7.5*s,-52*s,10*s,Math.PI*.75,Math.PI*1.95);c.fill();c.restore();
        // The one who pushes.
        const hx=cx-Math.min(w*.4,118*s),base=ground,reach=smooth(0,.7,arm)*17*s;
        c.strokeStyle='#26354a';c.lineWidth=13*s;c.beginPath();c.moveTo(hx-4*s,base-54*s);c.lineTo(hx-13*s,base-4*s);c.moveTo(hx+2*s,base-54*s);c.lineTo(hx+12*s,base-4*s);c.stroke();
        c.strokeStyle='#3f8f7b';c.lineWidth=25*s;c.beginPath();c.moveTo(hx,base-64*s);c.lineTo(hx+4*s,base-98*s);c.stroke();c.strokeStyle='#357a69';c.lineWidth=9.5*s;c.beginPath();c.moveTo(hx+4*s,base-100*s);c.lineTo(hx+(26+reach/s*.7)*s,base-88*s);c.lineTo(hx+43*s+reach,base-94*s);c.stroke();c.fillStyle='#e8b48c';c.beginPath();c.arc(hx+47*s+reach,base-94*s,5.5*s,0,tau);c.fill();
        c.beginPath();c.arc(hx+7*s,base-124*s,12*s,0,tau);c.fill();c.fillStyle='#2f2a26';c.beginPath();c.arc(hx+5.5*s,base-126.5*s,12.3*s,Math.PI*.8,Math.PI*1.98);c.fill();
        if (flash>0) {c.save();c.globalAlpha=flash;c.strokeStyle=good||pushes<2?'#b9ffd6':'#ffb09a';c.lineWidth=4*s;const ax=hx+62*s+(1-flash)*24*s,ay=base-94*s;c.beginPath();c.moveTo(ax,ay);c.lineTo(ax+26*s,ay);c.moveTo(ax+18*s,ay-8*s);c.lineTo(ax+26*s,ay);c.lineTo(ax+18*s,ay+8*s);c.stroke();c.restore();}
      }
    });
    stage.describe('Et barn sitter på en huske. En person står til venstre og kan dytte huska. Et gult merke viser hvor høyt huska skal.');
    return ()=>stage.dispose();
  },
  answer:'<p>En huske har en egen rytme, som vi kaller <strong>egenfrekvensen</strong>. Når dyttene kommer i takt med den, får huska litt mer energi hver gang. Da blir svingningene store. Dette kalles <strong>resonans</strong>.</p><p>Korte tau gir en raskere rytme. Hvor hardt du dytter, eller hvor tung den som husker er, har nesten ingenting å si for rytmen.</p>'
};

// ---------- Break the glass ----------
export const wobble=(tone,own,width=11)=>1/Math.sqrt(1+((tone-own)/width)**2);
const wineGlass={
  id:'wf-vinglass',type:'reaction',level:'Bruk',
  prompt:'Høyttaleren spiller en kraftig tone mot glasset. Endre tonen, og se hvor mye glasset svinger.',
  reaction:workHtml({
    goals:['Finn tonen som knuser glasset.','Nå er det vann i glasset. Hvilken tone knuser det?','Finn tonen som knuser glasset med vann.'],
    controls:range('tone','Tonen fra høyttaleren',{min:300,max:900,step:2,value:340})+'<button type="button" class="ph-sound" data-sound></button>'
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),canvas=card.querySelector('canvas'),bare=Math.round(lerp(600,760,Math.random())/2)*2,filled=Math.round(bare*lerp(.66,.76,Math.random())/2)*2;
    let own=bare,tone=340,water=0,level=0,held=0,phase=0,broken=0,bits=[],curve=new Map(),later=0,strength='';
    const knobs=inputs(card,(name,value)=>{tone=value;knobs.tone.setAttribute('aria-valuetext',tone+' hertz');audio.refresh();stage.wake();});
    const audio=tones(card.querySelector('[data-sound]'),canvas,context=>{const o=context.createOscillator(),gain=context.createGain();o.frequency.value=tone;gain.gain.value=0;o.connect(gain).connect(context.destination);o.start();return {o,gain};},{on:'Hør tonen'});
    audio.update=({o,gain},context)=>{glide(o.frequency,tone,context,.02);glide(gain.gain,.045,context);};
    function describe() {
      const now=broken?'Glasset er knust.':level>.8?'Glasset svinger kraftig.':level>.12?'Glasset svinger litt.':'Glasset står nesten stille.';
      if (now!==strength) stage.describe('En høyttaler står foran et vinglass. Under vises hvor mye glasset svinger for hver tone. '+(strength=now));
    }
    function smash() {
      broken=.001;audio.stop();const random=seeded(4+run.at);
      bits=Array.from({length:46},()=>({x:(random()-.5)*2,y:random(),vx:(random()-.5)*340,vy:-60-random()*230,a:random()*6,va:(random()-.5)*12,r:3+random()*8,n:3+Math.floor(random()*2)}));
      run.reach(run.at?`Den tomme glasset svingte best ved ${bare} Hz. Med vann ble det ${own} Hz.`.replace('Den tomme','Det tomme'):`Glasset knuste ved ${own} Hz. Det er egenfrekvensen til glasset.`);
      if (run.done) return;
      later=setTimeout(()=>{
        if (!card.isConnected) return;
        broken=0;water=1;own=filled;curve=new Map();held=0;stage.wake();
        run.choose(['En mørkere tone','Den samme tonen','En lysere tone'],0,()=>{run.reach('Vannet gjør at glasset svinger saktere. Da blir tonen mørkere.');stage.wake();},'Tenk på noe tungt og noe lett. Hva svinger saktest?');
      },2300);
    }
    const stage=scene(card,{
      step(dt) {
        const aim=broken||run.at===1&&!water?0:wobble(tone,own);level+=(aim-level)*Math.min(1,dt*(stage.reduced?99:7));
        if (!stage.reduced) phase+=dt*21;
        if (!broken) curve.set(Math.round(tone/4)*4,Math.max(curve.get(Math.round(tone/4)*4)??0,wobble(tone,own)));
        if (broken) {broken+=dt;for (const b of bits) {b.x+=0;b.vy+=760*dt;b.dx=(b.dx??0)+b.vx*dt;b.dy=Math.min(b.floor??1e9,(b.dy??0)+b.vy*dt);b.a+=b.va*dt;}}
        if (!broken&&run.at!==1&&!run.done) {held=wobble(tone,own)>.93?held+dt:0;if (held>.85) smash();}describe();
      },
      draw(c,w,h) {
        backdrop(c,w,h,'#5a2f4e');const s=Math.min(h/300,w/430),table=h*.66,gx=w*.6,H=150*s,rim=30*s,stem=table-52*s;
        c.fillStyle='#3a2531';c.fillRect(0,table,w,h-table);c.fillStyle='#553545';c.fillRect(0,table,w,4*s);
        // Loudspeaker and the waves from it.
        const lx=w*.13,ly=table-62*s,cone=1+.06*Math.sin(phase*1.7);
        c.fillStyle='#20303a';c.beginPath();c.roundRect(lx-34*s,table-124*s,68*s,124*s,7*s);c.fill();c.strokeStyle='#4b6372';c.lineWidth=2;c.stroke();
        for (const [y,r] of [[ly+10*s,24*s*cone],[ly-37*s,10*s*cone]]) {c.fillStyle='#0d171e';c.beginPath();c.arc(lx,y,r,0,tau);c.fill();c.strokeStyle='#7f97a5';c.lineWidth=2.4;c.stroke();c.fillStyle='#5b7382';c.beginPath();c.arc(lx,y,r*.34,0,tau);c.fill();}
        const step=lerp(58,21,(tone-300)/600)*s;c.save();c.beginPath();c.rect(lx+36*s,0,gx-rim-14*s-lx-36*s,table);c.clip();
        for (let i=0;i<16;i++) {const r=i*step+(phase*7*s)%step+30*s;c.strokeStyle='#ffc48a';c.globalAlpha=clamp(1.05-r/(gx-lx))*.75;c.lineWidth=2.6;c.beginPath();c.arc(lx,ly,r,-.5,.5);c.stroke();}c.restore();
        // The glass bends in at two sides when it bends out at the others.
        if (!broken) {
          const sway=level*level*13*s*Math.sin(phase*1.35),left=-rim-sway,right=rim+sway,topY=stem-86*s;
          if (level>.45) glow(c,gx,stem-48*s,92*s,'#ffd27a',(level-.45)*1.3);
          const bowl=()=>{c.beginPath();c.moveTo(gx+left,topY);c.bezierCurveTo(gx+left-9*s-sway*.4,topY+52*s,gx-26*s,stem-4*s,gx,stem);c.bezierCurveTo(gx+26*s,stem-4*s,gx+right+9*s+sway*.4,topY+52*s,gx+right,topY);};
          bowl();c.save();c.clip();if (water) {c.fillStyle='#5fb7e8b0';const wy=topY+27*s;c.beginPath();c.moveTo(gx-60*s,wy);for (let x=-60;x<=60;x+=4) c.lineTo(gx+x*s,wy+Math.sin(x*.5+phase)*level*3*s);c.lineTo(gx+60*s,stem+4*s);c.lineTo(gx-60*s,stem+4*s);c.fill();}c.fillStyle='#ffffff14';c.fillRect(gx-60*s,topY,120*s,90*s);c.restore();
          bowl();c.strokeStyle='#e8f6fc';c.lineWidth=2.8;c.stroke();c.beginPath();c.ellipse(gx,topY,(right-left)/2,6*s-sway*.25,0,0,tau);c.stroke();
          c.beginPath();c.moveTo(gx,stem);c.lineTo(gx,table-5*s);c.stroke();c.beginPath();c.ellipse(gx,table-4*s,25*s,5*s,0,0,tau);c.fillStyle='#ffffff18';c.fill();c.stroke();
          c.strokeStyle='#ffffffa0';c.lineWidth=2.4;c.beginPath();c.moveTo(gx-rim+7*s-sway*.7,topY+17*s);c.quadraticCurveTo(gx-rim+4*s-sway*.4,topY+42*s,gx-17*s,stem-18*s);c.stroke();
          if (level>.12) label(c,level>.8?'glasset svinger kraftig':'glasset svinger',gx,topY-22*s,{size:14,color:level>.8?'#ffd27a':'#f1e4ea'});
        } else {
          c.strokeStyle='#e8f6fc';c.lineWidth=2.8;c.beginPath();c.moveTo(gx,stem+6*s);c.lineTo(gx,table-5*s);c.stroke();c.beginPath();c.ellipse(gx,table-4*s,25*s,5*s,0,0,tau);c.stroke();
          for (const b of bits) {b.floor=table-7*s-(stem-86*s*b.y);const x=gx+b.x*rim+(b.dy>=b.floor?b.dx:b.dx),y=stem-86*s*b.y+b.dy;if (b.dy>=b.floor) {b.vx=0;b.va=0;}c.save();c.translate(x,Math.min(y,table-3*s));c.rotate(b.a);c.fillStyle='#dff3fbb0';c.beginPath();for (let i=0;i<b.n;i++) c[i?'lineTo':'moveTo'](Math.cos(i/b.n*tau)*b.r*s,Math.sin(i/b.n*tau)*b.r*s*.7);c.fill();c.restore();}
          if (broken<.35) glow(c,gx,stem-40*s,140*s,'#ffffff',1-broken/.35);
        }
        // The answer of the glass to every tone that has been tried.
        const x0=w*.07,x1=w*.93,y0=h*.935,tall=h*.17,px=f=>lerp(x0,x1,(f-300)/600);
        c.strokeStyle='#ffffff3a';c.lineWidth=1.4;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y0);c.stroke();
        const list=[...curve].sort((a,b)=>a[0]-b[0]);c.fillStyle='#ffd27a';for (const [f,v] of list) {c.globalAlpha=.85;c.fillRect(px(f)-1.6,y0-v*tall,3.2,Math.max(2,v*tall));}c.globalAlpha=1;
        c.fillStyle='#fff';c.beginPath();c.moveTo(px(tone),y0+3);c.lineTo(px(tone)-6,y0+12);c.lineTo(px(tone)+6,y0+12);c.fill();
        label(c,tone+' Hz',lx,table-141*s,{size:16,weight:750,color:'#ffd9b5'});label(c,'hvor mye glasset svinger',(x0+x1)/2,table+17*s,{size:12.5,color:'#e2d2da'});label(c,'mørk',x0,table+17*s,{size:12.5,align:'left',color:'#cdb7c2'});label(c,'lys',x1,table+17*s,{size:12.5,align:'right',color:'#cdb7c2'});
      }
    });
    describe();
    return ()=>{clearTimeout(later);audio.dispose();stage.dispose();};
  },
  answer:'<p>Glasset har en <strong>egenfrekvens</strong>. Det er tonen du hører når du knipser på det. Når lyden har den samme frekvensen, svinger glasset stadig mer. Til slutt sprekker det. Dette er <strong>resonans</strong>.</p><p>Andre toner treffer i utakt og gir nesten ingen svingning, selv om de er like sterke. Vann i glasset gir en lavere egenfrekvens.</p>'
};

// ---------- Is it coming or leaving? ----------
const siren=720,carSpeed=30;
export const heard=(emitted,towards,speed=carSpeed)=>emitted*soundSpeed/(soundSpeed-towards*speed);
const sirenRounds=[[1,0,-1],[-1,1,0],[0,-1,1],[1,-1,0]];
const listen={
  id:'wf-sirene',type:'reaction',level:'Start',
  prompt:'En ambulanse er bak husene. Hør på sirenen, eller se på bølgene. Hvilken vei kjører den?',
  reaction:workHtml({
    goals:['Første ambulanse','Andre ambulanse','Tredje ambulanse'],
    controls:'<button type="button" class="ph-sound" data-sound></button>'
  }),
  mountFigure(card,api) {
    const canvas=card.querySelector('canvas'),plan=sirenRounds[Math.floor(Math.random()*sirenRounds.length)];let at=0,shown=0,t=0,phase=0,later=0;
    const run=goalRunner(card,api,3),move=()=>plan[at],texts={1:'Ambulansen kjører mot deg. Bølgene foran den er presset sammen, og tonen er lysere.','-1':'Ambulansen kjører fra deg. Bølgene bak den er strukket ut, og tonen er mørkere.',0:'Ambulansen står stille. Tonen er den samme som for sjåføren.'};
    // First the tone of the siren at rest, then the tone that reaches you.
    const audio=tones(card.querySelector('[data-sound]'),canvas,context=>{
      const start=context.currentTime+.06,master=context.createGain();master.gain.value=.05;master.connect(context.destination);
      [[siren,0],[heard(siren,move()),1.35]].forEach(([f,delay])=>{const o=context.createOscillator(),g=context.createGain(),soft=context.createBiquadFilter();o.type='triangle';soft.type='lowpass';soft.frequency.value=2400;o.frequency.value=f;g.gain.setValueAtTime(0,start+delay);g.gain.linearRampToValueAtTime(1,start+delay+.05);g.gain.setValueAtTime(1,start+delay+1.05);g.gain.linearRampToValueAtTime(0,start+delay+1.12);o.connect(soft).connect(g).connect(master);o.start(start+delay);o.stop(start+delay+1.2);if (delay) o.onended=()=>audio.stop();});
      return {start};
    },{on:'Hør begge tonene',off:'Stopp'});
    function ask() {
      shown=0;t=0;stage.describe(`En by om kvelden. Øverst vises lydbølgen fra en sirene som står stille. Under vises bølgen du hører. Avstanden mellom toppene er ${move()>0?'kortere':move()<0?'lengre':'like stor'}.`);
      run.choose(['Mot deg','Den står stille','Bort fra deg'],1-move(),()=>{
        audio.stop();shown=.001;t=0;run.reach(texts[move()]);
        if (!run.done) later=setTimeout(()=>{if (card.isConnected) {at++;run.say('');ask();stage.wake();}},3200);
        stage.wake();
      },'Sammenlign avstanden mellom bølgetoppene. Er den kortere, lengre eller lik?');
    }
    const stage=scene(card,{
      step(dt) {if (!stage.reduced) phase+=dt*tau*.55;if (shown) {shown=Math.min(1,shown+dt*2);t+=dt;}},
      draw(c,w,h) {
        const s=Math.min(h/300,w/430),road=h*.52;
        const g=c.createLinearGradient(0,0,0,road);g.addColorStop(0,'#101c3a');g.addColorStop(1,'#3b3a63');c.fillStyle=g;c.fillRect(0,0,w,h);
        const random=seeded(6);c.fillStyle='#fff';for (let i=0;i<40;i++) {c.globalAlpha=.25+random()*.5;c.fillRect(random()*w,random()*road*.5,1.5,1.5);}c.globalAlpha=1;
        c.fillStyle='#232a37';c.fillRect(0,road-25*s,w,h-road+25*s);
        // The road behind the houses.
        c.fillStyle='#2d3442';c.fillRect(0,road-25*s,w,22*s);c.fillStyle='#c8ced8';for (let x=-((phase*0)%30);x<w;x+=34*s) c.fillRect(x,road-14.5*s,17*s,1.6*s);
        const direction=move(),far=w*.47,ax=direction===0?far:far+(direction>0?1:-1)*(t*70*s-20*s);
        if (shown) drawAmbulance(c,ax,road-9*s,s*1.05,direction>=0?1:-1,stage.time);
        const blue=(Math.sin(stage.time*9)>0);glow(c,shown?ax:far,road-40*s,120*s,blue?'#4a8cff':'#7b6bff',stage.reduced?.4:.55);
        // Houses hide the road until the answer is given.
        const drop=smooth(0,1,shown)*96*s;
        for (const [x,width,tall,color,roof] of [[.02,.19,64,'#7a4a44','#4b2e2b'],[.22,.15,78,'#5b6a86','#39445a'],[.38,.2,58,'#8a6a45','#594329'],[.59,.13,74,'#5e7a6b','#3b4f45']]) {
          const hx=w*x,hw=w*width,y=road+drop;c.save();c.beginPath();c.rect(0,0,w,road+6*s);c.clip();c.fillStyle=color;c.fillRect(hx,y-tall*s*.72,hw,tall*s);c.fillStyle=roof;c.beginPath();c.moveTo(hx-5*s,y-tall*s*.72);c.lineTo(hx+hw/2,y-tall*s*1.12);c.lineTo(hx+hw+5*s,y-tall*s*.72);c.fill();
          c.fillStyle='#ffd98a';const n=Math.max(2,Math.floor(hw/(24*s)));for (let i=0;i<n;i++) c.fillRect(hx+hw*(i+.5)/n-4.5*s,y-tall*s*.52,9*s,12*s);c.restore();
        }
        c.fillStyle='#1a2130';c.fillRect(0,road+4*s,w,h);
        // You stand to the right.
        const yx=w*.88,yy=road;c.save();c.strokeStyle='#2f4f86';c.lineCap='round';c.lineWidth=9*s;c.beginPath();c.moveTo(yx-3*s,yy-22*s);c.lineTo(yx-4*s,yy+2*s);c.moveTo(yx+3*s,yy-22*s);c.lineTo(yx+4*s,yy+2*s);c.stroke();c.strokeStyle='#d9634c';c.lineWidth=17*s;c.beginPath();c.moveTo(yx,yy-27*s);c.lineTo(yx,yy-44*s);c.stroke();c.fillStyle='#e8b48c';c.beginPath();c.arc(yx,yy-62*s,9*s,0,tau);c.fill();c.fillStyle='#5a3a26';c.beginPath();c.arc(yx+1.4*s,yy-64*s,9*s,Math.PI*1.12,Math.PI*2.3);c.fill();c.restore();label(c,'du',yx,yy-84*s,{size:14});
        // The two waves, with the crests marked so that they can be compared.
        const left=w*.05,right=w*.95,base=(right-left)/7.2,rows=[h*.685,h*.885],A=h*.058;
        [[base,'#c7d3e6','sirenen når den står stille'],[base*siren/heard(siren,direction),'#ffd27a','det du hører']].forEach(([long,color,text],i)=>{
          const y=rows[i];c.strokeStyle='#ffffff1c';c.lineWidth=1;c.beginPath();c.moveTo(left,y);c.lineTo(right,y);c.stroke();
          c.save();c.beginPath();c.rect(left,y-A*1.8,right-left,A*3.6);c.clip();c.strokeStyle=color;c.lineWidth=3.2;c.beginPath();const offset=0;for (let x=left;x<=right;x+=2) c[x===left?'moveTo':'lineTo'](x,y-A*Math.cos((x-left-offset)/long*tau));c.stroke();c.fillStyle=color;for (let k=0;k*long<right-left+1;k++) {c.beginPath();c.arc(left+k*long,y-A,4,0,tau);c.fill();}c.restore();
          label(c,text,left,y-A-14,{size:h<330?12.5:14,align:'left',color});
        });
      }
    });
    ask();
    return ()=>{clearTimeout(later);audio.dispose();stage.dispose();};
  },
  answer:'<p>Når ambulansen kjører mot deg, sender den ut hver ny bølge litt nærmere deg. Bølgene kommer tettere, og du hører en <strong>lysere tone</strong>. Når den kjører bort, blir tonen <strong>mørkere</strong>. Dette er <strong>dopplereffekten</strong>.</p><p>Sirenen har hele tiden den samme frekvensen. I 110 km/h endrer tonen seg med nesten en tidel.</p>'
};
function drawAmbulance(c,x,y,s,way,time) {
  c.save();c.translate(x,y);c.scale(way*s,s);
  c.fillStyle='#f4f6ee';c.beginPath();c.moveTo(-34,-30);c.lineTo(14,-30);c.lineTo(28,-16);c.lineTo(35,-13);c.lineTo(35,-1);c.lineTo(-34,-1);c.fill();
  c.fillStyle='#ffd400';c.fillRect(-34,-15,66,8);c.fillStyle='#0f9d58';for (let i=0;i<6;i++) c.fillRect(-34+i*11,-15,5.5,4);
  c.fillStyle='#274254';c.beginPath();c.moveTo(10,-27);c.lineTo(15,-27);c.lineTo(25,-16.5);c.lineTo(10,-16.5);c.fill();
  c.fillStyle='#1d232b';for (const wx of [-20,20]) {c.beginPath();c.arc(wx,0,6.6,0,tau);c.fill();}c.fillStyle='#aab6be';for (const wx of [-20,20]) {c.beginPath();c.arc(wx,0,2.6,0,tau);c.fill();}
  c.fillStyle=Math.sin(time*9)>0?'#6db0ff':'#2f62c9';c.beginPath();c.roundRect(2,-35,11,5,2);c.fill();c.fillStyle='#e53935';c.fillRect(-16,-27,3.4,10);c.fillRect(-19.3,-23.7,10,3.4);
  c.restore();
}

// ---------- Rings around the ambulance ----------
const listeners=[[0,-1],[1,0],[0,1],[-1,0]];
const rings={
  id:'wf-ringer',type:'reaction',level:'Bruk',
  prompt:'Ringene er lydbølger fra sirenen. Du ser krysset ovenfra. Klikk på personene.',
  reaction:workHtml({goals:['Hvem hører den <strong>lyseste</strong> tonen?','Hvem hører den <strong>mørkeste</strong> tonen?','En ny ambulanse er under skya. Hvilken vei kjører den?']}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3);let way=Math.floor(Math.random()*4),time=2.2,focus=-1,right=-1,wrong=-1,busy=false,later=0;const names=['nord','øst','sør','vest'];
    const geometry=(w,h)=>{const r=Math.min(w*.4,h*.4);return {cx:w/2,cy:h/2,r,w,h};},spot=(i,{cx,cy,w,h})=>[cx+listeners[i][0]*(w*.5-Math.min(44,w*.1)),cy+listeners[i][1]*(h*.5-34)];
    const hit=(x,y)=>{const g=geometry(stage.width,stage.height);return [0,1,2,3].find(i=>{const [a,b]=spot(i,g);return Math.hypot(x-a,y-b)<38;})??-1;};
    // Buttons on top of the persons make them reachable with the keyboard.
    const layer=document.createElement('div');layer.className='ph-spots';layer.innerHTML=names.map((n,i)=>`<button type="button" data-spot="${i}" aria-label="Personen i ${n}"></button>`).join('');card.querySelector('.ph-stage').append(layer);
    const place=()=>{const g=geometry(stage.width,stage.height);layer.querySelectorAll('button').forEach((b,i)=>{const [x,y]=spot(i,g);b.style.left=x+'px';b.style.top=y+'px';});};
    function choose(i) {
      if (run.done||busy) return;
      const answer=run.at===0||run.at===2?way:(way+2)%4;
      if (i!==answer) {wrong=i;run.say(run.at===2?'Se hvor ringene ligger tettest.':(i+way)%2?'Her er avstanden mellom ringene omtrent som vanlig. Se etter et sted der den er annerledes.':run.at?'Her kommer bølgene tett. Det gir en lys tone.':'Her er det langt mellom bølgene. Det gir en mørk tone.',false);stage.wake();return;}
      right=i;wrong=-1;busy=true;
      run.reach(run.at===0?'Ambulansen kjører mot denne personen. Bølgene kommer tett, og tonen er lys.':run.at===1?'Ambulansen kjører fra denne personen. Det er langt mellom bølgene, og tonen er mørk.':'Ringene ligger tettest foran ambulansen.');
      later=setTimeout(()=>{if (!card.isConnected) return;busy=run.done;if (run.done) return;right=-1;if (run.at===2) {way=(way+1+2*Math.floor(Math.random()*2))%4;layer.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-label','Mot '+names[k]));}describe();stage.wake();},1700);
      stage.wake();
    }
    layer.addEventListener('click',event=>{const b=event.target.closest('[data-spot]');if (b) choose(Number(b.dataset.spot));});
    const describe=()=>stage.describe(`En ambulanse i et veikryss sett ovenfra. Lydbølgene rundt den ligger tettest mot ${names[way]} og lengst fra hverandre mot ${names[(way+2)%4]}.`);
    const stage=scene(card,{
      resize(){place();},
      step(dt) {if (!stage.reduced) time+=dt;},
      draw(c,w,h) {
        const g=geometry(w,h),{cx,cy}=g,wide=Math.min(w,h)*.17,[dx,dy]=listeners[way],hidden=run.at===2&&!run.done;
        c.fillStyle='#26483a';c.fillRect(0,0,w,h);const random=seeded(3);for (let i=0;i<60;i++) {const x=random()*w,y=random()*h;c.fillStyle=random()>.5?'#2e5545':'#214033';c.beginPath();c.arc(x,y,8+random()*16,0,tau);c.fill();}
        c.fillStyle='#39424d';c.fillRect(0,cy-wide/2,w,wide);c.fillRect(cx-wide/2,0,wide,h);c.fillStyle='#e7e9ec';for (let x=8;x<w;x+=30) if (Math.abs(x+8-cx)>wide*.6) c.fillRect(x,cy-1.2,16,2.4);for (let y=8;y<h;y+=30) if (Math.abs(y+8-cy)>wide*.6) c.fillRect(cx-1.2,y,2.4,16);
        for (const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {const x=cx+a*(wide*.5+w*.13),y=cy+b*(wide*.5+h*.14),bw=w*.15,bh=h*.17;c.fillStyle='#0003';c.fillRect(x-bw/2+4,y-bh/2+5,bw,bh);c.fillStyle=a*b>0?'#8d6f5a':'#6f7f8d';c.fillRect(x-bw/2,y-bh/2,bw,bh);c.fillStyle='#ffffff14';c.fillRect(x-bw/2,y-bh/2,bw,bh/2);}
        // The ambulance is always in the middle, so each ring is centred where it was sent out.
        const waveSpeed=Math.max(w,h)*.15,carShare=.42,period=.62;
        c.save();c.lineWidth=3;for (let k=0;k<13;k++) {const age=(time%period)+k*period,r=age*waveSpeed,x=cx-dx*age*waveSpeed*carShare,y=cy-dy*age*waveSpeed*carShare;c.strokeStyle='#ffe08a';c.globalAlpha=clamp(1.15-r/(Math.max(w,h)*.8))*.95;c.beginPath();c.arc(x,y,Math.max(1,r),0,tau);c.stroke();}c.restore();
        if (!hidden) {c.save();c.translate(cx,cy);c.rotate(Math.atan2(dy,dx));const s=wide/42;c.scale(s,s);c.fillStyle='#0004';c.fillRect(-20,-9,42,22);c.fillStyle='#f4f6ee';c.beginPath();c.roundRect(-22,-11,44,22,4);c.fill();c.fillStyle='#ffd400';c.fillRect(-20,-11,34,3.4);c.fillRect(-20,7.6,34,3.4);c.fillStyle='#274254';c.beginPath();c.roundRect(10,-8.5,6,17,2);c.fill();c.fillStyle='#e53935';c.fillRect(-11,-1.7,10,3.4);c.fillRect(-7.7,-5,3.4,10);c.fillStyle=Math.sin(stage.time*9)>0?'#6db0ff':'#2f62c9';c.fillRect(3,-6,4,12);c.restore();}
        else {c.save();for (const [a,b,r,color] of [[-.5,.1,.42,'#aebac4'],[.5,.1,.42,'#aebac4'],[0,-.25,.52,'#c9d3da'],[0,.2,.5,'#b9c5ce']]) {c.fillStyle=color;c.beginPath();c.arc(cx+a*wide*.8,cy+b*wide*.8,r*wide,0,tau);c.fill();}c.restore();label(c,'?',cx,cy,{size:wide*.5,color:'#26343e',halo:false,weight:800});}
        for (let i=0;i<4;i++) {
          const [x,y]=spot(i,g),color=['#d9634c','#3f8fd8','#e0a02d','#9a6bd1'][i];
          c.fillStyle=i===right?'#35c57f':i===wrong?'#e5604d':'#0d1a24d9';c.strokeStyle=i===right?'#c8ffe0':i===wrong?'#ffd0c6':'#ffffffb0';c.lineWidth=2.4;c.beginPath();c.arc(x,y,24,0,tau);c.fill();c.stroke();
          if (run.at===2) {const [a,b]=listeners[i];c.save();c.translate(x,y);c.rotate(Math.atan2(b,a));c.strokeStyle='#fff';c.lineWidth=4;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-10,0);c.lineTo(10,0);c.moveTo(2,-8);c.lineTo(10,0);c.lineTo(2,8);c.stroke();c.restore();}
          else {c.fillStyle=color;c.beginPath();c.ellipse(x,y+9.5,12.5,8,0,Math.PI,tau);c.fill();c.fillStyle='#e8b48c';c.beginPath();c.arc(x,y-6,7.2,0,tau);c.fill();c.fillStyle='#4a3324';c.beginPath();c.arc(x,y-7.6,7.4,Math.PI,tau);c.fill();}
        }
      }
    });
    describe();
    return ()=>{clearTimeout(later);stage.dispose();layer.remove();};
  },
  answer:'<p>Hver ring er en bølgetopp. Ambulansen flytter seg etter hver ring den sender ut. Derfor ligger ringene tett foran og langt fra hverandre bak.</p><p>Tette bølger gir høy frekvens og lys tone. De som står på siden, hører omtrent den samme tonen som sjåføren.</p>'
};

// ---------- All the phenomena ----------
const sortAll={
  id:'wf-fenomener',type:'reaction',level:'Bruk',
  prompt:'Hvilket bølgefenomen er det?',
  reaction:placeHtml({
    chips:[['reflect','Refleksjon'],['refract','Brytning'],['bend','Bøyning'],['meet','Interferens'],['resonance','Resonans'],['doppler','Dopplereffekt']].map(([id,text])=>chip(id,text)),
    board:`<ol class="pl-slots ph-slots">${[['reflect','Du roper mot en fjellvegg og hører ekko.'],['refract','Et sugerør ser knekt ut i et glass vann.'],['bend','Du hører musikk rundt hjørnet før du ser korpset.'],['meet','To høyttalere spiller den samme tonen. Noen steder er det nesten stille.'],['resonance','En rute i bussen begynner å dirre når motoren går i en bestemt fart.'],['doppler','Tonen fra en bil synker idet den suser forbi.']].map(([id,text])=>slot(id,text,text)).join('')}</ol>`
  }),
  mountFigure:(card,api)=>mountPlace(card,{reflect:'reflect',refract:'refract',bend:'bend',meet:'meet',resonance:'resonance',doppler:'doppler'},api),
  answer:'<ul><li><strong>Refleksjon:</strong> Bølgen kastes tilbake.</li><li><strong>Brytning:</strong> Bølgen skifter retning når farten endrer seg.</li><li><strong>Bøyning:</strong> Bølgen sprer seg rundt kanter og gjennom åpninger.</li><li><strong>Interferens:</strong> To bølger legges sammen.</li><li><strong>Resonans:</strong> Noe dyttes i sin egen rytme.</li><li><strong>Dopplereffekt:</strong> Frekvensen endrer seg fordi noe er i fart.</li></ul>'
};

export const soundTasks=[swing,wineGlass,listen,rings,sortAll];
