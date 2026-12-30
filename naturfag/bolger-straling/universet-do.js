// Exercises about stars and the universe where the learner changes something and sees what happens.
import {glow,label,clamp,lerp,smooth,easeOut,seeded} from './nucleon-engine.js?v=20261230-un1';
import {tau,workHtml,range,buttons,goalRunner,scene,inputs,numberText,tones,glide} from './phenomena-kit.js?v=20261230-un1';
import {drawStar,drawEarth,drawGalaxy,ball,mix,makeSky,paintSky} from './universet-start/star-kit.js?v=20261230-un1';
import {hue} from './atomer-start/atom-kit.js?v=20261230-un1';
import {rex,person,ship} from './universet-see.js?v=20261230-un1';

// ---------- An alien with a very good telescope ----------
const eras=[
  {id:'by',from:0,to:45,name:'en by med biler og lys'},{id:'rakett',from:45,to:75,name:'en rakett på vei til månen'},{id:'skog',from:75,to:850,name:'gårder og skog'},{id:'viking',from:850,to:1300,name:'vikingskip'},{id:'skog',from:1300,to:4300,name:'gårder og skog'},
  {id:'pyramide',from:4300,to:4800,name:'pyramider som bygges'},{id:'mammut',from:4800,to:4e5,name:'mammuter og is'},{id:'savanne',from:4e5,to:6.6e7,name:'dyr på gressletter'},{id:'dino',from:6.6e7,to:2.3e8,name:'dinosaurer'}
];
export const eraAt=y=>eras.find(e=>y>=e.from&&y<e.to)??eras.at(-1);
const farAt=u=>4*(2e8/4)**(u/1000);
function earthView(c,x,y,r,id,time) {
  c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();c.translate(x,y);const s=r/100,fill=(color,...q)=>{c.fillStyle=color;c.fillRect(...q);},skyFill=(a,b)=>{const g=c.createLinearGradient(0,-r,0,r*.5);g.addColorStop(0,a);g.addColorStop(1,b);fill(g,-r,-r,2*r,2*r);};c.scale(s,s);
  const hill=(color,h0,a,p)=>{c.fillStyle=color;c.beginPath();c.moveTo(-100,100);for (let i=-100;i<=100;i+=5) c.lineTo(i,h0-a*Math.sin(i*.03+p));c.lineTo(100,100);c.fill();},spruce=(tx,ty,k)=>{c.fillStyle='#2f5f42';for (let i=0;i<3;i++) {c.beginPath();c.moveTo(tx,ty-(44-i*11)*k);c.lineTo(tx+(9+i*4)*k,ty-(24-i*11)*k);c.lineTo(tx-(9+i*4)*k,ty-(24-i*11)*k);c.fill();}};
  if (id==='by') {skyFill('#0c1733','#40426e');for (const [bx,w,h] of [[-96,30,70],[-62,24,98],[-34,34,62],[4,26,112],[34,30,80],[68,34,56]]) {fill('#1b2338',bx,40-h,w,h+60);for (let i=0;i<w/8-1;i++) for (let k=0;k<h/12;k++) if ((i*5+k*3+bx)%4) fill('#ffd77a',bx+4+i*8,46-h+k*12,4,6);}fill('#20242e',-100,46,200,60);for (let i=0;i<4;i++) {const cx=((time*24+i*55)%230)-115;fill(i%2?'#d8534a':'#5fa6d8',cx,56+i%2*14,20,8);glow(c,cx+20,60+i%2*14,9,'#fff2b0',.9);}}
  else if (id==='rakett') {skyFill('#1a4a86','#a9d5ec');hill('#5a7d58',52,3,0);const up=(time*14)%130;ball(c,58,-58,13,'#fff','#b8bcc4');c.fillStyle='#ffb347';c.beginPath();c.moveTo(-11,30-up);c.lineTo(11,30-up);c.lineTo(0,74-up+Math.sin(time*30)*5);c.fill();glow(c,0,46-up,30,'#ffcf6a',.9);c.fillStyle='#f4f6f8';c.beginPath();c.moveTo(-9,30-up);c.lineTo(-9,-34-up);c.quadraticCurveTo(0,-66-up,9,-34-up);c.lineTo(9,30-up);c.fill();fill('#2b3340',-9,-8-up,18,6);fill('#2b3340',-9,14-up,18,6);c.fillStyle='#c33f36';for (const d of [-1,1]) {c.beginPath();c.moveTo(d*9,8-up);c.lineTo(d*20,32-up);c.lineTo(d*9,30-up);c.fill();}}
  else if (id==='skog') {skyFill('#8cc2df','#e4f1ea');hill('#8fb39a',14,12,1);hill('#6f9f6a',40,5,2);for (const [tx,k] of [[-78,1],[-58,.8],[62,1.1],[82,.8]]) spruce(tx,46,k);fill('#7a4a2c',-22,18,40,24);c.fillStyle='#5b6b45';c.beginPath();c.moveTo(-28,20);c.lineTo(-2,-2);c.lineTo(24,20);c.fill();fill('#3a2415',-8,26,11,16);}
  else if (id==='viking') {skyFill('#7fb4cf','#dbeceb');hill('#7d98a2',4,24,.6);ship(c,-6,48+Math.sin(time*1.6)*2,.95);fill('#2f6b86',-100,48,200,60);c.strokeStyle='#8fc1d3';c.lineWidth=2;for (let i=0;i<5;i++) {c.beginPath();c.moveTo(-80+i*36,62+i%2*12);c.lineTo(-62+i*36,62+i%2*12);c.stroke();}}
  else if (id==='pyramide') {skyFill('#e9b566','#fbe8bd');fill('#dcae62',-100,40,200,70);for (const [px,k] of [[40,.62],[-22,1]]) {c.fillStyle='#d79f4e';c.beginPath();c.moveTo(px-72*k,42);c.lineTo(px-18*k,-46*k);c.lineTo(px+18*k,-46*k);c.lineTo(px+72*k,42);c.fill();c.strokeStyle='#b07c37';c.lineWidth=1.4;for (let i=1;i<7;i++) {const yy=42-i*(42+46*k)/7,q=72*k-(54*k)*(i/7);c.beginPath();c.moveTo(px-q,yy);c.lineTo(px+q,yy);c.stroke();}}for (let i=0;i<4;i++) {const u=i*22+((time*4)%22);person(c,-86+u,64,.17,'#5a3517');}fill('#c08d47',-4,54,16,10);}
  else if (id==='mammut') {skyFill('#9fc4dc','#eef6fa');hill('#dbe9f2',10,16,.4);hill('#f4f9fc',44,4,2);for (const [mx,my,k,d] of [[-22,64,1,1],[56,50,.55,1]]) {c.save();c.translate(mx,my);c.scale(k*d,k);c.fillStyle='#6b4430';c.beginPath();c.ellipse(-4,-34,34,24,0,0,tau);c.ellipse(27,-46,17,19,0,0,tau);c.fill();for (const lx of [-28,-14,8,20]) c.fillRect(lx,-22,10,22);c.strokeStyle='#6b4430';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(38,-40);c.quadraticCurveTo(48,-22,42,-6+2*Math.sin(time*2));c.stroke();c.strokeStyle='#fff6e2';c.lineWidth=4;c.beginPath();c.moveTo(34,-32);c.quadraticCurveTo(46,-12,60,-30);c.stroke();c.fillStyle='#1c120c';c.beginPath();c.arc(32,-50,2,0,tau);c.fill();c.restore();}}
  else if (id==='savanne') {skyFill('#f0b45f','#fbe6b6');hill('#c9a14c',38,4,1);fill('#5b3f22',44,-14,6,54);c.fillStyle='#5f7d36';c.beginPath();c.ellipse(47,-20,36,12,0,0,tau);c.fill();for (const [ax,k] of [[-50,1],[-12,.8]]) {c.fillStyle=c.strokeStyle='#4a2f1b';c.beginPath();c.ellipse(ax,40,17*k,8*k,0,0,tau);c.fill();c.lineWidth=3*k;c.beginPath();for (const lx of [-12,-7,7,12]) {c.moveTo(ax+lx*k,42);c.lineTo(ax+lx*k,60);}c.stroke();c.lineWidth=6*k;c.beginPath();c.moveTo(ax+14*k,38);c.lineTo(ax+23*k,20);c.lineTo(ax+31*k,22);c.stroke();}}
  else {skyFill('#7fbf9a','#f3ecc0');hill('#7aa36b',20,16,2.2);c.fillStyle='#8a7a68';c.beginPath();c.moveTo(24,28);c.lineTo(60,-26);c.lineTo(72,-26);c.lineTo(104,28);c.fill();c.fillStyle='#d8d2ca88';c.beginPath();c.arc(66,-38,10,0,tau);c.arc(74,-52,14,0,tau);c.fill();hill('#5b8a4a',50,4,.3);rex(c,-14+Math.sin(time*.7)*6,72,.95,'#3f5a33');for (const fx of [-84,70,86]) {c.strokeStyle='#3c6b36';c.lineWidth=3;for (let i=-2;i<=2;i++) {c.beginPath();c.moveTo(fx,78);c.quadraticCurveTo(fx+i*5,54,fx+i*12,60);c.stroke();}}}
  c.restore();
}
const alien={
  id:'un-romvesen',type:'reaction',level:'Bruk',
  prompt:'Et romvesen ser på jorda i et superteleskop. Du bestemmer hvor langt unna det bor.',
  reaction:workHtml({goals:['La romvesenet se dinosaurer.','La det se vikinger.','Et annet romvesen bor 10 lysår unna og ser på deg i kveld. Hva ser det?'],controls:range('far','Avstand til jorda',{min:0,max:1000,value:60})}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),sky=makeSky(100,77),knob=inputs(card,(name,value)=>{u=value;held=0;knob.far.setAttribute('aria-valuetext',text());stage.wake();});let u=60,held=0;
    const text=()=>{const y=farAt(u);return (y>=9.95e5?numberText(y/1e6,y<9.95e6?1:0)+' millioner':numberText(y>=1000?Math.round(y/100)*100:y))+' lysår';};
    const stage=scene(card,{
      step(dt){const id=eraAt(farAt(u)).id,ok=run.at===0?id==='dino':run.at===1&&id==='viking';held=ok?held+dt:0;if (held>.9) {held=0;if (run.at===0) run.reach('Lyset som når fram nå, startet mens dinosaurene levde.');else {run.reach('Omtrent 1000 lysår unna ser de jorda slik den var i vikingtida.');run.choose(['Deg slik du er nå','Deg for 10 år siden','Deg om 10 år'],1,()=>{knob.far.closest('label').hidden=true;run.reach('Lyset fra deg bruker 10 år på veien.');},'Hvor lenge har lyset fra jorda vært på vei når det når fram?');}}},
      draw(c,w,h) {
        paintSky(c,w,h,sky,{top:'#0b0720',bottom:'#1d1140'});const time=stage.reduced?1:stage.time,s=Math.min(w/640,h/390),R=Math.min(h*.36,w*.3),vx=w*.66,vy=h*.43;
        // The planet of the alien, with the alien and its telescope.
        c.fillStyle='#5b3a86';c.beginPath();c.ellipse(w*.18,h*1.13,w*.42,h*.36,0,0,tau);c.fill();c.fillStyle='#6f4aa0';for (const [x,y,q] of [[.05,.9,16],[.3,.87,12],[.2,.95,22]]) {c.beginPath();c.ellipse(x*w,y*h,q*s,q*.45*s,0,0,tau);c.fill();}
        const ax=w*.12,ay=h*.79;c.save();c.translate(ax,ay);c.scale(s,s);c.fillStyle='#7fd36b';c.beginPath();c.ellipse(0,-34,19,31,0,0,tau);c.fill();c.fillRect(-13,-10,9,15);c.fillRect(4,-10,9,15);c.beginPath();c.ellipse(4,-76,27,22,0,0,tau);c.fill();c.strokeStyle='#7fd36b';c.lineWidth=4;c.lineCap='round';for (const d of [-1,1]) {c.beginPath();c.moveTo(4+d*10,-94);c.lineTo(4+d*17,-112+Math.sin(time*2+d)*2);c.stroke();c.beginPath();c.arc(4+d*17,-113+Math.sin(time*2+d)*2,5,0,tau);c.fill();}c.fillStyle='#fff';c.beginPath();c.ellipse(12,-79,11,12,0,0,tau);c.fill();c.fillStyle='#1b1030';c.beginPath();c.arc(15,-79,5.500,0,tau);c.fill();c.strokeStyle='#2f6b34';c.lineWidth=3;c.beginPath();c.arc(12,-66,8,.3,1.9);c.stroke();
        c.strokeStyle='#9aa8c4';c.lineWidth=5;c.beginPath();c.moveTo(60,-58);c.lineTo(46,6);c.moveTo(60,-58);c.lineTo(78,6);c.stroke();c.translate(58,-66);c.rotate(-.42);c.fillStyle='#d3dcec';c.beginPath();c.roundRect(-32,-9,72,18,5);c.fill();c.fillStyle='#8fa2c6';c.fillRect(36,-12,12,24);c.restore();
        const tx=ax+(58+44)*s,ty=ay-(66+20)*s;c.fillStyle='#bcd3ff1c';c.beginPath();c.moveTo(tx,ty);c.lineTo(vx-R*.5,vy-R*.87);c.lineTo(vx-R*.5,vy+R*.87);c.fill();
        const y=farAt(u),era=eraAt(y);c.fillStyle='#0a1220';c.beginPath();c.arc(vx,vy,R+9*s,0,tau);c.fill();earthView(c,vx,vy,R,era.id,time);c.strokeStyle='#cfdcf4';c.lineWidth=6*s;c.beginPath();c.arc(vx,vy,R+3*s,0,tau);c.stroke();
        label(c,text()+' unna',vx,h*.9,{size:clamp(21*s,16,23),weight:780,color:'#ffe89a'});
      }
    });
    stage.describe('Et grønt romvesen ser gjennom et teleskop. I teleskopet ser vi jorda slik den var da lyset startet.');knob.far.setAttribute('aria-valuetext',text());
    return ()=>stage.dispose();
  },
  answer:'<p>Et lysår er avstanden lyset går på ett år. Er noe 1000&nbsp;lysår unna, har lyset vært på vei i 1000&nbsp;år.</p><p>Slik er det for oss også. Når vi ser på en galakse som er 66&nbsp;millioner lysår unna, ser vi lys som startet da dinosaurene døde ut.</p>'
};

// ---------- What keeps a star from collapsing? ----------
const core={
  id:'un-kjerne',type:'reaction',level:'Bruk',
  prompt:'Tyngdekraften vil presse stjerna sammen. Fusjonen i kjernen gir et trykk som holder imot.',
  reaction:workHtml({goals:['Still inn fusjonen så stjerna får samme størrelse som den stiplede ringen.','Hva smelter sammen i kjernen?','Hydrogenet i kjernen tar slutt. Hva skjer med kjernen?'],controls:range('power','Fusjon i kjernen',{min:0,max:100,value:15})}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),sky=makeSky(80,33),need=48+Math.round(Math.random()*24),random=seeded(6),nuclei=Array.from({length:26},()=>[random()*tau,Math.sqrt(random()),random()*tau]);let power=15,size=.55,held=0,end=0,ending=false,flash=[];
    const knob=inputs(card,(name,value)=>{power=value;held=0;stage.wake();});
    const stage=scene(card,{
      step(dt) {
        const want=ending?1.32:clamp(1+(power-need)/90,.5,1.45);size+=(want-size)*Math.min(1,dt*(stage.reduced?99:1.7));if (ending) end=Math.min(1,end+dt*(stage.reduced?9:.55));
        flash=flash.filter(f=>(f[2]-=dt)>0);if (!ending&&Math.random()<dt*power*.13) flash.push([Math.random()*tau,Math.sqrt(Math.random())*.8,.45]);
        if (run.at===0) {held=Math.abs(size-1)<.035&&Math.abs(want-1)<.035?held+dt:0;if (held>1) {held=0;run.reach('Nå er trykket utover like sterkt som tyngdekraften innover.');knob.power.closest('label').hidden=true;run.choose(['Hydrogenkjerner blir til helium','Uran blir til bly','Hydrogen brenner med oksygen'],0,()=>{run.reach('Fusjon av hydrogen gir energien. Slik har sola lyst i 4,6 milliarder år.');run.choose(['Den blir presset sammen og varmere','Den vokser og blir kaldere','Ingenting'],0,()=>{ending=true;run.reach('Kjernen krymper og blir varmere. De ytre lagene sveller opp, og stjerna blir en rød kjempe.');stage.wake();},'Trykket fra fusjonen blir borte. Hva gjør tyngdekraften da?');},i=>i===1?'Uran er en tung kjerne. I stjerner er det de letteste kjernene som smelter sammen.':'Det er for varmt til vanlig forbrenning, og det er nesten ikke oksygen der.');}}
      },
      draw(c,w,h) {
        paintSky(c,w,h,sky);const cx=w*.5,cy=h*.5,R0=Math.min(h*.31,w*.27),R=R0*size,time=stage.reduced?0:stage.time,k=lerp(5800,3600,end);drawStar(c,cx,cy,R,k,{time,color:end?mix('#ffece0','#ff7a48',.75*end):undefined});
        // The star is cut open, so that the core can be seen.
        const r=R0*.42*(1-.36*end)*(ending?1:.85+.15*size),heatGlow=ending?.55+.4*end:clamp(power/90,.12,1);const g=c.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,mix('#7a2c10','#fff6c8',heatGlow));g.addColorStop(1,mix('#4a1a0c','#ff9d2e',heatGlow));c.fillStyle=g;c.beginPath();c.arc(cx,cy,r,0,tau);c.fill();c.strokeStyle='#7a2c10';c.lineWidth=2;c.stroke();
        c.save();c.beginPath();c.arc(cx,cy,r-1,0,tau);c.clip();nuclei.forEach(([a,d,p],i)=>{const x=cx+Math.cos(a+time*.4*(i%2?1:-1))*d*r*.85+Math.sin(time*5+p)*2,y=cy+Math.sin(a+time*.4*(i%2?1:-1))*d*r*.85,he=ending||i%5===0;for (const [dx,dy,n] of he?[[-3,-3,0],[3,-3,1],[-3,3,1],[3,3,0]]:[[0,0,0]]) ball(c,x+dx,y+dy,4.2,n?'#cbe7ff':'#ffd0ab',n?'#1f6fae':'#c4551b');});for (const [a,d,t] of flash) glow(c,cx+Math.cos(a)*d*r,cy+Math.sin(a)*d*r,r*.4,'#ffffff',t*2);c.restore();
        const arrow=(a,from,to,color,width)=>{const x1=cx+Math.cos(a)*from,y1=cy+Math.sin(a)*from,x2=cx+Math.cos(a)*to,y2=cy+Math.sin(a)*to,d=Math.atan2(y2-y1,x2-x1);c.strokeStyle='#0a1424aa';c.lineWidth=width+3;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.strokeStyle=c.fillStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.beginPath();c.moveTo(x2+Math.cos(d)*width*2.1,y2+Math.sin(d)*width*2.1);c.lineTo(x2+Math.cos(d+2.2)*width*1.8,y2+Math.sin(d+2.2)*width*1.8);c.lineTo(x2+Math.cos(d-2.2)*width*1.8,y2+Math.sin(d-2.2)*width*1.8);c.fill();};
        const out=ending?1-end:power/need;for (let i=0;i<6;i++) {const a=i/6*tau+.26;arrow(a,R+42,R+12,'#8fc6ff',6);if (out>.06) arrow(a+tau/12,r+5,r+5+(R-r)*.62*clamp(out,.2,1.4),'#e0530f',2.5+4*Math.min(1.6,out));}
        if (run.at===0) {c.setLineDash([8,8]);c.strokeStyle='#ffe89a';c.lineWidth=2.6;c.beginPath();c.arc(cx,cy,R0,0,tau);c.stroke();c.setLineDash([]);}
        label(c,'tyngdekraft',w*.03,h*.09,{size:15,align:'left',color:'#a9d3ff'});label(c,'trykk utover',w*.03,h*.09+22,{size:15,align:'left',color:'#ffa57c'});const kx=cx+R0*1.02,ky=cy+R0*1.18;c.strokeStyle='#ffffffb0';c.lineWidth=1.5;c.beginPath();c.moveTo(cx+r*.62,cy+r*.62);c.lineTo(kx-6,ky-9);c.stroke();label(c,'kjernen',kx+4,ky,{size:15,align:'left'});
      }
    });
    stage.describe('En stjerne som er skåret opp. Piler viser tyngdekraften innover og trykket utover. En stiplet ring viser riktig størrelse.');
    return ()=>stage.dispose();
  },
  answer:'<p>I kjernen til sola er det 15&nbsp;millioner grader. Der smelter hydrogenkjerner sammen til helium. Litt av massen blir til energi. Det kalles <strong>fusjon</strong>.</p><p>Trykket fra den varme gassen holder tyngdekraften i sjakk. Når hydrogenet i kjernen er brukt opp, vinner tyngdekraften, og kjernen krymper.</p>'
};

// ---------- A rubber band with galaxies ----------
const band={
  id:'un-utvid',type:'reaction',level:'Bruk',
  prompt:'En strikk viser hvordan universet utvider seg. Tre galakser er limt fast, og en lysbølge er tegnet på.',
  reaction:workHtml({goals:['Dra i hånda til strikken er dobbelt så lang.','Lysbølgen var 400 nm lang. Hvor lang er den nå?','Avstanden mellom galaksene har vokst. Blir jorda også større?'],controls:'<output class="un-read"></output>'}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),read=card.querySelector('.un-read');let a=1,held=0,grab=0;
    const x0=w=>w*.09,unit=w=>w*.36,hand=w=>x0(w)+unit(w)*a,tell=()=>{read.textContent=`${numberText(a,1)} ganger så lang`;};tell();
    const set=v=>{a=clamp(v,1,2.3);held=0;tell();stage.describe(`En strikk med tre galakser og en lysbølge. Strikken er ${numberText(a,1)} ganger så lang som ved start.`);stage.wake();};
    const stage=scene(card,{
      grabs:(x,y)=>Math.abs(x-hand(stage.width)-12)<52&&Math.abs(y-stage.height*.5)<70,hover(x,y){return this.grabs(x,y)?'grab':'';},down(x,y){if (!this.grabs(x,y)) return false;grab=x-hand(stage.width);},move(x){set((x-grab-x0(stage.width))/unit(stage.width));},nudge(dx){set(a+dx*.05);},
      step(dt){if (run.at) return;held=Math.abs(a-2)<.065?held+dt:0;if (held>.7) {a=2;tell();run.reach('Alle avstander på strikken er blitt dobbelt så store.');run.choose(['400 nm','600 nm','800 nm'],2,()=>{run.reach('Bølgelengden er også blitt dobbelt så stor. Fiolett lys er blitt til infrarød stråling.');run.choose(['Ja, alt blir større','Nei, tyngdekraften og kreftene mellom atomene holder jorda sammen'],1,()=>run.reach('Klistremerkene på strikken blir heller ikke større.'),'Se på galaksene på strikken. Har de vokst?');},'Bølgen er tegnet på strikken og strekkes like mye som den.');}},
      draw(c,w,h) {
        const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a1430');g.addColorStop(1,'#1b2650');c.fillStyle=g;c.fillRect(0,0,w,h);const s=Math.min(w/640,h/380),y=h*.5,L=x0(w),Q=unit(w)*a,thick=lerp(74,52,(a-1)/1.3)*s;
        // The length at the start and the double length.
        c.strokeStyle='#ffe89a';c.lineWidth=2;c.setLineDash([5,6]);for (const [q,t] of [[1,'start'],[2,'dobbelt']]) {const x=L+unit(w)*q;c.beginPath();c.moveTo(x,y-h*.23);c.lineTo(x,y+h*.23);c.stroke();label(c,t,x,y-h*.23-13,{size:15,color:'#ffe89a'});}c.setLineDash([]);
        const e=c.createLinearGradient(0,y-thick/2,0,y+thick/2);e.addColorStop(0,'#f6cfa0');e.addColorStop(.5,'#eab679');e.addColorStop(1,'#c98d4f');c.fillStyle=e;c.beginPath();c.roundRect(L-14*s,y-thick/2,Q+28*s,thick,8*s);c.fill();
        c.strokeStyle='#a8703a66';c.lineWidth=1.2;for (let i=0;i<=20;i++) {const x=L+Q*i/20;c.beginPath();c.moveTo(x,y+thick/2-7*s);c.lineTo(x,y+thick/2);c.stroke();}
        const nm=400*a,color=nm<=780?hue(clamp(nm,405,700),0):'#7d1712';c.strokeStyle=color;c.lineWidth=4.2*s;c.lineCap=c.lineJoin='round';c.beginPath();for (let i=0;i<=260;i++) {const u=.1+.8*i/260;c[i?'lineTo':'moveTo'](L+Q*u,y+Math.sin((u-.1)/.8*8*tau)*thick*.27);}c.stroke();
        for (const [q,seed,tint] of [[.03,3,'#9db9ff'],[.5,4,'#ffd2a1'],[.97,5,'#c4b4ff']]) {const x=L+Q*q,r=25*s;c.save();c.shadowColor='#0008';c.shadowBlur=7;c.fillStyle='#101a35';c.beginPath();c.arc(x,y,r,0,tau);c.fill();c.restore();drawGalaxy(c,x,y,r*1.05,{tilt:.7,turn:q*3,seed,tint});c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();}
        const fist=(x,d)=>{c.save();c.translate(x,y);c.scale(d*s,s);c.strokeStyle='#3f6fa8';c.lineWidth=44;c.lineCap='butt';c.beginPath();c.moveTo(48,8);c.lineTo(190,34);c.stroke();c.fillStyle='#e8b48c';c.beginPath();c.roundRect(6,-34,50,72,18);c.fill();c.strokeStyle='#c08a63';c.lineWidth=2;for (const yy of [-16,1,18]) {c.beginPath();c.moveTo(6,yy);c.lineTo(28,yy);c.stroke();}c.fillStyle='#e8b48c';c.beginPath();c.ellipse(16,-36,20,10,-.25,0,tau);c.fill();c.stroke();c.restore();};
        fist(L-12*s,-1);fist(L+Q+12*s,1);if (run.at===0&&a<1.03) {const x=L+Q+78*s,yy=y-62*s;c.strokeStyle=c.fillStyle='#fff';c.lineWidth=4*s;c.beginPath();c.moveTo(x-22*s,yy);c.lineTo(x+16*s,yy);c.stroke();c.beginPath();c.moveTo(x+28*s,yy);c.lineTo(x+13*s,yy-9*s);c.lineTo(x+13*s,yy+9*s);c.fill();}
      }
    });
    set(1);return ()=>stage.dispose();
  },
  answer:'<p>Når rommet utvider seg, strekkes lyset på veien. Det kalles <strong>rødforskyvning</strong>. Jo lenger lyset har reist, desto mer er det strukket.</p><p>Galaksene, sola og jorda beholder størrelsen. Det er avstanden mellom galaksene som vokser. En strikk har to ender og et midtpunkt, men det har ikke universet.</p>'
};

// ---------- The hiss that came from everywhere ----------
const antenna={
  id:'un-antenne',type:'reaction',level:'Utfordring',
  prompt:'I 1964 hørte Arno Penzias og Robert Wilson et sus i antenna si. De lette etter hvor det kom fra.',
  reaction:workHtml({goals:['Drei antenna over hele himmelen. Hvor er suset sterkest?','To duer bodde i antenna. Forsvinner suset når de er borte?','Hva var suset?'],controls:`<div class="un-tune">${range('turn','Retning på antenna',{min:0,max:100,value:20})}<button type="button" class="secondary" data-sound></button></div><button type="button" class="tk-check" data-birds hidden>Jag ut duene og vask</button>`}),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),sky=makeSky(130,55),birds=card.querySelector('[data-birds]'),random=seeded(14);let turn=20,shown=20,low=20,high=20,fly=0,gone=false,noise=0;
    const knob=inputs(card,(name,value)=>{turn=value;low=Math.min(low,value);high=Math.max(high,value);stage.wake();});
    const ask=()=>run.choose(['Mot byen','Mot sola','Det er like sterkt overalt'],2,()=>{run.reach('Suset kom like sterkt fra alle retninger, dag og natt.');birds.hidden=false;},()=>low>8||high<92?'Drei antenna fra den ene siden til den andre først.':'Se på måleren mens du dreier.');ask();
    birds.addEventListener('click',()=>{if (gone) return;gone=true;birds.hidden=true;stage.wake();run.choose(['Ja','Nei'],1,()=>{run.reach('Duene og skitten var borte, men suset var der fortsatt.');run.choose(['Radiosendere i byen','Gammelt lys fra det unge universet, strukket til mikrobølger','Lyn i lufta'],1,()=>{knob.turn.closest('label').hidden=true;run.reach('De hadde funnet den kosmiske bakgrunnsstrålingen. I 1978 fikk de Nobelprisen.');},'Ville det kommet like sterkt fra hele himmelen?');},'Se på måleren. Er suset blitt svakere?');});
    const sound=tones(card.querySelector('[data-sound]'),card.querySelector('canvas'),audio=>{const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),d=buffer.getChannelData(0);for (let i=0;i<d.length;i++) d[i]=Math.random()*2-1;const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();source.buffer=buffer;source.loop=true;filter.type='bandpass';filter.frequency.value=2600;filter.Q.value=.5;gain.gain.value=0;source.connect(filter).connect(gain).connect(audio.destination);source.start();return {gain};},{on:'Hør suset',off:'Slå av lyd'});sound.update=({gain},audio)=>glide(gain.gain,.035,audio);
    const stage=scene(card,{
      step(dt){shown+=(turn-shown)*Math.min(1,dt*(stage.reduced?99:5));if (gone) fly=Math.min(1,fly+dt*(stage.reduced?9:.45));noise+=dt;},
      draw(c,w,h) {
        const s=Math.min(w/640,h/390),ground=h*.8,time=stage.reduced?0:stage.time;paintSky(c,w,h,sky,{top:'#101c40',bottom:'#c07a5c'});const dusk=c.createLinearGradient(0,h*.3,0,ground);dusk.addColorStop(0,'#c07a5c00');dusk.addColorStop(1,'#f0a86a');c.fillStyle=dusk;c.fillRect(0,h*.3,w,ground-h*.3);drawStar(c,w*.9,ground-10*s,20*s,4600);
        c.fillStyle='#27243c';for (const [x,q,k] of [[.02,24,52],[.065,20,80],[.105,30,44],[.16,18,64],[.195,26,36]]) {c.fillRect(x*w,ground-k*s,q*s,k*s);c.fillStyle='#ffd77a';for (let i=0;i<3;i++) c.fillRect(x*w+5*s,ground-(k-9-i*13)*s,4*s,5*s);c.fillStyle='#27243c';}
        c.fillStyle='#2f3b34';c.fillRect(0,ground,w,h-ground);const x=w*.5,y=ground-58*s,angle=lerp(-Math.PI*.96,-Math.PI*.04,shown/100);
        // What the horn sees.
        c.save();c.translate(x,y);c.rotate(angle);const beam=c.createLinearGradient(40*s,0,w*.5,0);beam.addColorStop(0,'#bfe6ff55');beam.addColorStop(1,'#bfe6ff00');c.fillStyle=beam;c.beginPath();c.moveTo(60*s,-34*s);c.lineTo(w*.6,-92*s);c.lineTo(w*.6,92*s);c.lineTo(60*s,34*s);c.fill();
        c.strokeStyle='#4fd0be';c.lineWidth=2.6*s;c.lineCap='round';for (let i=0;i<4;i++) {const q=1-((time*.35+i/4)%1),px=lerp(70*s,w*.42,q),py=(i-1.5)*22*s*(1+q*.7);c.globalAlpha=Math.min(1,(1-q)*3)*.9;c.beginPath();for (let k=0;k<=24;k++) {const v=k/24;c[k?'lineTo':'moveTo'](px+v*46*s,py+Math.sin(v*tau*1.5)*6*s*Math.sin(Math.PI*v));}c.stroke();}c.globalAlpha=1;c.restore();
        c.strokeStyle='#8c97a6';c.lineWidth=7*s;c.lineCap='round';c.beginPath();c.moveTo(x-34*s,ground);c.lineTo(x,y+8*s);c.lineTo(x+34*s,ground);c.moveTo(x-22*s,ground-20*s);c.lineTo(x+22*s,ground-20*s);c.stroke();
        c.save();c.translate(x,y);c.rotate(angle);const metal=c.createLinearGradient(0,-44*s,0,44*s);metal.addColorStop(0,'#e9eef3');metal.addColorStop(1,'#8b98a8');c.fillStyle=metal;c.beginPath();c.moveTo(-48*s,-9*s);c.lineTo(62*s,-42*s);c.lineTo(62*s,42*s);c.lineTo(-48*s,9*s);c.closePath();c.fill();c.strokeStyle='#6b7888';c.lineWidth=2*s;c.stroke();c.fillStyle='#39434f';c.beginPath();c.ellipse(62*s,0,8*s,42*s,0,0,tau);c.fill();c.fillStyle='#5f6d7d';c.fillRect(-64*s,-13*s,18*s,26*s);c.restore();
        const mx=x+Math.cos(angle)*58*s,my=y+Math.sin(angle)*58*s;for (const d of [0,1]) {const out=easeOut(fly),bx=lerp(mx+(d*22-11)*s,w*(d?.8:.2),out),by=lerp(my-(d?4:0)*s,h*.12,out)-Math.sin(out*Math.PI)*20*s;if (fly>=1) continue;const flap=fly?Math.sin(noise*22+d)*13:0;c.save();c.translate(bx,by);c.scale(s*(d?1:-1),s);c.fillStyle='#dfe5ec';c.beginPath();c.ellipse(0,0,13,8,-.2,0,tau);c.fill();c.beginPath();c.arc(11,-8,5.500,0,tau);c.fill();c.fillStyle='#e59a3c';c.beginPath();c.moveTo(16,-9);c.lineTo(22,-7);c.lineTo(16,-5);c.fill();c.fillStyle='#222';c.beginPath();c.arc(12.500,-9,1.300,0,tau);c.fill();c.fillStyle='#aab5c2';c.beginPath();if (fly) {c.moveTo(-6,-2);c.lineTo(-2,-8-flap);c.lineTo(7,-2);} else c.ellipse(-3,-1,9,4.500,-.1,0,tau);c.fill();c.restore();}
        // The meter keeps trembling around the same value.
        const bw=Math.min(210*s,w*.36),X=16*s,Y=16*s,H=62*s;c.fillStyle='#0b1522e6';c.beginPath();c.roundRect(X,Y,bw,H,10*s);c.fill();label(c,'sus',X+12*s,Y+16*s,{size:Math.max(13,14*s),align:'left'});c.strokeStyle='#4fd0be';c.lineWidth=2;c.beginPath();for (let i=0;i<=70;i++) {const v=Math.sin(i*12.9898+Math.floor(noise*(stage.reduced?0:18))*78.233)*43758.5453,q=(v-Math.floor(v)-.5);c[i?'lineTo':'moveTo'](X+12*s+(bw-24*s)*i/70,Y+H*.66+q*H*.44);}c.stroke();
        label(c,'byen',w*.11,ground+17*s,{size:Math.max(12.5,14*s)});label(c,'sola',w*.9,ground+17*s,{size:Math.max(12.5,14*s)});
      }
    });
    stage.describe('En stor antenne formet som et horn. Til venstre ligger en by, og til høyre går sola ned. En måler viser at suset er like sterkt hele tida.');
    return ()=>{sound.dispose();stage.dispose();};
  },
  answer:'<p>380&nbsp;000&nbsp;år etter Big Bang glødet hele universet oransje. Da ble det gjennomsiktig, og lyset har vært på vei siden.</p><p>Universet har utvidet seg 1100&nbsp;ganger mens lyset har reist. Bølgene er strukket like mye og er blitt til mikrobølger. De kommer fra alle kanter fordi hele universet glødet.</p>'
};
export const doTasks=[alien,core,band,antenna];
