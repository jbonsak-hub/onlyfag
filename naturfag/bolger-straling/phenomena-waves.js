// Exercises about waves that spread through openings and waves that meet.
import {backdrop,glow,label,clamp,lerp,smooth,seeded} from './nucleon-engine.js?v=20261230-at1';
import {drawPerson,drawIcon} from './figures.js?v=20261230-at1';
import {tau,workHtml,range,buttons,goalRunner,scene,inputs,numberText,WaveField,openingField,strength,colorScale,tones,glide} from './phenomena-kit.js?v=20261230-at1';

const sea=colorScale([[0,'#0b3f63'],[.32,'#125f86'],[.5,'#1c7fa3'],[.68,'#3aa6bd'],[.86,'#a5e2e4'],[1,'#ffffff']]);
const air=colorScale([[0,'#4f7dff'],[.3,'#4f7dff66'],[.5,'#4f7dff00'],[.5001,'#ffb45a00'],[.7,'#ffb45a66'],[1,'#ffb45a']]);
const stone=(c,x,y,w,h,seed)=>{
  const random=seeded(seed);c.fillStyle='#3c4a4e';c.fillRect(x,y,w,h);
  for (let py=y+3;py<y+h-2;py+=7) for (let px=x+3;px<x+w-1;px+=8) {const r=3.4+random()*2.6;c.fillStyle=['#8d979a','#727e82','#a4adae','#5f6b6f'][Math.floor(random()*4)];c.beginPath();c.ellipse(px+random()*4,Math.min(y+h-3,py+random()*3),r,r*.8,random()*3,0,tau);c.fill();}
};

// ---------- The harbour ----------
const harbour={
  id:'wf-havn',type:'reaction',level:'Start',
  prompt:'Bølgene kommer inn fra havet til venstre. Moloen har en åpning. Du ser havna ovenfra.',
  reaction:workHtml({
    goals:['Dra båten til et sted i havna der den ligger rolig.','Nå kommer det lengre bølger. Hva skjer med båten?','Endre åpningen og bølgelengden så bølgene sprer seg i hele havna.'],
    controls:range('gap','Åpning i moloen',{min:20,max:130,value:90})+range('length','Bølgelengde',{min:20,max:90,value:20})
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),water=new WaveField(190);
    // The harbour is 400 wide and 250 high. The mole stands at 118.
    const mole=118,middle=112;
    let boat=[262,112],gap=90,length=20,goal=20,drag=false,moved=false,held=0,phase=0,dirty=true,power=1,wait=0,size='';
    const knobs=inputs(card,(name,value)=>{if (name==='gap') gap=value;else goal=value;dirty=true;stage.wake();}),panel=card.querySelector('.ph-controls');panel.hidden=true;
    const map=(w,h)=>({s:Math.max(w/400,h/250),x:Math.min(0,(w-400*Math.max(w/400,h/250))/2),y:(h-250*Math.max(w/400,h/250))/2});
    let field;const source=()=>openingField(mole,middle-gap/2,middle+gap/2,length);
    // The boat covers several points, so its motion is an average over them.
    const local=(x,y)=>{let sum=0;for (const a of [-10,0,10]) for (const b of [-10,0,10]) sum+=strength(field(x+a,y+b))**2;return Math.sqrt(sum/9);},calm=.26;
    const sail=(x,y)=>{boat=[clamp(x,205,350),clamp(y,22,228)];moved=true;held=0;};
    const stage=scene(card,{
      down(x,y) {if (!this.grabs(x,y)) return false;drag=true;this.move(x,y);},
      move(x,y) {const m=map(stage.width,stage.height),px=(x-m.x)/m.s,py=(y-m.y)/m.s;sail(px,py);},
      nudge(dx,dy) {if (run.at===0) sail(boat[0]+dx*7,boat[1]+dy*7);},
      up() {drag=false;},grabs(x,y) {const m=map(stage.width,stage.height);return run.at===0&&Math.hypot((x-m.x)/m.s-boat[0],(y-m.y)/m.s-boat[1])<30;},
      hover(x,y) {return this.grabs(x,y)?'grab':'';},
      step(dt) {
        if (Math.abs(goal-length)>.2) {length+=(goal-length)*Math.min(1,dt*(stage.reduced?99:2.6));dirty=true;}
        // Long waves roll slower than short ones, like at sea.
        if (!stage.reduced) phase+=dt*tau*.62*Math.sqrt(20/length)*1.5;
        if (!field) return;
        power+=(local(...boat)-power)*Math.min(1,dt*6);
        if (run.at===0&&moved&&!drag) {
          held=local(...boat)<calm?held+dt:0;
          if (held>.8) {
            run.reach('Moloen skjermer båten. Korte bølger fortsetter nesten rett fram gjennom en bred åpning.');held=0;
            wait=setTimeout(()=>{if (!card.isConnected) return;run.choose(['Den ligger like rolig','Den begynner å gynge'],1,longer,'De korte bølgene gikk rett fram. Gjør lange bølger det samme? Prøv det andre svaret og se.');},700);
          } else if (!held) run.say('Her gynger båten. Prøv et annet sted.');
        }
        if (run.at===2&&!run.done) {
          held=Math.abs(goal-length)<.5&&gap/length<=.7?held+dt:0;
          if (held>.7) run.reach('Når åpningen er mindre enn bølgelengden, sprer bølgene seg som en halvsirkel. Dette kalles bøyning.');
        }
      },
      draw(c,w,h) {
        const m=map(w,h),{s}=m;
        if (dirty||size!==w+'/'+h) {
          size=w+'/'+h;dirty=false;field=source();const k=tau/length;
          water.solve(w,h,(px,py)=>{const x=(px-m.x)/s,y=(py-m.y)/s;if (x<mole) {const p=k*(x-mole);return [Math.cos(p)*.95,Math.sin(p)*.95];}const v=field(x,y);return [v[0]*.95,v[1]*.95];});
        }
        c.fillStyle='#1c7fa3';c.fillRect(0,0,w,h);water.paint(c,w,h,phase,sea);
        c.save();c.translate(m.x,m.y);c.scale(s,s);
        // Land with a quay and houses.
        c.fillStyle='#d9c79a';c.beginPath();c.moveTo(410,-10);for (let y=-10;y<=260;y+=5) c.lineTo(384-18*Math.sin(y*.021+.6)-Math.max(0,y-190)*.5,y);c.lineTo(410,260);c.fill();
        c.fillStyle='#6f9c62';c.beginPath();c.moveTo(410,-10);for (let y=-10;y<=260;y+=5) c.lineTo(391-18*Math.sin(y*.021+.6)-Math.max(0,y-190)*.5,y);c.lineTo(410,260);c.fill();
        c.fillStyle='#a57d52';c.fillRect(349,60,34,7);c.fillRect(349,150,34,7);c.fillStyle='#8a6642';for (let x=351;x<382;x+=5) {c.fillRect(x,60,1,7);c.fillRect(x,150,1,7);}
        for (const [y,color] of [[82,'#b8483c'],[104,'#e8e2d0'],[126,'#c9963c'],[176,'#b8483c']]) {c.fillStyle='#0003';c.fillRect(383,y+2,18,15);c.fillStyle=color;c.fillRect(381,y,20,15);c.fillStyle='#00000026';c.fillRect(381,y+7.5,20,7.5);}
        stone(c,mole-7,-6,14,middle-gap/2+6,3);stone(c,mole-7,middle+gap/2,14,260-middle-gap/2,9);
        // Skerries close to the mole keep the boat away from there.
        for (const [x,y,r] of [[158,20,9],[172,33,6],[151,40,5],[160,212,8],[176,226,10],[150,196,5]]) {c.fillStyle='#e6f6f4aa';c.beginPath();c.ellipse(x,y,r*1.55+Math.sin(phase+x)*.8,r*1.2,0,0,tau);c.fill();c.fillStyle='#6b6a63';c.beginPath();c.ellipse(x,y,r*1.15,r*.85,.3,0,tau);c.fill();c.fillStyle='#8f8d83';c.beginPath();c.ellipse(x-r*.2,y-r*.2,r*.7,r*.45,.3,0,tau);c.fill();}
        for (const [y,color] of [[middle-gap/2-6,'#e5484d'],[middle+gap/2+6,'#36b37e']]) {c.fillStyle='#fff';c.beginPath();c.arc(mole,y,5,0,tau);c.fill();c.fillStyle=color;c.beginPath();c.arc(mole,y,3.3,0,tau);c.fill();}
        // The boat rolls with the water under it.
        const v=field?field(...boat):[0,0],lift=v[0]*Math.cos(phase)+v[1]*Math.sin(phase),side=v[0]*Math.cos(phase+1.5)+v[1]*Math.sin(phase+1.5);
        c.save();c.translate(...boat);c.rotate(-.5+side*.2);c.scale(1+lift*.13,1+lift*.13);
        c.fillStyle='#00304844';c.beginPath();c.ellipse(3+lift*2,4+lift*3,17,7.5,0,0,tau);c.fill();
        c.fillStyle='#fff';c.beginPath();c.moveTo(19,0);c.quadraticCurveTo(8,-8.5,-14,-6.5);c.lineTo(-14,6.5);c.quadraticCurveTo(8,8.5,19,0);c.fill();
        c.fillStyle='#b97c43';c.beginPath();c.moveTo(14,0);c.quadraticCurveTo(6,-5.6,-11,-4.4);c.lineTo(-11,4.4);c.quadraticCurveTo(6,5.6,14,0);c.fill();c.fillStyle='#e9f1f3';c.beginPath();c.roundRect(-6,-3.7,10,7.4,2);c.fill();c.fillStyle='#29566b';c.fillRect(2.4,-3,1.8,6);c.restore();
        if (run.at===0&&!moved) {const u=stage.reduced?.4:(stage.time*.7)%1;c.strokeStyle='#fff';c.globalAlpha=1-u;c.lineWidth=1.6;c.beginPath();c.arc(...boat,20+u*12,0,tau);c.stroke();}
        c.restore();
        const [bx,by]=[m.x+boat[0]*s,m.y+boat[1]*s],swell=Math.max(5,Math.round(power*50/5)*5);
        label(c,run.at===0&&power<calm?'nesten rolig':`gynger ${swell} cm`,bx,by+(boat[1]<48?26:-25)*s,{size:14});
        label(c,'havet',14,18,{size:14,align:'left'});
      }
    });
    function longer() {goal=80;knobs.length.value=80;run.reach('De lange bølgene bøyer rundt kanten av moloen og når båten.');setTimeout(()=>{if (card.isConnected) panel.hidden=false;},stage.reduced?0:1500);stage.wake();}
    stage.describe('En havn sett ovenfra. Bølger går gjennom en åpning i moloen. En båt ligger midt i bølgene.');
    return ()=>{clearTimeout(wait);stage.dispose();};
  },
  answer:'<p>Bølger bøyer av når de går gjennom en åpning eller forbi en kant. Det kalles <strong>bøyning</strong> eller diffraksjon.</p><p>Bøyningen er tydelig når åpningen er omtrent like stor som bølgelengden, eller mindre. Er åpningen mye større, går bølgene nesten rett fram.</p>'
};

// ---------- Round the corner ----------
const doorway={
  id:'wf-dor',type:'reaction',level:'Bruk',
  prompt:'Noen snakker ute i gangen, og døra er åpen. Du ser rommet ovenfra.',
  reaction:workHtml({
    goals:['Dra deg selv til et sted der du både hører og ser den som snakker.','Finn et sted der du hører stemmen, men ikke ser den som snakker.','Hvorfor kommer lyden rundt dørkarmen, men ikke lyset?']
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),sound=new WaveField(170);
    // Centimetres / 2. The wall stands at x = 130 and the door is 90 cm wide.
    const wall=130,door=[92,137],speaker=[62,114],length=50;
    let you=[330,222],drag=false,moved=false,held=0,phase=0,size='';
    const fieldAt=openingField(wall,...door,length),map=(w,h)=>{const s=Math.min(w/400,h/250);return {s,x:(w-400*s)/2,y:(h-250*s)/2};};
    const sees=(x,y)=>{if (x<=wall) return true;const t=(wall-speaker[0])/(x-speaker[0]),cross=speaker[1]+(y-speaker[1])*t;return cross>door[0]+1&&cross<door[1]-1;},walk=(x,y)=>{you=[clamp(x,wall+20,382),clamp(y,20,230)];moved=true;held=0;};
    const stage=scene(card,{
      down(x,y) {if (!this.grabs(x,y)) return false;drag=true;this.move(x,y);},
      move(x,y) {const m=map(stage.width,stage.height);walk((x-m.x)/m.s,(y-m.y)/m.s);},
      nudge(dx,dy) {if (!run.done) walk(you[0]+dx*7,you[1]+dy*7);},
      up() {drag=false;},grabs(x,y) {const m=map(stage.width,stage.height);return !run.done&&Math.hypot((x-m.x)/m.s-you[0],(y-m.y)/m.s-you[1])<34;},hover(x,y) {return this.grabs(x,y)?'grab':'';},
      step(dt) {
        if (!stage.reduced) phase+=dt*tau*.9;
        if (!moved||drag||run.at>1) return;
        held=sees(...you)===(run.at===0)?held+dt:0;
        if (held>.6) {
          held=0;moved=false;
          run.reach(run.at?'Du hører stemmen selv om veggen skjuler den som snakker.':'Her går både lyset og lyden rett til deg.');
          if (run.at===2) setTimeout(()=>{if (card.isConnected) run.choose(['Lyd er sterkere enn lys','Lyden har lang bølgelengde, omtrent som døråpningen','Lyd går saktere enn lys'],1,()=>run.reach('Lyden har en bølgelengde på omtrent en meter. Bølgelengden til lys er under en tusendels millimeter.'),i=>i?'Farten bestemmer hvor raskt bølgen kommer fram, ikke hvor mye den bøyer.':'Et veldig sterkt lys ville heller ikke gått rundt hjørnet. Tenk på bølgelengden.');},500);
        } else if (held===0) run.say(run.at?'Her ser du den som snakker.':'Her står veggen i veien for lyset.');
      },
      draw(c,w,h) {
        const m=map(w,h),{s}=m;
        c.fillStyle='#0e202b';c.fillRect(0,0,w,h);
        c.save();c.translate(m.x,m.y);c.scale(s,s);
        const X0=-m.x/s,X1=(w-m.x)/s,Y0=-m.y/s,Y1=(h-m.y)/s;
        c.fillStyle='#4a3b2e';c.fillRect(wall,Y0,X1-wall,Y1-Y0);c.strokeStyle='#5a4937';c.lineWidth=1;for (let y=Math.floor(Y0/12)*12;y<Y1;y+=12) {c.beginPath();c.moveTo(wall,y);c.lineTo(X1,y);c.stroke();}
        c.fillStyle='#33414a';c.fillRect(X0,Y0,wall-X0,Y1-Y0);
        c.fillStyle='#6d5a7a';c.beginPath();c.roundRect(205,78,92,72,8);c.fill();c.fillStyle='#7d6a8b';c.beginPath();c.roundRect(211,84,80,60,6);c.fill();
        c.fillStyle='#3f6f79';c.beginPath();c.roundRect(222,10,76,26,7);c.fill();c.fillStyle='#4f8791';c.beginPath();c.roundRect(228,17,31,17,4);c.roundRect(262,17,31,17,4);c.fill();
        // Light goes straight through the door.
        c.save();const g=c.createRadialGradient(...speaker,10,...speaker,330);g.addColorStop(0,'#ffe9a866');g.addColorStop(1,'#ffe9a81c');c.fillStyle=g;c.beginPath();c.moveTo(...speaker);const far=420;for (const y of door) c.lineTo(speaker[0]+far,speaker[1]+(y-speaker[1])*far/(wall-speaker[0]));c.fill();c.fillStyle='#ffe9a822';c.fillRect(X0,Y0,wall-X0,Y1-Y0);c.restore();
        c.restore();
        if (size!==w+'/'+h) {
          size=w+'/'+h;const k=tau/length,d=Math.hypot(wall-speaker[0],door[0]/2+door[1]/2-speaker[1]);
          sound.solve(w,h,(px,py)=>{const x=(px-m.x)/s,y=(py-m.y)/s;if (x<wall) {const r=Math.hypot(x-speaker[0],y-speaker[1]),a=Math.min(1,3.4/Math.sqrt(Math.max(r,12)))*1.1;return [a*Math.cos(k*(r-d)),a*Math.sin(k*(r-d))];}const v=fieldAt(x,y),f=1.15*Math.max(.55,1-(x-wall)/700);return [v[0]*f,v[1]*f];});
        }
        c.save();c.globalAlpha=.62;sound.paint(c,w,h,phase,air);c.restore();
        c.save();c.translate(m.x,m.y);c.scale(s,s);
        c.fillStyle='#dfe6e8';c.fillRect(wall-3.5,Y0,7,door[0]-Y0);c.fillRect(wall-3.5,door[1],7,Y1-door[1]);
        c.strokeStyle='#c79a63';c.lineWidth=4.4;c.lineCap='round';c.beginPath();c.moveTo(wall-3,door[1]);c.lineTo(wall-41,door[1]+15);c.stroke();
        fromAbove(c,...speaker,0,'#d9634c','#5a3a26');
        const angle=Math.atan2(speaker[1]-you[1],speaker[0]-you[0]),clear=sees(...you);
        fromAbove(c,...you,angle,'#3f8fd8','#2f2a26');
        if (!moved&&run.at<2) {const u=stage.reduced?.4:(stage.time*.7)%1;c.strokeStyle='#fff';c.globalAlpha=1-u;c.lineWidth=1.6;c.beginPath();c.arc(...you,20+u*12,0,tau);c.stroke();c.globalAlpha=1;}
        c.restore();
        const [yx,yy]=[m.x+you[0]*s,m.y+you[1]*s];label(c,clear?'hører og ser':'hører',yx,yy+(you[1]>205?-29:30)*s,{size:14.5});
        label(c,'gangen',m.x+12,m.y+18,{size:13.5,align:'left'});
      }
    });
    stage.describe('Et rom og en gang sett ovenfra. Lyset fra gangen går rett gjennom døråpningen. Lydbølgene sprer seg i hele rommet.');
    return ()=>stage.dispose();
  },
  answer:'<p>En stemme har bølgelengder fra noen centimeter til et par meter. Det er omtrent som døråpningen, og da bøyer lyden rundt kanten.</p><p>Lys har så kort bølgelengde at døråpningen er enorm i forhold. Lyset går derfor nesten rett fram, og du får en skygge.</p>'
};
function fromAbove(c,x,y,angle,shirt,hair) {
  c.save();c.translate(x,y);c.rotate(angle);
  c.fillStyle='#0004';c.beginPath();c.ellipse(1.5,2.5,9,17,0,0,tau);c.fill();
  c.fillStyle=shirt;c.beginPath();c.ellipse(0,0,8,16.5,0,0,tau);c.fill();
  c.fillStyle='#e8b48c';c.beginPath();c.arc(3,0,8,0,tau);c.fill();c.beginPath();c.ellipse(11,0,2.6,2,0,0,tau);c.fill();c.fillStyle=hair;c.beginPath();c.arc(.6,0,8.4,.9,tau-.9);c.fill();c.restore();
}

// ---------- Make silence ----------
const noiseGoals=[{noise:1,loud:true},{noise:1},{noise:.55}];
export const together=(a,b,degrees)=>Math.sqrt(Math.max(0,a*a+b*b+2*a*b*Math.cos(degrees*Math.PI/180)));
const silence={
  id:'wf-stille',type:'reaction',level:'Bruk',
  prompt:'Still inn lyden fra hodetelefonene, så den møter støyen ved øret.',
  reaction:workHtml({
    goals:['Lag så sterk lyd som mulig ved øret.','Lag stillhet ved øret.','Støyen er blitt svakere. Lag stillhet igjen.'],
    controls:range('turn','Forskyv bølgen',{min:0,max:360,step:3,value:75})+range('level','Styrke',{min:0,max:100,step:1,value:45})+'<button type="button" class="ph-sound" data-sound></button>'
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3);let turn=75,level=.45,noise=1,held=0,phase=0,shown=0;
    const canvas=card.querySelector('canvas');
    inputs(card,(name,value)=>{if (name==='turn') turn=value;else level=value/100;held=0;audio.refresh();stage.wake();});
    const hz=196,audio=tones(card.querySelector('[data-sound]'),canvas,context=>{
      // One tone through two paths. The delay turns the second copy.
      const master=context.createGain();master.gain.value=.11;master.connect(context.destination);
      const tone=context.createOscillator();tone.frequency.value=hz;const noiseGain=context.createGain(),own=context.createGain(),delay=context.createDelay(.1);noiseGain.gain.value=own.gain.value=0;
      tone.connect(noiseGain).connect(master);tone.connect(delay).connect(own).connect(master);tone.start();
      return {noiseGain,own,delay};
    });
    audio.update=({noiseGain,own,delay},context)=>{glide(noiseGain.gain,noise,context);glide(own.gain,level,context);glide(delay.delayTime,turn/360/hz,context);};
    const stage=scene(card,{
      step(dt) {
        const sum=together(noise,level,turn);shown+=(sum-shown)*Math.min(1,dt*(stage.reduced?99:9));if (!stage.reduced) phase+=dt*tau*.42;
        if (run.done) return;
        const goal=noiseGoals[run.at],ok=goal.loud?sum>1.9:sum<.14;held=ok?held+dt:0;
        if (held>.55) {
          held=0;
          run.reach(['De to bølgene svinger i takt. Utslagene legges sammen, og lyden blir dobbelt så høy bølge.','Når den ene bølgen er på topp, er den andre i bunn. De slukker hverandre.','Bølgene må også være like høye. Ellers blir det litt støy igjen.'][run.at].replace('lyden blir dobbelt så høy bølge','bølgen blir dobbelt så høy'));
          if (run.at===2) setTimeout(()=>{noise=.55;audio.refresh();stage.wake();},1300);
        }
      },
      draw(c,w,h) {
        backdrop(c,w,h);
        const left=w*.045,right=w*.73,rows=[h*.17,h*.44,h*.78],A=h*.088,k=tau/((right-left)/3.2),shift=turn*Math.PI/180;
        const wave=(y,at,color,size)=>{c.save();c.lineJoin='round';c.strokeStyle='#ffffff1f';c.lineWidth=1;c.beginPath();c.moveTo(left,y);c.lineTo(right,y);c.stroke();for (const [lw,a] of [[size*3,.16],[size,1]]) {c.strokeStyle=color;c.globalAlpha=a;c.lineWidth=lw;c.beginPath();for (let x=left;x<=right;x+=2) c[x===left?'moveTo':'lineTo'](x,y-at(x));c.stroke();}c.restore();};
        const a=x=>noise*A*Math.sin(k*(x-right)-phase),b=x=>level*A*Math.sin(k*(x-right)-phase+shift);
        wave(rows[0],a,'#ff9a6b',3);wave(rows[1],b,'#6fb8ff',3);
        // The gauge line shows that the heights are added, point by point.
        const gx=left+(right-left)*.5;c.save();c.setLineDash([3,6]);c.strokeStyle='#ffffff4d';c.lineWidth=1.3;c.beginPath();c.moveTo(gx,rows[0]-A-10);c.lineTo(gx,rows[2]+A*2+6);c.stroke();c.restore();
        wave(rows[2],x=>a(x)+b(x),'#9cf0c2',4);
        for (const [y,v,color] of [[rows[0],a(gx),'#ff9a6b'],[rows[1],b(gx),'#6fb8ff'],[rows[2],a(gx)+b(gx),'#9cf0c2']]) {c.fillStyle=color;c.beginPath();c.arc(gx,y-v,5.5,0,tau);c.fill();}
        const size=h<330?12.5:14;label(c,'støy',left,rows[0]-A-13,{size,align:'left',color:'#ffc4a6'});label(c,'lyd fra hodetelefonene',left,rows[1]-A-13,{size,align:'left',color:'#b7dbff'});label(c,'det øret hører',left,rows[2]-A*2-9,{size,align:'left',color:'#c6f7dc'});
        // Head with headphones and a level meter.
        const hx=w*.87,hy=h*.44,r=Math.min(w*.078,h*.16);for (let i=0;i<3;i++) {c.strokeStyle='#ffd27a';c.globalAlpha=clamp(shown-i*.55)*.9;c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(hx-r*1.1,hy+r*.05,r*(.45+i*.32),Math.PI*.72,Math.PI*1.28);c.stroke();}c.globalAlpha=1;
        c.fillStyle='#e8b48c';c.beginPath();c.roundRect(hx-r*.35,hy+r*.6,r*.7,r*.75,r*.2);c.fill();c.beginPath();c.ellipse(hx,hy,r*.82,r,0,0,tau);c.fill();c.fillStyle='#5a3a26';c.beginPath();c.ellipse(hx,hy-r*.28,r*.88,r*.84,0,Math.PI,tau);c.fill();
        c.fillStyle='#3b2a20';const calm=shown<.3;for (const e of [-1,1]) {c.beginPath();if (calm) {c.lineWidth=2.2;c.strokeStyle='#3b2a20';c.arc(hx+e*r*.3,hy+r*.02,r*.12,0,Math.PI);c.stroke();} else {c.arc(hx+e*r*.3,hy+r*.04,r*.075,0,tau);c.fill();}}
        c.strokeStyle='#3b2a20';c.lineWidth=2.4;c.beginPath();if (shown>1.4) {c.fillStyle='#7c3b33';c.ellipse(hx,hy+r*.48,r*.15,r*.18,0,0,tau);c.fill();} else {c.arc(hx,hy+r*.3,r*.26,Math.PI*.2,Math.PI*.8);c.stroke();}
        c.strokeStyle='#dbe8ee';c.lineWidth=r*.16;c.beginPath();c.arc(hx,hy-r*.05,r*1.02,Math.PI*1.08,Math.PI*1.92);c.stroke();c.fillStyle='#4a90d9';for (const e of [-1,1]) {c.beginPath();c.roundRect(hx+e*r*.98-r*.17,hy-r*.28,r*.34,r*.62,r*.14);c.fill();}
        const mw=w*.17,mx=hx-mw/2,my=h*.86;c.fillStyle='#ffffff1c';c.beginPath();c.roundRect(mx,my,mw,10,5);c.fill();c.fillStyle=shown<.3?'#7dffb0':shown>1.4?'#ff8f6b':'#ffd27a';c.beginPath();c.roundRect(mx,my,Math.max(6,mw*clamp(shown/2)),10,5);c.fill();label(c,'lydstyrke',hx,my-14,{size:size-1,color:'#c7dae2'});
      }
    });
    stage.describe('Tre bølger under hverandre: støyen, lyden fra hodetelefonene og summen av dem. Til høyre er en person med hodetelefoner.');
    return ()=>{audio.dispose();stage.dispose();};
  },
  answer:'<p>Når to bølger møtes, legges utslagene sammen. Det kalles <strong>interferens</strong>.</p><ul><li>I takt: Bølgene forsterker hverandre.</li><li>I utakt og like høye: Bølgene slukker hverandre.</li></ul><p>Hodetelefonene har en mikrofon som hører støyen, og en liten datamaskin som lager den motsatte bølgen. Det virker best på jevn støy, som motorduren i et fly.</p>'
};

// ---------- Two loudspeakers ----------
const speakers={
  id:'wf-hoyttalere',type:'reaction',level:'Utfordring',
  prompt:'To høyttalere spiller den samme tonen i takt. Gå fram og tilbake langs den stiplede linja.',
  reaction:workHtml({
    goals:['Finn et sted der det er nesten stille.','Finn et sted der lyden er sterk, men ikke midt på linja.','På det stille stedet er du lenger unna den ene høyttaleren. Hvor mye lenger unna?'],
    controls:range('spot','Gå langs linja',{min:0,max:100,step:.5,value:50})
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),field=new WaveField(180);
    // Metres: the speakers stand 3 m apart and the line is 4 m away.
    const length=1.15,A=[1,1.35],B=[1,4.35],line=5.2;let y=2.85,drag=false,held=0,phase=0,size='',shown=0,moved=false;
    const knobs=inputs(card,(name,value)=>{y=.35+value/100*5;moved=true;held=0;stage.wake();});
    const map=(w,h)=>{const s=Math.min(w/9.2,h/5.7);return {s,x:(w-9.2*s)/2,y:(h-5.7*s)/2};};
    const at=(px,py)=>{let re=0,im=0;for (const p of [A,B]) {const r=Math.max(.16,Math.hypot(px-p[0],py-p[1])),a=1.1/Math.sqrt(1+r*.55);re+=a*Math.cos(tau*r/length);im+=a*Math.sin(tau*r/length);}return [re,im];};
    const parts=()=>[A,B].map(p=>Math.hypot(line-p[0],y-p[1])),loud=()=>Math.abs(Math.cos(Math.PI*(parts()[0]-parts()[1])/length));
    const stage=scene(card,{
      down(px,py) {if (!this.grabs(px,py)) return false;drag=true;this.move(px,py);},
      move(px,py) {const m=map(stage.width,stage.height);y=clamp((py-m.y)/m.s,.35,5.35);knobs.spot.value=(y-.35)/5*100;moved=true;held=0;},
      up() {drag=false;},grabs(px) {const m=map(stage.width,stage.height);return Math.abs((px-m.x)/m.s-line)<.75;},hover(px,py) {return this.grabs(px,py)?'ns-resize':'';},
      step(dt) {
        shown+=(loud()-shown)*Math.min(1,dt*(stage.reduced?99:9));if (!stage.reduced) phase+=dt*tau*.75;
        if (!moved||run.at>1) return;
        const ok=run.at===0?loud()<.17:loud()>.93&&Math.abs(y-2.85)>.6;held=ok&&!drag?held+dt:0;
        if (held>.6) {
          held=0;run.reach(run.at?'Bølgene kommer fram i takt igjen.':'Her kommer den ene bølgen med en topp når den andre har en bunn.');
          if (run.at===2) setTimeout(()=>{if (!card.isConnected) return;run.choose(['Like langt','En halv bølgelengde','En hel bølgelengde'],1,()=>run.reach('Med en halv bølgelengde i forskjell møter en topp alltid en bunn.'),i=>i?'Med en hel bølgelengde i forskjell kommer to topper fram samtidig.':'Midt på linja er du like langt fra begge. Var det stille der?');},600);
        }
      },
      draw(c,w,h) {
        const m=map(w,h),{s}=m,p=([a,b])=>[m.x+a*s,m.y+b*s];c.fillStyle='#0b1c28';c.fillRect(0,0,w,h);
        if (size!==w+'/'+h) {size=w+'/'+h;field.solve(w,h,(px,py)=>at((px-m.x)/s,(py-m.y)/s));}
        c.save();c.globalAlpha=.8;field.paint(c,w,h,phase,air);c.restore();
        const [lx]=p([line,0]);c.save();c.setLineDash([5,7]);c.strokeStyle='#ffffffb0';c.lineWidth=2;c.beginPath();c.moveTo(lx,p([0,.2])[1]);c.lineTo(lx,p([0,5.5])[1]);c.stroke();c.restore();
        const [d1,d2]=parts(),you=p([line,y]);
        // Each path is drawn as a wave, so the two can be compared where they meet.
        [[A,d1,'#ffe08a'],[B,d2,'#a5f0ff']].forEach(([from,d,color])=>{
          const [fx,fy]=p(from),a=Math.atan2(you[1]-fy,you[0]-fx),l=Math.hypot(you[0]-fx,you[1]-fy);
          c.save();c.translate(fx,fy);c.rotate(a);c.strokeStyle='#08151ecc';c.lineWidth=7;for (let k=0;k<2;k++) {c.beginPath();for (let x=0;x<=l;x+=2) c[x?'lineTo':'moveTo'](x,-Math.sin(tau*x/s/length-phase)*s*.17);c.stroke();c.strokeStyle=color;c.lineWidth=2.8;}c.restore();
          label(c,numberText(d/length,1)+(w<420?' bølger':' bølgelengder'),lerp(fx,you[0],w<420?.5:.4),lerp(fy,you[1],.4)+(from===A?-1:1)*s*.56,{size:13.5,color});
        });
        for (const q of [A,B]) {const [x,yy]=p(q),b=1+.05*Math.sin(phase);c.fillStyle='#d9e3e8';c.beginPath();c.roundRect(x-s*.55,yy-s*.42,s*.62,s*.84,s*.08);c.fill();c.fillStyle='#22343f';c.beginPath();c.ellipse(x-s*.02,yy,s*.13*b,s*.31*b,0,0,tau);c.fill();}
        c.save();c.translate(...you);c.scale(s/55,s/55);fromAbove(c,0,0,Math.PI,'#3f8fd8','#2f2a26');c.restore();
        // Level meter at the right edge.
        const mx=you[0]+s*.62;for (let i=0;i<6;i++) {const on=shown>(i+.55)/6;c.fillStyle=on?(i<2?'#7dffb0':i<4?'#ffd27a':'#ff8f6b'):'#ffffff26';c.beginPath();c.roundRect(mx+i*s*.19,you[1]-s*(.1+i*.055),s*.13,s*(.2+i*.11),2);c.fill();}
        label(c,shown<.17?'nesten stille':shown>.93?'sterk lyd':'middels',mx+s*.56,you[1]+s*.62,{size:13.5});
      }
    });
    stage.describe('To høyttalere sett ovenfra. Lydbølgene deres overlapper. En person kan gå langs en linje foran dem.');
    return ()=>stage.dispose();
  },
  answer:'<p>Er du like langt fra begge høyttalerne, kommer to topper fram samtidig, og lyden er sterk. Det samme skjer når forskjellen er en hel bølgelengde.</p><p>Er forskjellen en <strong>halv bølgelengde</strong>, møter en topp en bunn. Da slukker bølgene hverandre. I en konsertsal kan det være steder der enkelte toner nesten blir borte.</p>'
};

export const waveTasks=[harbour,doorway,silence,speakers];
