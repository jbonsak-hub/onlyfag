export {createMap};
const NS="http://www.w3.org/2000/svg";
const svgEl=(tag,props,par)=>{const e=document.createElementNS(NS,tag);for(const k in props)e.setAttribute(k,props[k]);par.append(e);return e};
const colors={Olje:'#c75535',Gass:'#7657b0',Metaller:'#af7315',Varer:'#0b719a',Strøm:'#317957',Mat:'#009079',Kull:'#50576b'};
function createMap(geo,handlers){
 const svg=document.querySelector('#map'),host=svg.parentElement,hover=document.querySelector('#hover'),canvas=document.querySelector('#pins'),ctx=canvas.getContext('2d');
 const countries=topojson.feature(geo,geo.objects.countries).features, lakes=topojson.feature(geo,geo.objects.lakes);
 const projection=d3.geoNaturalEarth1().precision(.22),path=d3.geoPath(projection).digits(2);
 const root=svgEl('g',{},svg),grid=svgEl('path',{class:'graticule'},root),land=svgEl('g',{class:'land'},root),water=svgEl('path',{class:'lakes'},root),lines=svgEl('g',{},root),labels=svgEl('g',{class:'labels'},svg);
 const texture=svgEl('image',{href:new URL('relieff.webp',import.meta.url).href,preserveAspectRatio:'none',class:'relief'},root);
 root.insertBefore(texture,lines);
 const worldGrid=d3.geoGraticule().step([20,20]).extent([[-180,-72],[180,86]])();
 let state,T=d3.zoomIdentity,w,h,points=[],tree,hovered,down,raf=0;
 const countriesById=new Map(), paths=[];
 function box(text,x,y){
   hover.replaceChildren();for(const line of text.filter(x=>x)){const div=document.createElement('div');div.textContent=line;hover.append(div)}
   hover.hidden=false;
   hover.style.left=Math.max(8,Math.min(w-hover.offsetWidth-8,x+14))+'px';
   hover.style.top=Math.max(6,y>hover.offsetHeight+20?y-hover.offsetHeight-12:y+18)+'px'
 }
 function hide(){hover.hidden=true;hovered?.classList.remove('hovered');hovered=null}
 for(const f of countries){
  if(!countriesById.has(f.id))countriesById.set(f.id,f);
  const el=svgEl('path',{'data-land':f.id},land);
  paths.push([el,f]);
 }
 const xy=(coord)=>T.apply(projection(coord));
 function closestPin(x,y){const [X,Y]=T.invert([x,y]); return tree?.find(X,Y,(T.k>4?9:6)/T.k)}
 svg.addEventListener('pointermove',e=>{
   if(e.buttons||e.pointerType==='touch')return;
   const [x,y]=d3.pointer(e,svg),c=closestPin(x,y),a=e.target.closest('[data-way],[data-land]')?.dataset||{};
   if(c){hide();box(handlers.pinInfo(c.r),x,y)}
   else if(a.land){if(hovered!==e.target){hide();hovered=e.target;hovered.classList.add('hovered')}box(handlers.info(a.land),x,y)}
   else if(a.way){hide();box(handlers.wayInfo(a.way),x,y)}
   else hide();
 });
 svg.addEventListener('pointerdown',e=>{hide();down=d3.pointer(e,svg)});
 svg.addEventListener('pointerleave',hide);
 svg.addEventListener('click',e=>{
  const [x,y]=d3.pointer(e,svg);if(down&&Math.hypot(down[0]-x,down[1]-y)>6)return;
  const p=closestPin(x,y),a=e.target.closest('[data-way],[data-land]')?.dataset||{};hide();
  if(p)handlers.pin(p.r);
  else if(a.way)handlers.way(a.way);
  else if(a.land)handlers.country(a.land);
  else handlers.clear();
 });
 const zoom=d3.zoom().scaleExtent([1,70]).clickDistance(6).on('zoom',e=>{
   T=e.transform;root.setAttribute('transform',T);hide();
   cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{drawLabels();drawPins()});
 });
 const sel=d3.select(svg).call(zoom).on('dblclick.zoom',null);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function fly(t,instant=false){
   const dest=zoom.constrain()(t,[[0,0],[w,h]],zoom.translateExtent());
   sel.interrupt();if(instant||motion.matches)sel.call(zoom.transform,dest);else sel.transition().duration(520).call(zoom.transform,dest)
 }
 function zoomTo(coords,k){const [x,y]=projection(coords);fly(d3.zoomIdentity.translate(w/2-x*k,h*.49-y*k).scale(k))}
 function fitWay(r){
   const pts=r.path.map(s=>projection(s)),[x,X]=d3.extent(pts,p=>p[0]),[y,Y]=d3.extent(pts,p=>p[1]);
   const k=Math.max(1,Math.min(42,w*.73/(X-x),h*.65/(Y-y)));
   fly(d3.zoomIdentity.translate(w/2-(X+x)*k/2,h*.49-(Y+y)*k/2).scale(k))
 }
 function focus(id){
   const f=countriesById.get(id);if(!f)return;
   const [[x,y],[X,Y]]=f.bounds;
   const k=Math.max(1.7,Math.min(22, w*.56/(X-x),h*.51/(Y-y)));
   zoomTo([f.properties.x,f.properties.y],k)
 }
 function zoomBy(s){if(s===1)fly(d3.zoomIdentity);else sel.interrupt().transition().duration(motion.matches?0:240).call(zoom.scaleBy,s)}
 svg.addEventListener('keydown',e=>{
   const move={ArrowUp:[0,60],ArrowDown:[0,-60],ArrowLeft:[60,0],ArrowRight:[-60,0]}[e.key];
   if(move)sel.call(zoom.translateBy,...move.map(v=>v/T.k));else if('+-=0'.includes(e.key))zoomBy(e.key==='0'?1:e.key==='-'?1/1.7:1.7);else return;e.preventDefault()
 });
 function drawLines(){
   lines.replaceChildren();
   if(!state.trade)return;
   for(const r of state.ways){
    const on=r.id===state.route,other=state.route&&!on&&state.ways.some(q=>q.id===state.route);
    const d=d3.line().x(p=>projection(p)[0]).y(p=>projection(p)[1])(r.path);
    const color=colors[r.cargo]||'#174e61';
    svgEl('path',{d,fill:'none',stroke:'#fff','stroke-width':on?5:3,opacity:other?.3:.76,class:'way'},lines);
    svgEl('path',{d,fill:'none',stroke:color,'stroke-width':on?3:1.9,opacity:other?.53:.96,'stroke-dasharray':r.type==='Skip'?'none':'6 3',class:'way'},lines);
    svgEl('path',{d,fill:'none',stroke:'transparent','data-way':r.id,'stroke-width':11,class:'hit'},lines);
   }
 }
 function drawLabels(){
  if(!state||!w)return;
  labels.replaceChildren();
  const boxes=[];
  function label(txt,x,y,mode,way,force=false){
   let W=txt.length*(mode==='country'?6.5:6.7)+18;
   if(x<-10||x>w+10||y<0||y>h)return;
   let Y=mode==='country'||mode==='sea'?y:y-19;
   let X=Math.min(w-W/2-5,Math.max(W/2+5,x));
   if(!force && boxes.some(b=>Math.abs(Y-b.y)<22&&Math.abs(X-b.x)<(W+b.w)/2))return;
   boxes.push({x:X,y:Y,w:W});
   const g=svgEl('g',{transform:'translate('+X+','+Y+')',class:mode},labels);
   if(way){g.setAttribute('data-way',way);g.setAttribute('class','way-tag')}
   if(mode==='tag')svgEl('rect',{x:-W/2,y:-11,width:W,height:22,rx:7},g);
   svgEl('text',{y:4,'text-anchor':'middle'},g).textContent=txt;
  }
  function dot(coord,c,r,id){
   const [x,y]=xy(coord);if(x<-15||x>w+15||y<0||y>h)return;
   svgEl('circle',{cx:x,cy:y,fill:c,r,stroke:'#fff','stroke-width':1.7,'data-way':id||'',class:id?'way-dot':'dot'},labels)
  }
  if(state.marker){dot(state.marker,'#bd4d34',6);label(state.markerName,...xy(state.marker),'tag',null,true)}
  if(state.trade){
   let r=state.ways.find(q=>q.id===state.route);
   if(r){
    if(r.type!=='Kraftledning'){
      const points=r.path.map(xy),dist=[0];
      for(let i=1;i<points.length;i++)dist.push(dist[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
      for(let z=72;z<dist.at(-1)-40;z+=130){let i=dist.findIndex(l=>l>=z);const [x,y]=points[i-1],[X,Y]=points[i],t=(z-dist[i-1])/(dist[i]-dist[i-1]);svgEl('path',{d:'M-6 -5 6 0 -6 5 -3 0Z',fill:colors[r.cargo],stroke:'white','stroke-width':1,transform:'translate('+(x+(X-x)*t)+','+(y+(Y-y)*t)+') rotate('+Math.atan2(Y-y,X-x)*180/Math.PI+')'},labels)}
    }
    for(let [a,b] of [[r.path[0],r.from],[r.path.at(-1),r.to]]){
     dot(a,colors[r.cargo],5);label(b.split(',')[0],...xy(a),'tag',null,true)
    }
   }
   for(const q of state.passages){
    let on=q.id===state.route;dot(q.xy,on?'#d85624':'#0a4853',on?7:4.8,q.id);
    if(on||T.k>1.7||w>560&&['suez','malakka','hormuz','kapp','panama'].includes(q.id))
     label(q.name,...xy(q.xy),'tag',q.id,on)
   }
  }
  if(state.sel&&!state.marker){
   for(const id of [state.sel,state.comp].filter(Boolean)){
    const f=countriesById.get(id);if(f)label(f.properties.name,...xy([f.properties.x,f.properties.y]),'tag',null,true)
   }
  }
  if(state.names||T.k>=2.8){
   for(const f of ordered){
    const p=f.properties;if(f.id===state.sel||f.id===state.comp||f.size*T.k*T.k<(state.names?470:880))continue;
    const [x,y]=xy([p.x,p.y]);if(x<5||x>w-5||y<15||y>h-12)continue;
    label(p.name,x,y,'country')
   }
  }
  if(T.k<1.6&&w>=810&&!state.trade){
   for(const [t,x,y] of [['Stillehavet',-147,-8],['Atlanterhavet',-16,-28],['Indiahavet',77,-23]])label(t,...xy([x,y]),'sea')
  }
 }
 let ordered;
 function setPoints(rows){
   points=rows.map(r=>{const [x,y]=projection(r);return {r,x,y}});
   tree=points.length?d3.quadtree(points,d=>d.x,d=>d.y):null;
   drawPins()
 }
 function drawPins(){
   ctx.clearRect(0,0,w,h);if(!state||!points.length)return;
   const used=new Set(),scale=T.k,sz=Math.min(3.9,1.4+Math.log2(scale)*.45);
   for(let p of points){
    let x=T.x+p.x*scale,y=T.y+p.y*scale;if(x<0||x>w||y<0||y>h)continue;
    if(scale<7){let k=Math.floor(x/3)*1e5+Math.floor(y/3);if(used.has(k))continue;used.add(k)}
    ctx.beginPath();ctx.arc(x,y,sz,0,Math.PI*2);ctx.fillStyle=handlers.pinColor(p.r);ctx.fill();
    ctx.strokeStyle='#fff';ctx.lineWidth=scale<3?.45:1;ctx.stroke()
   }
 }
 function resize(){
  if(w===host.clientWidth&&h===host.clientHeight)return;
  const old=w?projection.invert(T.invert([w/2,h/2])):null;
  w=host.clientWidth;h=host.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio,2);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const margin=w<560?7:16;
  projection.fitExtent([[margin,margin],[w-margin,h-margin]],{type:'FeatureCollection',features:countries});
  const s=projection.scale(),[ox,oy]=projection.translate();
  for(const [k,v] of Object.entries({x:ox-2.8*s,y:oy-1.45*s,width:5.6*s,height:2140/4450*5.6*s}))texture.setAttribute(k,v);
  grid.setAttribute('d',path(worldGrid)); water.setAttribute('d',path(lakes));
  for(let [el,f] of paths){el.setAttribute('d',path(f));f.bounds=path.bounds(f);f.size=path.area(f)}
  ordered=[...countriesById.values()].sort((a,b)=>b.size-a.size);
  zoom.translateExtent([[-w*.41,-h*.41],[w*1.41,h*1.41]]);
  if(old&&T.k>1){const [x,y]=projection(old);fly(d3.zoomIdentity.translate(w/2-x*T.k,h/2-y*T.k).scale(T.k),true)}
  else fly(d3.zoomIdentity,true);
  if(state){drawLines();drawLabels();setPoints(points.map(d=>d.r))}
 }
 function draw(data){
  state=data;hide();
  for(const [el,f] of paths){
   const chosen=f.id===data.sel||f.id===data.comp;
   el.setAttribute('fill',data.color(f.id));el.classList.toggle('chosen',chosen);
   if(chosen)land.append(el)
  }
  drawLines();drawLabels()
 }
 resize();new ResizeObserver(resize).observe(host);
 return {draw,zoomBy,zoomTo,fitWay,focus,setPoints};
}
