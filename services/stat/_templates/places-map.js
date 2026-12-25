// The map and the two lists share the editor's draft, history and publish action.
const atlas=(()=>{
 const canvas=$('#place-map'),frame=$('#map-frame'),ctx=canvas.getContext('2d');
 const relief=$('#map-image'),water=$('#map-water'),tip=$('#map-tip'),state=$('#map-state');
 const palette=['#057455','#095fae','#8235ab'],buttons=$$('[data-map-level]'),flags=$('#map-flags');
 const enabled=b=>b.getAttribute('aria-pressed')==='true';
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 // This is MapWiz's Mercator image, including the polar margins outside its initial view.
 const mercator=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
 const north=mercator(worldMap.top),span=north-mercator(worldMap.bottom);
 const yOf=lat=>(north-mercator(clamp(lat,worldMap.bottom,worldMap.top)))/span;
 const start=worldMap.initialView,homeY=(yOf(start.top)+yOf(start.bottom))/2;
 const initialFraction=yOf(start.bottom)-yOf(start.top);
 const home={x:.5,y:homeY,z:1};
 const pointers=new Map();
 let view={...home},w=0,h=0,sx=0,sy=0,offsetX=0,offsetY=0,minZoom=1;
 let points=[],hits=[],hover=null,action=null,scheduled=0,initialized=false;
 const center=()=>({x:w/2,y:h/2});
 const onMap=p=>p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h&&
   p.x>=offsetX&&p.x<=offsetX+sx&&p.y>=offsetY&&p.y<=offsetY+sy;
 const anchor=p=>({x:(p.x-offsetX)/sx,y:(p.y-offsetY)/sy});
 function coords(p){
   const a=anchor(p);
   const lat=360/Math.PI*Math.atan(Math.exp(north-a.y*span))-90;
   return {lat:+clamp(lat,worldMap.bottom,worldMap.top).toFixed(6),lon:+clamp(360*a.x-180,-180,180).toFixed(6)};
 }
 const format=({lat,lon})=>Math.abs(lat).toFixed(4)+'° '+(lat<0?'S':'N')+'  ·  '+Math.abs(lon).toFixed(4)+'° '+(lon<0?'V':'Ø');
 function schedule(){
   if(!scheduled)scheduled=requestAnimationFrame(paint);
 }
 function place(zoom,at,p){
   if(!w||!h)return;
   view.z=clamp(zoom,minZoom,32);
   sx=Math.max(w,1.55*h)*view.z;
   sy=h*view.z/initialFraction;
   const inset=(size,full,origin)=>full<size?(size-full)/2:clamp(origin,size-full,0);
   offsetX=inset(w,sx,p.x-sx*at.x);
   offsetY=inset(h,sy,p.y-sy*at.y);
   Object.assign(view,anchor(center()));
   $('#zoom-out').disabled=view.z<=minZoom+.0001;
   $('#zoom-in').disabled=view.z>=32;
   clearHover();schedule();
 }
 function layout(){
   if(!mapMode)return;
   w=frame.clientWidth;h=frame.clientHeight;
   if(!w||!h)return;
   const dpi=clamp(devicePixelRatio||1,1,3);
   canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);
   ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
   // Keep markers on the very edge of the image clickable in the full view.
   minZoom=Math.max(.05,Math.min(initialFraction*(h-20)/h,(w-20)/Math.max(w,1.55*h)));
   place(view.z,view,center());
 }
 function reset(){place(1,home,center())}
 function zoom(factor,p=center()){place(view.z*factor,anchor(p),p)}
 function fit(){
   if(!points.length||!w)return;
   const x=points.map(t=>t.u),y=points.map(t=>t.v);
   const x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y);
   const z=Math.min(12,(w-60)/(sx/view.z*Math.max(.0001,x1-x0)),(h-60)/(sy/view.z*Math.max(.0001,y1-y0)));
   place(z,{x:(x0+x1)/2,y:(y0+y1)/2},center());
 }
 function symbol(p,r){
   const x=p.x,y=p.y;
   ctx.beginPath();
   if(p.flag){
     r*=1.23;ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath()
   }else ctx.arc(x,y,r,0,2*Math.PI);
   ctx.fillStyle=palette[p.level];ctx.fill();
   ctx.lineWidth=1.3;ctx.strokeStyle='#fff';ctx.stroke();
   if(p.changed){
     ctx.beginPath();ctx.arc(x,y,r+2.1,0,Math.PI*2);ctx.strokeStyle='#ffad26';ctx.lineWidth=2;ctx.stroke()
   }
 }
 function paint(){
   scheduled=0;
   if(!mapMode||!w||!h)return;
   const transform='translate('+offsetX+'px,'+offsetY+'px) scale('+sx/worldMap.width+','+sy/worldMap.height+')';
   if(relief.style.transform!==transform)relief.style.transform=water.style.transform=transform;
   ctx.clearRect(0,0,w,h);
   const r=clamp(3.45+Math.log2(view.z)*.65,3,6);
   hits=[];
   const moving=action?.kind==='move'?action:null;
   for(const t of points){
     const x=offsetX+t.u*sx,y=offsetY+t.v*sy;
     if(x<-8||x>w+8||y<-8||y>h+8)continue;
     t.x=x;t.y=y;hits.push(t);
     if(t===moving?.target)continue;
     symbol(t,r)
   }
   if(moving){
     const t=moving.target,p=moving.at;
     ctx.save();ctx.strokeStyle='#173d45';ctx.setLineDash([5,4]);ctx.lineWidth=1.8;
     ctx.beginPath();ctx.moveTo(t.x,t.y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.restore();
     ctx.globalAlpha=.55;symbol(t,r);ctx.globalAlpha=1;
     symbol({...t,...p},7)
   }else if(hover){
     ctx.beginPath();ctx.arc(hover.x,hover.y,r+4,0,2*Math.PI);
     ctx.strokeStyle='#16323a';ctx.lineWidth=1.6;ctx.stroke();symbol(hover,r+1.8)
   }
   const text=relief.complete&&!relief.naturalWidth&&initialized?'Kartet kunne ikke lastes. Last siden på nytt.':
     !initialized||!relief.complete?'Laster kart …':!points.length?'Ingen treff':!hits.length?'Ingen treff i utsnittet':'';
   state.textContent=text;state.hidden=!text;
   $('#map-fit').disabled=!points.length
 }
 function clearHover(){
   if(hover){hover=null;schedule()}
   tip.hidden=true;canvas.style.cursor='crosshair';$('#map-position').textContent=''
 }
 function nearby(p,touch){
   const radius=touch?15:Math.max(6.5,5+Math.log2(view.z)*.65);
   return hits.map(t=>({t,d:Math.hypot(t.x-p.x,t.y-p.y)}))
     .filter(o=>o.d<=radius)
     .sort((a,b)=>(a.d-(a.t.exact?4:0))-(b.d-(b.t.exact?4:0))).map(o=>o.t)
 }
 function options(select,list){
   select.replaceChildren(...list.map(({i})=>{
     const t=detail(i);
     return new Option(t.name+' · '+(t.prompt||groups[t.type])+' · '+levels[values[i]].label,i)
   }))
 }
 function tooltip(p,t,sub){
   const label=document.createElement('strong'),small=document.createElement('small');
   label.textContent=detail(t.i).name;small.textContent=sub;
   tip.replaceChildren(label,small);tip.hidden=false;
   tip.style.left=clamp(p.x-tip.offsetWidth/2,6,w-tip.offsetWidth-6)+'px';
   tip.style.top=(p.y-tip.offsetHeight<18?p.y+17:p.y-15-tip.offsetHeight)+'px'
 }
 function moveHover(p){
   if(!onMap(p)){clearHover();return}
   $('#map-position').textContent=format(coords(p));
   const list=nearby(p,false),t=list[0];
   if(!t){if(hover)clearHover();return}
   if(t===hover)return;
   hover=t;canvas.style.cursor='grab';
   tooltip(t,t,groups[detail(t.i).type]+' · '+levels[t.level].label+(list.length>1?' · '+list.length+' treff':''));
   schedule()
 }
 function confirmMove(list,at){
   const d=$('#move-point'),choice=$('#move-which');
   options(choice,list);choice.hidden=list.length===1;
   const update=()=>{
     const t=detail(+choice.value);
     $('#move-title').textContent='Flytt «'+t.name+'»?';
     d.querySelector('p').textContent='Fra '+format(t)+'\nTil '+format(at)
   };
   choice.onchange=update;update();d.returnValue='';
   d.onclose=()=>{
     action=null;clearHover();schedule();
     if(d.returnValue!=='ok')return;
     const i=+choice.value,t=detail(i);
     record(values,null,t.name+' er flyttet i utkastet',{...edits,[i]:{...t,...at}})
   };
   d.showModal()
 }
 function resetPointer(){
   pointers.clear();action=null;clearHover();schedule()
 }
 function local(e){
   const rect=canvas.getBoundingClientRect();
   return {x:e.clientX-rect.left,y:e.clientY-rect.top}
 }
 function pinch(){
   const [a,b]=pointers.values();
   return {point:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},gap:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}
 }
 canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0||publishing||!initialized||!relief.naturalWidth)return;
   const p=local(e);
   if(!pointers.size&&!onMap(p))return;
   canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,p);
   clearHover();
   if(pointers.size>1){
     const {point,gap}=pinch();
     action={kind:'pinch',gap,z:view.z,anchor:anchor(point)};schedule();return
   }
   const touch=e.pointerType==='touch',list=e.shiftKey?[]:nearby(p,touch);
   action={kind:'tap',start:p,list,target:list[0],threshold:touch?8:5,anchor:anchor(p)}
 });
 canvas.addEventListener('pointermove',e=>{
   const p=local(e),a=action;
   if(!pointers.has(e.pointerId)){
     if(!a&&e.pointerType!=='touch')moveHover(p);
     return
   }
   pointers.set(e.pointerId,p);
   if(!a)return;
   if(a.kind==='pinch'){
     if(pointers.size>=2){
       const {point,gap}=pinch();
       place(a.z*gap/a.gap,a.anchor,point)
     }
     return
   }
   if(a.kind==='tap'){
     if(Math.hypot(p.x-a.start.x,p.y-a.start.y)<a.threshold)return;
     a.kind=a.target?'move':'pan'
   }
   if(a.kind==='pan')place(view.z,a.anchor,p);
   if(a.kind==='move'){
     a.at=p;
     if(onMap(p))tooltip(p,a.target,format(coords(p)));else tip.hidden=true;
     schedule()
   }
   canvas.style.cursor='grabbing'
 });
 canvas.addEventListener('pointerup',e=>{
   if(!pointers.delete(e.pointerId)||pointers.size)return;
   const p=local(e),a=action;
   clearHover();
   if(!a||!onMap(p)||publishing){resetPointer();return}
   if(a.kind==='move'&&Math.hypot(p.x-a.start.x,p.y-a.start.y)>=a.threshold){
     a.at=p;schedule();confirmMove(a.list,coords(p));return
   }
   resetPointer();
   if(a.kind==='tap'){
     if(a.target)pick(cards[a.target.i],null,a.list);
     else pick(null,coords(p))
   }
 });
 canvas.addEventListener('pointerleave',()=>{if(!action)clearHover()});
 canvas.addEventListener('pointercancel',resetPointer);
 canvas.addEventListener('lostpointercapture',e=>{if(pointers.has(e.pointerId))resetPointer()});
 window.addEventListener('blur',()=>{if(pointers.size)resetPointer()});
 canvas.addEventListener('wheel',e=>{
   e.preventDefault();
   if(!action)zoom(Math.exp(-e.deltaY*(e.deltaMode?16:1)*.0018),local(e))
 },{passive:false});
 canvas.addEventListener('keydown',e=>{
   const change={ArrowUp:[0,-70],ArrowDown:[0,70],ArrowLeft:[-70,0],ArrowRight:[70,0]}[e.key];
   if(e.key==='Escape')resetPointer();
   else if(action)return;
   else if(change)place(view.z,{x:view.x+change[0]/sx,y:view.y+change[1]/sy},center());
   else if(e.key==='Home')reset();
   else if(e.key==='+'||e.key==='=')zoom(1.6);
   else if(e.key==='-')zoom(1/1.6);
   else return;
   e.preventDefault()
 });
 function refresh(autoFit=false){
   if(!mapMode)return;
   resetPointer();
   const query=fold($('#ps').value.trim()),kind=$('#kind').value;
   const perType=[0,0],showFlags=enabled(flags);
   points=[];
   for(const i of ids){
     if(!inScope(i,kind)||(changedOnly&&!different(i))||(query&&!names[i].includes(query)))continue;
     const level=values[i],t=detail(i),flag=which(i)===1;
     if(!enabled(buttons[level])||flag&&!showFlags)continue;
     perType[+flag]++;
     points.push({i,exact:query&&fold(t.name)===query,u:(t.lon+180)/360,v:yOf(t.lat),flag,level,changed:different(i)})
   }
   $('#totalP').textContent=perType[0];$('#totalF').textContent=perType[1];
   $('#placesTitle small').textContent=points.length===ids.length?points.length:points.length+' av '+ids.length;
   canvas.setAttribute('aria-description',points.length+' punkter. Firkantene viser flagg.');
   if(autoFit&&w){
     if(query||kind||changedOnly||newOnly)fit();else reset()
   }
   schedule()
 }
 for(const [j,b] of [...buttons,flags].entries()){
   if(palette[j])b.style.setProperty('--dot',palette[j]);
   b.onclick=()=>{
     b.setAttribute('aria-pressed',!enabled(b));
     refresh()
   }
 }
 $('#map-fit').onclick=fit;$('#map-home').onclick=reset;
 $('#zoom-in').onclick=()=>zoom(1.7);$('#zoom-out').onclick=()=>zoom(1/1.7);
 new ResizeObserver(layout).observe(frame);
 function show(){
   layout();
   if(!initialized){
     for(const [layer,url] of [[relief,worldMap.image],[water,worldMap.water]]){
       layer.width=worldMap.width;layer.height=worldMap.height;
       layer.onload=layer.onerror=schedule;
       layer.src=url
     }
     initialized=true;
     if(points.length<ids.length)fit()
   }
   schedule()
 }
 return {refresh,show,hide:resetPointer,options,
   defaultLevel:()=>Math.max(0,buttons.findIndex(enabled)),
   reveal:level=>buttons[level].setAttribute('aria-pressed','true')};
})();
