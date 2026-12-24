// Kartelementene gjenbrukes ved stegskifte. Stedsnavnene legges oppå kartet i skjermkoordinater.
import {auraMap,placeNames} from './aura-kart.js';
import {countries} from './engine.js';
import {safe,fmt} from './ui.js';
const paint=['#087c79','#c25a20','#7350a2'];
const label=(coord,text,color)=>[...coord,text,color];
export function lessonMap(root,geo,ways){
 const svg=d3.select(root.querySelector('svg')),land=topojson.feature(geo,geo.objects.countries).features;
 const lake=topojson.feature(geo,geo.objects.lakes),byId=new Map(land.map(f=>[f.id,f.properties]));
 const tip=root.querySelector('.kTip'),main=svg.append('g'),texts=svg.append('g').attr('pointer-events','none');
 const natural=d3.geoNaturalEarth1().precision(.21).fitExtent([[0,0],[1280,650]],{type:'FeatureCollection',features:land});
 const pole=d3.geoAzimuthalEquidistant().rotate([0,-90]).translate([640,325]).scale(300/(Math.PI/3)).clipAngle(86);
 // De lokale kartbildene og vannveiene bruker samme Mercator-projeksjon.
 const areas={};
 for(const id of ['region','town']){
   const {bounds:[w,s,e,n],url}=auraMap[id];
   const p=d3.geoMercator().center([w,n]).translate([0,0]).scale(1200*180/(Math.PI*(e-w)));
   areas[id]={p,url,size:p([e,s])}
 }
 let projection,paths,routes,ice,scene,labels=[],tracks=[],width,height,home,frame;
 const zoom=d3.zoom().clickDistance(6).on('zoom',({transform:t})=>{
    main.attr('transform',t);tip.hidden=true;
    cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>writeLabels(t))
 });
 svg.call(zoom).on('dblclick.zoom',null);
 function project(p){
   projection=p;main.selectAll('*').remove();
   if(scene.s.area){
     const {size:[w,h],url}=areas[scene.s.area];
     main.append('image').attr('href',new URL(url,import.meta.url).href)
       .attr('width',w).attr('height',h).attr('preserveAspectRatio','none');
     routes=main.append('g').attr('pointer-events','none');
     return
   }
   const path=d3.geoPath(p).digits(2);
   main.append('path').attr('class','kGrid').attr('d',path(d3.geoGraticule().step([15,10])()));
   ice=main.append('path').attr('pointer-events','none');
   const world=main.append('g');
   paths=world.selectAll('path').data(land).join('path').attr('class','kCountry').attr('d',path).attr('data-code',d=>d.id);
   paths.on('pointermove click',(e,f)=>{
     if(e.buttons||!scene)return;
     tip.textContent=countries[f.id]+(scene.view?' · '+scene.view.text(f.id):'');
     tip.hidden=false;
     const [x,y]=d3.pointer(e,svg.node());
     tip.style.left=Math.max(4,Math.min(x+9,width-tip.offsetWidth-4))+'px';
     tip.style.top=(y>52?y-42:y+19)+'px'
   }).on('pointerleave',e=>{if(e.pointerType!=='touch')tip.hidden=true});
   main.append('path').attr('class','kLake').attr('d',path(lake));
   if(p===natural){
     const s=p.scale(),[ox,oy]=p.translate();
     main.append('image').attr('href',new URL('relieff.webp',import.meta.url).href)
       .attr('x',ox-2.8*s).attr('y',oy-1.45*s).attr('width',5.6*s).attr('height',2140/4450*5.6*s)
       .attr('preserveAspectRatio','none').attr('class','relief')
   }
   routes=main.append('g').attr('pointer-events','none');
 }
 function writeLabels(t){
   texts.selectAll('*').remove();
   const size=width<490||height<270?10.5:width>800?13:12, boxes=[];
   const placed=labels.map(([lon,lat,name,color])=>[...t.apply(projection([lon,lat])),name,color||'#164759']).filter(([x,y])=>x>=0&&x<=width&&y>=0&&y<=height);
   for(const [x,y,name,color] of placed){
     texts.append('circle').attr('cx',x).attr('cy',y).attr('r',size*.38).attr('fill',color).attr('stroke','#fff').attr('stroke-width',1.6);
     if(!name)continue;
     const g=texts.append('g');
     const txt=g.append('text').attr('fill','#163b43').attr('font-weight',650).attr('font-size',size).attr('text-anchor','middle').attr('dominant-baseline','central').text(name);
     const w=txt.node().getComputedTextLength()+15,h=size+9;
     let done=false;
     const x0=Math.min(width-w-3,Math.max(3,x-w/2));
     for(const [a,b] of [[x0,y-h-8],[x0,y+8],[x+10,y-h/2],[x-w-10,y-h/2],[x0,y-2*h-12],[x0,y+h+12],[x-w-16,y-h],[x+16,y-h]]){
       if(a<2||b<1||a+w>width-2||b+h>height-2||a+w>width-44&&Math.abs(b+h/2-height/2)<65)continue;
       if(boxes.some(([l,u,r,d])=>a<r+3&&a+w>l-3&&b<d+3&&b+h>u-3))continue;
       if(placed.some(([px,py])=>px>a-3&&px<a+w+3&&py>b-3&&py<b+h+3))continue;
       boxes.push([a,b,a+w,b+h]);
       g.insert('line','text').attr('x1',x).attr('y1',y).attr('x2',a+w/2).attr('y2',b+h/2).attr('stroke',color).attr('opacity',.65);
       g.insert('rect','text').attr('x',a).attr('y',b).attr('width',w).attr('height',h).attr('rx',6).attr('fill','white').attr('fill-opacity',.96).attr('stroke',color).attr('stroke-opacity',.22);
       txt.attr('x',a+w/2).attr('y',b+h/2);done=true;break
     }
     if(!done)g.remove()
   }
 }
 function fit(){
   if(!scene||!root.clientWidth||!root.clientHeight)return;
   width=root.clientWidth;height=root.clientHeight;
   const {s,r}=scene,polar=!!s.polar;
   if(s.area){
     const {size:[w,h]}=areas[s.area];
     const pts=[...labels,...tracks.flatMap(t=>t.points)].map(projection);
     const [x,X]=d3.extent(pts,p=>p[0]),[y,Y]=d3.extent(pts,p=>p[1]);
     const k=Math.min(Math.max(width*.58,width-165)/(X-x||1),Math.max(height*.64,height-90)/(Y-y||1),Math.max(width/w,height/h)*(s.area==='town'?1.22:2.3));
     const shift=(span,len,c,margin)=>span+2*margin>len*k?(span-len*k)/2:Math.min(-margin,Math.max(span+margin-len*k,span/2-c*k));
     home=d3.zoomIdentity.translate(shift(width,w,(x+X)/2,0),shift(height,h,(y+Y)/2,root.offsetTop)).scale(k);
     zoom.scaleExtent([Math.min(width/w,height/h,k),k*5]).translateExtent([[0,0],[w,h]]);
     svg.interrupt().call(zoom.transform,home);
     return
   }
   let k=polar?Math.min(width,height)/620:Math.min(width/1280,height/650);
   let center=polar?[640,325]:natural([0,8]);
   if(s.focus){
     center=projection(s.focus);k*=s.focus[2]||1
   }else if(!polar){
     let coords=r?.xy?[r.xy]:[...labels,...tracks.flatMap(a=>a.parts?a.parts.flat():a.points||[])];
     if(coords.length){
       let pts=coords.map(a=>projection(a)),[x,X]=d3.extent(pts,a=>a[0]),[y,Y]=d3.extent(pts,a=>a[1]);
       center=[(x+X)/2,(y+Y)/2];
       k=Math.min(Math.max(width*.52,width-150)/(X-x||.001),Math.max(height*.5,height-100)/(Y-y||.001),k*(r?.xy?15:r?.path?46:5.7))
     }
   }
   home=d3.zoomIdentity.translate(width/2-k*center[0],height/2-k*center[1]).scale(k);
   const min=Math.min(width/1280,height/650);
   zoom.scaleExtent([Math.min(min,k)*.8,Math.max(80*min,k*2)]).translateExtent([[-700,-550],[1980,1200]]);
   svg.interrupt().call(zoom.transform,home)
 }
 function draw(data){
   scene=data;const {s,view,r}=scene,p=areas[s.area]?.p||(s.polar?pole:natural);
   if(projection!==p)project(p);
   const path=d3.geoPath(p).digits(2);
   if(s.area){
     tracks=(s.water||[]).map(k=>({points:auraMap.lines[k],color:'#004d8f',dash:true}));
     labels=s.pins.map(k=>label(auraMap.points[k],placeNames[k],['hydro','aura','osbu','kai','dam'].includes(k)?'#ba4913':'#005294'))
   }else{
   ice.attr('d',s.ice?path(s.ice):null).attr('fill',s.iceColor||'#fcfeff').attr('stroke','#54a1c4').attr('stroke-width',1.1).attr('vector-effect','non-scaling-stroke');
   const selected=[s.land,s.compare].filter(Boolean);
   paths.attr('fill',f=>view?view.color(f.id):s.highlights?.[f.id]|| (s.polar?'#acbfb4':'#b4cec1'))
     .classed('kActive',f=>selected.includes(f.id));
   paths.filter(f=>selected.includes(f.id)).raise();
   tracks=s.lines||[];labels=[...(s.labels||[])];
   if(r){
     if(r.xy){
       const links=Object.values(ways).filter(a=>a.via?.includes(r.id)).slice(0,3);
       tracks=links.map(a=>({points:a.path,color:'#3885a2'}));
       labels.unshift(label(r.xy,r.name,'#c55419'))
     }else{
       tracks=[{points:r.path,color:'#0a6b88',dash:r.type!=='Skip'}];
       if(r.id.startsWith('konteiner-'))tracks.unshift({points:ways[r.id==='konteiner-kapp'?'konteiner-suez':'konteiner-kapp'].path,color:'#8aa6af'});
       labels.push(label(r.path[0],r.from.split(',')[0]),label(r.path.at(-1),r.to.split(',')[0]));
       for(let code of r.via)labels.push(label(ways[code].xy,ways[code].name,'#c65b27'))
     }
   }
   if(!s.labels&&!r)for(let [i,id] of selected.entries()){
     const point=byId.get(id);if(point)labels.push([point.x,point.y,point.name,paint[i]])
   }
   }
   routes.selectAll('*').remove();
   for(const [i,a] of tracks.entries()){
     const d=path({type:'MultiLineString',coordinates:a.parts||[a.points]});
     for(const halo of [true,false])routes.append('path').attr('d',d).attr('fill','none').attr('stroke',halo?'#fff':a.color||paint[i%3])
       .attr('stroke-width',halo?5.3:2.8).attr('opacity',halo?.84:1).attr('stroke-linejoin','round').attr('stroke-linecap','round')
       .attr('vector-effect','non-scaling-stroke').attr('stroke-dasharray',a.dash?'7 5':null)
   }
   fit()
 }
 const observer=new ResizeObserver(fit);observer.observe(root);
 return {draw,reset:fit,zoomBy:f=>svg.call(zoom.scaleBy,f),destroy:()=>{observer.disconnect();cancelAnimationFrame(frame);scene=null}}
}
export function mapKey({s,layer,view,r}){
 const item=(text,color)=>`<span><i style="background:${color}"></i>${safe(text)}</span>`;
 if(s.area)return (s.area==='region'?item('Magasin','#2276ab'):'')+(s.water?.length?'<span>┄ Tunnel</span>':'')+'<span>© Kartverket · NVE</span>';
 if(view?.pal?.cuts?.length){
   const {ramp,cuts}=view.pal;
   return `<span class="kRange">${safe(layer.unit)}<b>‹ ${fmt(cuts[0])}</b>${ramp.map((c,i)=>`<i style="background:${c}" title="${i?fmt(cuts[i-1]):'…'} – ${i===cuts.length?'…':fmt(cuts[i])}"></i>`).join('')}<b>≥ ${fmt(cuts.at(-1))}</b></span>`+item('Ukjent','#d4dfdd')
 }
 if(layer?.id==='mix')return [...new Map(Object.values(view.top).filter(Boolean).map(t=>[t.name,t.color]))].map(([n,c])=>item(n,c)).join('');
 if(r?.id.startsWith('konteiner-'))return item('Valgt rute','#0a6b88')+item('Alternativ','#8aa6af');
 if(s.lines?.length)return s.lines.map((l,i)=>l.name?item(l.name,l.color||paint[i%3]):'').join('');
 return ''
}