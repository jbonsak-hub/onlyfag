import {createStage,addPauseButton,backdrop,glow,streak,photon,label,clamp,lerp,smooth,seeded} from './nucleon-engine.js?v=20261230-bf1';
import {rays,drawRay} from './rays.js?v=20261230-bf1';

const tau=Math.PI*2,beam=rays.xray.color;
export const usesHtml=`<style>
.us-model .nk-stage{height:clamp(310px,54svh,430px)}
.us-below{display:grid;grid-template-columns:minmax(0,1fr) minmax(230px,300px);align-items:center;gap:10px 34px;margin-top:12px}
.us-below p.nk-status{min-height:3em}
.us-controls{display:flex;justify-content:flex-end}
.us-controls label{display:grid;width:100%;font-size:13.5px;font-weight:650}
.us-controls label span{display:flex;justify-content:space-between}
.us-controls input{width:100%;height:30px;margin:0;accent-color:var(--green)}
.us-controls button{min-height:44px;padding:8px 20px}
.us-model canvas[data-grab]{cursor:ew-resize}.us-model canvas[data-pick]{cursor:crosshair}
@media(max-width:760px){.us-below{grid-template-columns:minmax(0,1fr)}.us-controls{justify-content:flex-start;order:-1}.us-model .ry-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%}.us-model .ry-tabs button{padding:6px 3px;font-size:12.5px}.us-below p.nk-status{min-height:4.5em}}
</style>
<div class="model nk-model us-model" id="us-model" data-model-layout="custom" data-no-animation-controls>
  <div class="ry-head"><div class="ry-tabs" role="group" aria-label="Velg bruksområde">${[['xray','Røntgen'],['ct','CT'],['pet','PET'],['therapy','Stråle\u00adbehandling'],['targeted','Målrettet behandling'],['sterile','Sterilisering']].map(([key,name])=>`<button type="button" data-us="${key}">${name}</button>`).join('')}</div></div>
  <div class="nk-stage"><canvas role="img"></canvas></div>
  <div class="us-below"><p class="nk-status" role="status"></p><div class="us-controls"></div></div>
</div>
<p>Ved medisinsk bruk må nytten være større enn risikoen. Undersøkelser og behandling har ulike mål og svært ulike doser.</p>`;

const range=(text,min,max,value)=>`<label for="us-range"><span>${text}<output></output></span><input type="range" id="us-range" min="${min}" max="${max}" value="${value}"></label>`;

// A plate slides under the hand and shows the X-ray picture.
function xray(ctx) {
  let geo,at=.3,shown=.3;
  const input=ctx.controls(range('Flytt røntgenplata',0,100,30)).querySelector('input');
  ctx.say('Bein stopper mer av røntgenstrålingen enn muskler og fett. Derfor blir bein lyse på bildet. Hva annet stopper mye stråling?');
  ctx.describe('En hånd med en røntgenplate som kan flyttes. Plata viser beina og en ring.');
  ctx.canvas.dataset.grab='';
  const set=v=>{at=clamp(v);input.value=Math.round(at*100);if (ctx.stage.paused) shown=at;ctx.stage.wake();};
  input.addEventListener('input',()=>set(input.value/100));
  // Joints from the wrist towards each fingertip, in a box of 400 x 300.
  const fingers=[[[128,176],[176,222],[218,246],[250,262]],[[142,120],[236,92],[292,76],[330,66],[358,59]],[[144,142],[244,124],[308,114],[350,108],[384,103]],[[142,162],[240,156],[300,154],[340,154],[370,155]],[[134,176],[226,188],[270,194],[300,199],[324,204]]];
  const widths=[31,29,30,28,25];
  let drag=false;
  const hand=(c,mode)=>{
    c.lineCap='round';c.lineJoin='round';
    const flesh=mode==='skin'?'#e6b18c':'#6f93ad';
    c.save();if (mode!=='skin') c.globalAlpha=.42;
    c.fillStyle=c.strokeStyle=flesh;c.beginPath();c.moveTo(-900,112);c.lineTo(86,112);c.quadraticCurveTo(120,96,150,98);c.lineTo(244,82);c.lineTo(250,196);c.quadraticCurveTo(200,218,176,226);c.quadraticCurveTo(110,214,86,196);c.lineTo(-900,200);c.fill();
    fingers.forEach((f,i)=>{c.lineWidth=widths[i];c.beginPath();c.moveTo(...f[i?1:0]);f.slice(i?2:1).forEach(p=>c.lineTo(...p));c.stroke();});
    c.restore();
    if (mode==='skin') {
      c.strokeStyle='#c98d68';c.lineWidth=2;
      fingers.forEach((f,i)=>f.slice(i?2:1,-1).forEach(([x,y],k)=>{for (const d of [-2,3]) {c.beginPath();c.moveTo(x+d,y-widths[i]*.3);c.lineTo(x+d+2,y+widths[i]*.3);c.stroke();}}));
      c.fillStyle='#f6d9c6';fingers.forEach((f,i)=>{const [x,y]=f.at(-1),[a,b]=f.at(-2);c.save();c.translate(x,y);c.rotate(Math.atan2(y-b,x-a));c.beginPath();c.roundRect(-4,-widths[i]*.28,14,widths[i]*.56,6);c.fill();c.restore();});
    } else {
      const bone=(x,y,a,b,r)=>{const g=Math.hypot(a-x,b-y);c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x));c.fillStyle='#eaf5fb';c.beginPath();c.moveTo(4,-r);c.quadraticCurveTo(g*.5,-r*.42,g-4,-r*.92);c.quadraticCurveTo(g+1,0,g-4,r*.92);c.quadraticCurveTo(g*.5,r*.42,4,r);c.quadraticCurveTo(-2,0,4,-r);c.fill();c.restore();};
      fingers.forEach((f,i)=>f.slice(1).forEach((p,k)=>bone(...f[k],...p,(i?8.6:9)-k*1.3)));
      c.fillStyle='#dcecf4';for (const [x,y,r] of [[104,130,11],[103,152,12],[104,174,10],[122,118,10],[124,139,10],[125,158,10],[120,180,9]]) {c.beginPath();c.arc(x,y,r,0,7);c.fill();}
      c.fillStyle='#eaf5fb';c.fillRect(-900,129,860,13);c.fillRect(-900,169,860,10);bone(-190,135,92,140,14);bone(-190,174,90,170,11);
    }
    // A ring
    c.save();c.translate(262,155.5);c.fillStyle=mode==='skin'?'#f0c54a':'#fff';c.beginPath();c.roundRect(-5,-17,10,34,4);c.fill();c.restore();
  };
  return {
    resize(w,h) {const s=Math.min(h*.86/300,w*.92/420);geo={w,h,s,x:w*.5-190*s,y:h*.54-158*s,pw:Math.min(w*.42,150*s+40),ph:h*.8};},
    down(x) {drag=true;this.move(x);return true;},move(x) {if (drag) set((x-geo.pw*.5-8)/(geo.w-geo.pw-16));},up() {drag=false;},
    step(dt) {shown+=(at-shown)*Math.min(1,dt*10);},
    draw(c,w,h) {
      const {s,x,y,pw,ph}=geo,px=8+shown*(w-pw-16),py=(h-ph)/2+h*.035,t=ctx.stage.time;
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a4253');g.addColorStop(1,'#1a2c3a');c.fillStyle=g;c.fillRect(0,0,w,h);
      c.save();c.translate(x,y);c.scale(s,s);hand(c,'skin');c.restore();
      // Rays from the tube above the plate
      const cone=c.createLinearGradient(0,0,0,py);cone.addColorStop(0,beam+'cc');cone.addColorStop(1,beam+'22');c.fillStyle=cone;c.beginPath();c.moveTo(px+pw*.46,0);c.lineTo(px+pw*.54,0);c.lineTo(px+pw,py);c.lineTo(px,py);c.fill();
      c.save();c.shadowColor='#000a';c.shadowBlur=20;c.fillStyle='#07121b';c.beginPath();c.roundRect(px,py,pw,ph,8);c.fill();c.restore();
      c.save();c.beginPath();c.roundRect(px,py,pw,ph,8);c.clip();c.translate(x,y);c.scale(s,s);hand(c,'xray');c.restore();
      c.strokeStyle='#b9cbd6';c.lineWidth=3;c.beginPath();c.roundRect(px,py,pw,ph,8);c.stroke();
      glow(c,px+pw/2,0,h*.13*(1+.08*Math.sin(t*20)),beam,.9);
    }
  };
}

// A slice through the body, rebuilt from measurements at many angles.
const N=128,ANGLES=72;
let scan;
function prepareScan() {
  if (scan) return scan;
  const p=new Float32Array(N*N);
  const ellipse=(cx,cy,a,b,turn,v)=>{const s=Math.sin(turn),k=Math.cos(turn);for (let j=0;j<N;j++) for (let i=0;i<N;i++) {const x=(i-N/2)/(N/2)-cx,y=(j-N/2)/(N/2)-cy,u=x*k+y*s,w=-x*s+y*k;if ((u/a)**2+(w/b)**2<1) p[j*N+i]=v;}};
  ellipse(0,0,.92,.66,0,.24);ellipse(0,0,.85,.59,0,.4);
  ellipse(-.4,-.08,.4,.4,.2,.55);ellipse(.44,-.12,.3,.26,-.3,.5);ellipse(.5,-.16,.18,.13,-.3,.12);ellipse(-.44,.3,.14,.17,.5,.62);ellipse(.44,.3,.14,.17,-.5,.62);
  ellipse(0,.36,.15,.13,0,1);ellipse(0,.5,.035,.12,0,1);ellipse(-.12,.47,.12,.03,.4,.95);ellipse(.12,.47,.12,.03,-.4,.95);ellipse(.04,.12,.075,.075,0,.68);
  for (const [x,y,r] of [[-.79,-.1,.6],[.79,-.1,-.6],[-.7,.3,-.7],[.7,.3,.7],[-.56,-.44,.9],[.56,-.44,-.9]]) ellipse(x,y,.036,.085,r,1);
  ellipse(-.5,-.2,.085,.075,0,.8);
  const rows=[];
  for (let k=0;k<ANGLES;k++) {
    const a=((k*31)%ANGLES)/ANGLES*Math.PI,ca=Math.cos(a),sa=Math.sin(a),line=new Float32Array(N*2);
    for (let j=0;j<N;j++) for (let i=0;i<N;i++) {const v=p[j*N+i];if (!v) continue;const r=(i-N/2)*ca+(j-N/2)*sa+N,n=Math.floor(r),f=r-n;line[n]+=v*(1-f);line[n+1]+=v*f;}
    const sharp=new Float32Array(N*2);
    for (let i=0;i<N*2;i++) {let sum=line[i]/4;for (let d=1;d<N;d+=2) sum-=((line[i-d]||0)+(line[i+d]||0))/(Math.PI*Math.PI*d*d);sharp[i]=sum;}
    rows.push({a,ca,sa,sharp});
  }
  return scan={p,rows};
}
function ct(ctx) {
  const {rows}=prepareScan(),sum=new Float32Array(N*N),picture=document.createElement('canvas'),body=document.createElement('canvas');
  picture.width=picture.height=body.width=body.height=N;
  const pc=picture.getContext('2d'),data=pc.createImageData(N,N);
  let used=0,wait=0,geo;
  const button=ctx.controls('<button type="button">Start på nytt</button>').querySelector('button');
  ctx.say('CT tar røntgenbilder fra mange vinkler. En datamaskin setter dem sammen til et bilde av et snitt gjennom kroppen. Hvor mange vinkler trengs før du ser beina tydelig?');
  ctx.describe('En CT-maskin roterer rundt en pasient. Snittbildet blir tydeligere for hver vinkel.');
  const add=()=>{const {ca,sa,sharp}=rows[used++];for (let j=0;j<N;j++) for (let i=0;i<N;i++) {const r=(i-N/2)*ca+(j-N/2)*sa+N,n=Math.floor(r),f=r-n;sum[j*N+i]+=sharp[n]*(1-f)+sharp[n+1]*f;}};
  const paint=()=>{const k=used?Math.PI/used:0;for (let i=0;i<N*N;i++) {const v=255*clamp((sum[i]*k-.02)/.95);data.data[i*4]=v*.93;data.data[i*4+1]=v*.98;data.data[i*4+2]=Math.min(255,v*1.04);data.data[i*4+3]=255;}pc.putImageData(data,0,0);};
  const restart=()=>{sum.fill(0);used=0;wait=.5;if (ctx.stage.reduced) while (used<ANGLES) add();paint();};
  button.addEventListener('click',()=>{restart();ctx.play();ctx.stage.wake();});
  restart();
  return {
    resize(w,h) {const narrow=w<620;geo=narrow?{x:w*.5,y:h*.27,r:h*.225,px:w*.5,py:h*.755,ps:h*.4}:{x:w*.27,y:h*.51,r:h*.4,px:w*.72,py:h*.49,ps:h*.82};},
    step(dt) {wait-=dt;if (wait<0&&used<ANGLES) {add();paint();wait=used<6?.55:used<20?.16:.06;}},
    draw(c,w,h) {
      const {x,y,r,px,py,ps}=geo,a=rows[Math.max(0,used-1)].a+Math.PI/2;
      backdrop(c,w,h);
      c.lineWidth=r*.24;c.strokeStyle='#cfdbe2';c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.lineWidth=r*.17;c.strokeStyle='#8fa4b1';c.stroke();
      c.fillStyle='#0b1a25';c.beginPath();c.arc(x,y,r*.88,0,7);c.fill();
      c.fillStyle='#4a6172';c.beginPath();c.roundRect(x-r*.62,y+r*.42,r*1.24,r*.1,4);c.fill();
      c.fillStyle='#e6b18c';c.beginPath();c.ellipse(x,y+r*.08,r*.56,r*.4,0,0,7);c.fill();c.fillStyle='#b5664f';c.beginPath();c.ellipse(x,y+r*.08,r*.5,r*.345,0,0,7);c.fill();c.fillStyle='#f1ead9';c.beginPath();c.arc(x,y+r*.3,r*.08,0,7);c.fill();
      if (used<ANGLES||ctx.stage.paused) {
        const sx=x+Math.cos(a)*r*.86,sy=y+Math.sin(a)*r*.86;
        c.fillStyle=beam+'44';c.beginPath();c.moveTo(sx,sy);for (let i=0;i<=8;i++) {const b=a+Math.PI-.62+i*.155;c.lineTo(x+Math.cos(b)*r*.86,y+Math.sin(b)*r*.86);}c.fill();
        glow(c,sx,sy,r*.3,beam,1);
      }
      c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#2b6f8f';c.beginPath();c.roundRect(r*.87,-r*.15,r*.25,r*.3,4);c.fill();c.restore();
      c.save();c.beginPath();c.roundRect(px-ps/2,py-ps*.4,ps,ps*.8,10);c.clip();c.fillStyle='#000';c.fillRect(px-ps/2,py-ps/2,ps,ps);c.imageSmoothingEnabled=true;c.drawImage(picture,px-ps/2,py-ps/2,ps,ps);c.restore();
      c.strokeStyle='#4c6675';c.lineWidth=1.5;c.beginPath();c.roundRect(px-ps/2,py-ps*.4,ps,ps*.8,10);c.stroke();
      label(c,used===1?'1 vinkel':`${used} vinkler`,px,py+ps*.4+(w<620?13:17),{size:15,halo:false});
    }
  };
}

const torso=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.ellipse(0,-150,31,38,0,0,7);c.roundRect(-14,-118,28,30,8);c.fill();c.beginPath();c.moveTo(-76,-74);c.quadraticCurveTo(-70,-92,-34,-94);c.lineTo(34,-94);c.quadraticCurveTo(70,-92,76,-74);c.lineTo(90,60);c.quadraticCurveTo(84,72,74,60);c.lineTo(58,-34);c.lineTo(54,60);c.quadraticCurveTo(60,110,58,150);c.lineTo(-58,150);c.quadraticCurveTo(-60,110,-54,60);c.lineTo(-58,-34);c.lineTo(-74,60);c.quadraticCurveTo(-84,72,-90,60);c.closePath();c.fill();c.restore();};
// A tracer gathers in one place. Two photons leave in opposite directions.
function pet(ctx) {
  let geo,spot,dots,lines,heat,found,age,miss;
  ctx.canvas.dataset.pick='';
  const spots=[[-26,-52],[27,-46],[-24,18],[26,30],[2,72],[0,-12]];
  const again=ctx.controls('<button type="button">Ny pasient</button>').querySelector('button');
  again.addEventListener('click',()=>{start();ctx.play();ctx.stage.wake();});
  function start() {
    spot=spots[Math.floor(Math.random()*spots.length)];dots=[];lines=[];heat=[];found=false;miss=0;age=0;
    ctx.say('Pasienten har fått et radioaktivt sporstoff i blodet. Kreftsvulster tar opp mye av det. Klikk der du tror svulsten er.');
    ctx.describe('En pasient med et radioaktivt sporstoff i kroppen, omgitt av detektorer.');
    if (ctx.stage.reduced) for (let i=0;i<240;i++) {age+=.1;emit();lines=[];}
  }
  const inside=()=>{const y=-86+Math.random()*226;return [(Math.random()-.5)*(y>-40?92:128),y];};
  function emit() {
    const near=Math.random()<smooth(2,9,age)*.62,[x,y]=near?[spot[0]+(Math.random()+Math.random()-1)*15,spot[1]+(Math.random()+Math.random()-1)*15]:inside();
    heat.push([x,y]);if (heat.length>900) heat.shift();
    lines.push({x,y,a:Math.random()*Math.PI,age:0});
  }
  start();
  return {
    resize(w,h) {const s=h/340;geo={w,h,s,x:w*.5,y:h*.55,rx:Math.min(w*.47,h*.86),ry:h*.46};},
    down(px,py) {
      if (found) return false;
      const x=(px-geo.x)/geo.s,y=(py-geo.y)/geo.s;
      if (Math.hypot(x-spot[0],y-spot[1])<21) {found=true;ctx.say('<strong>Riktig!</strong> Her er det mest sporstoff. PET viser hvor cellene er mest aktive. Røntgen og CT viser hvordan kroppen er bygd.');}
      else {miss=1;ctx.say(age<6?'Vent litt. Det tar tid før sporstoffet har samlet seg.':'Ikke her. Se etter stedet der flest prikker samler seg.');}
      ctx.play();ctx.stage.wake();return false;
    },
    step(dt) {
      age+=dt;miss=Math.max(0,miss-dt*2);
      while (dots.length<70) dots.push({p:inside(),a:Math.random()*6.3,home:Math.random()<.55});
      for (const d of dots) {d.a+=(Math.random()-.5)*dt*9;d.p[0]+=Math.cos(d.a)*16*dt;d.p[1]+=Math.sin(d.a)*16*dt;if (d.home) {const k=dt*.35*smooth(1,5,age);d.p[0]+=(spot[0]-d.p[0])*k;d.p[1]+=(spot[1]-d.p[1])*k;}if (Math.abs(d.p[0])>44||d.p[1]<-84||d.p[1]>138) {d.a=Math.atan2(20-d.p[1],-d.p[0])+(Math.random()-.5);d.p[0]=clamp(d.p[0],-46,46);d.p[1]=clamp(d.p[1],-86,140);}}
      if (Math.random()<dt*20) emit();
      for (const l of lines) l.age+=dt;lines=lines.filter(l=>l.age<.75);
    },
    draw(c,w,h) {
      const {x,y,s,rx,ry}=geo,at=p=>[x+p[0]*s,y+p[1]*s];
      backdrop(c,w,h);
      // Ring of detectors
      const n=44;for (let i=0;i<n;i++) {const a=i/n*tau;c.save();c.translate(x+Math.cos(a)*rx,h*.5+Math.sin(a)*ry);c.rotate(Math.atan2(Math.sin(a)*rx,Math.cos(a)*ry));c.fillStyle='#456275';c.beginPath();c.roundRect(-5,-h*.026,11,h*.052,3);c.fill();c.restore();}
      c.fillStyle='#2c4c60';torso(c,x,y,s);
      for (const p of heat) glow(c,...at(p),10*s,found?'#ffb23e':'#ff8a3a',.13);
      for (const d of dots) {c.fillStyle='#ffe28c';c.beginPath();c.arc(...at(d.p),1.7,0,7);c.fill();}
      for (const l of lines) {
        const [px,py]=at([l.x,l.y]);glow(c,px,py,13,'#fff0b8',1-l.age*2);
        for (const dir of [0,Math.PI]) {
          const a=l.a+dir,ex=Math.cos(a)/rx,ey=Math.sin(a)/ry,ox=(px-x)/rx,oy=(py-h*.5)/ry,A=ex*ex+ey*ey,B=ox*ex+oy*ey,C=ox*ox+oy*oy-1,end=(-B+Math.sqrt(B*B-A*C))/A,d=Math.min(end,l.age*h*1.7);
          if (d<end) {const u=12;photon(c,px+Math.cos(a)*d,py+Math.sin(a)*d,a,u,rays.gamma.color,.95,ctx.stage.time*14);}
          else glow(c,px+Math.cos(a)*end,py+Math.sin(a)*end,17,'#8fe0ff',1.4-l.age*1.8);
        }
      }
      if (found) {const [px,py]=at(spot);c.strokeStyle='#8df0b4';c.lineWidth=3;c.beginPath();c.arc(px,py,21*s,0,7);c.stroke();label(c,'svulst',px+(spot[0]<0?-1:1)*58*s,py,{size:15,color:'#a9f5c8'});}
      if (w>620) label(c,'detektorer',x+rx*.86,h*.94,{size:13,color:'#c7dae2'});
    }
  };
}

// The same dose to the tumour, shared between several directions.
function therapy(ctx) {
  let geo,n=1,shown=1,map=null,spin=0;
  const box=ctx.controls(range('Antall retninger',1,9,1)),input=box.querySelector('input'),out=box.querySelector('output');
  ctx.describe('Et snitt gjennom kroppen med en svulst. Stråler fra flere retninger krysser hverandre i svulsten.');
  const angles=()=>Array.from({length:n},(_,i)=>-Math.PI/2+i*Math.PI/n+(i%2?Math.PI:0));
  // No two beams follow the same line through the body.
  const tx=.2,ty=-.02,bw=.16;
  function say() {out.textContent=n;const other=Math.round(100/n);ctx.say(n===1?'Med én stråle får det friske vevet foran svulsten like stor dose som svulsten. Prøv flere retninger.':`Svulsten får hele dosen. Det friske vevet får høyst rundt <strong>${other} %</strong> langs hver stråle. ${n>5?'Slik kan kreftcellene bli ødelagt mens friske celler rundt blir skånet.':'Hva skjer med enda flere retninger?'}`);}
  function compute() {
    const W=180,H=130;map=document.createElement('canvas');map.width=W;map.height=H;
    const c=map.getContext('2d'),image=c.createImageData(W,H),list=angles();
    for (let j=0;j<H;j++) for (let i=0;i<W;i++) {
      const x=(i/W-.5)*2.7,y=(j/H-.5)*1.95;let v=0;
      for (const a of list) {const dx=x-tx,dy=y-ty,across=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));v+=(1-smooth(bw*.8,bw*1.15,across))/n;}
      const k=(i+j*W)*4,body=(x/1.16)**2+(y/.8)**2<1;
      const q=Math.min(1,v);image.data[k]=lerp(60,255,Math.min(1,q*1.7));image.data[k+1]=lerp(120,q>.6?232:120,q);image.data[k+2]=lerp(255,40,Math.min(1,q*1.5));image.data[k+3]=(body?235:0)*Math.min(1,q*.95+(q>.02?.14:0));
    }
    c.putImageData(image,0,0);
  }
  input.addEventListener('input',()=>{n=Number(input.value);say();compute();ctx.play();ctx.stage.wake();});
  say();compute();
  return {
    resize(w,h) {const s=Math.min(h*.43/.8,w*.42/1.16);geo={w,h,s,x:w*.5,y:h*.5};},
    step(dt) {shown+=(n-shown)*Math.min(1,dt*5);spin+=dt;},
    draw(c,w,h) {
      const {s,x,y}=geo;backdrop(c,w,h);
      c.fillStyle='#e6b18c';c.beginPath();c.ellipse(x,y,s*1.19,s*.83,0,0,7);c.fill();c.fillStyle='#7c4a43';c.beginPath();c.ellipse(x,y,s*1.13,s*.77,0,0,7);c.fill();
      c.fillStyle='#4f6d86';for (const [a,b,r,q,k] of [[-.58,-.1,.38,.5,.1],[.62,-.1,.36,.5,-.1]]) {c.beginPath();c.ellipse(x+a*s,y+b*s,r*s,q*s,k,0,7);c.fill();}
      c.fillStyle='#a34d4d';c.beginPath();c.ellipse(x-.1*s,y-.22*s,.24*s,.28*s,.5,0,7);c.fill();
      c.fillStyle='#efe6d2';c.beginPath();c.arc(x,y+.52*s,.13*s,0,7);c.fill();c.fillStyle='#d8b45a';c.beginPath();c.arc(x,y+.52*s,.05*s,0,7);c.fill();
      for (const a of angles()) {
        const cx=x+tx*s,cy=y+ty*s,far=s*1.95,sx=cx+Math.cos(a)*far,sy=cy+Math.sin(a)*far;
        c.save();c.strokeStyle=beam;c.globalAlpha=.16;c.lineWidth=bw*2*s;c.beginPath();c.moveTo(sx,sy);c.lineTo(cx-Math.cos(a)*far,cy-Math.sin(a)*far);c.stroke();c.restore();
        for (let i=0;i<5;i++) {const u=(spin*.55+i/5)%1,d=lerp(far,-far*.8,u);photon(c,cx+Math.cos(a)*d-Math.sin(a)*bw*s*.7*Math.sin(i*9),cy+Math.sin(a)*d+Math.cos(a)*bw*s*.7*Math.sin(i*9),a+Math.PI,s*.065,'#e4f3ff',.8*Math.sin(u*Math.PI),spin*14);}
      }
      c.drawImage(map,x-1.35*s,y-.975*s,2.7*s,1.95*s);
      c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(x+tx*s,y+ty*s,bw*.98*s,0,7);c.stroke();
      if (w>560) {
        label(c,'svulst',x+tx*s,y+ty*s-bw*s-13,{size:14});
        for (const [k,[name,v]] of [['svulst',1],['friskt vev',1/shown]].entries()) {const yy=h*.14+k*46,bwid=Math.min(150,w*.13);label(c,name,w-18,yy,{size:13,align:'right',halo:false,color:'#d5e4ea'});c.fillStyle='#22404f';c.beginPath();c.roundRect(w-18-bwid,yy+10,bwid,10,5);c.fill();c.fillStyle=k?'#8fc4f0':'#ffc04d';c.beginPath();c.roundRect(w-18-bwid,yy+10,Math.max(10,bwid*v),10,5);c.fill();}
      }
    }
  };
}

// Molecules carry alpha emitters to cancer cells.
function targeted(ctx) {
  let geo,cells=[],drugs=[],tracks=[],started,ended;
  const button=ctx.controls('<button type="button">Slipp inn medisinen</button>').querySelector('button');
  ctx.describe('Friske celler og kreftceller. Molekyler med et radioaktivt stoff fester seg til kreftcellene.');
  function start() {
    const {w,h}=geo,r=clamp(h*.062,17,25),random=seeded(4),gap=r*2.12,cols=Math.ceil(w/gap)+1;cells=[];drugs=[];tracks=[];started=ended=false;
    const centers=w>620?[[.36,.45,.14],[.7,.62,.1]]:[[.35,.32,.22],[.68,.72,.18]];
    for (let j=0;j*gap*.88<h+r;j++) for (let i=0;i<cols;i++) {const x=i*gap+(j%2?gap/2:0)+(random()-.5)*5,y=j*gap*.88+(random()-.5)*5;cells.push({x,y,r,bad:centers.some(([a,b,q])=>Math.hypot(x-a*w,y-b*h)<q*Math.min(w,h*2.2)),hit:0,dead:0,seed:random()*9});}
    button.textContent='Slipp inn medisinen';ctx.say('De røde cellene er kreftceller. Medisinen er et molekyl som bærer på et radioaktivt stoff og fester seg til slike celler.');
  }
  button.addEventListener('click',()=>{if (started) start();started=true;button.textContent='Start på nytt';ctx.say('Følg de gule molekylene.');ctx.play();ctx.stage.wake();});
  return {
    resize(w,h) {geo={w,h};start();},
    step(dt) {
      if (!started) return;
      const bad=cells.filter(q=>q.bad&&!q.dead);
      if (!ended&&drugs.length<46&&Math.random()<dt*14&&bad.length) {const t=bad[Math.floor(Math.random()*bad.length)],a=Math.random()*tau;drugs.push({x:-15,y:Math.random()*geo.h,t,a,wait:.8+Math.random()*2.5});}
      for (const d of drugs) {
        const gx=d.t.x+Math.cos(d.a)*d.t.r,gy=d.t.y+Math.sin(d.a)*d.t.r,l=Math.hypot(gx-d.x,gy-d.y);
        if (l>4) {d.x+=(gx-d.x)/l*geo.w*.3*dt+Math.sin(ctx.stage.time*5+d.wait*9)*14*dt;d.y+=(gy-d.y)/l*geo.w*.3*dt+Math.cos(ctx.stage.time*4+d.wait*7)*22*dt;}
        else {
          d.wait-=dt;
          if (d.wait<0) {d.gone=true;const a=Math.random()*tau,len=d.t.r*3.1;tracks.push({x:d.x,y:d.y,a,len,age:0});for (const q of cells) {const u=clamp((q.x-d.x)*Math.cos(a)+(q.y-d.y)*Math.sin(a),0,len);if (Math.hypot(d.x+Math.cos(a)*u-q.x,d.y+Math.sin(a)*u-q.y)<q.r*.8) q.hit++;}d.t.hit++;}
        }
      }
      drugs=drugs.filter(d=>!d.gone);
      for (const q of cells) if (q.hit>1&&q.dead<1) q.dead=Math.min(1,q.dead+dt*.8||.01);
      for (const t of tracks) t.age+=dt;tracks=tracks.filter(t=>t.age<.8);
      if (!ended&&!bad.length) {ended=true;ctx.say('Alfapartiklene ødela kreftcellene. De stopper etter noen få cellebredder. Derfor overlevde de fleste friske cellene rundt.');}
    },
    draw(c,w,h) {
      c.fillStyle='#0f2836';c.fillRect(0,0,w,h);
      for (const q of cells) {
        const k=1-q.dead*.45,wob=Math.sin(ctx.stage.time*1.3+q.seed)*.8;c.globalAlpha=1-q.dead*.72;
        c.fillStyle=q.bad?'#a83f55':'#2f6379';c.beginPath();c.ellipse(q.x,q.y,(q.r+wob)*k,(q.r-wob)*k,0,0,7);c.fill();c.strokeStyle=q.bad?'#e77b90':'#5b9ab3';c.lineWidth=1.6;c.stroke();
        c.fillStyle=q.bad?'#5e1629':'#17384a';c.beginPath();c.arc(q.x+2,q.y+1,q.r*(q.bad?.5:.38)*k,0,7);c.fill();c.globalAlpha=1;
      }
      for (const t of tracks) {const u=Math.min(1,t.age*3.4),x=t.x+Math.cos(t.a)*t.len*u,y=t.y+Math.sin(t.a)*t.len*u;c.globalAlpha=clamp(1.6-t.age*2);streak(c,t.x,t.y,x,y,rays.alpha.color,5);glow(c,t.x,t.y,26,'#fff0b8',1-t.age*1.5);if (u<1) drawRay(c,'alpha',x,y,t.a,11,5,0);c.globalAlpha=1;}
      for (const d of drugs) {glow(c,d.x,d.y,15,'#ffe27a',.9);c.strokeStyle='#fff3c4';c.lineWidth=2.6;c.lineCap='round';const a=Math.atan2(d.t.y-d.y,d.t.x-d.x);c.beginPath();c.moveTo(d.x,d.y);c.lineTo(d.x+Math.cos(a)*8,d.y+Math.sin(a)*8);for (const e of [-.7,.7]) {c.moveTo(d.x+Math.cos(a)*8,d.y+Math.sin(a)*8);c.lineTo(d.x+Math.cos(a+e)*14,d.y+Math.sin(a+e)*14);}c.stroke();c.fillStyle='#ffd54a';c.beginPath();c.arc(d.x,d.y,4.2,0,7);c.fill();}
      const bad=cells.filter(q=>q.bad&&!q.dead).length,total=cells.filter(q=>q.bad).length,text=`kreftceller: ${bad} av ${total}`;
      c.fillStyle='#0b1a25d9';c.beginPath();c.roundRect(10,h-40,176,30,8);c.fill();label(c,text,98,h-25,{size:14,halo:false,color:'#ffb3c0'});
    }
  };
}

// Sealed syringes pass a gamma source on a belt.
function sterile(ctx) {
  let geo,packs=[],shift=0,speed=35,sparks=[],last=null;
  const box=ctx.controls(range('Fart på båndet',10,100,75)),input=box.querySelector('input'),out=box.querySelector('output');speed=75;
  ctx.describe('Innpakkede sprøyter på et samlebånd passerer en gammakilde.');
  const text=()=>{out.textContent=speed<38?'sakte':speed<68?'middels':'raskt';};
  const intro='Bakterier sitter på sprøytene, selv om de er pakket inn. Hvor fort kan båndet gå hvis alle bakteriene skal bli drept?';
  ctx.say(intro);text();
  input.addEventListener('input',()=>{speed=Number(input.value);text();ctx.say('Følg en sprøyte forbi kilden og se hvor mange bakterier som er igjen.');ctx.play();ctx.stage.wake();});
  const fresh=x=>({x,germs:Array.from({length:14},()=>({x:Math.random()*.8-.4,y:Math.random()*.5-.25,a:Math.random()*6.3,life:.5+Math.random()*.95,gone:0}))});
  return {
    resize(w,h) {const pw=clamp(w*.15,92,150);geo={w,h,pw,gap:pw*1.38,y:h*.6,sx:w*.5,sy:h*.16};packs=[];for (let x=-geo.gap;x<w*.36;x+=geo.gap) packs.push(fresh(x));for (let x=(packs.at(-1).x)+geo.gap;x<w+geo.gap;x+=geo.gap) {const p=fresh(x);p.germs.forEach(g=>{g.life-=speedDose(speed,x);if (g.life<0) g.gone=1;});packs.push(p);}packs.sort((a,b)=>a.x-b.x);},
    step(dt) {
      const {w,gap,pw,sx}=geo,v=w*(.02+speed/100*.17)*dt;shift+=v;
      for (const p of packs) {
        p.x+=v;const d=Math.abs(p.x-sx),near=Math.max(0,1-d/(w*.23));
        for (const g of p.germs) {g.life-=near*dt*.62;if (g.life<0) {if (!g.gone) sparks.push({p,g,age:0});g.gone=Math.min(1,g.gone+dt*3||.01);}g.a+=(Math.random()-.5)*dt*8;}
        if (!p.done&&p.x>sx+w*.24) {p.done=true;const left=p.germs.filter(g=>g.life>=0).length;ctx.say(left?`<strong>${left} av 14</strong> bakterier overlevde. Sprøyta fikk for liten dose.`:'<strong>Alle bakteriene er drept.</strong> Gammastrålingen går tvers gjennom emballasjen. Sprøyta blir ikke radioaktiv.');}
      }
      if (packs.at(-1).x>w+gap) packs.pop();
      if (packs[0].x>0) packs.unshift(fresh(packs[0].x-gap));
      for (const s of sparks) s.age+=dt;sparks=sparks.filter(s=>s.age<.5);
    },
    draw(c,w,h) {
      const {pw,y,sx,sy}=geo,ph=pw*.62,t=ctx.stage.time;backdrop(c,w,h);
      const zone=c.createLinearGradient(sx-w*.23,0,sx+w*.23,0);zone.addColorStop(0,'#75cbe700');zone.addColorStop(.5,'#75cbe72e');zone.addColorStop(1,'#75cbe700');c.fillStyle=zone;c.fillRect(sx-w*.23,0,w*.46,h);
      for (let i=0;i<26;i++) {const u=(t*.75+i*.381)%1,a=Math.PI/2+Math.sin(i*7.3)*.82,d=u*h*1.05;photon(c,sx+Math.cos(a)*d,sy+Math.sin(a)*d,a,11,rays.gamma.color,Math.sin(u*Math.PI),t*14);}
      c.fillStyle='#41596a';c.beginPath();c.roundRect(-10,y+ph*.62,w+20,h*.075,8);c.fill();
      for (let x=(shift%34)-34;x<w+34;x+=34) {c.fillStyle='#8299a6';c.beginPath();c.arc(x,y+ph*.62+h*.0375,h*.022,0,7);c.fill();c.strokeStyle='#30434f';c.lineWidth=2;c.beginPath();c.moveTo(x,y+ph*.62+h*.0375);c.lineTo(x+Math.cos(shift/8)*h*.018,y+ph*.62+h*.0375+Math.sin(shift/8)*h*.018);c.stroke();}
      for (const p of packs) {
        c.save();c.translate(p.x,y+ph*.12);
        c.fillStyle='#dcebf2';c.globalAlpha=.94;c.beginPath();c.roundRect(-pw/2,-ph/2,pw,ph,8);c.fill();c.globalAlpha=1;c.strokeStyle='#9db8c6';c.lineWidth=1.5;c.setLineDash([4,3]);c.beginPath();c.roundRect(-pw/2+5,-ph/2+5,pw-10,ph-10,5);c.stroke();c.setLineDash([]);
        const k=pw/130;c.scale(k,k);c.fillStyle='#fff';c.strokeStyle='#5d7f92';c.lineWidth=2;c.beginPath();c.roundRect(-30,-10,58,20,3);c.fill();c.stroke();c.beginPath();c.roundRect(-34,-15,5,30,2);c.fill();c.stroke();c.beginPath();c.roundRect(-54,-3,21,6,2);c.fill();c.stroke();c.beginPath();c.roundRect(-57,-11,5,22,2);c.fill();c.stroke();c.beginPath();c.moveTo(28,-4);c.lineTo(36,-2);c.lineTo(56,0);c.lineTo(36,2);c.lineTo(28,4);c.stroke();for (let i=0;i<5;i++) {c.beginPath();c.moveTo(-20+i*9,-9);c.lineTo(-20+i*9,-3);c.stroke();}
        c.restore();
        for (const g of p.germs) {if (g.gone>=1) continue;const gx=p.x+g.x*pw,gy=y+ph*.12+g.y*ph*1.3;c.save();c.translate(gx,gy);c.rotate(g.a);c.globalAlpha=1-g.gone;c.fillStyle='#4c9a4f';c.strokeStyle='#225c2b';c.lineWidth=1.3;c.beginPath();c.roundRect(-6,-3,12,6,3);c.fill();c.stroke();c.restore();}
      }
      for (const s of sparks) glow(c,s.p.x+s.g.x*pw,y+ph*.12+s.g.y*ph*1.3,16,'#fff0b8',1-s.age*2);
      c.fillStyle='#8393a0';c.beginPath();c.roundRect(sx-w*.05-12,-6,w*.1+24,sy+2,10);c.fill();
      glow(c,sx,sy,h*.17*(1+.05*Math.sin(t*7)),'#ffe08a',.95);c.fillStyle='#fff2c0';c.beginPath();c.arc(sx,sy,h*.035,0,7);c.fill();
      if (w>560) label(c,'gammakilde',sx+h*.08,sy-3,{size:14,align:'left'});
    }
  };
  function speedDose(v,x) {return x>geo.sx?.62*geo.w*.23/(geo.w*(.02+v/100*.17)):0;}
}

const scenes={xray,ct,pet,therapy,targeted,sterile};
export function mountUses(scope,api) {
  const canvas=scope.querySelector('canvas'),status=scope.querySelector('.nk-status'),controls=scope.querySelector('.us-controls'),tabs=[...scope.querySelectorAll('[data-us]')];
  let scene={draw(){}};
  const stage=createStage(canvas,api,{resize:(w,h)=>scene.resize?.(w,h),step:dt=>scene.step?.(dt),draw:(c,w,h)=>scene.draw(c,w,h)});
  const pause=addPauseButton(stage,scope.querySelector('.ry-head'));
  const ctx={stage,canvas,play:pause.play,say:html=>{status.innerHTML=html;},describe:text=>canvas.setAttribute('aria-label',text),controls:html=>{controls.innerHTML=html;return controls;}};
  function open(key) {
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.us===key)));
    delete canvas.dataset.grab;delete canvas.dataset.pick;controls.replaceChildren();
    scene=scenes[key](ctx);
    if (stage.width) scene.resize(stage.width,stage.height);
    stage.wake();
  }
  scope.addEventListener('click',event=>{const b=event.target.closest('[data-us]');if (b) open(b.dataset.us);});
  const at=event=>{const r=canvas.getBoundingClientRect();return [event.clientX-r.left,event.clientY-r.top];};
  canvas.addEventListener('pointerdown',event=>{if (scene.down?.(...at(event))) {canvas.setPointerCapture(event.pointerId);event.preventDefault();}});
  canvas.addEventListener('pointermove',event=>scene.move?.(...at(event)));
  for (const type of ['pointerup','pointercancel']) canvas.addEventListener(type,()=>scene.up?.());
  open('xray');
  return ()=>stage.dispose();
}
