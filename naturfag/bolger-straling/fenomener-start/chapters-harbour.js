import {smooth,seeded} from '../nucleon-engine.js?v=20261230-bf1';
import {tau,kid} from '../bolger-start/wave-kit.js?v=20261230-bf1';
import {line} from './parts.js?v=20261230-bf1';
import {filmColor} from './chapters-meet.js?v=20261230-bf1';

// Every place shows one phenomenon. Positions are shares of the stage.
export const places=[
  {id:'refleksjon',name:'Refleksjon',what:'Huset speiler seg i vannet',at:[.13,.52],means:'En bølge treffer en flate og blir sendt tilbake.',found:'Vannet sender lyset fra huset tilbake, som et speil.'},
  {id:'boyning',name:'Bøyning',what:'Bølgene innenfor moloen',at:[.43,.535],means:'Bølger sprer seg bak en åpning eller en kant.',found:'Bølgene sprer seg som halvsirkler bak åpningen i moloen.'},
  {id:'fargespredning',name:'Fargespredning',what:'Regnbuen',at:[.655,.175],means:'Farger skiller lag fordi de brytes ulikt.',found:'Regndråpene bryter rødt og fiolett lys ulikt, så fargene skiller lag.'},
  {id:'doppler',name:'Dopplereffekt',what:'Ambulansen som kjører forbi',at:[.16,.705],means:'En lyd høres lysere eller mørkere ut fordi kilden beveger seg.',found:'Sirenen høres lys ut når ambulansen kommer mot deg, og mørk når den kjører bort.'},
  {id:'resonans',name:'Resonans',what:'Barnet på huska',at:[.86,.63],means:'Små dytt i riktig rytme gir store svingninger.',found:'Dyttene følger rytmen til huska. Derfor går den høyere og høyere.'},
  {id:'interferens',name:'Interferens',what:'Såpeboblene',at:[.6,.715],means:'Bølger møtes og forsterker eller svekker hverandre.',found:'Lys fra forsiden og baksiden av såpehinna møtes. Noen farger slokker, og andre blir sterkere.'},
  {id:'brytning',name:'Brytning',what:'Sugerøret i glasset',at:[.245,.885],means:'En bølge skifter retning når den går over i et nytt stoff.',found:'Lyset skifter retning når det går ut av vannet. Derfor ser sugerøret knekt ut.'}
];
export const harbourChapter={id:'havna',nav:'Finn dem',title:'Sju bølgefenomener i ett bilde',mount(ctx) {
  const {stage}=ctx,order=places.map((p,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]),found=new Set();
  let at=0,task,busy=false,flash=0,last=-1;
  ctx.describe('En havn etter et regnvær. Det er regnbue over fjorden, et hus ved vannet, en molo med en åpning, en ambulanse på veien, et barn på en huske, et barn som blåser såpebobler, og et glass med sugerør på et bord.');
  const spots=ctx.over(places.map((p,i)=>`<button type="button" data-spot="${i}" aria-label="${p.what}" style="left:${p.at[0]*100}%;top:${p.at[1]*100}%"></button>`).join(''),'f2-spots');
  const list=()=>ctx.controls(`<ul class="f2-names">${places.map((p,i)=>`<li${found.has(i)?' data-found':i===order[at]?' data-now':''}>${p.name}</li>`).join('')}</ul>`);
  const ask=()=>{busy=false;list();task=ctx.task(`Trykk på det stedet i bildet som viser <strong>${places[order[at]].name.toLowerCase()}</strong>.`);};
  ask();
  spots.addEventListener('click',event=>{
    const b=event.target.closest('button');if (!b||busy) return;
    const i=Number(b.dataset.spot),want=order[at];
    if (found.has(i)) return;
    if (i!==want) {b.dataset.wrong='';setTimeout(()=>delete b.dataset.wrong,900);task.hint(places[want].means);return;}
    found.add(i);b.dataset.found='';b.setAttribute('aria-label',places[i].what+' (funnet)');last=i;flash=1;at++;busy=true;list();task.complete(`<strong>${places[i].name}:</strong> ${places[i].found}`);
    if (at<places.length) {
      const next=ctx.controls(`<ul class="f2-names">${places.map((p,k)=>`<li${found.has(k)?' data-found':''}>${p.name}</li>`).join('')}</ul><div class="w2-row"><button type="button" id="f2-next">Finn neste</button></div>`);
      next.querySelector('#f2-next').addEventListener('click',()=>{ask();b.blur();});
    } else {
      ctx.finish();const box=document.createElement('div');box.className='r2-end a2-end';box.innerHTML='<a href="#fenomener/oppgaver" data-route="fenomener/oppgaver">Oppgavebank</a><a href="#fenomener/fagstoff" data-route="fenomener/fagstoff">Fagstoff</a>';ctx.extra(box);
    }
    stage.wake();
  });
  return {
    step(dt){flash=Math.max(0,flash-dt*.9);},
    draw(c,w,h) {
      const s=Math.min(w/640,h/430),t=stage.reduced?1.3:stage.time,shore=h*.42,quay=h*.655,X=v=>v*w,Y=v=>v*h;
      const sky=c.createLinearGradient(0,0,0,shore);sky.addColorStop(0,'#4c6f98');sky.addColorStop(.6,'#8fb0c8');sky.addColorStop(1,'#e9dcc0');c.fillStyle=sky;c.fillRect(0,0,w,h);
      // The rainbow and a shower far away.
      const rx=X(.7),ry=shore+h*.04,R=Math.min(h*.33,w*.3);c.save();c.beginPath();c.rect(0,0,w,shore);c.clip();const colors=['#8f5bff','#4d7bff','#2fc6e8','#46d977','#f3e94a','#ff9d33','#ff5548'];colors.forEach((color,i)=>{c.globalAlpha=.62;c.strokeStyle=color;c.lineWidth=R*.024+1;c.beginPath();c.arc(rx,ry,R*(.86+i*.024),Math.PI,tau);c.stroke();});c.restore();
      for (const [a,b,k] of [[.1,.07,.09],[.2,.05,.12],[.92,.06,.12],[.8,.04,.09]]) {c.fillStyle='#eef3f6cc';c.beginPath();c.ellipse(X(a),Y(b)+k*h*.3,k*w,k*h*.32,0,0,tau);c.fill();}
      // Mountains, the far shore and the fjord.
      for (const [color,base,wave,p] of [['#7d9bb0',.17,.07,2.3],['#5b8578',.085,.035,4.1]]) {c.fillStyle=color;c.beginPath();c.moveTo(0,shore);for (let x=0;x<=w;x+=6) c.lineTo(x,shore-h*(base+wave*Math.sin(x/w*p*4+p*1.7)+wave*.3*Math.sin(x/w*p*13)));c.lineTo(w,shore);c.fill();}
      const water=c.createLinearGradient(0,shore,0,quay);water.addColorStop(0,'#a9c3c8');water.addColorStop(.25,'#5e94a8');water.addColorStop(1,'#2d667f');c.fillStyle=water;c.fillRect(0,shore,w,quay-shore);
      // A house on the shore and its picture in the calm water.
      const house=(up,alpha)=>{c.save();c.translate(X(.13),shore+1);c.scale(s*1.15,s*1.15*up);c.globalAlpha=alpha;c.fillStyle='#6b7f63';c.beginPath();c.ellipse(0,0,74,7,0,Math.PI,tau);c.fill();c.fillStyle='#b8392f';c.fillRect(-30,-33,60,33);c.fillStyle='#8f2a24';c.fillRect(14,-33,16,33);c.fillStyle='#3d3a3c';c.beginPath();c.moveTo(-36,-31);c.lineTo(-22,-54);c.lineTo(24,-54);c.lineTo(36,-31);c.fill();c.fillStyle='#fff';for (const x of [-22,-4]) c.fillRect(x,-24,12,12);c.fillStyle='#ffe08a';for (const x of [-20.5,-2.5]) c.fillRect(x,-22.5,9,9);c.fillStyle='#f3ede0';c.fillRect(18,-20,8,20);c.fillStyle='#d9d2c4';c.fillRect(-14,-62,7,12);c.restore();};house(1,1);house(-.92,.62);
      c.save();c.beginPath();c.rect(X(.02),shore,X(.23),h*.14);c.clip();c.strokeStyle='#8db7c4';c.lineWidth=1.6;for (let i=0;i<7;i++) {const y=shore+(i+.8)*h*.019,o=6*Math.sin(t*.9+i*1.7);c.globalAlpha=.55;line(c,[X(.03)+o+i*3,y],[X(.23)+o,y]);c.stroke();}c.restore();
      // The mole. Waves come from the sea and spread behind the opening.
      const my=shore+h*.032,gx=X(.43),open=w*.03;c.save();c.beginPath();c.rect(X(.24),my,w,quay-my);c.clip();c.strokeStyle='#e5f4f6';for (let i=0;i<9;i++) {const u=((i+(t*.42)%1)/9),r=u*w*.24+6;c.globalAlpha=.85*(1-u)*Math.min(1,u*9);c.lineWidth=2.6*s;c.beginPath();c.ellipse(gx,my,r,r*.52,0,.12,Math.PI-.12);c.stroke();}c.restore();
      c.save();c.beginPath();c.rect(X(.25),shore,w,my-shore);c.clip();c.strokeStyle='#eef8f8';c.lineWidth=1.7*s;for (let i=0;i<4;i++) {const u=(i+(t*.42)%1)/4;c.globalAlpha=.3+.5*u;line(c,[X(.25),shore+u*(my-shore)],[w,shore+u*(my-shore)]);c.stroke();}c.restore();
      const stones=seeded(5);for (const [from,to] of [[X(.255),gx-open],[gx+open,X(.76)]]) for (let x=from;x<to;x+=7*s) {const r=(5+stones()*3)*s;c.fillStyle=['#8b8f8f','#6f7676','#a2a6a4'][Math.floor(stones()*3)];c.beginPath();c.ellipse(x,my-1*s+stones()*3*s,r,r*.72,0,0,tau);c.fill();}
      // Quay, road and grass.
      const field=c.createLinearGradient(0,quay,0,h);field.addColorStop(0,'#7fb069');field.addColorStop(1,'#4f8650');c.fillStyle=field;c.fillRect(0,quay,w,h-quay);c.fillStyle='#b9b2a3';c.fillRect(0,quay-3*s,w,7*s);const road=quay+h*.035,rh=h*.075;c.fillStyle='#4d555e';c.fillRect(0,road,w,rh);c.fillStyle='#e8e4d4';for (let x=8;x<w;x+=36*s) c.fillRect(x,road+rh/2-1,17*s,2*s);
      const ax=X(.16)+w*.018*Math.sin(t*.35),ay=road+rh*.62,wave=(t*1.1)%1;c.save();c.strokeStyle='#fff7d0';c.lineWidth=2*s;for (const [d,gap,n] of [[1,9,3],[-1,17,3]]) for (let i=0;i<n;i++) {c.globalAlpha=.9-.25*i;c.beginPath();c.arc(ax+d*(18*s),ay-22*s,(20+(i+wave)*gap)*s,d>0?-.5:Math.PI-.5,d>0?.5:Math.PI+.5);c.stroke();}c.restore();ambulance(c,ax,ay,s*.86,t);
      // The swing.
      const sx=X(.86),top=Y(.47),sg=Y(.83),L=(sg-top)*.74,a=.62*Math.sin(t*2.1);c.strokeStyle='#8a5b36';c.lineWidth=7*s;c.lineCap='round';line(c,[sx-52*s,sg],[sx-34*s,top],[sx+34*s,top],[sx+52*s,sg]);c.stroke();const ex=sx+Math.sin(a)*L,ey=top+Math.cos(a)*L;c.strokeStyle='#e9e2d0';c.lineWidth=2*s;line(c,[sx,top],[ex,ey]);c.stroke();
      c.save();c.translate(ex,ey);c.rotate(-a);c.scale(s*.86,s*.86);c.lineCap='round';c.strokeStyle='#5b3f2a';c.lineWidth=5;line(c,[-13,0],[13,0]);c.stroke();c.strokeStyle='#34507a';c.lineWidth=10;line(c,[-2,-6],[13,-6],[19,9]);c.stroke();c.strokeStyle='#8c5fd0';c.lineWidth=16;line(c,[-3,-11],[-4,-24]);c.stroke();c.fillStyle='#e8b48c';c.beginPath();c.arc(-3,-42,10,0,tau);c.fill();c.fillStyle='#6b3f22';c.beginPath();c.arc(-5,-44,10.4,Math.PI*.7,Math.PI*1.9);c.fill();c.restore();
      // A child who blows bubbles.
      const kx=X(.47),kg=Y(.93);kid(c,kx,kg,s*.92,kx+34*s,kg-116*s);c.strokeStyle='#e14f7f';c.lineWidth=2.6*s;line(c,[kx+34*s,kg-116*s],[kx+43*s,kg-133*s]);c.stroke();c.beginPath();c.arc(kx+46*s,kg-139*s,6.5*s,0,tau);c.stroke();
      for (const [bx,by,r,d] of [[.6,.715,27,205],[.675,.8,17,250],[.55,.8,12,300],[.7,.69,13,170],[.645,.88,14,230]]) {const px=X(bx)+3*Math.sin(t+bx*30),py=Y(by)+3*Math.cos(t*.8+by*20),g=c.createRadialGradient(px,py,r*s*.15,px,py,r*s);for (let i=0;i<=8;i++) {const u=i/8,[cr,cg,cb]=filmColor(d*Math.sqrt(1-(u*.98)**2/1.77));g.addColorStop(u,`rgba(${cr},${cg},${cb},${.3+.62*u**3})`);}c.fillStyle=g;c.beginPath();c.arc(px,py,r*s,0,tau);c.fill();c.strokeStyle='#ffffff88';c.lineWidth=1.2;c.stroke();c.fillStyle='#ffffffcc';c.beginPath();c.ellipse(px-r*.4*s,py-r*.45*s,r*.2*s,r*.1*s,-.7,0,tau);c.fill();}
      // A glass on a table in front.
      const ty=Y(.965),gx2=X(.225),gw=30*s,gh=92*s,wet=.66;c.fillStyle='#a06f45';c.beginPath();c.roundRect(-12,ty-2*s,X(.37),h,10*s);c.fill();c.fillStyle='#c48f5e';c.beginPath();c.roundRect(-12,ty-2*s,X(.37),9*s,5*s);c.fill();
      const surface=ty-gh*wet,tip=[gx2+gw*1.35,ty-gh*1.4],bend=[gx2+gw*.28,surface];c.lineCap='round';c.fillStyle='#d9f2fa30';c.beginPath();c.moveTo(gx2-gw,ty-gh);c.lineTo(gx2+gw,ty-gh);c.lineTo(gx2+gw*.82,ty-3*s);c.lineTo(gx2-gw*.82,ty-3*s);c.fill();c.fillStyle='#8fd3ec88';c.beginPath();c.moveTo(gx2-gw*.93,surface);c.lineTo(gx2+gw*.93,surface);c.lineTo(gx2+gw*.82,ty-3*s);c.lineTo(gx2-gw*.82,ty-3*s);c.fill();
      // Under water the straw looks moved to the side.
      for (const [from,to,k] of [[tip,bend,1],[[bend[0]-10*s,surface+1*s],[gx2-gw*.72,ty-9*s],1.18]]) {c.lineCap='butt';c.strokeStyle='#fff';c.lineWidth=8.5*s*k;line(c,from,to);c.stroke();c.strokeStyle='#e5484d';c.lineWidth=8.5*s*k;c.setLineDash([6*s,6*s]);line(c,from,to);c.stroke();c.setLineDash([]);}
      c.strokeStyle='#eafaffd0';c.lineWidth=2.4*s;c.beginPath();c.moveTo(gx2-gw,ty-gh);c.lineTo(gx2-gw*.82,ty-3*s);c.lineTo(gx2+gw*.82,ty-3*s);c.lineTo(gx2+gw,ty-gh);c.stroke();c.beginPath();c.ellipse(gx2,ty-gh,gw,5*s,0,0,tau);c.stroke();c.strokeStyle='#d6f4ff';c.lineWidth=1.8*s;c.beginPath();c.ellipse(gx2,surface,gw*.93,4.4*s,0,0,tau);c.stroke();
      if (flash>0&&last>=0) {const [fx,fy]=places[last].at;c.save();c.globalAlpha=smooth(0,1,flash);c.strokeStyle='#8ff5b8';c.lineWidth=4;c.beginPath();c.arc(X(fx),Y(fy),30+(1-flash)*50,0,tau);c.stroke();c.restore();}
    }
  };
}};
function ambulance(c,x,y,s,time) {
  c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#f4f6ee';c.beginPath();c.moveTo(-34,-30);c.lineTo(14,-30);c.lineTo(28,-16);c.lineTo(35,-13);c.lineTo(35,-1);c.lineTo(-34,-1);c.fill();c.fillStyle='#ffd400';c.fillRect(-34,-15,66,8);c.fillStyle='#0f9d58';for (let i=0;i<6;i++) c.fillRect(-34+i*11,-15,5.5,4);
  c.fillStyle='#274254';c.beginPath();c.moveTo(10,-27);c.lineTo(15,-27);c.lineTo(25,-16.5);c.lineTo(10,-16.5);c.fill();for (const wx of [-20,20]) {c.fillStyle='#1d232b';c.beginPath();c.arc(wx,0,6.6,0,tau);c.fill();c.fillStyle='#aab6be';c.beginPath();c.arc(wx,0,2.6,0,tau);c.fill();}c.fillStyle=Math.sin(time*9)>0?'#6db0ff':'#2f62c9';c.beginPath();c.roundRect(2,-35,11,5,2);c.fill();c.restore();
}
