import {load,picture,label,chip,pointer,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,tube,drawHelix,drawBase,drawStrand,near,alpha,ink,ball,mix,light,dark,shuffled,pick,bases,mother,father,drawCell,muted,roundRect} from '../kit/paint.js?v=20261230-ga1';
import {Zoom,on,letters} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {globin,sickle} from '../kit/code.js?v=20261230-ga1';

// ---------- 6. A gene, and two versions of it ----------
export const gene={id:'gen',nav:'Et gen',title:'Et gen er en oppskrift',mount(ctx) {
  const {stage}=ctx;let t=0,mode='far',layer,found=false,task,misses=0;load(stage,'chromosome','chromosome-blue');
  const at=globin.split('').findIndex((b,i)=>b!==sickle[i]),count=45;
  const grid=(w,h)=>{const small=w<520,cols=small?9:15,lines=count/cols,tile=Math.min((w-(small?24:140))/cols,small?34:46,h/(lines*(small?3.05:4.1))),high=tile*1.1,block=high*2+tile*(small?.7:1.25);return {cols,tile,high,block,x:(w-cols*tile)/2+(small?0:26),y:(h-lines*block)/2+tile*(small?.35:.55),lines};};
  const spot=(w,h)=>{const s=h*.8*366/675;return [w*.36,h*.13,s];};
  const zoom=new Zoom([
    {focus:(w,h)=>[w*.36-h*.8*.542*.26,h*.17],draw(c,w,h) {
      backdrop(c,w,h,'#33265e');const tall=Math.min(h*.84,w*1.1),s=tall*366/675;
      for (const [x,n] of [[.33,'chromosome'],[.7,'chromosome-blue']]) {
        picture(c,n,w*x,h/2,s,{angle:0});const k=.5+.5*Math.sin(t*3);
        for (const d of [-1,1]) {c.save();c.translate(w*x+(d<0?-.29:.2)*s,h/2-tall*(d<0?.405:.42));c.rotate(d<0?-.22:.08);c.strokeStyle=alpha('#ffe08a',.65+.35*k);c.lineWidth=4;c.beginPath();c.moveTo(-s*.125,0);c.lineTo(s*.125,0);c.stroke();c.restore();}
      }
      const size=w<520?12.5:15;label(c,'fra mor',w*.33,h-14,{size,weight:700,color:'#ffb3a5'});label(c,'fra far',w*.7,h-14,{size,weight:700,color:'#a9d2ff'});
    }},
    {draw(c,w,h) {
      backdrop(c,w,h,'#12385a');const g=grid(w,h),small=w<520;
      for (let l=0;l<g.lines;l++) {
        const y=g.y+l*g.block;
        [[globin,mother],[sickle,father]].forEach(([text,color],k)=>{
          drawStrand(c,text.slice(l*g.cols,(l+1)*g.cols),g.x,y+k*g.high,{w:g.tile,h:g.high*.68,back:mix(color,'#ffffff',.15),lit:found?Array.from({length:g.cols},(_,i)=>i+l*g.cols===at?1:0):[]});
        });
      }
      if (!small) {label(c,'fra mor',g.x-8,g.y+g.high*.3,{size:13,weight:700,color:'#ffb3a5',align:'right'});label(c,'fra far',g.x-8,g.y+g.high*1.3,{size:13,weight:700,color:'#a9d2ff',align:'right'});}
      if (found) {const x=g.x+(at%g.cols+.5)*g.tile,y=g.y+Math.floor(at/g.cols)*g.block+g.high*.86;c.strokeStyle='#ffe08a';c.lineWidth=3;c.beginPath();c.roundRect(x-g.tile*.62,y-g.high*1.12,g.tile*1.24,g.high*2.12,10);c.stroke();}
    }}
  ],8);
  ctx.describe('To kromosomer av type nummer 11, ett fra mor og ett fra far. Et lite område øverst er markert.');
  ctx.say('<p>Et <strong>gen</strong> er en bit av DNA-tråden. Rekkefølgen av baser er oppskriften på et protein. Mennesker har omtrent 20 000 gener.</p><p>Det gule området er et gen for hemoglobin.</p>');
  const nav=ctx.over('<button type="button" data-in>Les genet</button>','r2-bottom r2-stagebuttons');
  on(nav,'[data-in]',()=>{
    nav.remove();mode='read';zoom.goal=1;ctx.heading('To utgaver av samme gen');ctx.describe('De første 45 bokstavene i genet, fra mor og fra far, skrevet under hverandre.');
    ctx.say('<p>Dette er de første 45 av omtrent 1600 bokstaver i genet. Øverst er utgaven fra mor, under er utgaven fra far.</p>');
    task=ctx.task('Én bokstav er ulik. Finn den.');
    layer=spots(ctx,Array.from({length:count},(_,i)=>({id:String(i),label:`Bokstav nummer ${i+1}: ${globin[i]} fra mor, ${sickle[i]} fra far`,rect:(w,h)=>{const g=grid(w,h);return [g.x+(i%g.cols)*g.tile,g.y+Math.floor(i/g.cols)*g.block-4,g.tile,g.high*1.8];}})),id=>{
      if (Number(id)!==at) {misses++;task.hint(misses>2?`Let i ${stage.width<520?'den tredje':'den andre'} linjen.`:'Her står det samme på begge.');return;}
      found=true;layer.end();layer=null;task.complete('Mor har A, far har T.');
      ctx.explain('<p>Ulike utgaver av samme gen heter <strong>alleler</strong>. Bare denne ene bokstaven kan avgjøre om blodcellene blir runde eller bøyde. Du møter den igjen under Mutasjoner.</p>');
      ctx.task('Hva er forskjellen på et gen og et kromosom?',{slot:'extra',choices:['Et gen er en bit av et kromosom','Et kromosom er en bit av et gen','Det er to ord for det samme'],correct:0,wrong:'Hvilket av dem zoomet du inn på for å finne det andre?',onRight:()=>ctx.finish()});stage.wake();
    });stage.wake();
  });
  return {leave:()=>layer?.end(),resize:(w,h)=>layer?.place(w,h),step(dt){if (!stage.reduced) t+=dt;zoom.step(dt,stage.reduced);},draw(c,w,h){backdrop(c,w,h);zoom.draw(c,w,h);}};
}};

// ---------- 7. The same DNA in every cell ----------
export const genes=[
  {id:'hem',name:'hemoglobin',color:'#ff6b63'},{id:'ins',name:'insulin',color:'#ffb347'},{id:'mus',name:'muskeltråder',color:'#ff8fb0'},{id:'ker',name:'keratin',color:'#c9a27a'},{id:'rib',name:'ribosomer',color:'#7fa4f0'}
];
const goals=[
  ['rød blodcelle','hem','Den skal frakte oksygen.','Blodcellen har slått på genet for <strong>hemoglobin</strong>.'],
  ['celle i bukspyttkjertelen','ins','Den skal lage et hormon som senker blodsukkeret.','Denne cellen lager <strong>insulin</strong> og sender det ut i blodet.'],
  ['muskelcelle','mus','Den skal kunne trekke seg sammen.','Muskelcellen lager lange tråder av <strong>aktin og myosin</strong> som drar i hverandre.']
];
const spotsIn=(()=>{const r=seeded(4);return Array.from({length:60},()=>{const a=r()*tau,d=Math.sqrt(r())*.86;return [Math.cos(a)*d,Math.sin(a)*d,r()*tau,r()];}).filter(([x,y])=>Math.hypot(x,y)>.42);})();
// A cell and the genes it uses. level says how much each gene is in use, from 0 to 1.
export function geneCell(c,w,h,level,t) {
  backdrop(c,w,h,'#123a4a');const small=w<520,x=w/2,y=h*.41,R=Math.min(w*.4,h*.36)*lerp(1,Math.min(1,w*.31/Math.min(w*.4,h*.36)),level.mus),{hem,ins,mus,ker,rib}=level;
  const color=mix(mix(mix(mix('#4aa3a0','#d8443f',hem),'#c99a3f',ins*.8),'#c9607e',mus),'#b38a5f',ker);
  drawCell(c,x,y,R,{color,nucleus:1,pull:mus*.55,wobble:.03+.03*ins,time:t*.8});
  c.save();c.globalAlpha=.9;
  if (mus>.02) {const beat=.5+.5*Math.sin(t*2.2);for (let j=0;j<7;j++) for (let i=-4;i<=4;i++) {const yy=y+(j-3)*R*.23,xx=x+i*R*.34*(1-.13*beat);if (Math.hypot((xx-x)/1.5,yy-y)>R*.86||Math.hypot(xx-x,yy-y)<R*.56) continue;c.globalAlpha=mus*.85;c.lineCap='round';c.lineWidth=R*.042;c.strokeStyle='#ff9dbb';c.beginPath();c.moveTo(xx-R*.13,yy);c.lineTo(xx+R*.13,yy);c.stroke();c.lineWidth=R*.075;c.strokeStyle='#9c2f55';c.beginPath();c.moveTo(xx-R*.05,yy+R*.07);c.lineTo(xx+R*.09,yy+R*.07);c.stroke();}}
  if (ker>.02) for (let j=0;j<14;j++) {c.globalAlpha=ker*.7;c.strokeStyle='#e6c79f';c.lineWidth=R*.022;const a=j*.9;c.beginPath();c.moveTo(x+Math.cos(a)*R*.92,y+Math.sin(a)*R*.92);c.quadraticCurveTo(x+Math.cos(a+.8)*R*.6,y+Math.sin(a+.8)*R*.6,x+Math.cos(a+1.5)*R*.94,y+Math.sin(a+1.5)*R*.94);c.stroke();}
  spotsIn.forEach(([px,py,a,q],i)=>{
    const xx=x+px*R*(1+.5*mus)+Math.sin(t*.7+a)*4,yy=y+py*R+Math.cos(t*.6+a)*4;
    if (i%2===0&&hem>q*.9) picture(c,'hemoglobin',xx,yy,R*.19,{alpha:smooth(q*.9,q*.9+.1,hem),angle:a+t*.1});
    if (i%2===0&&ins>q*.9) picture(c,'insulin',xx+Math.sin(t+a)*3,yy,R*.13,{alpha:smooth(q*.9,q*.9+.1,ins),angle:a+t*.2});
    if (i%2&&rib>q*.9) {const s=smooth(q*.9,q*.9+.1,rib);ball(c,xx,yy-R*.02,R*.036*s,'#6d8fe6');ball(c,xx,yy+R*.022,R*.026*s,'#2fb391');}
  });
  if (ins>.3) for (let i=0;i<7;i++) {const u=(t*.22+i/7)%1,a=i*2.4+.6;picture(c,'insulin',x+Math.cos(a)*R*(1+u*.5),y+Math.sin(a)*R*(1+u*.35),R*.12,{alpha:ins*(1-u),angle:u*4+i});}
  c.restore();
  // The five genes on a thread of DNA.
  const y1=h*(small?.9:.885),bw=Math.min((w-(small?16:60))/5,170);tube(c,[[-10,y1],[w+10,y1]],small?7:10,'#9fb8cc');
  genes.forEach((g,i)=>{const gx=w/2+(i-2)*bw,on=level[g.id],high=small?20:30;c.save();if (on>.05) {c.shadowColor=g.color;c.shadowBlur=22*on;}roundRect(c,gx-bw*.43,y1-high/2,bw*.86,high,8);c.fillStyle=mix('#29485a',g.color,on);c.fill();c.restore();label(c,on>.5?'på':'av',gx,y1+1,{size:small?11:14,weight:750,color:on>.5?'#0b2130':'#8fa9b7',halo:false});label(c,small?g.name.split(' ')[0]:g.name,gx,y1-high*.95,{size:small?9.5:13.5,weight:650,color:on>.5?ink:'#9fb6c2'});
    if (on>.3) {const gap=.5+.5*Math.sin(t*2+i);c.strokeStyle=alpha(g.color,.5*on);c.lineWidth=2;c.setLineDash([3,7]);c.lineDashOffset=-t*24;c.beginPath();c.moveTo(gx,y1-high*1.6);c.quadraticCurveTo(gx,y+R*1.15,x+(gx-x)*.35,y+R*.72);c.stroke();c.setLineDash([]);}});
}
export const usage={id:'genbruk',nav:'Av og på',title:'Samme DNA, ulike celler',mount(ctx) {
  const {stage}=ctx,level={hem:0,ins:0,mus:0,ker:0,rib:0},active=new Set();let t=0,at=0,task,busy=false;load(stage,'hemoglobin','insulin');
  ctx.describe('En celle med cellekjerne. Under den er fem gener som kan slås av og på.');
  ctx.say('<p>Hver celle i kroppen din har alt DNA-et. Likevel er en muskelcelle og en blodcelle helt ulike. Forskjellen er hvilke gener som er <strong>slått på</strong>.</p>');
  const box=ctx.controls(`<div class="g-grid three" role="group" aria-label="Gener">${genes.map(g=>`<button type="button" class="secondary" data-gene="${g.id}" aria-pressed="false">${g.name}</button>`).join('')}</div>`);
  const ask=()=>{task=ctx.task(`Lag en <strong>${goals[at][0]}</strong>. ${goals[at][2]} Slå på de to genene den trenger.`);};
  on(box,'[data-gene]',b=>{
    if (busy) return;const id=b.dataset.gene;active.has(id)?active.delete(id):active.add(id);b.setAttribute('aria-pressed',String(active.has(id)));check();stage.wake();
  });
  function check() {
    const want=goals[at][1],extra=[...active].filter(id=>id!==want&&id!=='rib');
    if (extra.length) {task.hint(`Trenger cellen ${genes.find(g=>g.id===extra[0]).name}?`);return;}
    if (active.has(want)&&!active.has('rib')) {task.hint('Riktig protein. Men hva trenger alle celler for å bygge proteiner?');return;}
    task.hint('');
    if (!active.has(want)||!active.has('rib')) return;
    busy=true;task.complete();ctx.explain(`<p>${goals[at][3]} Genet for ribosomer er på i alle celler som lager proteiner.</p>`);
    if (at<goals.length-1) {
      const next=document.createElement('div');next.className='g-row';next.innerHTML='<button type="button">Neste celle</button>';next.firstElementChild.onclick=()=>{at++;busy=false;active.clear();for (const b of box.querySelectorAll('button')) b.setAttribute('aria-pressed','false');ctx.clear('learn','extra','text');ask();stage.wake();};ctx.extra(next);
    } else {ctx.clear('controls','text');ctx.task('Hvorfor lager ikke cellene i øyet ditt insulin?',{slot:'extra',choices:['De mangler genet for insulin','Genet er slått av'],correct:1,wrong:'Alle cellene kommer fra den samme første cellen og har det samme DNA-et.',onRight(){ctx.explain('<p>Celler styrer sine egne gener med signaler og kjemiske merker på DNA. Det kalles <strong>genregulering</strong>.</p>');ctx.finish();}});}
  }
  ask();
  return {
    step(dt){if (!stage.reduced) t+=dt;for (const g of genes) level[g.id]=near(level[g.id],active.has(g.id)?1:0,stage.reduced?9:dt,2.4);},
    draw(c,w,h) {geneCell(c,w,h,level,t);}
  };
}};
