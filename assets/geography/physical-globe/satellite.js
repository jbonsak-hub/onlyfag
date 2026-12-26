// EOX Sentinel-2 cloudless 2024. WGS84 has twice as many columns as rows.
// Fetch only the current view. The GPU and the software globe sample the
// same georeferenced mosaic, independently of transient camera movements.
const TAU=2*Math.PI, size=256;
export const source='https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024/default/WGS84/';

function extent(lat,lon,radius,width,height) {
  const a=width/(2*radius), b=height/(2*radius);
  if (!radius || !width || !height || a*a+b*b>=.99 || b>=Math.cos(lat)) return null;
  const sin=Math.sin(lat), cos=Math.cos(lat);
  // For a centred orthographic view, the largest longitude difference is
  // at a corner on the poleward edge. Latitude extrema are at a corner or
  // at the middle of the top/bottom edge. Keep longitudes unwrapped.
  const z=Math.sqrt(1-a*a-b*b);
  const westEast=Math.atan2(a,z*cos-b*Math.abs(sin))/TAU;
  const u=.5+lon/TAU;
  const v=[z,Math.sqrt(1-b*b)].flatMap(t=>[t*sin-b*cos,t*sin+b*cos])
    .map(s=>.5-Math.asin(Math.min(1,Math.max(-1,s)))/Math.PI);
  return {u,lo:u-westEast,hi:u+westEast,top:Math.min(...v),bottom:Math.max(...v)};
}

// Test coverage on every frame, including while the next level is loading.
// A previous view is safe to reuse only if it still fills the complete viewport.
export function covers(bounds,lat,lon,radius,width,height) {
  if (!bounds)return false;
  const e=extent(lat,lon,radius,width,height);
  if (!e)return false;
  const [cx,cy,sx,sy]=bounds, wrap=Math.round(e.u-cx);
  return (e.lo-cx-wrap)*sx>=-.500001 && (e.hi-cx-wrap)*sx<=.500001 &&
    (e.top-cy)*sy>=-.500001 && (e.bottom-cy)*sy<=.500001;
}

export function footprint(lat,lon,radius,width,height,dpr=1,maxSide=12) {
  const e=extent(lat,lon,radius,width,height);
  if(!e)return null;
  const ideal=TAU*radius*Math.min(dpr,1.6)*1.32/(size*2);
  // Limit both the memory used by one texture and simultaneous class traffic.
  for(let level=Math.min(12,Math.round(Math.log2(ideal)));level>=3;level--){
    const ny=2**level,nx=2*ny;
    const x0=Math.floor(e.lo*nx), x1=Math.floor(e.hi*nx);
    const y0=Math.max(0,Math.floor(e.top*ny)), y1=Math.min(ny-1,Math.floor(e.bottom*ny));
    const cols=x1-x0+1, rows=y1-y0+1;
    if(cols>maxSide || rows>maxSide || cols*rows>50)continue;
    const tiles=[];
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const key=level+'/'+y+'/'+((x%nx+nx)%nx);
      const d=(x+.5-e.u*nx)**2+(y+.5-(.5-lat/Math.PI)*ny)**2;
      tiles.push({key,d,x:(x-x0)*size,y:(y-y0)*size});
    }
    return {
      key:[level,x0,y0,cols,rows].join('/'), tiles:tiles.sort((a,b)=>a.d-b.d),
      width:cols*size,height:rows*size,
      bounds:[(x0+cols/2)/nx,(y0+rows/2)/ny,nx/cols,ny/rows]
    };
  }
  return null;
}

export function satelliteCache(redraw,idle,state,lab) {
  const cache=new Map(), jobs=new Map(), failed=new Map();
  let current, wanted, bounds, published='', backoff=0, retry=0, loading=false;
  function pause(){
    clearTimeout(retry);retry=0;
    for(const {controller} of jobs.values())controller.abort();
    jobs.clear();
    loading=false;
    wanted=null;
  }
  function render(){
    // Do not expose a checkerboard of partial images, or blank the previous
    // view on a slow connection. A late response cannot change the camera.
    const sheet=document.createElement('canvas');
    sheet.width=wanted.width;sheet.height=wanted.height;
    const ctx=sheet.getContext('2d',{alpha:false});
    for(const {key,x,y} of wanted.tiles)ctx.drawImage(cache.get(key),x,y);
    current.satellite(sheet,wanted.bounds);
    sheet.width=sheet.height=1;
    published=wanted.key;
    bounds=wanted.bounds;
    loading=false;
    state('ready');
    redraw();
  }
  function pump(){
    if(!loading || !wanted || !idle())return;
    const now=performance.now();
    const missing=wanted.tiles.filter(t=>!cache.has(t.key));
    if(!missing.length && backoff<=now){
      // Only the prototype has a companion elevation texture. Give a
      // nearly finished one a frame to catch up before replacing the view.
      if(lab?.waitForMask(wanted,pump))return;
      try {render();return;}
      catch {backoff=now+60000;}
    }
    if(backoff>now || missing.some(t=>failed.get(t.key)>now)){
      loading=false;
      state('fallback');
      clearTimeout(retry);
      if(wanted.retried)return;
      wanted.retried=true;
      retry=setTimeout(()=>{
        retry=0;
        if(wanted&&idle()){loading=true;state('loading');pump();}
        else if(wanted)wanted=null;
      },Math.max(20000,backoff-now+100));
      return;
    }
    for(const {key} of missing){
      if(jobs.size>=4)break;
      if(!jobs.has(key))load(key);
    }
  }
  async function load(key){
    const controller=new AbortController();
    const task={controller};
    jobs.set(key,task);
    const timeout=setTimeout(()=>controller.abort(),7000);
    let bitmap;
    try{
      const response=await fetch(source+key+'.jpg',{signal:controller.signal,
        mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',priority:'low'});
      if(response.status===429)backoff=performance.now()+90000;
      if(!response.ok)throw Error('Kartflis mangler');
      bitmap=await createImageBitmap(await response.blob());
      if(jobs.get(key)!==task)return;
      if(bitmap.width!==size||bitmap.height!==size)throw Error('Feil kartformat');
      // Entries for this viewport were moved to the end on update.
      while(cache.size>=64){
        const oldest=cache.keys().next().value;
        cache.get(oldest).close();cache.delete(oldest);
      }
      cache.set(key,bitmap);bitmap=null;
    }catch{
      if(jobs.get(key)===task)failed.set(key,performance.now()+18000);
    }finally{
      bitmap?.close();clearTimeout(timeout);
      if(jobs.get(key)===task){jobs.delete(key);pump();}
    }
  }
  return {
    pause,
    covers:(...args)=>covers(bounds,...args),
    update(renderer,lat,lon,radius,w,h,dpr){
      if(!idle())return;
      const plan=footprint(lat,lon,radius,w,h,dpr,renderer.maxMosaic);
      if(!plan){pause();state('fallback');return;}
      if(renderer!==current){pause();current=renderer;published='';bounds=null;}
      if(plan.key===wanted?.key && (loading || wanted.retried || published===plan.key)){pump();return;}
      clearTimeout(retry);retry=0;
      for(const [key,until] of failed)if(performance.now()>=until)failed.delete(key);
      const needed=new Set(plan.tiles.map(t=>t.key));
      for(const [key,job] of jobs)if(!needed.has(key)){
        job.controller.abort();jobs.delete(key);
      }
      for(const key of needed){
        const bitmap=cache.get(key);
        if(bitmap){cache.delete(key);cache.set(key,bitmap);}
      }
      wanted=plan;
      loading=published!==plan.key;
      if(loading)lab?.prepare(plan);
      state(loading?'loading':'ready');
      pump();
    }
  };
}
