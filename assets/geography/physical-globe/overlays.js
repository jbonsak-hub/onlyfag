// Geographic lines are projected onto the same orthographic sphere as welcome.js.
// Longitude wraps in 3D, so a line across ±180° never cuts through the map.
const rad=Math.PI/180;
const plateColors=['#53e9ff','#ff7055','#ffd557']; // OSR/CRB, CCB/OCB/SUB, OTF/CTF
const vector=(lon,lat)=>{
  const r=Math.cos(lat*rad);
  return [r*Math.sin(lon*rad),Math.sin(lat*rad),r*Math.cos(lon*rad)];
};

// Remove subpixel vertices once, not during rotation. The distance here is
// the chord error in 3D, an upper bound for every orthographic projection.
function simplify(vertices,tolerance){
  if(vertices.length<=6)return vertices;
  const out=[];
  function slice(i,j){
    const x=vertices[i],y=vertices[i+1],z=vertices[i+2];
    const dx=vertices[j]-x,dy=vertices[j+1]-y,dz=vertices[j+2]-z;
    const d=dx*dx+dy*dy+dz*dz;
    let largest=tolerance*tolerance,index=0;
    for(let k=i+3;k<j;k+=3){
      const a=vertices[k]-x,b=vertices[k+1]-y,c=vertices[k+2]-z;
      const t=d?Math.max(0,Math.min(1,(a*dx+b*dy+c*dz)/d)):0;
      const error=(a-t*dx)**2+(b-t*dy)**2+(c-t*dz)**2;
      if(error>largest){largest=error;index=k;}
    }
    if(index){slice(i,index);slice(index,j);}
    else out.push(x,y,z);
  }
  slice(0,vertices.length-3);
  out.push(...vertices.subarray(-3));
  return new Float32Array(out);
}

// Data files store signed, delta-coded [longitude,latitude] pairs in 1/10,000°.
// Divide long borders into small bounding spheres to skip off-screen stretches.
function prepare(lines){
  const chunks=[];
  for(const line of lines){
    let x=0,y=0,z=0,lon=0,lat=0,size=0,points=[];
    for(let i=0;i<line.length;i+=2){
      lon+=line[i];lat+=line[i+1];
      const v=vector(lon/10000,lat/10000);
      if(!i)[x,y,z]=v;
      points.push(...v);
      size=Math.max(size,(x-v[0])**2+(y-v[1])**2+(z-v[2])**2);
      if(size>.004||points.length>=240||i+2===line.length){
        const full=new Float32Array(points);
        const medium=simplify(full,.00018);
        chunks.push({x,y,z,size:Math.sqrt(size),levels:[simplify(medium,.00076),medium,full]});
        points=v.slice();
        [x,y,z]=v;
        size=0;
      }
    }
  }
  return chunks;
}

function stroke(ctx,chunks,color,weight,view){
  const {sin,cos,sl,cl,radius:r,cx,cy}=view;
  const level=r<600?0:r<2800?1:2;
  const right=(cx+4)/r,top=(cy+4)/r;
  ctx.beginPath();
  for(const chunk of chunks){
    const {x,y,z,size}=chunk;
    const along=sl*x+cl*z;
    if((sin*y+cos*along)<-size||Math.abs(cl*x-sl*z)>right+size||Math.abs(cos*y-sin*along)>top+size)continue;
    const points=chunk.levels[level];
    let prevX,prevY,prevZ;
    for(let i=0;i<points.length;i+=3){
      const a=points[i],b=points[i+1],c=points[i+2];
      const depth=sl*a+cl*c;
      const px=cx+(cl*a-sl*c)*r,py=cy-(cos*b-sin*depth)*r,pz=sin*b+cos*depth;
      if(!i){
        if(pz>=0)ctx.moveTo(px,py);
      }else{
        // Intersect the horizon before continuing a line on the visible side.
        if((prevZ<0)!==(pz<0)){
          const t=prevZ/(prevZ-pz);
          const x=prevX+t*(px-prevX),y=prevY+t*(py-prevY);
          if(pz<0)ctx.lineTo(x,y);else ctx.moveTo(x,y);
        }
        if(pz>=0)ctx.lineTo(px,py);
      }
      prevX=px;prevY=py;prevZ=pz;
    }
  }
  ctx.strokeStyle='rgba(12,29,37,.72)';
  ctx.lineWidth=weight+1.65;
  ctx.stroke();
  ctx.strokeStyle=color;
  ctx.lineWidth=weight;
  ctx.stroke();
}

function labels(ctx,countries,{sin,cos,sl,cl,cx,cy,radius:r},offset){
  const taken=[];
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#fffef8';ctx.strokeStyle='rgba(11,28,31,.85)';ctx.lineWidth=3;
  // Larger countries have priority. Reveal smaller labels as the globe grows.
  for(const country of countries){
    const {x,y,z,name,min}=country;
    if(r<min)continue;
    const along=sl*x+cl*z;
    if(sin*y+cos*along<.16)continue;
    const dx=(cl*x-sl*z)*r,dy=(sin*along-cos*y)*r-offset;
    if(Math.abs(dx)>cx||Math.abs(dy)>cy)continue;
    const size=Math.min(16,12+Math.floor(Math.log2(r/min)));
    ctx.font='600 '+size+'px system-ui, sans-serif';
    const w=(country.widths[size]??=ctx.measureText(name).width)/2+5,h=size*.6+3;
    if(Math.abs(dx)+w>=cx||Math.abs(dy)+h>=cy||(Math.abs(dx)+w)**2+(Math.abs(dy)+h)**2>=r*r)continue;
    if(taken.some(b=>Math.abs(dx-b.x)<w+b.w&&Math.abs(dy-b.y)<h+b.h))continue;
    taken.push({x:dx,y:dy,w,h});
    ctx.strokeText(name,cx+dx,cy+dy);
    ctx.fillText(name,cx+dx,cy+dy);
  }
}

async function read(name){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  try{
    const url=new URL(name+'.json?v=g40-1',import.meta.url);
    const response=await fetch(url,{signal:controller.signal});
    if(!response.ok)throw Error('Kartlag utilgjengelig');
    const data=await response.json();
    if(name==='plates')return data.plates.map(prepare);
    return {
      borders:prepare(data.borders),
      countries:data.labels.map(([name,lon,lat,min])=>{
        const [x,y,z]=vector(lon,lat);
        return {name,x,y,z,min,widths:[]};
      })
    };
  }finally{clearTimeout(timeout);}
}

export function createOverlays(surface,redraw,onStatus=()=>{},zoomTo){
  const canvas=document.createElement('canvas');
  canvas.className='earth-overlays';
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='pointer-events:none;display:none';
  // Keep the quiz route and pins above the optional atlas.
  surface.querySelector('#earth-canvas').after(canvas);
  const ctx=canvas.getContext('2d');
  const data={},loading=new Set(),errors=new Set();
  let active={},previous;
  function report(){
    const enabled=['borders','plates','points'].filter(k=>active[k]);
    onStatus({pending:enabled.some(k=>loading.has(k)),failed:enabled.filter(k=>errors.has(k))});
  }
  function ensure(name){
    if(!active[name]||data[name]||loading.has(name))return;
    if(!ctx){errors.add(name);return;}
    loading.add(name);errors.delete(name);
    const request=name==='points'
      ? import('./quiz-points.js?v=g48-points').then(m=>m.loadPoints(surface,vector,zoomTo))
      : read(name);
    request.then(value=>{
      if(name==='points'&&!active.points)value.remove();
      else data[name]=value;
    },()=>{errors.add(name);}).finally(()=>{
      loading.delete(name);
      previous=null;
      report();
      redraw();
    });
  }
  return {
    get points(){return data.points;},
    set({borders,names,plates,points}){
      active={borders,names:borders&&names,plates,points};
      previous=null;
      if(!points&&data.points){
        data.points.remove();
        delete data.points;
        // Clear the answer dots synchronously, even if other layers stay on.
        ctx.clearRect(0,0,canvas.width,canvas.height);
      }
      if(!borders&&!plates&&!points)canvas.style.display='none';
      ensure('borders');ensure('plates');ensure('points');
      report();redraw();
    },
    draw({lat,lon,radius,width,height}){
      const land=active.borders&&data.borders,plates=active.plates&&data.plates;
      const points=active.points&&data.points;
      if(!ctx||(!land&&!plates&&!points)||!(width>0&&height>0&&radius>0)){
        canvas.style.display='none';
        previous=null;
        return;
      }
      const dpr=Math.min(globalThis.devicePixelRatio||1,2,Math.sqrt(12000000/(width*height)));
      if(previous&&previous.lat===lat&&previous.lon===lon&&previous.radius===radius&&
         previous.width===width&&previous.height===height&&previous.dpr===dpr)return;
      previous={lat,lon,radius,width,height,dpr};
      canvas.style.display='block';
      const w=Math.round(width*dpr),h=Math.round(height*dpr);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      ctx.setTransform(w/width,0,0,h/height,0,0);
      ctx.clearRect(0,0,width,height);
      ctx.lineCap=ctx.lineJoin='round';
      const view={sin:Math.sin(lat*rad),cos:Math.cos(lat*rad),sl:Math.sin(lon*rad),cl:Math.cos(lon*rad),
        cx:width/2,cy:height/2,radius};
      ctx.save();
      ctx.beginPath();ctx.arc(view.cx,view.cy,radius,0,2*Math.PI);ctx.clip();
      if(land)stroke(ctx,land.borders,'rgba(255,251,229,.95)',radius<500 ? .9 : 1.2,view);
      if(plates)plates.forEach((paths,i)=>stroke(ctx,paths,plateColors[i],radius<500?1.7:2.2,view));
      if(points)points.draw(ctx,view);
      if(land&&active.names)labels(ctx,land.countries,view,points?12:0);
      ctx.restore();
    }
  };
}
