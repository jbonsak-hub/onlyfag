import {createStage,addPauseButton,stageStyles,Nucleus,backdrop,glow,streak,drawBall,label,clamp,lerp,smooth,easeOut,seeded} from './nucleon-engine.js?v=20261230-em1';
import {rays,drawRay,rayButtons,rayStyles} from './rays.js?v=20261230-em1';

const order=['alpha','beta','gamma','light'];
export const ionisationIntroHtml=`${stageStyles}${rayStyles}<style>
.io-model .nk-stage{height:clamp(310px,52svh,430px)}
.io-model+p{margin-top:16px}
</style>
<div class="model nk-model io-model" id="ri-ionisation" data-model-layout="custom" data-no-animation-controls>
  <div class="ry-head"><div class="ry-tabs" role="group" aria-label="Velg hva strålingen treffer">
    <button type="button" data-io-view="atom">Ett atom</button><button type="button" data-io-view="many">Mange atomer</button><button type="button" data-io-view="dna">DNA</button>
  </div></div>
  <div class="nk-stage"><canvas id="io-canvas" role="img"></canvas></div>
  <div class="ry-below">${rayButtons(order,'Send inn stråling')}<p class="nk-status" id="io-status" role="status"></p></div>
</div>
<p>Alfa, beta, gamma og røntgen kan rive løs elektroner fra atomer og molekyler. Da dannes <strong>ioner</strong>, og vi kaller strålingen ioniserende.</p>`;

// One carbon atom. The outer electrons pass the point where the ray arrives.
function atomScene(ctx) {
  const nucleus=new Nucleus(6,6,{seed:3});
  let geo,turn=0,shot=null,free=null,lost=false,back=1;
  ctx.say('Send inn stråling, og følg elektronene.');
  const shells=[{n:2,r:.44,speed:1.5},{n:4,r:1,speed:.62}];
  const place=(shell,angle)=>[geo.x+Math.cos(angle)*geo.r*shell.r,geo.y+Math.sin(angle)*geo.r*shell.r*geo.flat];
  const angleOf=(shell,i)=>turn*shell.speed+i*Math.PI*2/shell.n;
  const goal=Math.PI*1.16;
  function electron(c,x,y,r,alpha=1) {
    c.save();c.globalAlpha*=alpha;glow(c,x,y,r*2.6,'#5fd0a0',.55);drawBall(c,'e',x,y,r);
    c.strokeStyle='#05301b';c.lineWidth=Math.max(1.6,r*.22);c.beginPath();c.moveTo(x-r*.42,y);c.lineTo(x+r*.42,y);c.stroke();c.restore();
  }
  return {
    resize(w,h) {const narrow=w<600;geo={w,h,narrow,x:w*.5,y:h*.51,r:narrow?w*.36:Math.min(w*.3,h*.66),flat:narrow?.82:.56};},
    fire(key) {
      free=null;lost=false;back=1;
      // Wait until one of the four outer electrons reaches the meeting point.
      const shell=shells[1],gap=Math.PI*2/shell.n,now=angleOf(shell,0),time=1.15+((((goal-now-1.15*shell.speed)%gap)+gap)%gap)/shell.speed;
      const i=Array.from({length:4},(_,k)=>k).reduce((best,k)=>{const off=a=>Math.abs(Math.atan2(Math.sin(a-goal),Math.cos(a-goal)));return off(angleOf(shell,k)+time*shell.speed)<off(angleOf(shell,best)+time*shell.speed)?k:best;},0);
      shot={key,time,age:0,i,hit:false};ctx.say('Følg elektronene.');
    },
    step(dt) {
      turn+=dt;nucleus.step(dt);
      if (shot) {
        shot.age+=dt;
        if (!shot.hit&&shot.age>=shot.time) {
          shot.hit=true;
          if (shot.key!=='light') {const [x,y]=place(shells[1],goal);lost=true;free={i:shot.i,x,y,age:0};}
        }
        if (shot.age>shot.time+1.3&&!shot.told) {
          shot.told=true;
          ctx.say(shot.key==='light'?'Lyset har for lite energi til å rive løs et elektron. Atomet er fortsatt nøytralt. Synlig lys er <strong>ikke</strong> ioniserende.':
            `${shot.key==='gamma'?'Gammafotonet ga energien sin til et elektron':`${rays[shot.key].name.replace(' minus','')}partikkelen ga energi til et elektron og fløy videre`}. Elektronet ble revet løs. Nå har atomet flere protoner enn elektroner. Det er blitt et <strong>positivt ion</strong>.`);
        }
      }
      if (free) free.age+=dt;
    },
    draw(c) {
      const {x,y,r,flat,w,h,narrow}=geo,size=clamp(r*.075,8,13);
      backdrop(c,w,h);
      if (lost) glow(c,x,y,r*1.7,'#ff8a4a',.4*smooth(0,.8,free.age));
      c.strokeStyle='#6c93a866';c.lineWidth=1.5;
      for (const s of shells) {c.beginPath();c.ellipse(x,y,r*s.r,r*s.r*flat,0,0,7);c.stroke();}
      const dots=shells.flatMap((s,k)=>Array.from({length:s.n},(_,i)=>({k,i,a:angleOf(s,i)}))).filter(d=>!(lost&&d.k===1&&d.i===free.i));
      const paint=front=>dots.forEach(d=>{if ((Math.sin(d.a)>0)===front) {const [px,py]=place(shells[d.k],d.a);electron(c,px,py,size*(1+.16*Math.sin(d.a)));}});
      paint(false);
      nucleus.draw(c,x,y,r*.052,{marks:r*.052>9});
      paint(true);
      const [gx,gy]=place(shells[1],goal);
      if (shot) {
        const u=shot.age/shot.time,start=-60;
        if (!shot.hit) drawRay(c,shot.key,lerp(start,gx,u),lerp(gy+h*.05,gy,u),-.03,narrow?13:18,shot.age*5);
        else {
          const v=(gx-start)/shot.time,d=(shot.age-shot.time)*v,turned=shot.key==='light'?0:-.34;
          if (shot.key!=='gamma') drawRay(c,shot.key,gx+Math.cos(turned)*d,gy+Math.sin(turned)*d,turned,narrow?13:18,shot.age*5);
          if (shot.key!=='light') glow(c,gx,gy,r*.55,'#fff0b8',1-(shot.age-shot.time)*2);
        }
      }
      if (free) {
        const u=easeOut(free.age/1.5),tx=narrow?w*.2:w*.13,ty=h*(narrow?.13:.24),px=lerp(gx,tx,u),py=lerp(gy,ty,u)+Math.sin(free.age*1.4)*3*u;
        streak(c,lerp(gx,tx,Math.max(0,u-.3)),lerp(gy,ty,Math.max(0,u-.3)),px,py,'#6fe0ae',3,1-u);
        electron(c,px,py,size*1.1);label(c,'fritt elektron',px+(narrow?14:0),py+(narrow?-22:26),{size:14,alpha:smooth(.8,1.3,free.age),color:'#a6f0cb'});
      }
      const done=lost&&free.age>.35;
      const info=[done?'Positivt ion':'Nøytralt atom',`6 protoner · ${done?5:6} elektroner`],ix=narrow?w*.5:w*.86;
      if (narrow) {label(c,info[0],ix,h-36,{size:16,weight:750,color:done?'#ffb58a':undefined});label(c,info[1],ix,h-15,{size:13.5,color:'#c7dae2'});}
      else {label(c,info[0],ix,h*.45,{size:19,weight:750,color:done?'#ffb58a':undefined});label(c,info[1],ix,h*.45+26,{size:14.5,color:'#c7dae2'});}
    }
  };
}

// Four equal rows of atoms. Each kind of radiation has its own row, so the
// tracks stay side by side.
function manyScene(ctx) {
  let geo,lanes=[];
  ctx.say('Hver type stråling får sin egen rad med atomer. Hvilken lager flest ioner?');
  const build=()=>{
    const {w,h}=geo,random=seeded(12),narrow=w<600,left=narrow?14:118,right=narrow?14:104,laneH=h/4,top=narrow?25:0;
    const gap=narrow?17:22,cols=Math.floor((w-left-right)/gap),rows=Math.max(2,Math.floor((laneH-top-8)/gap));
    Object.assign(geo,{narrow,left,right,laneH,gap,r:gap*.4});
    lanes=order.map((key,l)=>{
      const y0=l*laneH+top+(laneH-top-(rows-1)*gap)/2,atoms=[];
      for (let i=0;i<cols;i++) for (let j=0;j<rows;j++) atoms.push({x:left+gap*(i+.5)+(random()-.5)*4,y:y0+j*gap+(random()-.5)*4,ion:0});
      return {key,atoms,y:y0+(rows-1)*gap/2,half:(rows-1)*gap/2,y0:l*laneH,path:null,count:null,electrons:[]};
    });
  };
  function plan(lane) {
    const {left,w,right,gap}=geo,end=w-right,span=end-left,{key,y,half}=lane,points=[[key==='light'||geo.narrow?0:left-14,y]],hits=[];
    const near=(x,py,max,chance)=>{for (const a of lane.atoms) if (!a.aim&&Math.hypot(a.x-x,a.y-py)<max&&Math.random()<chance) {a.aim=true;hits.push(a);}};
    if (key==='alpha') {for (let x=left;x<left+span*.36;x+=gap*.5) {points.push([x,y+(x-left)*.02]);near(x,y+(x-left)*.02,gap*.95,.8);}}
    else if (key==='beta') {
      let a=0,x=left,py=y;
      while (x<left+span*.84) {a=clamp(a+(Math.random()-.5)*.95,-.9,.9);if (Math.abs(py+Math.sin(a)*gap-y)>half+4) a=-a;x+=Math.cos(a)*gap;py+=Math.sin(a)*gap;points.push([x,py]);near(x,py,gap*.62,.3);}
    } else {
      points.push([w+60,y]);
      if (key==='gamma') {
        const goal=lane.atoms.filter(a=>Math.abs(a.y-y)<gap*.75&&a.x>left+span*.3&&a.x<left+span*.75)[Math.floor(Math.random()*1e4)%Math.max(1,lane.atoms.filter(a=>Math.abs(a.y-y)<gap*.75&&a.x>left+span*.3&&a.x<left+span*.75).length)];
        points.splice(1,1,[goal.x,goal.y]);goal.aim=true;hits.push(goal);
        // The freed electron ionises a few more atoms, much like beta.
        let x=goal.x,py=goal.y;
        lane.second=[[x,py]];
        for (let i=0;i<5;i++) {x+=gap*.9;py=clamp(py+(Math.random()-.5)*gap*1.2,y-half,y+half);lane.second.push([x,py]);near(x,py,gap*.6,.55);}
      }
    }
    return {points,hits};
  }
  const lengthOf=points=>points.slice(1).reduce((sum,[x,y],i)=>sum+Math.hypot(x-points[i][0],y-points[i][1]),0);
  const at=(points,d)=>{
    for (let i=1;i<points.length;i++) {
      const [a,b]=points[i-1],[x,y]=points[i],l=Math.hypot(x-a,y-b);
      if (d<=l) return [lerp(a,x,d/l),lerp(b,y,d/l),Math.atan2(y-b,x-a),i];
      d-=l;
    }
    const [a,b]=points.at(-2),[x,y]=points.at(-1);return [x,y,Math.atan2(y-b,x-a),points.length];
  };
  return {
    resize(w,h) {geo={w,h};build();},
    fire(key) {
      const lane=lanes[order.indexOf(key)];
      for (const a of lane.atoms) {a.ion=0;a.aim=false;}
      lane.electrons=[];lane.count=0;lane.second=null;
      const {points,hits}=plan(lane);
      lane.path={points,hits,d:0,length:lengthOf(points),done:false};
      ctx.say('Tell ionene i raden.');
    },
    step(dt) {
      for (const lane of lanes) {
        const p=lane.path;
        for (const a of lane.atoms) if (a.ion) a.ion=Math.min(1,a.ion+dt*3);
        for (const e of lane.electrons) {e.age+=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=.97;e.vy*=.97;}
        if (!p||p.done) continue;
        p.d+=dt*geo.w*(lane.key==='alpha'?.3:.5);
        const [x,y]=at(p.points,p.d),two=lane.second&&p.d>p.length?at(lane.second,(p.d-p.length)*.6):null;
        for (const a of p.hits) if (!a.ion&&(two?a.x<=two[0]+2:a.x<=x+2&&(!lane.second||p.d>=p.length))) {
          a.ion=.01;lane.count++;
          const v=Math.random()*6.283;lane.electrons.push({x:a.x,y:a.y,vx:Math.cos(v)*26,vy:Math.sin(v)*26,age:0});
        }
        if (p.d>p.length+(lane.second?lengthOf(lane.second)/.6:0)+10) {
          p.done=true;lane.count=p.hits.length;for (const a of p.hits) a.ion=a.ion||.01;
          ctx.say({alpha:'Alfa lager svært mange ioner tett i tett. Derfor bruker partikkelen opp energien på kort avstand og stopper.',
            beta:'Beta lager færre ioner på samme strekning. Partikkelen kommer lenger før energien er brukt opp.',
            gamma:'Gammafotonet passerer mange atomer før det river løs et elektron. Mange fotoner går rett gjennom uten å treffe noe.',
            light:'Synlig lys lager ingen ioner. Hvert foton har for lite energi til å rive løs et elektron, uansett hvor sterkt lyset er.'}[lane.key]);
        }
      }
    },
    draw(c,w,h) {
      const {narrow,left,right,laneH,r}=geo,t=ctx.stage.time;
      backdrop(c,w,h);
      lanes.forEach((lane,l)=>{
        const {name,symbol,color}=rays[lane.key];
        if (l) {c.fillStyle='#ffffff14';c.fillRect(0,l*laneH,w,1);}
        if (narrow) label(c,`${symbol}  ${name}`,14,lane.y0+14,{size:13,align:'left',color,halo:false});
        else {label(c,symbol,40,lane.y-9,{size:22,weight:750,color,halo:false});label(c,name,40,lane.y+14,{size:12.5,color,halo:false});}
        for (const a of lane.atoms) {
          c.fillStyle='#27465a';c.beginPath();c.arc(a.x,a.y,r,0,7);c.fill();
          c.fillStyle='#6f93a8';c.beginPath();c.arc(a.x,a.y,r*.26,0,7);c.fill();
        }
        const p=lane.path;
        if (p) {
          const [x,y,angle,k]=at(p.points,Math.min(p.d,p.length));
          c.save();c.strokeStyle=color;c.globalAlpha=lane.key==='gamma'||lane.key==='light'?.22:.6;c.lineWidth=lane.key==='alpha'?3:1.6;c.lineJoin='round';
          c.beginPath();p.points.slice(0,k).forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.lineTo(x,y);c.stroke();c.restore();
          let head=[x,y,angle,lane.key];
          if (lane.second&&p.d>p.length) {
            const s=at(lane.second,(p.d-p.length)*.6);head=p.done?null:[s[0],s[1],s[2],'beta'];
            c.strokeStyle=rays.beta.color+'99';c.lineWidth=1.4;c.beginPath();lane.second.slice(0,s[3]).forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.lineTo(s[0],s[1]);c.stroke();
          }
          for (const a of lane.atoms) if (a.ion) {
            glow(c,a.x,a.y,r*(2.2+2*(1-a.ion)),'#ff9a4a',.75);
            c.fillStyle='#ff9457';c.beginPath();c.arc(a.x,a.y,r,0,7);c.fill();
            c.strokeStyle='#3d1607';c.lineWidth=1.9;c.beginPath();c.moveTo(a.x-r*.5,a.y);c.lineTo(a.x+r*.5,a.y);c.moveTo(a.x,a.y-r*.5);c.lineTo(a.x,a.y+r*.5);c.stroke();
          }
          for (const e of lane.electrons) {c.fillStyle='#7cebb4';c.globalAlpha=clamp(1.15-e.age*.16,.55,1);c.beginPath();c.arc(e.x,e.y,2.6,0,7);c.fill();c.globalAlpha=1;}
          if (head&&!(p.done&&lane.key!=='alpha')) drawRay(c,head[3],head[0],head[1],head[2],r*1.35,t*4,p.done?0:1);
        }
        if (lane.count!==null) {
          const text=lane.count===1?'1 ion':`${lane.count} ioner`;
          if (narrow) label(c,text,w-14,lane.y0+14,{size:13.5,weight:750,align:'right',halo:false,color:lane.count?'#ffb58a':'#c7dae2'});
          else label(c,text,w-right/2+2,lane.y,{size:16,weight:750,halo:false,color:lane.count?'#ffb58a':'#c7dae2'});
        }
      });
    }
  };
}

function dnaScene(ctx) {
  let geo,turn=0,shot=null,breaks=[];
  const start='DNA inneholder oppskriften for cellene våre. Hva skjer når strålingen treffer molekylet?';
  ctx.say(start);
  const pairs=['#7fb3e6','#e6b45f','#8fd0a0','#e08c8c'];
  return {
    resize(w,h) {const narrow=w<600;geo={w,h,narrow,amp:h*(narrow?.15:.2),gap:narrow?13:19,wave:narrow?190:290,y:h*.5,r:narrow?6.5:9.5};},
    fire(key) {breaks=[];shot={key,age:0,hit:false};ctx.say('Følg strålingen.');},
    step(dt) {
      turn+=dt*.55;
      for (const b of breaks) b.age+=dt;
      if (!shot) return;
      shot.age+=dt;
      if (!shot.hit&&shot.age>1) {
        shot.hit=true;
        if (shot.key!=='light') breaks=(shot.key==='alpha'?[0,1]:[0]).map(strand=>({strand,age:0,heal:shot.key!=='alpha'}));
      }
      if (shot.hit&&!shot.told&&shot.age>1.7) {
        shot.told=true;
        ctx.say({alpha:'Alfa lager mange ioner på samme sted. Her er begge trådene brutt, og det er vanskelig for cellen å reparere riktig.',
          light:'Synlig lys er ikke ioniserende. DNA-molekylet er like helt.'}[shot.key]||'Strålingen rev løs et elektron, og den ene tråden ble brutt. Slikt klarer cellen som regel å reparere. Hver celle fikser tusenvis av små DNA-skader hver dag.');
      }
      if (shot.told&&!shot.after&&shot.key==='alpha'&&shot.age>6.5) {shot.after=true;ctx.say('Blir skaden reparert feil, kan cellen få en varig endring i DNA. Slike endringer kan i noen tilfeller føre til kreft mange år senere.');}
    },
    draw(c) {
      const {w,h,amp,gap,wave,y,r,narrow}=geo,mid=w*.5;
      backdrop(c,w,h);
      const beads=[],broken=strand=>{const b=breaks.find(b=>b.strand===strand);return b?smooth(0,.35,b.age)*(b.heal?1-smooth(3.6,5,b.age):1):0;};
      const open=[broken(0),broken(1)];
      for (let i=-2,x=-gap*2;x<w+gap*2;i++,x+=gap) {
        const a=x/wave*Math.PI*2+turn,near=Math.exp(-(((x-mid)/(gap*2.6))**2));
        const p=[0,1].map(s=>{
          const v=a+s*Math.PI,k=open[s]*near,side=x<mid?-1:1;
          return {x:x+side*k*gap*1.3,y:y+Math.sin(v)*amp+k*amp*.5*(s?1:-1)*(Math.sin(v)>=0===!!s?1:-1),z:Math.cos(v),k,hide:open[s]>.25&&Math.abs(x-mid)<gap*.75};
        });
        const lost=p.some(q=>q.k>.3&&Math.abs(x-mid)<gap*2.2);
        beads.push({z:-2,draw() {
          const half=(q,color)=>{c.strokeStyle=color;c.lineWidth=narrow?3:4.5;c.lineCap='round';c.globalAlpha=.62;c.beginPath();c.moveTo(q.x,q.y);const f=lost?.32:.5;c.lineTo(lerp(q.x,p[q===p[0]?1:0].x,f),lerp(q.y,p[q===p[0]?1:0].y,f));c.stroke();c.globalAlpha=1;};
          const n=((i*7)%4+4)%4;half(p[0],pairs[n]);half(p[1],pairs[n^1]);
        }});
        p.forEach((q,s)=>beads.push({z:q.z,draw() {if (q.hide) return;const size=r*(1+q.z*.17);if (q.k>.2) glow(c,q.x,q.y,size*2.6,'#ff8a4a',q.k*.8);drawBall(c,s?'n':'positron',q.x,q.y,size,Math.round((1-q.z)*1.5));}}));
      }
      beads.sort((a,b)=>a.z-b.z).forEach(b=>b.draw());
      for (const b of breaks) if (b.heal&&b.age>3.1&&b.age<5.3) glow(c,mid,y,amp*1.5,'#8ff0b8',Math.sin((b.age-3.1)/2.2*Math.PI)*.7);
      if (shot) {
        const u=shot.age,angle=narrow?-.9:-.62,d=(u-1)*w*.62,x=mid+Math.cos(angle)*d,py=y+Math.sin(angle)*d;
        if (!shot.hit||shot.key==='light'||shot.key==='beta') drawRay(c,shot.key,x,py,angle,narrow?13:18,u*5);
        else if (shot.key==='alpha') {const s=Math.min(d,amp*1.35);drawRay(c,'alpha',mid+Math.cos(angle)*s,y+Math.sin(angle)*s,angle,narrow?13:18,3,s<amp*1.35?1:0);}
        if (shot.hit&&shot.key!=='light') glow(c,mid,y,amp*1.3,'#fff0b8',1.1-(u-1)*1.6);
      }
      const heal=breaks.find(b=>b.heal);
      if (breaks.length) label(c,heal&&heal.age>5?'reparert':breaks.length>1?'begge trådene er brutt':'brudd i den ene tråden',mid,h*(narrow?.12:.13),{size:15,alpha:smooth(.5,.9,breaks[0].age),color:heal&&heal.age>5?'#a6f0cb':'#ffc09a'});
    }
  };
}

const views={atom:[atomScene,'Et karbonatom med seks protoner i kjernen og seks elektroner rundt.'],many:[manyScene,'Fire rader med atomer, én for hver type stråling.'],dna:[dnaScene,'Et DNA-molekyl med to tråder.']};
export function mountIonisationModels(root,api) {
  const scope=root.querySelector('#ri-ionisation'),canvas=scope.querySelector('canvas'),status=scope.querySelector('#io-status');
  const tabs=[...scope.querySelectorAll('[data-io-view]')];
  let scene;
  const stage=createStage(canvas,api,{resize:(w,h)=>scene.resize(w,h),step:dt=>scene.step(dt),draw:(c,w,h)=>scene.draw(c,w,h)});
  const pause=addPauseButton(stage,scope.querySelector('.ry-head'));
  const ctx={stage,say:html=>{status.innerHTML=html;}};
  function open(view) {
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ioView===view)));
    const [create,description]=views[view];
    scene=create(ctx);canvas.setAttribute('aria-label',description);
    if (stage.width) scene.resize(stage.width,stage.height);
    stage.wake();
  }
  scope.addEventListener('click',event=>{
    const tab=event.target.closest('[data-io-view]'),ray=event.target.closest('[data-ray]');
    if (tab) open(tab.dataset.ioView);
    if (ray&&stage.width) {scene.fire(ray.dataset.ray);pause.play();stage.wake();}
  });
  open('atom');
  return ()=>stage.dispose();
}
