import {createPlanetRenderer} from './planeter.js';

const scene=document.getElementById('welcome');
const stage=scene.querySelector('.solar-space');
const orbits=scene.querySelector('.solar-orbits'),bodies=scene.querySelector('.solar-bodies');
const ctx=orbits.getContext('2d'),sky=scene.querySelector('.solar-sky');
const announcement=scene.querySelector('output');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const TAU=Math.PI*2,rad=deg=>deg*Math.PI/180,clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=v=>{const m=Math.hypot(...v)||1;return v.map(x=>x/m)};
const data=[
  // id, name, displayed orbit/radius, initial longitude, inclination, axial tilt, period (years).
  ['sol','Solen',0,.91,0,0,7.25,0],
  ['merkur','Merkur',1.48,.10,3.13,7,.03,.241],
  ['venus','Venus',2.14,.165,2.20,3.4,177.4,.615],
  ['jorda','Jorda',2.76,.215,5.05,.0,23.44,1],
  ['mars','Mars',3.34,.134,1.0,1.85,25.2,1.88],
  ['jupiter','Jupiter',5.18,.82,3.72,1.3,3.1,11.86],
  ['saturn','Saturn',6.80,.59,5.94,2.49,26.7,29.46],
  ['uranus','Uranus',8.43,.34,2.62,.77,97.8,84.02],
  ['neptun','Neptun',9.94,.33,4.73,1.77,28.3,164.8]
].map(([id,name,a,r,phase,inc,tilt,period],i)=>({
  id,name,a,r,phase,inc:rad(inc),tilt:rad(tilt),period,
  node:rad([0,48,76,0,49,100,114,74,132][i]),
  eccentricity:[0,.13,.008,.017,.075,.046,.05,.042,.009][i],
  poleAngle:rad([15,10,45,-63,23,20,59,98,-50][i]),
  spin0:[0,.42,.24,.12,.47,.39,.11,.65,.38][i]
}));
const belt={id:'belt',name:'Asteroidebeltet'};
const objects=[...data.slice(0,5),belt,...data.slice(5)];
const byId=new Map(objects.map(obj=>[obj.id,obj]));
function orbitPoint(obj,angle){
  const {a,inc,node,eccentricity:e}=obj;
  const along=a*(Math.cos(angle)-e),across=a*Math.sqrt(1-e*e)*Math.sin(angle);
  // Rotate the orbit around its line of nodes without changing the chosen longitude.
  const x=along*Math.cos(node)+across*Math.sin(node),z=-along*Math.sin(node)+across*Math.cos(node);
  return [x*Math.cos(node)-z*Math.cos(inc)*Math.sin(node),z*Math.sin(inc),x*Math.sin(node)+z*Math.cos(inc)*Math.cos(node)];
}
for(const obj of data){
  obj.orbit=obj.a?Array.from({length:161},(_,i)=>orbitPoint(obj,TAU*i/160)):[];
  obj.north=[Math.sin(obj.tilt)*Math.sin(obj.poleAngle),Math.cos(obj.tilt),Math.sin(obj.tilt)*Math.cos(obj.poleAngle)];
  obj.prime=[Math.cos(obj.poleAngle),0,-Math.sin(obj.poleAngle)];
}
let randomSeed=29531;
function random(){randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0;return randomSeed/4294967296}
const rocks=Array.from({length:1030},()=>{
  const a=3.69+(random()+random()+random())*.285,phase=random()*TAU;
  return {a,phase,y:(random()+random()+random()-1.5)*.15,size:.006+random()**4*.028,shade:Math.floor(random()*4),shape:random()*TAU};
});
const ceres={a:4.03,phase:1.27,y:.028,size:.077,shade:2,shape:2.1};
rocks.push(ceres);
function rockPoint(rock,time){
  const phase=rock.phase+time*.012*(4/rock.a)**1.5;
  return [rock.a*Math.cos(phase),rock.y,rock.a*Math.sin(phase)];
}
let width=0,height=0,dpr=1,selected='',running=!reduced.matches,elapsed=0;
const initialPitch=matchMedia('(orientation:portrait)').matches?.34:.50;
let yaw=0,pitch=initialPitch,zoom=1,wantZoom=1,wantYaw=0,wantPitch=initialPitch;
let spread=1,focus=[0,0,0],saved=null,projected=[],beltHits=[],paintPlanets=null;
let raf=0,last=0,lastPaint=0,dirty=true,transition=false;
const pointers=new Map();
let moved=false,gestureStart=null,pinch=null;
const active=()=>document.body.classList.contains('solar-home')&&!document.hidden&&width>0&&height>0;
function scaleOne(){const portrait=width/height<.95;return portrait?Math.min(width/12.3,height/19.6):Math.min(width/19.8,height/10.5)}
function frameBasis(){
  const portrait=width/height<.95;
  const roll=portrait?1.37:.13,cs=Math.cos(yaw),sn=Math.sin(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
  const baseRight=[cs,0,-sn],baseUp=[-sn*sp,cp,-cs*sp],cr=Math.cos(roll),sr=Math.sin(roll);
  const right=baseRight.map((v,i)=>v*cr-baseUp[i]*sr),up=baseRight.map((v,i)=>v*sr+baseUp[i]*cr),near=[sn*cp,sp,cs*cp];
  const distance=32/zoom,scale=scaleOne()*zoom;
  const cx=width*(selected ? .51 : .49),cy=height*(selected ? .53 : .50);
  function basis(v){return [dot(v,right),dot(v,up),dot(v,near)]}
  function project(v){
    const dx=(v[0]-focus[0])*spread,dy=(v[1]-focus[1])*spread,dz=(v[2]-focus[2])*spread,depth=dx*near[0]+dy*near[1]+dz*near[2];
    if(depth>=distance*.986)return null;
    const k=scale*distance/(distance-depth);
    return {x:cx+(dx*right[0]+dy*right[1]+dz*right[2])*k,y:cy-(dx*up[0]+dy*up[1]+dz*up[2])*k,k,depth};
  }
  return {project,basis};
}
function position(obj){
  if(obj.id==='belt')return rockPoint(ceres,elapsed);
  if(!obj.a)return [0,0,0];
  return orbitPoint(obj,obj.phase+elapsed*.034/obj.period**.55);
}
function focusOn(id){
  if(id===selected)return;
  if(id && !saved)saved={yaw,pitch,zoom};
  selected=id;
  const obj=byId.get(id);announcement.value=obj?.name||'Solsystemet';
  if(obj){
    const point=position(obj);
    wantZoom=id==='belt'?6.2:clamp(Math.min(width,height)*.225/(scaleOne()*obj.r),1.2,100);
    if(obj.a){const target=Math.atan2(-point[0],-point[2])+.68;wantYaw=yaw+Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw))}
    wantPitch=id==='belt'?.28:.24;
  }else{
    wantZoom=saved?.zoom??1;wantPitch=saved?.pitch??.50;wantYaw=saved?.yaw??0;saved=null;
  }
  transition=true;invalidate();
}
function drawOrbits(project){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  ctx.lineWidth=.8;
  for(const obj of data){
    if(!obj.a)continue;
    ctx.beginPath();let started=false;
    for(const world of obj.orbit){
      const p=project(world);
      if(!p){started=false;continue}
      if(started)ctx.lineTo(p.x,p.y);else {ctx.moveTo(p.x,p.y);started=true}
    }
    ctx.strokeStyle=selected?(obj.id===selected?'rgba(201,182,151,.21)':'rgba(159,177,194,.095)'):'rgba(165,183,207,.29)';ctx.stroke();
  }
  beltHits=[];
  const groups=[[],[],[],[]],large=[];
  for(const rock of rocks){
    const p=project(rockPoint(rock,elapsed));if(!p||p.x<-12||p.x>width+12||p.y<-12||p.y>height+12)continue;
    const r=Math.max(.48,rock.size*p.k);
    if(r<2.3)groups[rock.shade].push([p.x,p.y,r]);
    else large.push({...p,r,rock});
    if(!selected)beltHits.push(p);
  }
  const inks=['#716d6980','#9b928680','#aca99d8a','#c2ae9390'];
  groups.forEach((group,i)=>{
    ctx.beginPath();
    for(const [x,y,r] of group)ctx.rect(x-r*.65,y-r*.5,r*1.4,r);
    ctx.fillStyle=inks[i];ctx.fill();
  });
  large.sort((a,b)=>a.depth-b.depth);
  for(const {x,y,r,rock} of large){
    ctx.beginPath();
    for(let i=0;i<8;i++){
      const a=i*TAU/8+rock.shape,rr=r*(.87+.13*Math.sin(i*4.15+rock.shape));
      const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr*.85;
      if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);
    }
    ctx.closePath();
    const g=ctx.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,'#ac9f8b');g.addColorStop(.43,'#756d62');g.addColorStop(1,'#2d3036');ctx.fillStyle=g;ctx.fill();
    if(r>6){
      ctx.save();ctx.clip();ctx.fillStyle='#d0c1a055';ctx.beginPath();ctx.moveTo(x-r*.87,y-r*.08);ctx.lineTo(x-r*.24,y-r*.72);ctx.lineTo(x+r*.29,y-r*.36);ctx.closePath();ctx.fill();ctx.restore();
    }
  }
}
function render(){
  if(!paintPlanets)paintPlanets=createPlanetRenderer(bodies,new URL('./',import.meta.url),invalidate);
  const {project,basis}=frameBasis();
  drawOrbits(project);projected=[];
  for(const obj of data){
    const pos=position(obj),p=project(pos);if(!p)continue;
    const r=p.k*obj.r,reach=r*(obj.id==='sol'?3.8:obj.id==='saturn'?2.35:1);
    if(p.x+reach<0||p.x-reach>width||p.y+reach<0||p.y-reach>height)continue;
    projected.push({...p,id:obj.id,r,light:basis(unit(pos.map(v=>-v))),north:basis(obj.north),prime:basis(obj.prime),spin:obj.spin0+elapsed*(obj.id==='sol'?.001:.003)});
  }
  projected.sort((a,b)=>a.depth-b.depth);
  paintPlanets(width,height,dpr,projected);
  sky.style.backgroundPosition='center,'+(52+Math.sin(yaw)*11)+'% '+(56+(pitch-.50)*10)+'%';
}
function step(t){
  raf=0;if(!active()){last=0;return}
  const dt=last?Math.min(.06,(t-last)/1000):0;last=t;
  if(running)elapsed+=dt;
  if(dirty||transition||t-lastPaint>32){
    const target=selected?position(byId.get(selected)):[0,0,0];
    const k=reduced.matches||!transition?1:1-Math.exp(-Math.max(.012,dt)*8.5);
    yaw+=(wantYaw-yaw)*k;pitch+=(wantPitch-pitch)*k;
    zoom=Math.exp(Math.log(zoom)+(Math.log(wantZoom)-Math.log(zoom))*k);
    focus=focus.map((v,i)=>v+(target[i]-v)*k);
    const targetSpread=selected&&selected!=='belt'?5:1;
    spread+=(targetSpread-spread)*k;
    if(transition&&Math.abs(wantYaw-yaw)+Math.abs(wantPitch-pitch)+Math.abs(Math.log(wantZoom/zoom))+Math.hypot(...focus.map((v,i)=>v-target[i]))<.002)transition=false;
    render();dirty=false;lastPaint=t;
  }
  if(running||transition)raf=requestAnimationFrame(step);else last=0;
}
function invalidate(){dirty=true;if(active()&&!raf)raf=requestAnimationFrame(step)}
function resize(){
  const bounds=stage.getBoundingClientRect();width=bounds.width;height=bounds.height;
  if(!width||!height)return;
  dpr=Math.min(devicePixelRatio||1,1.8);
  orbits.width=Math.round(width*dpr);orbits.height=Math.round(height*dpr);
  invalidate();
}
function setRunning(value){
  running=value;announcement.value=running?'Solsystemet er i bevegelse':'Bevegelsen er satt på pause';invalidate();
}
function resetView(){
  if(selected)focusOn('');
  wantYaw=0;wantPitch=initialPitch;wantZoom=1;transition=true;invalidate();
}
function zoomBy(amount){
  const next=wantZoom*amount;
  if(selected && amount<1 && next<=Math.min(1.2,saved?.zoom??1)*1.03){focusOn('');return}
  wantZoom=clamp(next,.5,100);transition=true;invalidate();
}
function rotate(dx,dy){
  wantYaw=yaw-=dx*.006;wantPitch=pitch=clamp(pitch+dy*.005,-1.35,1.35);invalidate();
}
function pick(x,y){
  for(const item of [...projected].reverse()){
    const dx=x-item.x,dy=y-item.y;
    if(Math.hypot(dx,dy)<=Math.max(11,item.r))return item.id;
    if(item.id==='saturn'&&Math.abs(item.north[2])>.02){
      const z=-(item.north[0]*dx-item.north[1]*dy)/item.north[2];
      if(Math.hypot(dx,dy,z)<item.r*2.33)return item.id;
    }
  }
  if(beltHits.some(p=>Math.hypot(p.x-x,p.y-y)<9))return 'belt';
  return '';
}
stage.addEventListener('pointerdown',event=>{
  if(event.button!==0)return;
  stage.setPointerCapture(event.pointerId);pointers.set(event.pointerId,[event.clientX,event.clientY]);
  if(pointers.size===1){moved=false;gestureStart=[event.clientX,event.clientY];pinch=null}
  if(pointers.size===2){moved=true;const [a,b]=pointers.values();pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}
});
stage.addEventListener('pointermove',event=>{
  const prev=pointers.get(event.pointerId);
  if(!prev){
    if(event.pointerType==='mouse'){const rect=stage.getBoundingClientRect();stage.toggleAttribute('data-pointing',Boolean(pick(event.clientX-rect.left,event.clientY-rect.top)))}
    return;
  }
  pointers.set(event.pointerId,[event.clientX,event.clientY]);
  if(pointers.size>=2){
    const [a,b]=pointers.values();const distance=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(pinch>0&&distance>0)zoomBy(distance/pinch);
    pinch=distance;return;
  }
  if(!moved && Math.hypot(event.clientX-gestureStart[0],event.clientY-gestureStart[1])<3)return;
  moved=true;rotate(event.clientX-prev[0],event.clientY-prev[1]);
});
stage.addEventListener('pointerup',event=>{
  if(!pointers.has(event.pointerId))return;
  pointers.delete(event.pointerId);pinch=null;
  if(!moved&&!pointers.size){
    const rect=stage.getBoundingClientRect(),id=pick(event.clientX-rect.left,event.clientY-rect.top);
    if(id)focusOn(id);
    else if(selected)focusOn('');
    else setRunning(!running);
  }
});
stage.addEventListener('lostpointercapture',e=>{pointers.delete(e.pointerId);pinch=null});
stage.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-120,120)*.002))},{passive:false});
stage.addEventListener('dblclick',e=>{e.preventDefault();resetView()});
stage.addEventListener('keydown',e=>{
  if(/^[0-8]$/.test(e.key)){focusOn(data[Number(e.key)].id);e.preventDefault();return}
  switch(e.key){
    case 'ArrowLeft':rotate(-18,0);break;case 'ArrowRight':rotate(18,0);break;
    case 'ArrowUp':rotate(0,-14);break;case 'ArrowDown':rotate(0,14);break;
    case '+':case '=':zoomBy(1.25);break;case '-':zoomBy(.8);break;
    case 'b':case 'B':focusOn('belt');break;
    case 'Home':case 'Escape':resetView();break;case ' ':setRunning(!running);break;default:return;
  }e.preventDefault();
});
const menu=document.querySelector('.solar-mobile-menu');
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(document.body.classList.toggle('solar-menu-open'))));
document.querySelector('.solar-home-link').addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();window.showContent('welcome',null);window.scrollTo(0,0);focusOn('');
});
reduced.addEventListener('change',e=>setRunning(!e.matches));
function updateVisibility(){
  if(!active()){if(raf)cancelAnimationFrame(raf);raf=0;last=0;return}
  invalidate();
}
new MutationObserver(updateVisibility).observe(document.body,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',updateVisibility);
new ResizeObserver(resize).observe(stage);
resize();
