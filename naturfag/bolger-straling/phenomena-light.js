// Exercises about reflection and refraction: turn mirrors, find the smallest
// mirror, catch a fish and compare materials.
import {backdrop,glow,label,clamp,lerp,smooth,createStage} from './nucleon-engine.js?v=20261230-un1';
import {drawPerson} from './figures.js?v=20261230-un1';
import {chip,bin,placeHtml,mountPlace,shuffled} from './task-kit.js?v=20261230-un1';
import {tau,workHtml,range,goalRunner,scene,inputs,numberText} from './phenomena-kit.js?v=20261230-un1';

const beam=(c,points,{color='#ff4d5e',width=2.4,alpha=1}={})=>{
  c.save();c.lineCap='round';c.lineJoin='round';c.globalCompositeOperation='lighter';c.strokeStyle=color;
  for (const [w,a] of [[width*5,.12],[width*2.4,.28],[width,.95]]) {c.globalAlpha=a*alpha;c.lineWidth=w;c.beginPath();points.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.stroke();}
  c.restore();
};
const dashed=(c,x1,y1,x2,y2,color='#9fb9c6',width=1.4)=>{c.save();c.strokeStyle=color;c.lineWidth=width;c.setLineDash([4,6]);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore();};

// ---------- Turn the mirrors ----------
// The room is 100 wide and 62 high. Angles are in degrees.
export const rooms=[
  {laser:[9,50],mirrors:[{at:[50,9],turn:62}],target:[88,47],walls:[[[50,30],[50,62]]]},
  {laser:[9,50],mirrors:[{at:[50,9],turn:62}],target:[73,54],walls:[[[50,30],[50,62]]]},
  {laser:[9,50],mirrors:[{at:[34,9],turn:28},{at:[84,30],turn:30}],target:[56,53],walls:[[[44,28],[44,62]],[[44,28],[66,28]]]}
];
const direction=degrees=>[Math.cos(degrees*Math.PI/180),Math.sin(degrees*Math.PI/180)];
export function traceLaser({laser,mirrors,target,walls},turns,size=7) {
  const segments=[...mirrors.map(({at},i)=>{const [x,y]=direction(turns[i]);return {mirror:i,a:[at[0]-x*size,at[1]-y*size],b:[at[0]+x*size,at[1]+y*size]};}),
    ...walls.map(([a,b])=>({a,b})),...[[[0,0],[100,0]],[[100,0],[100,62]],[[100,62],[0,62]],[[0,62],[0,0]]].map(([a,b])=>({a,b}))];
  let from=laser,d=[mirrors[0].at[0]-laser[0],mirrors[0].at[1]-laser[1]],length=Math.hypot(...d);d=d.map(v=>v/length);
  const points=[from],hits=[];
  for (let bounce=0;bounce<6;bounce++) {
    let best=null;
    for (const s of segments) {
      const ex=s.b[0]-s.a[0],ey=s.b[1]-s.a[1],cross=d[0]*ey-d[1]*ex;if (Math.abs(cross)<1e-9) continue;
      const qx=s.a[0]-from[0],qy=s.a[1]-from[1],t=(qx*ey-qy*ex)/cross,u=(qx*d[1]-qy*d[0])/cross;
      if (t>1e-6&&u>=0&&u<=1&&(!best||t<best.t)) best={t,s,ex,ey};
    }
    const along=(target[0]-from[0])*d[0]+(target[1]-from[1])*d[1],off=Math.abs((target[0]-from[0])*d[1]-(target[1]-from[1])*d[0]);
    if (off<3&&along>0&&along<best.t) {points.push([from[0]+d[0]*along,from[1]+d[1]*along]);return {points,hits,hit:true};}
    from=[from[0]+d[0]*best.t,from[1]+d[1]*best.t];points.push(from);
    if (best.s.mirror===undefined) break;
    const l=Math.hypot(best.ex,best.ey);let n=[-best.ey/l,best.ex/l],dot=d[0]*n[0]+d[1]*n[1];
    if (dot>0) {n=n.map(v=>-v);dot=-dot;}
    const angle=Math.acos(clamp(-dot))*180/Math.PI;
    d=[d[0]-2*dot*n[0],d[1]-2*dot*n[1]];hits.push({mirror:best.s.mirror,at:from,normal:n,angle,out:d});
  }
  return {points,hits,hit:false};
}
const turnMirror={
  id:'wf-speil',type:'reaction',level:'Start',
  prompt:'Vri speilet og styr laserstrålen. Du ser rommet ovenfra.',
  reaction:workHtml({
    goals:['Treff sensoren med laserstrålen.','Sensoren er flyttet. Treff den igjen.','Nå står veggen i veien. Bruk begge speilene.'],
    controls:range('m0','Vri speilet',{min:-60,max:120,step:.5,value:62})+range('m1','Vri speil 2',{min:-60,max:120,step:.5,value:30})
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3);let room=rooms[0],turns=[62],drag=-1,lit=0,held=0;
    const knobs=inputs(card,(name,value)=>{turns[Number(name[1])]=value;stage.wake();}),second=knobs.m1.closest('label');
    const map=(w,h)=>{const s=Math.min(w/100,h/62),x=(w-100*s)/2,y=(h-62*s)/2;return {s,x,y,p:([a,b])=>[x+a*s,y+b*s],back:(a,b)=>[(a-x)/s,(b-y)/s]};};
    const nearest=(x,y)=>{const [a,b]=map(stage.width,stage.height).back(x,y);let i=-1,best=13;room.mirrors.forEach(({at},k)=>{const d=Math.hypot(at[0]-a,at[1]-b);if (d<best) {best=d;i=k;}});return i;};
    function set(i,value) {turns[i]=((value+60)%180+180)%180-60;knobs['m'+i].value=turns[i];}
    function enter(i) {
      room=rooms[i];held=0;second.hidden=room.mirrors.length<2;
      room.mirrors.forEach(({turn},k)=>{if (i!==1||k) set(k,turn);});turns.length=room.mirrors.length;
      stage.describe(`Et rom sett ovenfra med en laser, ${room.mirrors.length===1?'ett speil':'to speil'}, en vegg og en sensor.`);
    }
    const stage=scene(card,{
      down(x,y) {drag=nearest(x,y);if (drag<0) return false;this.move(x,y);},
      move(x,y) {const [a,b]=map(stage.width,stage.height).back(x,y),[mx,my]=room.mirrors[drag].at;if (Math.hypot(a-mx,b-my)>1.5) set(drag,Math.atan2(b-my,a-mx)*180/Math.PI);},
      up() {drag=-1;},hover:(x,y)=>nearest(x,y)<0?'':'grab',grabs:(x,y)=>nearest(x,y)>=0,
      step(dt) {
        const {hit}=traceLaser(room,turns);
        lit=clamp(lit+(hit?dt*4:-dt*4));held=hit?held+dt:0;
        if (held>.55&&!run.done) {
          held=-9;
          run.reach(['Strålen går ut fra speilet med den samme vinkelen som den kom inn med.','Du vred speilet litt, og strålen flyttet seg mye.','Slik virker et periskop. To speil gjør at du kan se over eller rundt noe.'][run.at]);
          if (!run.done) setTimeout(()=>{if (card.isConnected) {enter(run.at);stage.wake();}},900);
        }
      },
      draw(c,w,h) {
        backdrop(c,w,h,'#1f4a5c');
        const m=map(w,h),s=m.s,trace=traceLaser(room,turns);
        c.save();c.strokeStyle='#ffffff0d';c.lineWidth=1;for (let x=0;x<=100;x+=10) {c.beginPath();c.moveTo(...m.p([x,0]));c.lineTo(...m.p([x,62]));c.stroke();}for (let y=1;y<62;y+=10) {c.beginPath();c.moveTo(...m.p([0,y]));c.lineTo(...m.p([100,y]));c.stroke();}c.restore();
        c.strokeStyle='#56707f';c.lineWidth=s*1.8;c.lineCap='round';c.lineJoin='round';
        for (const [a,b] of room.walls) {c.beginPath();c.moveTo(...m.p(a));c.lineTo(...m.p(b));c.stroke();}
        // Angles against the line that stands straight out from the mirror.
        for (const {at,normal,angle,out} of trace.hits) {
          const [x,y]=m.p(at),long=s*17;
          dashed(c,x,y,x+normal[0]*long,y+normal[1]*long);
          const base=Math.atan2(normal[1],normal[0]),turn=Math.atan2(out[1],out[0]),side=Math.sign(Math.sin(turn-base))||1,r=s*9.5;
          for (const k of [-1,1]) {
            const end=base+k*side*angle*Math.PI/180;
            c.strokeStyle=k<0?'#ffd27a':'#8fe3c4';c.lineWidth=2.4;c.beginPath();c.arc(x,y,r,Math.min(base,end),Math.max(base,end));c.stroke();
            const mid=(base+end)/2;if (angle>7) label(c,numberText(Math.round(angle))+'°',x+Math.cos(mid)*(r+17),y+Math.sin(mid)*(r+13),{size:clamp(s*2.6,12.5,15.5),color:k<0?'#ffd27a':'#8fe3c4'});
          }
        }
        beam(c,trace.points.map(m.p));
        // Laser.
        const [lx,ly]=m.p(room.laser),[tx,ty]=m.p(room.mirrors[0].at);
        c.save();c.translate(lx,ly);c.rotate(Math.atan2(ty-ly,tx-lx));c.fillStyle='#c8d5dc';c.beginPath();c.roundRect(-s*7,-s*2.1,s*8,s*4.2,s);c.fill();c.fillStyle='#ff4d5e';c.fillRect(s*.4,-s*1.1,s*1.1,s*2.2);c.restore();
        // Mirrors with a round handle at each end.
        room.mirrors.forEach(({at},i)=>{
          const [x,y]=m.p(at),[dx,dy]=direction(turns[i]),l=s*7;
          c.save();c.lineCap='round';c.strokeStyle='#dff3fb';c.lineWidth=s*1.3;c.beginPath();c.moveTo(x-dx*l,y-dy*l);c.lineTo(x+dx*l,y+dy*l);c.stroke();
          c.strokeStyle='#7da2b3';c.lineWidth=s*.35;c.stroke();c.fillStyle='#b9f3d3';for (const k of [-1,1]) {c.beginPath();c.arc(x+dx*l*k,y+dy*l*k,drag===i?s*1.9:s*1.55,0,tau);c.fill();}
          c.fillStyle='#0a1b27';c.beginPath();c.arc(x,y,s*.6,0,tau);c.fill();c.restore();
          if (room.mirrors.length>1) label(c,i+1,x-dy*s*5,y+dx*s*5-(i?0:s*1.5),{size:13,color:'#dff3fb'});
        });
        // Sensor.
        const [sx,sy]=m.p(room.target);glow(c,sx,sy,s*13*(.4+lit),'#7dffb0',.25+lit*.75);
        c.fillStyle=lit>.3?'#7dffb0':'#25414f';c.strokeStyle='#d6e8ef';c.lineWidth=2.2;c.beginPath();c.arc(sx,sy,s*3,0,tau);c.fill();c.stroke();
        label(c,'sensor',sx,sy+s*5.4+4,{size:13});
      }
    });
    enter(0);
    return ()=>stage.dispose();
  },
  answer:'<p>Når lys treffer et speil, er <strong>innfallsvinkelen</strong> og <strong>refleksjonsvinkelen</strong> like store. Vi måler begge fra linja som står rett ut fra speilet, innfallsloddet.</p><p>Vrir du speilet 10 grader, endrer begge vinklene seg. Strålen flytter seg da 20 grader.</p>'
};

// ---------- The smallest mirror ----------
const tallPerson=172,eyeHeight=160;
export const seenIn=(top,bottom)=>[Math.max(0,2*bottom-eyeHeight),Math.min(tallPerson,2*top-eyeHeight)];
const bodyMirror={
  id:'wf-helspeil',type:'reaction',level:'Bruk',
  prompt:'Hvor lite kan speilet være hvis du skal se deg selv fra topp til tå?',
  reaction:workHtml({
    goals:['Gjør speilet så lite som mulig. Du må fortsatt se både issen og skoene.','Nå går du dobbelt så langt unna. Hvor stort må speilet være?'],
    controls:range('top','Øverste kant',{min:100,max:200,value:190})+range('bottom','Nederste kant',{min:10,max:120,value:120})
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,2);let top=190,bottom=120,away=1,goal=1,drag='',held=0,asked=false;
    const knobs=inputs(card,(name,value)=>{if (name==='top') top=Math.max(value,bottom+15);else bottom=Math.min(value,top-15);sync();stage.wake();});
    const sync=()=>{knobs.top.value=top;knobs.bottom.value=bottom;knobs.top.setAttribute('aria-valuetext',Math.round(top)+' cm over gulvet');knobs.bottom.setAttribute('aria-valuetext',Math.round(bottom)+' cm over gulvet');};
    const map=(w,h)=>{const narrow=w<h*1.5,s=Math.min(h/236,w/(narrow?318:560)),wall=w*.5,floor=h-24*s-6;return {s,wall,floor,y:cm=>floor-cm*s,dist:(narrow?60:107)*away*s};};
    const near=(x,y)=>{const m=map(stage.width,stage.height);if (Math.abs(x-m.wall)>42) return '';const a=Math.abs(y-m.y(top)),b=Math.abs(y-m.y(bottom));return Math.min(a,b)>34?'':a<b?'top':'bottom';};
    const stage=scene(card,{
      down(x,y) {drag=near(x,y);if (!drag) return false;},
      move(x,y) {const m=map(stage.width,stage.height),cm=(m.floor-y)/m.s;if (drag==='top') top=clamp(cm,Math.max(100,bottom+15),200);else bottom=clamp(cm,10,Math.min(120,top-15));sync();},
      up() {drag='';},hover:(x,y)=>near(x,y)?'ns-resize':'',grabs:(x,y)=>!!near(x,y),
      step(dt) {
        away+=(goal-away)*Math.min(1,dt*(stage.reduced?99:2.4));
        const [low,high]=seenIn(top,bottom),all=low<=2&&high>=tallPerson-2;
        held=all&&!drag?held+dt:0;
        if (run.at===0&&held>.5) {
          if (top-bottom<=96) {
            run.reach(`Speilet er ${Math.round(top-bottom)} cm høyt. Du er 172 cm. Speilet trenger bare å være halvparten så høyt som deg.`);
            setTimeout(()=>{if (card.isConnected) run.choose(['Større','Like stort','Mindre'],1,()=>{goal=2;asked=true;run.reach('Speilbildet flytter seg også lenger unna. Lyset fra skoene treffer fortsatt speilet midt mellom skoene og øynene.');stage.wake();},'Tegn lyset fra skoene til øynene. Hvor høyt oppe treffer det speilet?');},700);
          } else if (held>1.4) run.say(`Du ser hele deg. Speilet er ${Math.round(top-bottom)} cm høyt. Kan det bli mindre?`);
        } else if (run.at===0&&!all&&drag) run.say('');
      },
      draw(c,w,h) {
        const {s,wall,floor,y,dist}=map(w,h),px=wall-dist,ix=wall+dist,[low,high]=seenIn(top,bottom);
        const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1d3947');g.addColorStop(1,'#12262f');c.fillStyle=g;c.fillRect(0,0,w,h);
        c.fillStyle='#0c1b23';c.fillRect(wall,0,w-wall,h);c.fillStyle='#294452';c.fillRect(0,floor,wall,h-floor);c.fillStyle='#14262f';c.fillRect(wall,floor,w-wall,h-floor);
        const person=(x,options)=>drawPerson(c,x,y(tallPerson/2)-2*s,tallPerson*s*1.03,options);
        // The image behind the wall is only visible through the mirror.
        person(ix,{ghost:'#1b323d'});
        if (high>low) {
          c.save();c.beginPath();c.rect(ix-60*s,y(high),120*s,(high-low)*s);c.clip();person(ix);c.restore();
          c.save();c.fillStyle='#9be7ff14';c.beginPath();c.moveTo(px,y(eyeHeight));c.lineTo(ix,y(high));c.lineTo(ix,y(low));c.fill();c.restore();
          for (const cm of [high,low]) {const my=(cm+eyeHeight)/2;beam(c,[[px,y(cm)],[wall,y(my)],[px+6*s,y(eyeHeight)]],{color:'#ffd27a',width:1.8,alpha:.9});dashed(c,wall,y(my),ix,y(cm),'#ffd27a99');}
        }
        c.fillStyle='#3a5663';c.fillRect(wall-3,0,6,floor);
        c.fillStyle='#e4f7ff';c.beginPath();c.roundRect(wall-5,y(top),10,(top-bottom)*s,3);c.fill();
        for (const [cm,name] of [[top,'top'],[bottom,'bottom']]) {c.fillStyle='#b9f3d3';c.beginPath();c.roundRect(wall-17,y(cm)-9,34,18,9);c.fill();c.strokeStyle='#0a3a2c';c.lineWidth=2;c.beginPath();c.moveTo(wall-6,y(cm)-2.5);c.lineTo(wall+6,y(cm)-2.5);c.moveTo(wall-6,y(cm)+2.5);c.lineTo(wall+6,y(cm)+2.5);c.stroke();}
        person(px);
        label(c,`${Math.round(top-bottom)} cm`,wall+22,y((top+bottom)/2),{size:15,align:'left',color:'#e4f7ff'});
        label(c,'speilbildet',ix,Math.max(14,y(tallPerson)-17),{size:13,color:'#a9c1cd'});label(c,'172 cm',px,Math.max(14,y(tallPerson)-17),{size:13,color:'#dbe8ee'});
        const lost=[high<tallPerson-2&&'issen',low>2&&'skoene'].filter(Boolean);
        if (lost.length&&!asked) label(c,'Du ser ikke '+lost.join(' og ')+'.',w*.03,17,{size:13.5,align:'left',color:'#ffb4a4'});
      }
    });
    stage.describe('En person står foran et speil på en vegg. Bak veggen vises den delen av speilbildet som personen kan se.');sync();
    return ()=>stage.dispose();
  },
  answer:'<p>Lyset fra skoene treffer speilet midt mellom skoene og øynene. Lyset fra issen treffer midt mellom issen og øynene. Avstanden mellom de to punktene er alltid <strong>halvparten av høyden din</strong>.</p><p>Det gjelder uansett hvor langt unna du står.</p>'
};

// ---------- The heron and the fish ----------
const waterIndex=1.33;
// Where the light from the fish crosses the surface on its way to the eye.
export function surfacePoint(eye,fish,index=waterIndex) {
  let a=Math.min(eye[0],fish[0]),b=Math.max(eye[0],fish[0]);const side=Math.sign(fish[0]-eye[0])||1;
  for (let i=0;i<50;i++) {
    const x=(a+b)/2,air=Math.abs(x-eye[0])/Math.hypot(x-eye[0],eye[1]),water=Math.abs(fish[0]-x)/Math.hypot(fish[0]-x,fish[1]);
    // More light bending is needed closer to the eye.
    if ((air>index*water)===(side>0)) b=x;else a=x;
  }
  return (a+b)/2;
}
const heron={
  id:'wf-hegre',type:'reaction',level:'Bruk',
  prompt:'Hjelp hegren med å fange fisken. Nebbet går rett fram.',
  reaction:workHtml({
    goals:['Flytt siktet dit nebbet må treffe, og hugg.','Treff en fisk som er dypere.','Hvorfor er ikke fisken der hegren ser den?'],
    controls:range('aim','Flytt siktet',{min:0,max:100,step:.5,value:50})+'<button type="button" class="tk-check" data-strike>Hugg!</button>'
  }),
  mountFigure(card,api) {
    const run=goalRunner(card,api,3),strike=card.querySelector('[data-strike]');
    // Lengths are in centimetres. The surface is at height 0 and the eye is at x = 0.
    const eye=[0,62];let fish,angle=0,phase='aim',t=0,hit=false,drag=false,misses=0;
    const knobs=inputs(card,(name,value)=>{if (phase==='aim') {angle=value/100;stage.wake();}});
    const map=(w,h)=>{const s=Math.min(w/205,h/152),x=w*.17,y=h*.5;return {s,x,y,p:([a,b])=>[x+a*s,y-b*s]};};
    const seen=()=>{const sx=surfacePoint(eye,[fish[0],-fish[1]].map(Math.abs)),k=eye[1]/(sx-eye[0]);return {sx,apparent:[fish[0],-(fish[0]-sx)*k]};};
    // The aim is a point straight above or below the place where the fish seems to be.
    const aimPoint=()=>[fish[0],lerp(-4,-72,angle)];
    function place(deep) {
      fish=[lerp(72,108,Math.random()),deep?lerp(50,58,Math.random()):lerp(33,40,Math.random())];
      const {apparent}=seen();
      // Start on the image of the fish.
      angle=clamp((-4-apparent[1])/68);knobs.aim.value=angle*100;phase='aim';t=0;strike.disabled=false;
    }
    strike.addEventListener('click',()=>{if (phase!=='aim') return;phase='strike';t=0;strike.disabled=true;run.say('');stage.wake();});
    const distance=()=>{const [ax,ay]=aimPoint(),l=Math.hypot(ax,ay-eye[1]),dx=ax/l,dy=(ay-eye[1])/l,x=fish[0],y=-fish[1]-eye[1];return x*dy-y*dx;};
    function landed() {
      const off=distance();hit=Math.abs(off)<5.2;phase='shown';t=0;
      if (hit) {
        run.reach(run.at?'Truffet! Jo dypere fisken er, desto mer må hegren justere.':'Truffet! Hegren må sikte under fisken den ser.');
        setTimeout(()=>{if (!card.isConnected) return;if (run.at===1) place(true);else {strike.hidden=true;knobs.aim.closest('label').hidden=true;why();}stage.wake();},stage.reduced?600:2100);
      } else {
        misses++;run.say(off>0?'Nebbet gikk over fisken. Den gule linja viser hvordan lyset gikk.':'Nebbet gikk under fisken. Den gule linja viser hvordan lyset gikk.',false);
        setTimeout(()=>{if (card.isConnected&&phase==='shown') {place(run.at===1);stage.wake();}},stage.reduced?1500:3600);
      }
    }
    const why=()=>run.choose(['Fisken rekker å flytte seg','Lyset skifter retning når det går ut av vannet','Vannet gjør fisken større'],1,()=>run.reach('Riktig. Hjernen regner med at lyset har gått rett fram.'),'Se på den gule linja. Hva skjer der den går ut av vannet?');
    const stage=scene(card,{
      down(x,y) {if (phase!=='aim') return false;const m=map(stage.width,stage.height),[ax,ay]=m.p(aimPoint());if (Math.hypot(x-ax,y-ay)>70) return false;drag=true;this.move(x,y);},
      move(x,y) {const m=map(stage.width,stage.height);angle=clamp((-4-(m.y-y)/m.s)/68);knobs.aim.value=angle*100;},
      up() {drag=false;},hover:(x,y)=>{const [ax,ay]=map(stage.width,stage.height).p(aimPoint());return phase==='aim'&&Math.hypot(x-ax,y-ay)<70?'ns-resize':'';},
      grabs:(x,y)=>{const [ax,ay]=map(stage.width,stage.height).p(aimPoint());return phase==='aim'&&Math.hypot(x-ax,y-ay)<70;},
      step(dt) {t+=dt;if (phase==='strike'&&t>(stage.reduced?.05:.28)) landed();},
      draw(c,w,h) {
        const m=map(w,h),{s}=m,time=stage.reduced?0:stage.time,{sx,apparent}=seen(),shown=phase==='shown'?smooth(0,.35,t):0;
        const sky=c.createLinearGradient(0,0,0,m.y);sky.addColorStop(0,'#8fc6d8');sky.addColorStop(1,'#dcefe6');c.fillStyle=sky;c.fillRect(0,0,w,m.y+2);
        c.fillStyle='#7fae93';c.beginPath();c.moveTo(0,m.y);for (let x=0;x<=w;x+=8) c.lineTo(x,m.y-h*.07-Math.sin(x*.013+1)*h*.028-Math.sin(x*.041)*h*.012);c.lineTo(w,m.y);c.fill();
        const sea=c.createLinearGradient(0,m.y,0,h);sea.addColorStop(0,'#3f9aa6');sea.addColorStop(.5,'#1f6478');sea.addColorStop(1,'#0f3c50');c.fillStyle=sea;c.fillRect(0,m.y,w,h-m.y);
        c.save();c.globalAlpha=.13;c.fillStyle='#fff';for (let i=0;i<5;i++) {const x=w*(.25+i*.17)+Math.sin(time*.4+i)*12;c.beginPath();c.moveTo(x,m.y);c.lineTo(x+26,m.y);c.lineTo(x+80,h);c.lineTo(x-8,h);c.fill();}c.restore();
        c.fillStyle='#8a7a58';c.beginPath();c.moveTo(0,h);for (let x=0;x<=w;x+=10) c.lineTo(x,h-6*s-Math.sin(x*.02)*2*s-Math.sin(x*.07)*s);c.lineTo(w,h);c.fill();
        c.fillStyle='#4f8a5c';for (let i=0;i<9;i++) {const x=w*(.32+i*.079);c.beginPath();c.moveTo(x-3,h-5*s);c.quadraticCurveTo(x+Math.sin(time+i)*7,h-15*s,x+Math.sin(time*.9+i)*10,h-(20+i%3*6)*s);c.quadraticCurveTo(x+4+Math.sin(time+i)*6,h-14*s,x+4,h-5*s);c.fill();}
        c.strokeStyle='#e9fbff';c.lineWidth=2;c.beginPath();for (let x=0;x<=w;x+=5) c[x?'lineTo':'moveTo'](x,m.y+Math.sin(x*.05+time*1.6)*1.4);c.stroke();
        // Light from the fish: bent at the surface, and the straight line the heron imagines.
        if (shown) {
          c.save();c.globalAlpha=shown;c.lineJoin='round';c.lineCap='round';for (const [color,width] of [['#5d4300aa',7],['#ffd23c',4]]) {c.strokeStyle=color;c.lineWidth=width;c.beginPath();[[fish[0],-fish[1]],[sx,0],eye].forEach((q,i)=>c[i?'lineTo':'moveTo'](...m.p(q)));c.stroke();}dashed(c,...m.p([sx,0]),...m.p(apparent),'#fff3bf',2);dashed(c,...m.p([sx,16]),...m.p([sx,-16]),'#ffffffaa');c.restore();
        }
        const flip=Math.sin(time*5)*.18;
        drawFish(c,...m.p(apparent),7.2*s,flip,phase==='shown'?1-shown*.62:1,'#f2a64b');
        if (shown) {drawFish(c,...m.p([fish[0],-fish[1]]),7.2*s,hit?0:flip,shown,'#ff8a3c');if (t>.3) {label(c,'fisken',m.p([fish[0]+13,0])[0],m.p([0,-fish[1]])[1],{size:14,align:'left'});label(c,'det hegren ser',m.p([fish[0]+13,0])[0],m.p([0,apparent[1]])[1],{size:14,align:'left',color:'#ffe9c4'});}}
        const target=aimPoint(),[tx,ty]=m.p(target),[ex,ey]=m.p(eye);
        if (phase==='aim') {
          dashed(c,ex,ey,tx,ty,'#ffffffcc',1.8);c.strokeStyle='#fff';c.lineWidth=2.6;c.beginPath();c.arc(tx,ty,11,0,tau);c.moveTo(tx-17,ty);c.lineTo(tx-6,ty);c.moveTo(tx+6,ty);c.lineTo(tx+17,ty);c.moveTo(tx,ty-17);c.lineTo(tx,ty-6);c.moveTo(tx,ty+6);c.lineTo(tx,ty+17);c.stroke();
        }
        const reach=phase==='strike'?smooth(0,.28,t):phase==='shown'?1-smooth(.5,1.1,t)*(hit?.9:1):0;
        drawHeron(c,m,eye,target,reach,stage.reduced?0:time);
      }
    });
    stage.describe('En hegre står på en stein i vannkanten. En fisk svømmer i vannet til høyre. Siktet kan flyttes opp og ned.');place(false);
    return ()=>stage.dispose();
  },
  answer:'<p>Lyset fra fisken skifter retning når det går fra vann til luft. Det kalles <strong>brytning</strong>. Hegren ser fisken i den retningen lyset kommer fra, og derfor ser fisken ut til å være høyere oppe enn den er.</p><p>Det er også derfor et sugerør ser knekt ut i et glass, og et basseng ser grunnere ut enn det er.</p>'
};
function drawFish(c,x,y,r,flip,alpha,color) {
  c.save();c.globalAlpha*=alpha;c.translate(x,y);
  c.fillStyle=color;c.beginPath();c.moveTo(-r*1.05,0);c.quadraticCurveTo(-r*.1,-r*.78,r*1.05,-r*.02);c.lineTo(r*1.75,-r*.5+flip*r);c.lineTo(r*1.55,flip*r*.4);c.lineTo(r*1.75,r*.5+flip*r);c.lineTo(r*1.05,r*.02);c.quadraticCurveTo(-r*.1,r*.78,-r*1.05,0);c.fill();
  c.fillStyle='#ffffff55';c.beginPath();c.ellipse(0,r*.17,r*.72,r*.16,0,0,tau);c.fill();
  c.fillStyle='#17242b';c.beginPath();c.arc(-r*.62,-r*.1,r*.1,0,tau);c.fill();c.restore();
}
function drawHeron(c,{s,p},eye,target,reach,time) {
  const [ex,ey]=p(eye),[tx,ty]=p(target),a=Math.atan2(ty-ey,tx-ex),l=Math.hypot(tx-ex,ty-ey),stretch=reach*(l-15*s),hx=ex+Math.cos(a)*stretch-3*s,hy=ey+Math.sin(a)*stretch;
  const [bx,by]=p([-17,36]),[gx,gy]=p([-14,0]);
  c.save();c.lineCap='round';c.lineJoin='round';
  c.fillStyle='#75808a';c.beginPath();c.ellipse(gx-3*s,gy+5*s,20*s,9*s,0,0,tau);c.fill();c.fillStyle='#8f9aa3';c.beginPath();c.ellipse(gx-5*s,gy+1*s,15*s,5*s,0,0,tau);c.fill();
  c.strokeStyle='#c9a13e';c.lineWidth=1.7*s;c.beginPath();c.moveTo(bx-1*s,by);c.lineTo(gx-3*s,gy-14*s);c.lineTo(gx-1*s,gy);c.moveTo(bx+5*s,by);c.lineTo(gx+5*s,gy-15*s);c.lineTo(gx+4*s,gy);c.stroke();
  // Body, wing and tail.
  c.fillStyle='#8fa3b3';c.beginPath();c.moveTo(bx+12*s,by-9*s);c.quadraticCurveTo(bx-6*s,by-13*s,bx-23*s,by+9*s);c.quadraticCurveTo(bx-2*s,by+12*s,bx+12*s,by-1*s);c.closePath();c.fill();
  c.fillStyle='#5f7484';c.beginPath();c.moveTo(bx+5*s,by-7*s);c.quadraticCurveTo(bx-8*s,by-9*s,bx-25*s,by+11*s);c.quadraticCurveTo(bx-6*s,by+7*s,bx+5*s,by-7*s);c.fill();
  c.strokeStyle='#e8eef1';c.lineWidth=4.6*s;c.beginPath();c.moveTo(bx+9*s,by-5*s);c.bezierCurveTo(bx+22*s,by-14*s,hx-15*s*(1-reach),hy+15*s,hx-1*s,hy+1*s);c.stroke();
  c.translate(hx,hy);c.rotate(a*(.55+.45*reach));
  c.fillStyle='#eef3f5';c.beginPath();c.ellipse(1*s,0,6*s,3.9*s,0,0,tau);c.fill();
  c.fillStyle='#e0a02d';c.beginPath();c.moveTo(5*s,-2.4*s);c.lineTo(21*s,.4*s);c.lineTo(5*s,2.3*s);c.fill();
  c.strokeStyle='#26333c';c.lineWidth=1.7*s;c.beginPath();c.moveTo(3*s,-2.7*s);c.quadraticCurveTo(-4*s,-4.4*s,-13*s,-1*s);c.stroke();
  c.fillStyle='#17242b';c.beginPath();c.arc(3*s,-.6*s,.9*s,0,tau);c.fill();c.restore();
}

// ---------- Three materials ----------
const materials={water:{name:'Vann',index:1.33,speed:'225 000'},glass:{name:'Glass',index:1.52,speed:'200 000'},diamond:{name:'Diamant',index:2.42,speed:'124 000'}};
const compareMaterials={
  id:'wf-stoff',type:'reaction',level:'Bruk',
  prompt:'I luft går lyset 300 000 km/s. I andre stoffer går det saktere. Hvilket stoff er hvor?',
  reaction:`<div class="tk pl"><div class="ph-top"><div class="pl-tray" role="group" aria-label="Brikker">${Object.entries(materials).map(([id,m])=>chip(id,`${m.name}: ${m.speed} km/s`)).join('')}</div>${range('angle','Vri lampene',{min:0,max:75,value:55})}</div>
    <div class="nk-stage ph-stage ph-wide"><canvas role="img" aria-label="Tre like lysstråler går skrått ned i hver sin blokk. De skifter retning ulikt mye."></canvas>
    <div class="ph-three">${['a','b','c'].map((k,i)=>`<div class="pl-target pl-drop" data-pl-target="${k}" data-pl-one data-pl-name="stoff ${i+1}"></div>`).join('')}</div></div>
    <div class="tk-row"><button type="button" class="tk-check" disabled>Sjekk</button><p class="tk-say" role="status"></p></div></div>`,
  mountFigure(card,api) {
    const order=shuffled(Object.keys(materials));let angle=55,shown=55;
    const release=mountPlace(card,Object.fromEntries(order.map((id,i)=>[id,'abc'[i]])),{...api,draft:null,onDraft:null,hint:()=>'Når farten endrer seg mye, skifter lyset også mye retning.'});
    inputs(card,(name,value)=>{angle=value;stage.wake();});
    const stage=createStage(card.querySelector('canvas'),null,{
      step(dt) {shown+=(angle-shown)*Math.min(1,dt*(stage.reduced?99:12));},
      draw(c,w,h) {
        backdrop(c,w,h);const gap=w*.02,wide=(w-gap*4)/3,surface=h*.38,foot=h-74;
        order.forEach((id,i)=>{
          const x=gap+i*(wide+gap),cx=x+wide*.5,a=shown*Math.PI/180,b=Math.asin(Math.sin(a)/materials[id].index),up=Math.min((surface-14)/Math.cos(a),wide*.47/Math.max(.01,Math.sin(a))),down=Math.min((foot-surface-6)/Math.cos(b),wide*.47/Math.max(.01,Math.sin(b)));
          const g=c.createLinearGradient(0,surface,0,foot);g.addColorStop(0,'#74b6c84d');g.addColorStop(1,'#74b6c826');c.fillStyle=g;c.beginPath();c.roundRect(x,surface,wide,foot-surface,[0,0,9,9]);c.fill();
          c.strokeStyle='#d4edf6';c.lineWidth=2;c.beginPath();c.moveTo(x,surface);c.lineTo(x+wide,surface);c.stroke();
          dashed(c,cx,surface-h*.26,cx,foot-8);
          // Where the light would have gone without the material.
          const straight=Math.min((foot-surface-6)/Math.cos(a),wide*.47/Math.max(.01,Math.sin(a)));dashed(c,cx,surface,cx+Math.sin(a)*straight,surface+Math.cos(a)*straight,'#ff9aa466');
          const from=[cx-Math.sin(a)*up,surface-Math.cos(a)*up],to=[cx+Math.sin(b)*down,surface+Math.cos(b)*down];
          beam(c,[from,[cx,surface],to],{width:2.8});
          // Short marks move along the beam and slow down inside.
          const phase=stage.reduced?0:stage.time*46;c.fillStyle='#fff';
          for (let k=0;k<14;k++) {const d=(k*24+phase)%(24*14)-24*6;if (d<-up||d*(1/materials[id].index)>down) continue;const e=d<0?d:d/materials[id].index,px=d<0?cx+Math.sin(a)*e:cx+Math.sin(b)*e,py=d<0?surface+Math.cos(a)*e:surface+Math.cos(b)*e;c.beginPath();c.arc(px,py,2.3,0,tau);c.fill();}
          label(c,'luft',x+wide-8,surface-13,{size:12.5,align:'right',color:'#a9c1cd'});label(c,'stoff '+(i+1),x+wide-8,surface+15,{size:12.5,align:'right',color:'#d4edf6'});
        });
      }
    });
    return ()=>{release();stage.dispose();};
  },
  answer:'<p>Jo mer farten endrer seg, desto mer skifter lyset retning. Diamant bremser lyset mest og gir derfor den største retningsendringen. Vann gir den minste.</p><p>Treffer lyset rett ned på overflaten, endrer farten seg, men ikke retningen. Du kan prøve det ved å vri lampene til 0 grader.</p>'
};

// ---------- What changes in glass? ----------
const intoGlass={
  id:'wf-overgang',type:'reaction',level:'Bruk',
  prompt:'En lysbølge går fra luft og inn i glass. Hva skjer med hver av disse?',
  reaction:placeHtml({
    chips:[chip('speed','Farten'),chip('length','Bølgelengden'),chip('frequency','Frekvensen')],
    board:`<div class="nk-stage ph-stage ph-low"><canvas role="img" aria-label="En bølge går fra luft og inn i glass. Inne i glasset ligger bølgetoppene tettere og flytter seg saktere. To punkter, ett i hvert stoff, gynger i samme takt."></canvas></div><div class="pl-bins ph-bins" style="--bins:3">${bin('less','Blir mindre')}${bin('same','Er lik')}${bin('more','Blir større')}</div>`
  }),
  mountFigure(card,api) {
    const release=mountPlace(card,{speed:'less',length:'less',frequency:'same'},{...api,hint:()=>'Se på avstanden mellom bølgetoppene. Tell også hvor ofte hvert av de røde punktene er på toppen.'});
    const stage=createStage(card.querySelector('canvas'),null,{
      draw(c,w,h) {
        backdrop(c,w,h);const edge=w*.52,mid=h*.55,A=h*.23,long=w*.17,short=long/1.9,t=(stage.reduced?.2:stage.time*.62)*tau;
        const at=x=>Math.sin((x<edge?(x-edge)/long:(x-edge)/short)*tau-t);
        const g=c.createLinearGradient(edge,0,w,0);g.addColorStop(0,'#86c4d64a');g.addColorStop(1,'#86c4d622');c.fillStyle=g;c.fillRect(edge,0,w-edge,h);c.strokeStyle='#d4edf6';c.lineWidth=2;c.beginPath();c.moveTo(edge,0);c.lineTo(edge,h);c.stroke();
        c.save();c.lineJoin='round';for (const [width,a] of [[9,.15],[3.2,1]]) {c.strokeStyle='#ffd75e';c.globalAlpha=a;c.lineWidth=width;c.beginPath();for (let x=0;x<=w;x+=2) c[x?'lineTo':'moveTo'](x,mid-A*at(x));c.stroke();}c.restore();
        for (const x of [edge-long*1.5,edge+short*2]) {const y=mid-A*at(x);dashed(c,x,mid-A-8,x,mid+A+8);glow(c,x,y,20,'#ff6b7d',.8);c.fillStyle='#ff6b7d';c.strokeStyle='#fff';c.lineWidth=2.2;c.beginPath();c.arc(x,y,7,0,tau);c.fill();c.stroke();}
        label(c,'luft',14,18,{size:14,align:'left'});label(c,'glass',w-14,18,{size:14,align:'right'});
      }
    });
    return ()=>{release();stage.dispose();};
  },
  answer:'<p><strong>Farten</strong> og <strong>bølgelengden</strong> blir mindre. <strong>Frekvensen</strong> er lik, for det kommer like mange bølger inn i glasset som det går videre hvert sekund.</p><p>Derfor beholder lyset fargen sin når det går gjennom glass eller vann.</p>'
};

export const lightTasks=[turnMirror,bodyMirror,heron,compareMaterials,intoGlass];
