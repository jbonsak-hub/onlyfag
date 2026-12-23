// Gateblikk. The world, borders and Norwegian labels are available locally.
// Normalized Web Mercator coordinates let us align the optional street tiles.
const rad=Math.PI/180, clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const yFor=lat=>(1-Math.asinh(Math.tan(rad*clamp(lat,-85.05112878,85.05112878)))/Math.PI)/2;
const project=p=>[(p.lon+180)/360,yFor(p.lat)];
const inverse=([x,y])=>({lon:((x%1+1)%1)*360-180,lat:Math.atan(Math.sinh(Math.PI*(1-2*y)))/rad});
const colors=['#e5ead1','#d0e5ce','#e3eacb','#ece6c9','#dce8c3','#c9e1ce','#f2e9d3'];
const oceans=[['Stillehavet',-145,1],['Atlanterhavet',-34,19],['Indiahavet',79,-25],['Stillehavet',157,18],['Nordishavet',10,79]];
const borders=['Norge','Sverige','Finland','Frankrike','Tyskland','Japan','Storbritannia','Spania','Tyrkia','Indonesia','Italia','Sør-Afrika','New Zealand'];
let loaded;
function geography(){
  if(!loaded)loaded=fetch(new URL('./atlas.json',import.meta.url)).then(r=>{
    if(!r.ok)throw Error('atlas');
    return r.json();
  }).then(({land,dots})=>{
    const countries=land.map(([name,lon,lat,area,rings],i)=>{
      // Fiji straddles the date line. Centre its label on Viti Levu instead
      // of using the arithmetic mean of positive and negative longitudes.
      if(name==='Fiji'){lon=178;lat=-17.8}
      const path=new Path2D();
      let min=1,max=0,north=1,south=0;
      // Delta-coded Natural Earth rings, longitude and latitude in millidegrees.
      for(const encoded of rings){
        const bytes=atob(encoded);
        let j=0,lon=0,lat=0;
        const delta=()=>{
          let bits=0,shift=0,b;
          do{b=bytes.charCodeAt(j++);bits|=(b&127)<<shift;shift+=7}while(b&128);
          return (bits>>>1)^-(bits&1);
        };
        while(j<bytes.length){
          const first=j===0;
          lon+=delta();lat+=delta();
          const x=(lon+180000)/360000, y=yFor(lat/1000);
          path[first?'moveTo':'lineTo'](x,y);
          min=Math.min(min,x);max=Math.max(max,x);
          north=Math.min(north,y);south=Math.max(south,y);
        }
        path.closePath();
      }
      return {path,name,min,max,north,south,area,x:(lon+180)/360,y:yFor(lat),
        color:area?colors[(i*37+Math.floor(i/7))%colors.length]:'#b5dce7'};
    });
    const labels=countries.filter(c=>c.name).map(c=>({...c,rank:c.area*(borders.includes(c.name)?2.4:1)}))
      .sort((a,b)=>b.rank-a.rank);
    return {countries, labels, cities:dots.map(([name,lon,lat,capital])=>({name,x:(lon+180)/360,y:yFor(lat),capital}))};
  }).catch(error=>{ loaded=null;throw error; });
  return loaded;
}
const icons=['M5 12h14M12 5v14','M5 12h14','M4 5v6h6M4 11a8 8 0 1 1 2 7'];
const hints=['Zoom inn','Zoom ut','Vis hele verden'];
export function createAtlas(root,onGuess){
  root.classList.add('atlas');
  const holder=document.createElement('div');
  holder.innerHTML='<canvas class="atlas-map" tabindex="0" role="application" aria-label="Verdenskart. Trykk for å plassere nåla eller flytt kartet med piltastene og velg midten med Enter. Bruk pluss og minus for å zoome."></canvas>'+
    '<div class="atlas-tools">'+icons.map((d,i)=>'<button type="button" title="'+hints[i]+'" aria-label="'+hints[i]+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg></button>').join('')+'</div>'+
    '<div class="atlas-credit"><a target="_blank" rel="noopener" href="https://www.naturalearthdata.com/">Natural Earth</a><span hidden> · © <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-bidragsytere</span></div>';
  const canvas=holder.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  const buttons=holder.querySelectorAll('button'), osmCredit=holder.querySelector('.atlas-credit span');
  root.prepend(...holder.childNodes);
  let width=0,height=0,center=[.5,.45],scale=1,base=1,pixel=1,frame=0,atlas,guess,target;
  let automatic=true,changed=false,keyboard=false,failed=false,disposed=false;
  const maxScale=256*2**18;
  const surface=()=>{ if(!frame&&!disposed)frame=requestAnimationFrame(draw); };

  // Request only the currently visible tiles after a human has stopped moving
  // the map. Ordinary browser requests keep cache validation and referer intact.
  // https://operations.osmfoundation.org/policies/tiles/
  const available=location.protocol==='https:' && root.dataset.tiles!=='off';
  const tiles=new Map();
  let timer,readyLayer=[];
  function schedule(){
    surface();
    clearTimeout(timer);
    if(!available || scale<5700 || !width || !height){
      readyLayer=[];
      return;
    }
    timer=setTimeout(()=>{
      if(!canvas.isConnected||!canvas.getClientRects().length)return;
      const z=clamp(Math.round(Math.log2(scale/256)),5,18),n=2**z;
      const x=center[0]*n,y=center[1]*n,r=width*n/(2*scale),s=height*n/(2*scale);
      const list=[];
      for(let i=Math.floor(x-r);i<x+r;i++)for(let j=Math.max(0,Math.floor(y-s));j<Math.min(n,y+s);j++){
        const key=z+'/'+((i%n+n)%n)+'/'+j;
        let image=tiles.get(key);
        if(!image){
          image=new Image();
          image.decoding='async';
          image.referrerPolicy='strict-origin-when-cross-origin';
          image.onload=surface;
          image.onerror=()=>tiles.delete(key);
          image.src='https://tile.openstreetmap.org/'+key+'.png';
        }else tiles.delete(key);
        tiles.set(key,image);
        list.push({image,i,j,n});
      }
      while(tiles.size>88)tiles.delete(tiles.keys().next().value);
      readyLayer=list;
      surface();
    },190);
  }

  // Keep the dateline at the edges of the opening view, including a wide
  // desktop pane. The detail view uses standard Web Mercator on both axes.
  const horizontal=()=>Math.max(scale,width);
  function locationAt(x,y){return [center[0]+(x-width/2)/horizontal(),center[1]+(y-height/2)/scale];}
  function screen([x,y]){return [width/2+(x-center[0])*horizontal(),height/2+(y-center[1])*scale];}
  function snap([x,y]){return [x+Math.round(center[0]-x),y];}
  function constrain(){
    const pad=height/(2*scale);
    center[1]=pad>=.5 ? .5 : clamp(center[1],pad,1-pad);
    buttons[0].disabled=scale>=maxScale;buttons[1].disabled=scale<=base;
    schedule();
  }
  function fit(){
    const north=yFor(81),south=yFor(-61);
    scale=base;
    center=[.5,(north+south)/2];
    if(target){
      const b=project(target),a=guess?project(guess):[...b];
      a[0]+=Math.round(b[0]-a[0]);
      const sx=Math.max(.0000001,Math.abs(a[0]-b[0])),sy=Math.max(.0000001,Math.abs(a[1]-b[1]));
      const cap=guess?(Math.max(sx,sy)<.005?256*2**13:256*2**8):4150;
      scale=clamp(Math.min((width-122)/sx,(height-98)/sy,cap),base,Math.max(base,cap));
      center=[(a[0]+b[0])/2,(a[1]+b[1])/2-6/scale];
    }
    automatic=true;constrain();
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    pixel=Math.min(2,devicePixelRatio||1);
    const changedSize=width!==w||height!==h||canvas.width!==Math.round(w*pixel);
    width=w;height=h;
    if(changedSize){canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel);}
    const next=Math.min(w,h/(yFor(-61)-yFor(81)));
    scale=clamp(scale*next/base,next,maxScale);
    base=next;
    if(automatic)fit();else constrain();
    // ResizeObserver fires after the frame callback. Draw in this paint so
    // the new canvas never flashes black during the map transition.
    if(changedSize){cancelAnimationFrame(frame);draw()}
  }
  function zoom(f,x=width/2,y=height/2){
    const anchor=locationAt(x,y);
    scale=clamp(scale*f,base,maxScale);
    center=[anchor[0]-(x-width/2)/horizontal(),anchor[1]-(y-height/2)/scale];
    automatic=false;constrain();
  }
  function setPin(x,y){
    if(target)return;
    const p=locationAt(x,y);
    if(p[1]<0 || p[1]>1 || (!atlas && !readyLayer.length))return;
    guess=inverse(p);
    surface();onGuess({...guess});
  }

  const pointers=new Map();
  const loc=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.x,e.clientY-b.y];};
  const mid=([a,b])=>b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:a;
  const span=([a,b])=>b?Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])):1;
  canvas.onpointerdown=e=>{
    if(e.button!==0||pointers.size>=2)return;
    keyboard=false;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,loc(e));changed=pointers.size>1;
  };
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    const old=[...pointers.values()],p=loc(e),last=pointers.get(e.pointerId);
    if(!changed&&Math.hypot(last[0]-p[0],last[1]-p[1])<5)return;
    canvas.classList.add('is-dragging');changed=true;
    pointers.set(e.pointerId,p);
    const next=[...pointers.values()],a=mid(old),b=mid(next);
    center=[center[0]-(b[0]-a[0])/horizontal(),center[1]-(b[1]-a[1])/scale];
    zoom(span(next)/span(old),...b);
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(!pointers.delete(e.pointerId))return;
    if(!pointers.size)canvas.classList.remove('is-dragging');
    const p=loc(e);
    if(!changed&&e.type==='pointerup')setPin(...p);
  };
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();keyboard=false;
    zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?20:1)*.0038,-.7,.7)),...loc(e));
  },{passive:false});
  canvas.onkeydown=e=>{
    const arrows={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1]};
    if(Object.hasOwn(arrows,e.key)){
      automatic=false;keyboard=true;
      const a=arrows[e.key];center=center.map((p,i)=>p+a[i]*(e.shiftKey?4:32)/(i?scale:horizontal()));
      constrain();
    }else if(e.key==='+'||e.key==='=')zoom(2);
    else if(e.key==='-')zoom(.5);
    else if(e.key==='0')buttons[2].click();
    else if(e.key==='Enter'||e.key===' ')setPin(width/2,height/2);
    else return;
    e.preventDefault();e.stopPropagation();
  };
  canvas.onblur=()=>{keyboard=false;surface()};
  buttons[0].onclick=()=>zoom(2);buttons[1].onclick=()=>zoom(.5);
  buttons[2].onclick=()=>{automatic=!target;scale=base;center=[.5,(yFor(-61)+yFor(81))/2];constrain()};
  const line=(a,b)=>{
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
  };
  function terrain(){
    const [left,north]=locationAt(0,0),[right,south]=locationAt(width,height);
    const ocean=ctx.createLinearGradient(0,0,0,height);
    ocean.addColorStop(0,'#cce7ed');ocean.addColorStop(.55,'#acdae5');ocean.addColorStop(1,'#cae5ec');
    ctx.fillStyle=ocean;ctx.fillRect(0,0,width,height);
    ctx.strokeStyle='#4f88912d';ctx.lineWidth=.8;
    const step=scale<5000?30:scale<20000?10:scale<64000?2:1;
    if(scale<180000){
      for(let lon=Math.ceil((left*360-180)/step)*step;lon<right*360-180;lon+=step){
        const [x]=screen([(lon+180)/360,0]);line([x,0],[x,height]);
      }
      for(let lat=-80;lat<=80;lat++){
        if(lat%step)continue;
        const [,y]=screen([0,yFor(lat)]);
        if(y>=0&&y<=height)line([0,y],[width,y]);
      }
    }
    if(!atlas){
      ctx.fillStyle='#264854';ctx.font='600 13px system-ui';ctx.textAlign='center';
      ctx.fillText(failed?'Kunne ikke laste verdenskartet':'Laster kart …',width/2,height/2);
      return;
    }
    for(let k=Math.floor(left);k<=Math.floor(right);k++){
      ctx.save();
      ctx.translate(...screen([k,0]));ctx.scale(horizontal(),scale);ctx.lineJoin='round';
      ctx.lineWidth=(scale<650?.55:.85)/scale;ctx.strokeStyle='#709990';
      for(const c of atlas.countries){
        if(c.max+k<left||c.min+k>right||c.south<north||c.north>south)continue;
        ctx.fillStyle=c.color;ctx.fill(c.path,'evenodd');ctx.stroke(c.path);
      }
      ctx.restore();
    }
  }

  function names(a,b){
    if(!atlas)return;
    const tool=buttons[0].parentElement;
    const taken=[[tool.offsetLeft-4,tool.offsetTop-4,tool.offsetLeft+tool.offsetWidth+4,tool.offsetTop+tool.offsetHeight+4],
      [width-50,0,width,50],[width-94,height-17,width,height]];
    for(const point of [a,b])if(point)taken.push([point[0]-15,point[1]-29,point[0]+15,point[1]+3]);
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.lineJoin='round';
    const label=(value,x,y,size,color,style,halo)=>{
      if(x<0||x>width||y<0||y>height)return false;
      ctx.font=style+' '+size+'px system-ui,sans-serif';
      const w=ctx.measureText(value).width/2+3,h=size*.65;
      if(x-w<1||x+w>width-1||y-h<1||y+h>height-1)return false;
      if(taken.some(([l,t,r,b])=>x+w>l&&x-w<r&&y+h>t&&y-h<b))return false;
      // Keep place names clear of the dotted answer line.
      if(a&&b&&Math.abs(a[0]-b[0])<=horizontal()/2){
        const dx=(b[0]-a[0])/(w+2),dy=(b[1]-a[1])/(h+2);
        const vx=(x-a[0])/(w+2),vy=(y-a[1])/(h+2);
        const t=clamp((vx*dx+vy*dy)/(dx*dx+dy*dy||1),0,1);
        if(Math.hypot(vx-dx*t,vy-dy*t)<1.35)return false;
      }
      taken.push([x-w-3,y-h-1,x+w+3,y+h+1]);
      ctx.lineWidth=2.7;ctx.strokeStyle=halo;ctx.strokeText(value,x,y);
      ctx.fillStyle=color;ctx.fillText(value,x,y);
      return true;
    };
    for(const c of atlas.labels){
      const span=Math.sqrt(c.rank)*scale/33000;
      const size=clamp(9.2+span/30,10,13.5);
      const [x,y]=screen(snap([c.x,c.y]));
      if(span<Math.min(scale<460?23:48,Math.max(16,c.name.length*3.2)))continue;
      label(c.name,x,y,size,'#29483c','650','#fefff4be');
    }
    if(scale>1200)for(const c of atlas.cities){
      if(!c.capital&&scale<2400)continue;
      const [x,y]=screen(snap([c.x,c.y]));
      if(x<8||x>width-8||y<11||y>height-9)continue;
      const size=c.capital?11.3:10.8;
      const result=label(c.name,x,y-10,size,'#354e55','550','#ffffffec')||
        (target&&label(c.name,x,y+12,size,'#354e55','550','#ffffffec'));
      if(!result)continue;
      ctx.beginPath();ctx.arc(x,y,c.capital?2.6:2,0,Math.PI*2);
      ctx.fillStyle='#315052';ctx.fill();ctx.lineWidth=1.1;ctx.strokeStyle='white';ctx.stroke();
    }
    if(scale>590&&scale<6800)for(const [name,lon,lat] of oceans){
      const [x,y]=screen(snap(project({lon,lat})));
      label(name,x,y,clamp(scale/95,10.2,14),'#367488','italic 500','#cbe8ee');
    }
  }
  function marker(p,correct){
    const [x,y]=p;if(x< -12||x>width+12||y< -2||y>height+34)return;
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle=correct?'#08724c':'#be412a';ctx.strokeStyle='#fff';ctx.lineWidth=2;
    ctx.shadowColor='#14202c60';ctx.shadowBlur=4;ctx.shadowOffsetY=2;
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(-3,-5,-11,-12,-11,-18);
    ctx.arc(0,-18,11,Math.PI,2*Math.PI);
    ctx.bezierCurveTo(11,-12,3,-5,0,0);
    ctx.fill();ctx.stroke();ctx.shadowColor='transparent';
    if(correct){
      ctx.beginPath();ctx.moveTo(-5,-18);ctx.lineTo(-1.5,-14.5);ctx.lineTo(5,-21);ctx.lineJoin='round';ctx.stroke();
    }else{
      ctx.beginPath();ctx.arc(0,-18,4.1,0,Math.PI*2);ctx.fillStyle='white';ctx.fill();
    }
    ctx.restore();
  }
  function draw(){
    frame=0;if(!width||!height)return;
    ctx.setTransform(pixel,0,0,pixel,0,0);
    terrain();
    const a=guess&&screen(snap(project(guess))),b=target&&screen(snap(project(target)));
    names(a,b);
    let active=false;
    for(const {image,i,j,n} of readyLayer){
      if(!image.complete||!image.naturalWidth||scale/n<100||scale/n>600)continue;
      const [x,y]=screen([i/n,j/n]),size=scale/n;
      if(x+size<0||y+size<0||x>width||y>height)continue;
      active=true;
      ctx.drawImage(image,Math.floor(x),Math.floor(y),Math.ceil(x+size)-Math.floor(x),Math.ceil(y+size)-Math.floor(y));
    }
    osmCredit.hidden=!active;
    if(a&&b){
      ctx.save();ctx.lineCap='round';
      const route=(p,q)=>{
        ctx.lineWidth=4.8;ctx.strokeStyle='#ffffffee';line(p,q);
        ctx.lineWidth=2.4;ctx.strokeStyle='#273743';ctx.setLineDash([3,6]);line(p,q);ctx.setLineDash([]);
      };
      if(Math.abs(a[0]-b[0])>horizontal()/2){
        const dx=a[0]>b[0]?horizontal():-horizontal();
        route(a,[b[0]+dx,b[1]]);route([a[0]-dx,a[1]],b);
      }else route(a,b);
      ctx.restore();
    }
    if(a)marker(a,false);
    if(b)marker(b,true);
    if(keyboard&&!target){
      const x=width/2,y=height/2;
      for(const [stroke,s] of [['white',4],['#193a47',2]]){
        ctx.lineWidth=s;ctx.strokeStyle=stroke;line([x-8,y],[x+8,y]);line([x,y-8],[x,y+8]);
      }
    }
  }
  function load(){
    failed=false;
    geography().then(data=>{atlas=data;surface()}).catch(()=>{failed=true;surface()});
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  load();resize();
  return {
    resize,
    reset(){
      target=guess=null;keyboard=false;
      canvas.classList.remove('is-result');
      if(failed)load();
      fit();
    },
    reveal(place,answer){
      guess=place;target=answer;
      canvas.classList.add('is-result');
      fit();
    },
    destroy(){
      disposed=true;clearTimeout(timer);cancelAnimationFrame(frame);observer.disconnect();tiles.clear();
      buttons[0].parentElement.remove();canvas.remove();osmCredit.parentElement.remove();
    }
  };
}
