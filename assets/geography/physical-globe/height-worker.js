// Mapzen Terrain Tiles, Terrarium RGB elevations in Web Mercator.
// https://github.com/tilezen/joerd/blob/master/docs/attribution.md
// Produce a raw RGBA data texture, not a premultiplied image. One job per
// scale (whole globe or detail), with a shared download and memory budget.
const source='https://elevation-tiles-prod.s3.amazonaws.com/terrarium/';
const tau=2*Math.PI, size=256;
const cache=new Map(), pending=new Map(), jobs=new Map();
let context;

const clamp=(x,max=1)=>Math.max(0,Math.min(max,x));
const mercator=lat=>clamp(.5-Math.asinh(Math.tan(Math.max(-1.485,Math.min(1.485,lat))))/tau);

function plan({world,bounds:[cx,cy,sx,sy],width}) {
  const north=mercator(Math.PI*(.5-cy+.5/sy));
  const south=mercator(Math.PI*(.5-cy-.5/sy));
  const maxZoom=world?2:Math.min(14,Math.ceil(Math.log2(width*sx/size)));
  for(let z=maxZoom;z>=0;z--){
    const n=2**z;
    // Leave X unwrapped until constructing the URL. The neighbourhood of
    // a pixel at the date line must include pixels on the opposite side.
    const x0=Math.floor((cx-.5/sx)*n+1e-8);
    const x1=Math.ceil((cx+.5/sx)*n-1e-8);
    const y0=Math.min(n-1,Math.floor(north*n));
    const y1=Math.max(y0+1,Math.ceil(south*n));
    if((x1-x0)*(y1-y0)>20)continue;
    const tiles=[];
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)
      tiles.push({key:z+'/'+((x%n+n)%n)+'/'+y,x:(x-x0)*size,y:(y-y0)*size});
    return {tiles,x0:x0*size,y0:y0*size,span:n*size,w:(x1-x0)*size,h:(y1-y0)*size};
  }
  throw Error('Ugyldig kartutsnitt');
}

async function readTile(key,controller) {
  const timer=setTimeout(()=>controller.abort(),8000);
  let bitmap;
  try {
    const response=await fetch(source+key+'.png',{mode:'cors',credentials:'omit',
      referrerPolicy:'no-referrer',priority:'low',signal:controller.signal});
    if(!response.ok)throw Error('Høydedata mangler');
    bitmap=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none'});
    if(bitmap.width!==size||bitmap.height!==size)throw Error('Feil høydeformat');
    context??=new OffscreenCanvas(size,size).getContext('2d',{willReadFrequently:true});
    context.drawImage(bitmap,0,0);
    const rgb=context.getImageData(0,0,size,size).data;
    const data=new Float32Array(size*size);
    for(let i=0;i<data.length;i++){
      const j=i*4, metres=rgb[j]*256+rgb[j+1]+rgb[j+2]/256-32768;
      data[i]=metres< -12000||metres>9000?0:metres;
    }
    return data;
  } finally {clearTimeout(timer);bitmap?.close();}
}

function fail(job) {
  if(jobs.get(job.world)!==job)return;
  jobs.delete(job.world);
  self.postMessage({id:job.id,world:job.world,error:true});
}

function request(key) {
  const controller=new AbortController();
  pending.set(key,controller);
  readTile(key,controller).then(data=>{
    if(controller.signal.aborted)return;
    if(cache.size>=48)cache.delete(cache.keys().next().value);
    cache.set(key,data);
  }).catch(()=>{
    if(pending.get(key)===controller)
      for(const job of jobs.values())if(job.tiles?.some(t=>t.key===key))fail(job);
  }).finally(()=>{
    if(pending.get(key)===controller){pending.delete(key);pump();}
  });
}

function pump() {
  const needed=new Set();
  for(const job of jobs.values())for(const tile of job.tiles||[])needed.add(tile.key);
  for(const [key,controller] of pending)if(!needed.has(key)){
    pending.delete(key);
    controller.abort();
  }
  for(const world of [false,true]){
    const job=jobs.get(world);
    if(!job?.tiles)continue;
    let ready=true;
    for(const tile of job.tiles){
      if(cache.has(tile.key)){
        const data=cache.get(tile.key);
        cache.delete(tile.key);
        cache.set(tile.key,data);
      }else{
        ready=false;
        if(pending.size<4&&!pending.has(tile.key))request(tile.key);
      }
    }
    if(ready)render(job).catch(()=>fail(job));
  }
}

// Stitch the numerical values before computing slopes. Filtering encoded
// RGB values or lighting each tile separately produces false ridgelines.
function buildField(job) {
  const {tiles,w,h,span,y0}=job;
  const field=new Float32Array(w*h);
  for(const {key,x,y} of tiles){
    const tile=cache.get(key);
    for(let row=0;row<size;row++)
      field.set(tile.subarray(row*size,(row+1)*size),(y+row)*w+x);
  }
  job.tiles=null;
  const shade=new Float32Array(w*h);
  for(let y=0;y<h;y++){
    // Ground spacing shrinks with cos(latitude). Exaggerate broad forms
    // more than local slopes so the same ridges also read from space.
    const metres=40075017/span/Math.cosh(((y0+y+.5)/span-.5)*tau);
    const gain=Math.min(38,Math.max(1.7,Math.pow(metres,.33)))/(2*metres);
    const up=y===0?0:-w,down=y===h-1?0:w;
    for(let x=0;x<w;x++){
      const i=y*w+x;
      const l=x?i-1:(w===span?i+w-1:i);
      const r=x<w-1?i+1:(w===span?i-w+1:i);
      // A weighted central difference with a little smoothing across the
      // slope. Light comes from the northwest. Flat areas give zero.
      const dx=gain*(.8*(field[r]-field[l])+.1*(field[r+up]-field[l+up]+field[r+down]-field[l+down]));
      const dy=gain*(.8*(field[i+down]-field[i+up])+.1*(field[l+down]-field[l+up]+field[r+down]-field[r+up]));
      shade[i]=122*((.83*dx+.67*dy+.27)/Math.sqrt(1+dx*dx+dy*dy)-.27);
    }
  }
  return {field,shade};
}

function sample(a,i,j,dx,dy,t){
  const upper=a[i]+dx*(a[j]-a[i]);
  return upper+dy*(a[i+t]+dx*(a[j+t]-a[i+t])-upper);
}

async function render(job) {
  const {world,id,width,height,bounds:[cx,cy,sx,sy],w,h,span,x0,y0}=job;
  const {field,shade}=buildField(job);
  const mask=new Uint8ClampedArray(4*width*height);
  const left=new Uint32Array(width),right=new Uint32Array(width),fx=new Float32Array(width);
  for(let x=0;x<width;x++){
    const u=cx+((x+.5)/width-.5)/sx;
    let px=u*span-x0-.5;
    if(w!==span)px=clamp(px,w-1);
    const ix=Math.floor(px);
    left[x]=(ix+w)%w;
    right[x]=(ix+1)%w;
    fx[x]=px-ix;
  }
  for(let y=0;y<height;y++){
    if(y&&y%256===0){
      // Let superseding requests cancel a large resample in progress.
      await new Promise(resolve=>setTimeout(resolve,0));
      if(jobs.get(world)!==job)return;
    }
    const lat=Math.PI*(.5-cy-((y+.5)/height-.5)/sy);
    // Fade beyond 83 degrees instead of stretching Mercator to the poles.
    const fade=clamp((85.05-Math.abs(lat)*180/Math.PI)/2.05);
    const py=clamp(mercator(lat)*span-y0-.5,h-1);
    const iy=Math.floor(py),dy=py-iy,t=iy===h-1?0:w;
    for(let x=0;x<width;x++){
      const i=iy*w+left[x],j=iy*w+right[x],k=4*(y*width+x);
      const elevation=sample(field,i,j,fx[x],dy,t);
      const light=fade*sample(shade,i,j,fx[x],dy,t);
      mask[k]=128+(elevation>0?light:0);
      mask[k+1]=elevation*fade*(255/5000);
      mask[k+2]=-elevation*fade*(255/6000);
      mask[k+3]=128+(elevation<0?light:0);
    }
  }
  jobs.delete(world);
  self.postMessage({id,world,width,height,mask},[mask.buffer]);
}

self.onmessage=({data})=>{
  const {id,world,cancel}=data;
  jobs.delete(world);
  if(!cancel){
    try {jobs.set(world,{...data,...plan(data)});}
    catch {self.postMessage({id,world,error:true});}
  }
  pump();
};
