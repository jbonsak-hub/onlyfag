import {glow,label,clamp,lerp,smooth,seeded} from '../nucleon-engine.js?v=20261230-ko2';
import {tau} from '../bolger-start/wave-kit.js?v=20261230-ko2';
import {heat} from './em-kit.js?v=20261230-ko2';

export const cameras=[['radio','Radio'],['ir','Infrarød'],['synlig','Synlig'],['uv','UV'],['rontgen','Røntgen']];
// Temperatures in the room, in degrees Celsius.
const warmth={wall:20,shelf:20,table:19,tableTop:20,skin:34,hand:32,hair:27,jacket:25,jacketDark:23.5,zip:22,case:19.5,caseDark:19,metal:18.5,cup:20,cupDark:19.5,lid:20,note:19.5,noteDark:19.5,router:33,shirt:29,eye:35};
const seen={wall:'#dfe7e3',shelf:'#b98d5e',table:'#8d6442',tableTop:'#b58557',skin:'#e8b48c',hand:'#e8b48c',hair:'#4c3324',jacket:'#2f6f8f',jacketDark:'#245772',zip:'#c9d3d8',case:'#8a4a35',caseDark:'#6d3727',metal:'#d6b35c',cup:'#e8eef0',cupDark:'#c4d0d5',lid:'#5b6a72',note:'#b9d2c0',noteDark:'#6f9b82',router:'#f3f5f6',shirt:'#f4f4ef',eye:'#2a2622'};
const violet={wall:'#35255c',shelf:'#241a40',table:'#1a1230',tableTop:'#261b45',skin:'#8b6fb0',hand:'#8b6fb0',hair:'#1c1430',jacket:'#2c2150',jacketDark:'#241a43',zip:'#8f86b0',case:'#21173a',caseDark:'#1a1230',metal:'#6f63a0',cup:'#54448a',cupDark:'#463877',lid:'#2c2150',note:'#4a3c78',noteDark:'#3b2f66',router:'#6a5aa5',shirt:'#c9d2ff',eye:'#140d24'};
// How much X-rays each thing stops, from 0 to 1.
const density={wall:0,shelf:.05,table:.05,tableTop:.09,skin:.13,hand:.1,hair:.02,jacket:.045,jacketDark:.03,zip:.75,case:.07,caseDark:.05,metal:.9,cup:.2,cupDark:.12,lid:.06,note:.03,noteDark:0,router:.16,shirt:.02,eye:0};

export function paintRoom(c,w,h,band,{hot=0,real=0,phone='jakka',time=0,still=false}={}) {
  const s=Math.min(w/640,h/430)*(w<430?1.18:1),ray=band==='rontgen',radio=band==='radio',fill=name=>{c.fillStyle=band==='ir'?heat(warmth[name]):band==='uv'?violet[name]:ray?`rgba(196,224,255,${density[name]})`:radio?'rgba(130,180,205,.045)':seen[name];},line=(name,lw)=>{fill(name);c.strokeStyle=c.fillStyle;c.lineWidth=lw;};
  c.save();c.lineCap=c.lineJoin='round';
  if (ray||radio) {c.fillStyle=ray?'#04101c':'#061421';c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter';} else {fill('wall');c.fillRect(0,0,w,h);}
  if (band==='synlig') {c.fillStyle='#ffffff55';for (let i=0;i<7;i++) c.fillRect((i+.12)*w/7,0,2,h);}
  const desk=h*.67,px=w*.235,bones='rgba(226,240,255,.62)';
  // Shelf with the router.
  const rx=w*.79,ry=h*.215;fill('shelf');c.fillRect(rx-78*s,ry,156*s,9*s);fill('router');c.beginPath();c.roundRect(rx-34*s,ry-22*s,68*s,22*s,5*s);c.fill();line('router',5*s);for (const d of [-24,24]) {c.beginPath();c.moveTo(rx+d*s,ry-20*s);c.lineTo(rx+d*1.25*s,ry-50*s);c.stroke();}
  if (band==='synlig') {c.fillStyle='#2fae62';for (const d of [-14,-4,6]) {c.beginPath();c.arc(rx+d*s,ry-10*s,2.3*s,0,tau);c.fill();}for (const [d,k,color] of [[-66,30,'#c3553f'],[-56,36,'#3f7f9c'],[-45,27,'#d8a72e'],[48,33,'#4c7a55'],[59,28,'#7a5a94']]) {c.fillStyle=color;c.fillRect(rx+d*s,ry-k*s,9*s,k*s);}}
  // The person.
  const hy=h*.285,R=35*s,sh=hy+R+22*s;
  fill('jacket');c.beginPath();c.moveTo(px-17*s,sh-10*s);c.bezierCurveTo(px-62*s,sh-2*s,px-80*s,sh+22*s,px-84*s,desk+6*s);c.lineTo(px+84*s,desk+6*s);c.bezierCurveTo(px+80*s,sh+22*s,px+62*s,sh-2*s,px+17*s,sh-10*s);c.closePath();c.fill();
  fill('skin');c.fillRect(px-13*s,hy+R*.62,26*s,sh-hy-R*.5);
  fill('shirt');c.beginPath();c.moveTo(px-17*s,sh-11*s);c.lineTo(px,sh+20*s);c.lineTo(px+17*s,sh-11*s);c.quadraticCurveTo(px,sh+1*s,px-17*s,sh-11*s);c.fill();
  line('zip',2.6*s);c.beginPath();c.moveTo(px,sh+20*s);c.lineTo(px,desk);c.stroke();
  const pockets=[[px-42*s,sh+34*s],[px+42*s,sh+34*s]];for (const [x,y] of pockets) {line('jacketDark',2.4*s);if (!ray&&!radio) {c.beginPath();c.roundRect(x-20*s,y-4*s,40*s,47*s,5*s);c.stroke();c.beginPath();c.moveTo(x-20*s,y+8*s);c.lineTo(x+20*s,y+8*s);c.stroke();}}
  fill('skin');c.beginPath();c.ellipse(px,hy,R*.86,R,0,0,tau);c.fill();for (const d of [-1,1]) {c.beginPath();c.ellipse(px+d*R*.88,hy+3*s,5*s,8*s,0,0,tau);c.fill();}
  if (band==='uv') {
    // Sunscreen on one half of the face takes up the ultraviolet light.
    c.save();c.beginPath();c.ellipse(px,hy,R*.86,R,0,0,tau);c.clip();c.fillStyle='#150c26';c.fillRect(px-R,hy-R,R,2*R);c.restore();c.fillStyle='#5a4480';const random=seeded(9);for (let i=0;i<16;i++) {c.beginPath();c.arc(px+(4+random()*20)*s,hy+(random()*22-7)*s,1.4*s,0,tau);c.fill();}
  }
  fill('hair');c.beginPath();c.ellipse(px,hy-9*s,R*.95,R*.92,0,Math.PI*1.02,-.02*Math.PI);c.quadraticCurveTo(px+10*s,hy-22*s,px-6*s,hy-20*s);c.quadraticCurveTo(px-24*s,hy-17*s,px-R*.95,hy-8*s);c.fill();
  if (!ray&&!radio) {
    fill('eye');for (const d of [-1,1]) {c.beginPath();c.arc(px+d*12*s,hy+1*s,3*s,0,tau);c.fill();}c.strokeStyle=band==='synlig'?'#8a4a3a':c.fillStyle;c.lineWidth=2.2*s;c.beginPath();c.arc(px,hy+11*s,9*s,.3,2.84);c.stroke();
    // Glass stops infrared, so the lenses look cold and dark.
    c.strokeStyle=band==='synlig'?'#26343c':band==='ir'?heat(23):'#1b1230';c.lineWidth=2.4*s;for (const d of [-1,1]) {if (band!=='synlig') {c.fillStyle=band==='ir'?heat(22):'#1b1230cc';c.beginPath();c.arc(px+d*12.5*s,hy+1*s,10*s,0,tau);c.fill();}c.beginPath();c.arc(px+d*12.5*s,hy+1*s,10*s,0,tau);c.stroke();}c.beginPath();c.moveTo(px-3*s,hy);c.lineTo(px+3*s,hy);c.stroke();
  }
  if (ray) {
    c.strokeStyle=bones;c.fillStyle='rgba(214,232,255,.34)';c.beginPath();c.ellipse(px,hy-5*s,R*.78,R*.8,0,0,tau);c.fill();c.lineWidth=2.4*s;c.stroke();c.fillStyle='#04101ccc';c.globalCompositeOperation='source-over';for (const d of [-1,1]) {c.beginPath();c.ellipse(px+d*12*s,hy+1*s,7.5*s,8*s,0,0,tau);c.fill();}c.beginPath();c.moveTo(px,hy+8*s);c.lineTo(px-4*s,hy+16*s);c.lineTo(px+4*s,hy+16*s);c.fill();c.globalCompositeOperation='lighter';
    c.lineWidth=2.4*s;c.beginPath();c.arc(px,hy+11*s,18*s,.35,2.8);c.stroke();for (let i=-4;i<=4;i++) {c.beginPath();c.moveTo(px+i*3*s,hy+21*s);c.lineTo(px+i*3*s,hy+26*s);c.stroke();}
    c.lineWidth=8*s;for (let i=0;i<9;i++) {const y=hy+R+(4+i*13)*s;if (y>desk) break;c.beginPath();c.moveTo(px-3*s,y);c.lineTo(px+3*s,y);c.stroke();}
    c.lineWidth=4.4*s;for (let i=0;i<6;i++) {const y=sh+(8+i*14)*s,k=(36+i*4.4)*s;for (const d of [-1,1]) {c.beginPath();c.moveTo(px+d*5*s,y);c.quadraticCurveTo(px+d*k,y-8*s,px+d*k,y+15*s);c.stroke();}}
    c.lineWidth=5*s;for (const d of [-1,1]) {c.beginPath();c.moveTo(px+d*6*s,sh);c.lineTo(px+d*60*s,sh+2*s);c.stroke();}
  }
  // Table.
  fill('table');c.fillRect(0,desk,w,h-desk);fill('tableTop');c.fillRect(0,desk,w,h*.265);
  if (band==='synlig') {c.strokeStyle='#9d7047';c.lineWidth=1.6;for (let i=0;i<5;i++) {c.beginPath();c.moveTo(0,desk+(12+i*22)*s);c.bezierCurveTo(w*.3,desk+(6+i*24)*s,w*.6,desk+(20+i*21)*s,w,desk+(10+i*23)*s);c.stroke();}}
  if (ray) {c.fillStyle='rgba(230,242,255,.85)';for (const x of [.08,.93]) for (const y of [.03,.21]) {c.beginPath();c.arc(w*x,desk+h*y,3.2*s,0,tau);c.fill();c.fillRect(w*x-1.4*s,desk+h*y,2.8*s,12*s);}}
  // Arms rest on the table.
  for (const d of [-1,1]) {
    const ax=px+d*70*s,hx=px+d*30*s,ay=desk+24*s;line('jacket',30*s);c.beginPath();c.moveTo(px+d*66*s,sh+44*s);c.quadraticCurveTo(ax+d*12*s,desk+8*s,ax,ay-2*s);c.lineTo(hx+d*18*s,ay);c.stroke();line('hand',17*s);c.beginPath();c.moveTo(hx+d*7*s,ay);c.lineTo(hx-d*9*s,ay+2*s);c.stroke();
    if (ray) {c.strokeStyle=bones;c.lineWidth=4*s;for (const o of [-5,5]) {c.beginPath();c.moveTo(ax,ay+o*s);c.lineTo(hx+d*13*s,ay+o*.8*s);c.stroke();}c.lineWidth=2.8*s;for (let i=-2;i<=2;i++) {c.beginPath();c.moveTo(hx+d*8*s,ay+i*2.6*s);c.lineTo(hx-d*2*s,ay+i*3.4*s);c.moveTo(hx-d*5*s,ay+i*3.6*s);c.lineTo(hx-d*13*s,ay+i*3.8*s+1);c.stroke();}}
  }
  // Suitcase. Inside there is a key, a teddy bear and a spoon that only X-rays show.
  const kx=w*.79,ky=desk+26*s,kw=76*s,kh=104*s;line('caseDark',7*s);c.beginPath();c.moveTo(kx-22*s,ky-kh);c.lineTo(kx-22*s,ky-kh-13*s);c.lineTo(kx+22*s,ky-kh-13*s);c.lineTo(kx+22*s,ky-kh);c.stroke();fill('case');c.beginPath();c.roundRect(kx-kw,ky-kh,2*kw,kh,11*s);c.fill();fill('caseDark');c.fillRect(kx-kw,ky-kh*.62,2*kw,4*s);fill('metal');for (const d of [-1,1]) {c.beginPath();c.roundRect(kx+d*44*s-7*s,ky-kh*.62-6*s,14*s,15*s,2);c.fill();}for (const d of [-1,1]) for (const y of [kh-8*s,8*s]) {c.beginPath();c.arc(kx+d*(kw-8*s),ky-y,2.4*s,0,tau);c.fill();}
  if (ray) {
    c.fillStyle='rgba(196,224,255,.16)';const bx=kx-36*s,by=ky-32*s;for (const [x,y,r] of [[0,0,19],[0,-25,14],[-11,-36,6],[11,-36,6],[-18,-6,7],[18,-6,7],[-10,17,8],[10,17,8]]) {c.beginPath();c.arc(bx+x*s,by+y*s,r*s,0,tau);c.fill();}c.fillStyle='rgba(235,246,255,.95)';for (const d of [-5,5]) {c.beginPath();c.arc(bx+d*s,by-27*s,2*s,0,tau);c.fill();}
    c.save();c.translate(kx+30*s,ky-27*s);c.rotate(-.35);c.strokeStyle='rgba(238,248,255,.96)';c.fillStyle=c.strokeStyle;c.lineWidth=5.5*s;c.beginPath();c.arc(-19*s,0,10*s,0,tau);c.stroke();c.beginPath();c.moveTo(-9*s,0);c.lineTo(27*s,0);c.stroke();c.fillRect(15*s,0,5*s,11*s);c.fillRect(23*s,0,5*s,9*s);c.restore();
  }
  // Two equal cups with lids. One of them is hot.
  for (let i=0;i<2;i++) {
    const x=w*(.475+i*.105),y=desk+22*s+(i?5:0)*s,warm=i===hot;if (band==='ir') c.fillStyle=heat(warm?58:20);else fill('cup');
    c.strokeStyle=c.fillStyle;c.lineWidth=5*s;c.beginPath();c.arc(x+17*s,y-24*s,9*s,-1.35,1.35);c.stroke();c.beginPath();c.roundRect(x-17*s,y-46*s,34*s,46*s,[3*s,3*s,8*s,8*s]);c.fill();
    if (band==='ir') {c.fillStyle=heat(warm?46:20);c.fillRect(x-17*s,y-9*s,34*s,3*s);c.fillStyle=heat(warm?44:20);} else fill('lid');c.beginPath();c.roundRect(x-20*s,y-53*s,40*s,9*s,4*s);c.fill();
    if (band==='synlig') {c.fillStyle='#c3553f';c.font=`800 ${17*s}px Inter,system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(i?'B':'A',x-1*s,y-23*s);}
    if (ray) {c.fillStyle='rgba(196,224,255,.2)';c.fillRect(x-14*s,y-37*s,28*s,34*s);}
  }
  // Two banknotes. Only one has threads that shine in ultraviolet light.
  for (let i=0;i<2;i++) {
    const x=w*(.42+i*.26),y=desk+h*.165;c.save();c.translate(x,y);c.rotate(i?.05:-.06);c.scale(s,s);fill('note');c.beginPath();c.roundRect(-46,-21,92,42,3);c.fill();
    if (!ray&&!radio) {fill('noteDark');c.lineWidth=1.6;c.strokeStyle=c.fillStyle;c.strokeRect(-41,-16,82,32);c.beginPath();c.arc(17,0,11,0,tau);c.fill();for (const q of [-9,-2,5]) c.fillRect(-35,q,34,2.4);if (band==='synlig') {c.fillStyle='#2c5a43';c.font='800 13px Inter,system-ui,sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText('100',-36,-11+2);}}
    if (band==='uv'&&i===real) {const random=seeded(21),colors=['#ffe94a','#4dffb0','#ff5c7e'];c.lineWidth=1.9;for (let k=0;k<22;k++) {const a=random()*tau,q=random()*82-41,v=random()*32-16;c.strokeStyle=colors[k%3];c.beginPath();c.moveTo(q,v);c.lineTo(q+Math.cos(a)*6,v+Math.sin(a)*6);c.stroke();}c.fillStyle='#f6ff70';c.beginPath();c.arc(17,0,10,0,tau);c.fill();c.fillStyle='#4a3c78';c.beginPath();c.arc(14,-2,9,0,tau);c.fill();}
    c.restore();
  }
  // The phone: hidden, but it sends out radio waves and has a lot of metal inside.
  const [fx,fy]=phone==='venstre'?pockets[0]:pockets[1];
  if (ray) {c.fillStyle='rgba(196,224,255,.3)';c.beginPath();c.roundRect(fx-13*s,fy,26*s,42*s,4*s);c.fill();c.fillStyle='rgba(226,240,255,.5)';c.fillRect(fx-9*s,fy+16*s,18*s,20*s);c.fillRect(fx-9*s,fy+4*s,8*s,8*s);c.fillRect(fx+3*s,fy+4*s,5*s,5*s);}
  if (radio) for (const [x,y,k] of [[fx,fy+20*s,0],[rx,ry-18*s,.43]]) {
    glow(c,x,y,96*s,'#86e6ff',.95);glow(c,x,y,40*s,'#ffffff',.9);for (let i=0;i<4;i++) {const u=still?(i+.5)/4:(time*.42+k+i/4)%1;c.globalAlpha=(1-u)*.55;c.strokeStyle='#9beaff';c.lineWidth=3*s;c.beginPath();c.arc(x,y,(16+u*92)*s,0,tau);c.stroke();}c.globalAlpha=1;
  }
  c.restore();
  return {s,cups:[0,1].map(i=>[w*(.475+i*.105),desk-2*s]),notes:[0,1].map(i=>[w*(.42+i*.26),desk+h*.165]),case:[kx,ky-kh/2],pocket:[fx,fy+20*s],face:[px,hy]};
}

export const cameraChapter={id:'kamera',nav:'Kameraet',title:'Se det øyet ikke ser',mount(ctx) {
  const {stage}=ctx,hot=Math.random()<.5?0:1,real=Math.random()<.5?0:1,phone=Math.random()<.5?'venstre':'høyre',found=new Set();
  let band='synlig',at=[.5,.42],held=null,step=0,task,spots,change=1;
  ctx.describe('En person sitter ved et bord. På bordet står to like kopper, en lukket koffert og to pengesedler. Et kamera viser en del av bildet.');
  ctx.say('<p>Kameraet kan ta bilder med ulike typer stråling. Dra det over rommet, og bytt type.</p>');
  stage.canvas.dataset.grab='';
  const row=ctx.controls(`<div class="e2-cams" role="group" aria-label="Kamera">${cameras.map(([id,name])=>`<button type="button" data-cam="${id}" style="--c:var(--${id})" aria-pressed="${id===band}">${name}</button>`).join('')}</div>`);
  row.addEventListener('click',event=>{const b=event.target.closest('[data-cam]');if (!b) return;band=b.dataset.cam;change=0;for (const o of row.querySelectorAll('[data-cam]')) o.setAttribute('aria-pressed',String(o===b));look();stage.wake();});
  const quests=[
    {text:'Hvilken kopp er varm?',choices:['Kopp A','Kopp B'],correct:hot,bands:['ir'],spot:()=>spots.cups[hot],right:'Varme ting sender ut <strong>infrarød stråling</strong>. Øyet ser den ikke, men du kjenner den på huden.'},
    {text:'Hva ligger i kofferten?',choices:['En nøkkel','En saks','En klokke'],correct:0,bands:['rontgen'],spot:()=>spots.case,right:'<strong>Røntgenstråling</strong> går lett gjennom stoff og hud. Metall og bein stopper mer av den.'},
    {text:'Hvilken seddel er ekte?',choices:['Den til venstre','Den til høyre'],correct:real,bands:['uv'],spot:()=>spots.notes[real],right:'Ekte sedler har tråder som lyser når de blir truffet av <strong>ultrafiolett stråling</strong> (UV). Se på ansiktet også. Halvparten er smurt med solkrem.'},
    {text:'Hvor er mobilen?',choices:['I den ene jakkelomma','Under bordet','I kofferten'],correct:0,bands:['radio','rontgen'],spot:()=>spots.pocket,right:'Mobilen sender ut <strong>radiobølger</strong>. De går rett gjennom jakka.'}
  ];
  function ask() {
    const q=quests[step];task=ctx.task(q.text,{slot:'task',choices:q.choices,correct:q.correct,wrong:()=>found.has(step)?'Se en gang til i kameraet.':'Se etter med kameraet før du svarer.',onRight(){
      task.complete(q.right);step++;
      if (step<quests.length) {ctx.extra(Object.assign(document.createElement('div'),{className:'w2-row',innerHTML:'<button type="button" id="e2-next">Neste gåte</button>'}));document.getElementById('e2-next').addEventListener('click',()=>{ctx.clear('extra','text');ask();look();},{once:true});}
      else {ctx.clear('text');ctx.explain('<p>Radiobølger, infrarød stråling, synlig lys, UV og røntgenstråling er samme slags bølger. Vi kaller dem <strong>elektromagnetiske bølger</strong>. Øynene våre ser bare en liten del av dem.</p>');ctx.finish();}
    }});
    if (step===3) task.box.querySelector('[data-pick]').textContent='I jakka';
  }
  const size=()=>{const {width:w,height:h}=stage;return [Math.min(w*(w<430?.6:.5),330),h*.5];};
  // A riddle can be answered when the right camera has pointed at the right thing.
  function look() {
    if (!spots||step>=quests.length) return;const q=quests[step],[x,y]=q.spot(),[lw,lh]=size(),{width:w,height:h}=stage;
    if (q.bands.includes(band)&&Math.abs(x-at[0]*w)<lw/2-6&&Math.abs(y-at[1]*h)<lh/2-6) found.add(step);
  }
  const set=(x,y)=>{const {width:w,height:h}=stage,[lw,lh]=size();at=[clamp(x,lw/2/w-.02,1-lw/2/w+.02),clamp(y,lh/2/h-.02,1-lh/2/h+.02)];look();};
  ask();
  return {
    pointer:{down(x,y,id){const {width:w,height:h}=stage;const [lw,lh]=size(),inside=Math.abs(x-at[0]*w)<lw/2+12&&Math.abs(y-at[1]*h)<lh/2+20;held=[id,inside?x-at[0]*w:0,inside?y-at[1]*h:0];stage.canvas.dataset.hold='';if (!inside) set(x/w,y/h);stage.wake();},move(x,y,id){if (held?.[0]===id) set((x-held[1])/stage.width,(y-held[2])/stage.height);},up(){held=null;delete stage.canvas.dataset.hold;},cancel(){held=null;}},
    key(event){const way={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];if (way) {set(at[0]+way[0]*.05,at[1]+way[1]*.05);stage.wake();}return Boolean(way);},
    step(dt){change=Math.min(1,change+dt*3.4);},
    draw(c,w,h) {
      const options={hot,real,phone,time:stage.time,still:stage.reduced};spots=paintRoom(c,w,h,'synlig',options);c.fillStyle='#0a1b2742';c.fillRect(0,0,w,h);
      const [lw,lh]=size(),x=at[0]*w-lw/2,y=at[1]*h-lh/2;c.save();c.shadowColor='#0009';c.shadowBlur=22;c.shadowOffsetY=8;c.fillStyle='#1c262d';c.beginPath();c.roundRect(x-9,y-9,lw+18,lh+40,14);c.fill();c.restore();
      c.save();c.beginPath();c.roundRect(x,y,lw,lh,6);c.clip();paintRoom(c,w,h,band,options);if (change<1) {c.fillStyle=`rgba(255,255,255,${(1-change)*.8})`;c.fillRect(x,y,lw,lh);}
      c.strokeStyle='#ffffff8c';c.lineWidth=1.6;for (const [a,b,p,q] of [[0,0,1,1],[1,0,-1,1],[0,1,1,-1],[1,1,-1,-1]]) {const cx=x+a*lw+p*12,cy=y+b*lh+q*12;c.beginPath();c.moveTo(cx+p*16,cy);c.lineTo(cx,cy);c.lineTo(cx,cy+q*16);c.stroke();}c.restore();
      label(c,cameras.find(([id])=>id===band)[1],x+lw/2,y+lh+15,{size:15,halo:false,color:'#eef6fa',weight:700});c.fillStyle=stage.reduced||stage.time%1.4<.9?'#ff5247':'#5a2320';c.beginPath();c.arc(x+13,y+lh+15,5,0,tau);c.fill();
    }
  };
}};
