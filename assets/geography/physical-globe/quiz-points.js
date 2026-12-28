// Reuse the live JB catalogue without opening a quiz or starting a score session.
import {localCatalog} from '../globe-quiz/online.js?v=g41-446f283c';

// A country and its flag have the same source slot. Other clues at the same
// coordinate must still be reachable, including edited and teacher-added places.
export function groupPoints(catalog,vector){
  const locations=new Map();
  for(const t of catalog){
    if(!Number.isFinite(t.lat)||!Number.isFinite(t.lon))continue;
    const key=t.lat+','+t.lon;
    let point=locations.get(key);
    if(!point){
      const [x,y,z]=vector(t.lon,t.lat);
      point={x,y,z,entries:[]};
      locations.set(key,point);
    }
    const existing=point.entries.find(e=>t.levelIndex!=null&&e.levelIndex===t.levelIndex);
    if(!existing)point.entries.push(t);
    else if(t.flag)point.entries[point.entries.indexOf(existing)]=t;
  }
  return [...locations.values()];
}

// Only this frame's visible dots are selectable. Reuse the vectors while dragging.
export function projectPoints(points,{sin,cos,sl,cl,cx,cy,radius}){
  const visible=[];
  for(const p of points){
    const along=sl*p.x+cl*p.z;
    if(sin*p.y+cos*along<=0)continue;
    p.left=cx+radius*(cl*p.x-sl*p.z);
    p.top=cy+radius*(sin*along-cos*p.y);
    if(p.left>=0&&p.left<2*cx&&p.top>=0&&p.top<2*cy)visible.push(p);
  }
  return visible;
}

const distance=(p,x,y)=>(p.left-x)**2+(p.top-y)**2;
// A marker stays on a real coordinate. Group only dots that would cover each
// other, recomputing at the current zoom; every member keeps its own hit test.
export function groupVisible(visible,gap){
  const markers=[],cells=new Map();
  for(const p of visible){
    const key=Math.floor(p.left/gap)+Math.floor(p.top/gap)*65536;
    let group;
    for(let j=-1;!group&&j<=1;j++)for(let i=-1;i<=1;i++){
      const cell=cells.get(key+j*65536+i);
      if(!cell)continue;
      group=cell.find(g=>distance(g[0],p.left,p.top)<gap*gap);
      if(group)break;
    }
    if(!group){
      group=[];
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(group);
      markers.push(p);
    }
    group.push(p);
    p.group=group;
  }
  return markers;
}

export function nearby(visible,x,y,kind){
  let best=kind==='keyboard'?Infinity:(kind==='touch'?14:9)**2,first;
  for(const p of visible){
    const d=distance(p,x,y);
    if(d<=best){first=p;best=d;}
  }
  if(!first)return [];
  return [...first.group].sort((a,b)=>distance(a,x,y)-distance(b,x,y))
    .flatMap(point=>point.entries.map(entry=>({point,entry})));
}

const number=new Intl.NumberFormat('nb-NO',{maximumFractionDigits:2});
const degrees=(value,positive,negative)=>number.format(Math.abs(value))+'° '+(value<0?negative:positive);

export async function loadPoints(surface,vector,zoomTo){
  const points=groupPoints(await localCatalog(),vector);
  if(!points.length)throw Error('Ingen quizpunkter');
  const canvas=surface.querySelector('#earth-canvas');
  const pin=document.createElement('span');
  pin.className='globe-point-pin';
  pin.hidden=true;
  const card=document.createElement('aside');
  card.className='globe-point-card';
  card.hidden=true;
  card.setAttribute('aria-label','Stedsinformasjon');
  card.innerHTML=`
    <header>
      <div aria-live="polite" aria-atomic="true">
        <img alt="" hidden><strong></strong>
      </div>
      <button type="button" aria-label="Lukk stedsinformasjon">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 3 10 10m0-10L3 13"/></svg>
      </button>
    </header>
    <div class="gp-body" aria-live="polite" aria-atomic="true"><p></p><p></p></div>
    <footer>
      <button type="button" title="Zoom inn på stedet" aria-label="Zoom inn på stedet">
        <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><circle cx="7.5" cy="7.5" r="5.75"/><path d="m12 12 4.5 4.5M5 7.5h5m-2.5-2.5v5"/></svg>
      </button>
      <span></span>
      <div>
        <button type="button" aria-label="Forrige punkt"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m10 3-5 5 5 5"/></svg></button>
        <span></span>
        <button type="button" aria-label="Neste punkt"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg></button>
      </div>
    </footer>`;
  surface.append(pin);
  surface.after(card);
  const [dismiss,zoom,prev,next]=card.querySelectorAll('button');
  const [coords,counter]=card.querySelectorAll('span');
  const [context,description]=card.querySelectorAll('p');
  const flag=card.querySelector('img'),heading=card.querySelector('strong');
  flag.onerror=()=>{flag.hidden=true;};
  let visible=[],choices=[],index=0,radius=0,lastView;

  function close(){
    if(card.hidden)return false;
    if(card.contains(document.activeElement))canvas.focus({preventScroll:true});
    pin.hidden=card.hidden=true;
    choices=[];
    return true;
  }
  function show(i){
    index=(i+choices.length)%choices.length;
    const {entry:t,point}=choices[index];
    const isClue=t.answer && (t.name.includes('?')||t.category==='borders');
    heading.textContent=isClue?t.answer:t.name;
    context.textContent=(isClue?t.name:t.answer)||'';
    context.hidden=!context.textContent||context.textContent===heading.textContent;
    description.textContent=t.description||t.categoryLabel||'';
    flag.hidden=!t.flag;
    if(t.flag)flag.src=t.flag;
    coords.textContent=degrees(t.lat,'N','S')+' · '+degrees(t.lon,'Ø','V');
    counter.textContent=(index+1)+' / '+choices.length;
    counter.parentElement.hidden=choices.length===1;
    pin.hidden=card.hidden=false;
    pin.style.left=point.left+'px';
    pin.style.top=point.top+'px';
    const w=surface.clientWidth,h=surface.clientHeight;
    const width=card.offsetWidth,height=card.offsetHeight;
    const clamp=(v,max)=>Math.max(6,Math.min(v,max-6));
    const {left,top}=point.group[0],gap=24;
    let x=left-width/2,y=top-height-gap;
    // Portrait view has space outside the globe. Leave the landscape exposed.
    if(h/2-radius>=height+24){
      y=Math.max(59,h/2-radius-height-12);
    }else if(y<6 || (y<58 && x+width>w-60)){
      y=top+gap;
      if(y+height>h-30){
        if(left>width+gap+6)x=left-width-gap;
        else if(left+width+gap+6<w)x=left+gap;
        else y=top-height-gap;
      }
    }
    card.style.left=clamp(x,w-width)+'px';
    card.style.top=clamp(y,h-height-21)+'px';
    card.scrollTop=0;
  }
  dismiss.onclick=close;
  zoom.onclick=()=>{const {entry}=choices[index];close();zoomTo(entry);};
  prev.onclick=()=>show(index-1);
  next.onclick=()=>show(index+1);
  card.onkeydown=event=>{
    if(event.key==='Escape')close();
    else if(event.key==='ArrowLeft')show(index-1);
    else if(event.key==='ArrowRight')show(index+1);
    else return;
    event.preventDefault();
    event.stopPropagation();
  };
  return {
    close,
    remove(){close();card.remove();pin.remove();},
    hit(x,y){return visible.some(p=>distance(p,x,y)<=81);},
    pick(x,y,kind){
      const hits=nearby(visible,x,y,kind);
      if(!hits.length)return close();
      choices=hits;
      show(0);
      if(kind==='keyboard')dismiss.focus({preventScroll:true});
      return true;
    },
    draw(ctx,view){
      // An unrelated layer can finish loading without any camera movement.
      if(!card.hidden && Object.keys(view).some(key=>view[key]!==lastView[key]))close();
      lastView=view;
      visible=projectPoints(points,view);
      radius=view.radius;
      const size=Math.min(4.6,1.8+radius/520);
      const markers=groupVisible(visible,size*2+2);
      ctx.beginPath();
      for(const p of markers){
        ctx.moveTo(p.left+size,p.top);
        ctx.arc(p.left,p.top,size,0,Math.PI*2);
      }
      ctx.lineWidth=size<3?1.25:1.75;
      ctx.strokeStyle='#10343a';
      ctx.fillStyle='#ffedac';
      ctx.fill();ctx.stroke();
    }
  };
}
