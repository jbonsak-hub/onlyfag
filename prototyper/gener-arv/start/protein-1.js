import {art,load,picture,has,ball,label,chip,pointer,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,tube,drawBase,bases,near,alpha,ink,muted,artUrl,shuffled,light,dark} from '../kit/paint.js?v=20261230-ga1';
import {Zoom,on,letters} from '../kit/lesson.js?v=20261230-ga1';
import {amino,translate,aminoColor} from '../kit/code.js?v=20261230-ga1';
import {carry} from '../kit/carry.js?v=20261230-ga1';

// ---------- 1. Blood is red because of a protein ----------
const steps=[
  ['Zoom inn på en celle','<p>Blod ser ut som en rød væske. Det røde er celler. I én dråpe er det omtrent <strong>250 millioner</strong> av dem.</p>'],
  ['Zoom inn i cellen','<p>En rød blodcelle er full av ett bestemt protein: <strong>hemoglobin</strong>. Det er hemoglobinet som er rødt.</p>'],
  ['Se på ett hemoglobin','<p>Alle disse klumpene er hemoglobin. De frakter oksygen fra lungene til resten av kroppen.</p>'],
  ['','<p>Dette er formen til ett hemoglobin, tegnet etter målinger av hvor hvert atom sitter. De mørkerøde delene inneholder jern. Der fester oksygenet seg.</p>']
];
export const blood={id:'blod',nav:'Rødt blod',title:'Hvorfor er blod rødt?',mount(ctx) {
  const {stage}=ctx,random=seeded(7);
  load(stage,'rbc','hemoglobin');
  const cells=Array.from({length:46},()=>({x:random(),y:random(),z:.25+random()*.95,a:random()*tau,v:.6+random()*.6,s:.5+.5*random()})).sort((p,q)=>p.z-q.z);
  const crowd=Array.from({length:150},()=>({x:random()*1.3-.15,y:random()*1.3-.15,z:random(),a:random()*tau,p:random()*tau})).sort((p,q)=>p.z-q.z);
  const oxygen=Array.from({length:4},(_,i)=>({t:-.6-i*.55}));
  let t=0,level=0,held=false;
  const zoom=new Zoom([
    {focus:(w,h)=>[w*.5,h*.5],draw(c,w,h) {
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5a1018');g.addColorStop(.5,'#8d1c22');g.addColorStop(1,'#4a0c14');c.fillStyle=g;c.fillRect(-w,-h,3*w,3*h);
      const size=Math.max(w,h)*.23;
      for (const p of cells) {
        const x=((p.x*1.5+t*.035*p.v)%1.5-.25)*w,y=p.y*h+Math.sin(t*.4+p.a)*8;
        if (Math.hypot(x-w/2,y-h/2)<size*.5&&p.z>.8) continue;
        picture(c,'rbc',x,y,size*p.z,{angle:p.a+t*.12*p.v,alpha:.35+.6*p.z,h:size*p.z*(.45+.35*p.s)});
      }
      picture(c,'rbc',w/2,h/2,size*1.25,{angle:.15+Math.sin(t*.3)*.06});
    }},
    {focus:(w,h)=>[w*.5,h*.5],draw(c,w,h) {
      backdrop(c,w,h,'#5d1220');const size=Math.min(w*.86,h*1.2);
      picture(c,'rbc',w/2,h/2,size,{angle:Math.sin(t*.25)*.03});
    }},
    {focus:(w,h)=>[w*.5,h*.5],draw(c,w,h) {
      c.fillStyle='#4a0a12';c.fillRect(-w,-h,3*w,3*h);const size=Math.max(w,h)*.15;
      for (const p of crowd) {
        const x=p.x*w+Math.sin(t*.5+p.p)*7,y=p.y*h+Math.cos(t*.43+p.p)*7;
        c.save();c.globalAlpha*=.35+.65*p.z;picture(c,'hemoglobin',x,y,size*(.5+.7*p.z),{angle:p.a+Math.sin(t*.2+p.p)*.3});c.restore();
      }
      const v=c.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*.62);v.addColorStop(0,'#3a060c00');v.addColorStop(1,'#1d0207cc');c.fillStyle=v;c.fillRect(-w,-h,3*w,3*h);
    }},
    {draw(c,w,h) {
      backdrop(c,w,h,'#5d1220');const size=Math.min(w*.62,h*.82);
      picture(c,'hemoglobin',w/2,h/2,size,{angle:Math.sin(t*.3)*.02});
      const holes=[[-.105,-.165],[.18,.16]];
      if (zoom.at>2.6) oxygen.forEach((o,i)=>{
        if (i>1) return;
        const u=easeOut(clamp(o.t)),[hx,hy]=holes[i],tx=w/2+hx*size,ty=h/2+hy*size,x=lerp(i?w*1.05:-20,tx,u),y=lerp(i?h*.75:h*.2,ty,u)-Math.sin(u*Math.PI)*40;
        if (o.t<=0) return;
        for (const d of [-1,1]) ball(c,x+d*size*.017,y+d*size*.01,size*.027,'#7fd8ff');
        if (u>.98) label(c,'O₂',x+(i?1:-1)*size*.09,y,{size:16,weight:750,color:'#bfe9ff'});
      });
    }}
  ],6);
  const buttons=ctx.over(`<button type="button" id="g-zoom">${steps[0][0]}</button>`,'r2-bottom r2-stagebuttons');
  const show=()=>{
    ctx.say(steps[level][1]);ctx.describe(['Røde blodceller strømmer gjennom en blodåre.','Én rød blodcelle, rund og litt klemt inn på midten.','Innsiden av blodcellen er full av hemoglobin.','Ett hemoglobin i nærbilde. Det består av to røde og to lyse deler som er pakket sammen.'][level]);
    const b=buttons.querySelector('button');b.textContent=steps[level][0];b.hidden=!steps[level][0]||level===2&&!held;
  };
  on(buttons,'#g-zoom',()=>{
    if (level===3) return;
    level++;zoom.goal=level;show();
    if (level===2) ctx.task('Hvor mange hemoglobin er det i én rød blodcelle?',{choices:['Omtrent 2700','Omtrent 270 000','Omtrent 270 millioner'],correct:2,wrong:'Flere. Cellen er nesten ikke noe annet enn hemoglobin.',onRight(){held=true;show();}});
    if (level===3) {
      ctx.clear('task');
      ctx.task('Se på fargene. Hvor mange kjeder er hemoglobinet satt sammen av?',{choices:['1','2','4'],correct:2,row:true,wrong:i=>i?'Det er to farger, men to deler av hver farge.':'Se etter grensene mellom delene.',onRight(){
        ctx.explain('<p>Fire lange kjeder er krøllet sammen til én klump. Slike molekyler kaller vi <strong>proteiner</strong>. Hver kjede er laget av små byggesteiner som heter <strong>aminosyrer</strong>.</p><p>Oppskriften på kjedene ligger i DNA. Nå skal du følge den fra gen til ferdig protein.</p>');
        ctx.finish();
      }});
    }
    stage.wake();
  });
  ctx.lesson;show();
  return {step(dt){if (!stage.reduced) t+=dt;zoom.step(dt,stage.reduced);if (level===3&&(zoom.at>2.9)) for (const o of oxygen) o.t=Math.min(1,o.t+dt*.7);},draw(c,w,h){backdrop(c,w,h);zoom.draw(c,w,h);}};
}};

// ---------- 2. The shape decides the job ----------
export function virus(c,x,y,r,time=0,color='#d8576b') {
  for (let i=0;i<14;i++) {
    const a=i/14*tau+time*.2,x1=x+Math.cos(a)*r*1.34,y1=y+Math.sin(a)*r*1.34;
    c.strokeStyle=dark(color,.2);c.lineWidth=r*.12;c.lineCap='round';c.beginPath();c.moveTo(x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9);c.lineTo(x1,y1);c.stroke();ball(c,x1,y1,r*.15,light(color,.3));
  }
  ball(c,x,y,r,color);
  for (let i=0;i<6;i++) {const a=i*1.05+time*.2;ball(c,x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.13,light(color,.35));}
}
// A cell membrane: two layers of fat with their tails towards each other.
export function membrane(c,x0,x1,y,size,time=0,hole) {
  const step=size*.52;
  for (let x=x0;x<=x1;x+=step) {
    if (hole&&Math.abs(x-hole[0])<hole[1]) continue;
    const sway=Math.sin(time*1.4+x*.05)*size*.1;
    for (const s of [-1,1]) {
      c.strokeStyle='#d9b27a';c.lineWidth=Math.max(1.4,size*.085);c.lineCap='round';c.beginPath();
      for (const d of [-.12,.12]) {c.moveTo(x+d*size,y+s*size*1.05);c.quadraticCurveTo(x+d*size+sway,y+s*size*.6,x+d*size*1.2-sway,y+s*size*.12);}
      c.stroke();ball(c,x,y+s*size*1.22,size*.3,'#f0a35e');
    }
  }
}
const jobs={
  antistoff:{name:'Antistoff',art:'antibody',place:'Fang viruset',about:'<strong>Antistoffet</strong> har to armer. Ytterst på armene er formen akkurat slik at de griper om viruset.'},
  amylase:{name:'Amylase',art:'amylase',place:'Klipp stivelse',about:'<strong>Amylase</strong> i spyttet har en fure der stivelse passer inn. Der klippes stivelsen til sukker. Proteiner som setter i gang reaksjoner, kalles <strong>enzymer</strong>.'},
  kollagen:{name:'Kollagen',art:'collagen',place:'Gjør senen sterk',about:'<strong>Kollagen</strong> er tre kjeder tvunnet som et tau. Tauene holder hud, sener og bein sammen.'},
  kanal:{name:'Kanalprotein',art:'cftr',place:'Slipp salt gjennom',about:'<strong>Kanalproteinet</strong> står tvers gjennom cellemembranen og lager en åpning. Uten det blir slimet i lungene for seigt.'}
};
const order=['antistoff','amylase','kollagen','kanal'];
export const shape={id:'form',nav:'Form og jobb',title:'Formen bestemmer jobben',mount(ctx) {
  const {stage}=ctx,done={},since={};let t=0,task;
  load(stage,...order.map(id=>jobs[id].art));
  ctx.describe('Fire steder i kroppen der et protein mangler: et virus i blodet, en stivelseskjede i munnen, en sene og en cellemembran.');
  ctx.say('<p>Kroppen din lager mer enn 20 000 ulike proteiner. Hver form passer til én jobb.</p>');
  const cell=(i,w,h)=>[i%2*w/2,Math.floor(i/2)*h/2,w/2,h/2];
  const move=carry(ctx,{label:'Proteiner',
    chips:[2,0,3,1].map(i=>order[i]).map(id=>({id,html:`<img src="${artUrl(jobs[id].art)}" alt="" draggable="false"><span>${jobs[id].name}</span>`})),
    spots:order.map((id,i)=>({id,label:jobs[id].place,rect:(w,h)=>{const [x,y,a,b]=cell(i,w,h);return [x+7,y+7,a-14,b-14];}})),
    onDrop(id,place) {
      if (id!==place) {task.hint({antistoff:'Formen passer ikke. Hvilket protein har armer som kan gripe?',amylase:'Hvilket protein har en fure som en kjede kan ligge i?',kollagen:'Senen trenger noe langt og sterkt, som et tau.',kanal:'Hvilket protein er langt nok til å gå tvers gjennom membranen?'}[place]);return false;}
      done[id]=true;since[id]=0;move.done(id);task.hint('');ctx.explain(`<p>${jobs[id].about}</p>`);
      if (order.every(key=>done[key])) {
        task.complete('Alle proteinene er på plass.');ctx.clear('controls');
        ctx.finish();
      }
      return true;
    }});
  task=ctx.task('Dra hvert protein dit formen passer.');
  const scenes={
    antistoff(c,x,y,w,h,k,on) {
      const s=Math.min(w,h),vx=x+w*.5+(on?0:Math.sin(t*.8)*w*.12),vy=y+h*.36+(on?0:Math.cos(t*.6)*h*.05);
      const come=easeInOut(clamp(k/.9)),size=s*.56;
      if (on) picture(c,'antibody',vx-size*.02+s*.24*0,lerp(y+h*1.1,vy+s*.33,come),size,{angle:0});
      const q=on?Math.max(0,.18-.05*k):.17;
      virus(c,on?lerp(vx,vx-size*.33,come):vx,on?lerp(vy,vy+s*.16-size*.18,come):vy,s*.1,on?0:t);
      if (on) virus(c,lerp(x+w+30,vx+size*.4,easeOut(clamp((k-.7)/.8))),vy+s*.18-size*.2,s*.1,0);else virus(c,x+w*.76-Math.sin(t*.7)*w*.06,y+h*.6,s*.07,-t);
    },
    amylase(c,x,y,w,h,k,on) {
      const s=Math.min(w,h),r=s*.052,cy=y+h*.44,n=11,come=easeInOut(clamp(k/.9)),cut=on?Math.floor(Math.max(0,k-.9)/.55):0;
      const ring=(px,py)=>{c.beginPath();for (let i=0;i<6;i++) {const a=i/6*tau+tau/12;c.lineTo(px+Math.cos(a)*r,py+Math.sin(a)*r);}c.closePath();const g=c.createLinearGradient(px,py-r,px,py+r);g.addColorStop(0,'#fff0c9');g.addColorStop(1,'#e2b458');c.fillStyle=g;c.fill();c.lineWidth=1.3;c.strokeStyle='#8c6420';c.stroke();};
      const shift=on?-((k>.9?(k-.9)/.55%1:0))*r*2.3*0:0;
      if (on) picture(c,'amylase',x+w*.5,lerp(y+h*1.2,y+h*.56,come),s*.74);
      const at=x+w*.5,flow=on&&k>.9?(k-.9)/.55:Math.sin(t*.7)*.2;
      for (let i=0;i<n+6;i++) {
        const u=(i-4-flow)*r*2.15,px=at+u;if (px<x+8||px>x+w-8) continue;
        const free=on&&k>.9&&u<-r;
        if (!free&&i<n+5) {c.strokeStyle='#caa04a';c.lineWidth=r*.36;c.beginPath();c.moveTo(px,cy);c.lineTo(Math.min(x+w-8,px+r*2.15),cy);c.stroke();}
        const pair=Math.floor((i)/2),drift=free?clamp((-u-r)/(w*.4)):0;
        ring(px-(free?(i%2?0:r*.1):0),cy+(free?Math.sin(pair*2.1)*drift*h*.22+drift*h*.05:Math.sin(i+t)*1.5));
      }
      return shift+cut;
    },
    kollagen(c,x,y,w,h,k,on) {
      const come=clamp(k/.9),cy=y+h*.44,rows=on?3:0;
      c.save();c.globalAlpha*=.55;for (let i=0;i<7;i++) {c.strokeStyle='#b98f72';c.lineWidth=h*.022;c.setLineDash([w*.12,w*(on?.0:.05)+.01]);c.lineDashOffset=i*17;c.beginPath();const yy=y+h*(.24+i*.066);c.moveTo(x+w*.05,yy);c.bezierCurveTo(x+w*.35,yy+Math.sin(t+i)*(on?1:7),x+w*.65,yy-Math.sin(t+i)*(on?1:7),x+w*.95,yy);c.stroke();}c.restore();
      for (let i=0;i<rows;i++) {const u=easeOut(clamp(come*1.6-i*.3)),pull=Math.sin(Math.max(0,k-1)*3)*3;picture(c,'collagen',x+w*.5+(1-u)*(i%2?1:-1)*w+(i%2?pull:-pull)*.3,cy+(i-1)*h*.135,w*.9);}
    },
    kanal(c,x,y,w,h,k,on) {
      const s=Math.min(w,h),cy=y+h*.46,size=s*.12,come=easeInOut(clamp(k/.9)),tall=s*.68,wide=tall*365/397;
      membrane(c,x+size*.6,x+w-size*.4,cy,size,t,on?[x+w*.5,wide*.3*come]:null);
      if (on) picture(c,'cftr',x+w*.5,lerp(y-h*.3,cy+tall*.05,come),wide);
      for (let i=0;i<8;i++) {
        const go=on&&k>1?clamp((k-1-i*.35)/.9):0,px=x+w*(.14+.1*i)+Math.sin(t*1.1+i)*5,tx=x+w*.5,py=lerp(cy+size*2.2+Math.cos(t+i*2)*5,cy-size*2.2,smooth(.3,.75,go));
        ball(c,lerp(lerp(px,tx,smooth(0,.3,go)),x+w*(.86-.1*i),smooth(.75,1,go)),py,s*.026,'#8ff0a8');
      }
    }
  };
  return {
    leave:()=>move.end(),resize:(w,h)=>move.place(w,h),
    step(dt) {if (!stage.reduced) t+=dt;for (const id in since) since[id]+=stage.reduced?9:dt;},
    draw(c,w,h) {
      backdrop(c,w,h);
      order.forEach((id,i)=>{
        const [x,y,a,b]=cell(i,w,h);c.save();c.beginPath();c.rect(x,y,a,b);c.clip();
        const tint=['#7a1a2a','#74601c','#6b4630','#1c5a58'][i],g=c.createRadialGradient(x+a/2,y+b/2,0,x+a/2,y+b/2,Math.max(a,b)*.7);g.addColorStop(0,alpha(tint,.5));g.addColorStop(1,alpha(tint,.12));c.fillStyle=g;c.fillRect(x,y,a,b);
        scenes[id](c,x,y,a,b,since[id]??0,!!done[id]);
        label(c,done[id]?jobs[id].name:jobs[id].place,x+a/2,y+b-(h<460?14:20),{size:w<520?12.5:16,weight:700,color:done[id]?'#b9f2d8':ink});c.restore();
      });
      c.strokeStyle='#2b4a5b';c.lineWidth=1.5;c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.moveTo(0,h/2);c.lineTo(w,h/2);c.stroke();
    }
  };
}};

// ---------- 3. Why three letters? ----------
const twenty=Object.keys(amino),alphabet='UCAG';
const words=n=>n===1?[...alphabet]:words(n-1).flatMap(a=>[...alphabet].map(b=>a+b));
export const three={id:'tre',nav:'Tre bokstaver',title:'Fire bokstaver, tjue byggesteiner',mount(ctx) {
  const {stage}=ctx;let size=1,since=9,t=0,asked=false,from=null;
  const homes=n=>words(n).map((text,i)=>({text,to:n===3?translate(text):twenty[i]}));
  let list=homes(1);
  ctx.describe('Øverst ligger ordene du kan lage. Nederst ligger de 20 aminosyrene. En aminosyre lyser når minst ett ord peker på den.');
  ctx.say('<p>DNA har fire bokstaver. Proteiner bygges av <strong>20 aminosyrer</strong>. Da må flere bokstaver sammen bety én aminosyre.</p>');
  const box=ctx.controls(`<div class="g-grid three" role="group" aria-label="Bokstaver i hvert ord">${[1,2,3].map(n=>`<button type="button" class="secondary" data-n="${n}" aria-pressed="${n===1}">${n} bokstav${n>1?'er':''}</button>`).join('')}</div>`);
  const task=ctx.task('Hvor lange må ordene være for at alle aminosyrene skal få sitt eget ord?');
  on(box,'[data-n]',b=>{
    size=Number(b.dataset.n);since=0;from=list;list=homes(size);
    for (const other of box.querySelectorAll('button')) other.setAttribute('aria-pressed',String(other===b));
    task.hint(size===1?'Fire ord er ikke nok til 20 aminosyrer.':size===2?'4 · 4 = 16 ord. Fire aminosyrer mangler ord.':'');
    if (size===3&&!asked) {
      asked=true;task.complete('Tre bokstaver gir 4 · 4 · 4 = 64 ord. Det er mer enn nok.');
      ctx.explain('<p>Et ord på tre bokstaver er et <strong>kodon</strong>. De fleste aminosyrene har flere kodoner. Tre kodoner betyr «stopp».</p>');
      ctx.task('Hvor mange aminosyrer gir en oppskrift på 12 bokstaver?',{slot:'extra',choices:['3','4','12','36'],correct:1,row:true,wrong:'Del bokstavene inn i ord på tre.',onRight:()=>ctx.finish()});
    }
    stage.wake();
  });
  const layout=(w,h,n)=>{
    const cols=n===1?4:8,count=4**n,rows=Math.ceil(count/cols),top=h*(w<520?.05:.09),area=h*(w<520?.47:.45),cw=Math.min((w-28)/cols,n===1?120:n===2?86:64),ch=Math.min(area/rows,n===1?96:n===2?70:62);
    return {cols,rows,cw,ch,x:(w-cols*cw)/2,y:top+(area-rows*ch)/2,tile:Math.min((cw-10)/n,ch*(n===3?.62:.5),n===1?46:32)};
  };
  const acid=(w,h,i)=>{const cols=w<520?7:10,rows=Math.ceil(20/cols),r=Math.min((w-20)/cols*.42,h*(w<520?.05:.07),34);return [w/2+(i%cols-(Math.min(cols,20-Math.floor(i/cols)*cols)-1)/2)*r*(w<520?2.6:2.35),h*(w<520?.65:.7)+Math.floor(i/cols)*r*2.45,r];};
  return {
    step(dt){since+=dt*(stage.reduced?9:1);if (!stage.reduced) t+=dt;},
    draw(c,w,h) {
      backdrop(c,w,h);
      const L=layout(w,h,size),used=new Map();
      list.forEach(({text,to},i)=>{
        const u=easeOut(clamp(since*1.5-i/list.length*.7)),cx=L.x+(i%L.cols+.5)*L.cw,cy=L.y+(Math.floor(i/L.cols)+.5)*L.ch,k=twenty.indexOf(to),color=k<0?'#ff6b6b':aminoColor(to);
        const shine=clamp(since*1.5-.6-i/list.length*.7);
        if (k>=0) {
          used.set(k,Math.max(used.get(k)??0,shine));const [ax,ay,r]=acid(w,h,k);
          if (shine>0) {c.strokeStyle=alpha(color,(size===3?.2:.42)*shine);c.lineWidth=size===3?1.2:2;c.beginPath();c.moveTo(cx,cy+L.tile*.75);c.bezierCurveTo(cx,lerp(cy,ay,.5),ax,lerp(cy,ay,.55),ax,ay-r);c.stroke();}
        }
        c.save();c.globalAlpha=u;c.translate(cx,cy+(1-u)*-20);
        [...text].forEach((b,j)=>drawBase(c,b,(j-(size-1)/2)*L.tile,-L.tile*.62,L.tile*.96,L.tile*1.12));
        if (k<0) {c.strokeStyle='#ff6b6b';c.lineWidth=2;c.beginPath();c.roundRect(-L.tile*1.62,-L.tile*.82,L.tile*3.24,L.tile*1.76,6);c.stroke();}
        c.restore();
      });
      twenty.forEach((name,i)=>{
        const [x,y,r]=acid(w,h,i),on=used.get(i)??0;
        if (on>0) glow(c,x,y,r*1.9,aminoColor(name),.35*on);
        ball(c,x,y,r,'#2a4353',1);ball(c,x,y,r,aminoColor(name),on);
        label(c,name,x,y+1,{size:Math.max(10.5,r*.56),weight:800,color:on>.5?'#0b2130':'#7f98a5',halo:false});
      });
      const lit=[...used.values()].filter(v=>v>.5).length;
      label(c,`${4**size} ord`,w/2,h*(w<520?.565:.575),{size:w<520?15:19,weight:750});
      label(c,`${lit} av 20 aminosyrer har fått ord`,w/2,h-(w<520?14:22),{size:w<520?13:15,weight:650,color:lit===20?'#b9f2d8':'#ffcf8a'});
    }
  };
}};
