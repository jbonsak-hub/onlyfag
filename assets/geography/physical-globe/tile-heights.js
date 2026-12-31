// Terrain for close-ups: Mapzen Terrain Tiles, Terrarium RGB in Web Mercator.
// https://github.com/tilezen/joerd/blob/master/docs/attribution.md
// Returns two bytes per pixel, shade and height, coded like tiles/*.webp.
const source='https://elevation-tiles-prod.s3.amazonaws.com/terrarium/';
const size=256, tau=2*Math.PI;
const pending=new Map();
let context;

// Second-order differences also at the edges, so neighbouring tiles agree.
function slope(a,i,step,first,last){
  return first ? -3*a[i]+4*a[i+step]-a[i+2*step] : last ? 3*a[i]-4*a[i-step]+a[i-2*step] : a[i+step]-a[i-step];
}

export function relief(rgb,z,y0){
  const field=new Float32Array(size*size),out=new Uint8Array(2*size*size);
  for(let i=0,j=0;i<field.length;i++,j+=4){
    const metres=rgb[j]*256+rgb[j+1]+rgb[j+2]/256-32768;
    field[i]=metres< -12000||metres>9000?0:metres;
  }
  const span=size*2**z;
  for(let y=0,i=0;y<size;y++){
    // Same exaggeration as the local tiles, from the true size of a pixel here.
    const angle=((y0*size+y+.5)/span-.5)*tau;
    const metres=40075017/span/Math.cosh(angle);
    const gain=Math.min(38,Math.max(1.7,Math.pow(metres,.33)))/(2*metres);
    const lat=Math.abs(Math.atan(Math.sinh(angle)))*360/tau;
    const fade=Math.max(0,Math.min(1,(85.05-lat)/2.05));
    for(let x=0;x<size;x++,i++){
      const dx=gain*slope(field,i,1,x===0,x===size-1);
      const dy=gain*slope(field,i,size,y===0,y===size-1);
      const light=122*((.83*dx+.67*dy+.27)/Math.sqrt(1+dx*dx+dy*dy)-.27);
      const h=field[i];
      out[2*i]=Math.max(0,Math.min(255,128.5+light*fade));
      out[2*i+1]=128.5+127*Math.sign(h)*Math.sqrt(Math.min(1,h>0?h/5000:-h/6000));
    }
  }
  return out;
}

// Metres, true slope towards east and south, and shade. For the terrain view.
export function ground(rgb,z,y0){
  const shade=relief(rgb,z,y0),out=new Float32Array(4*size*size),field=new Float32Array(size*size),span=size*2**z;
  for(let i=0,j=0;i<field.length;i++,j+=4){const m=rgb[j]*256+rgb[j+1]+rgb[j+2]/256-32768;field[i]=m< -12000||m>9000?0:m;}
  const heights=[];let sum=0,n=0;
  for(let y=0,i=0;y<size;y++){
    const k=.5*Math.cosh(((y0*size+y+.5)/span-.5)*tau)*span/40075017;
    for(let x=0;x<size;x++,i++){
      const dx=k*slope(field,i,1,x===0,x===size-1),dy=k*slope(field,i,size,y===0,y===size-1),h=field[i];
      out[4*i]=h;out[4*i+1]=dx;out[4*i+2]=dy;out[4*i+3]=shade[2*i]/255;
      if((x&7)===3&&(y&7)===3&&h>0){heights.push(h);sum+=dx*dx+dy*dy;n++;}
    }
  }
  heights.sort((a,b)=>a-b);
  const at=q=>heights.length?heights[Math.floor(q*(heights.length-1))]:0;
  return {pixels:out,stat:[at(.03),n>40?at(.985):0,n>40?Math.sqrt(sum/n):0]};
}

self.onmessage=async({data})=>{
  const {id,z,x,y,cancel,detail}=data;
  if(cancel){pending.get(id)?.abort();return;}
  const controller=new AbortController();
  pending.set(id,controller);
  const timer=setTimeout(()=>controller.abort(),12000);
  let bitmap;
  try{
    const response=await fetch(source+z+'/'+x+'/'+y+'.png',{mode:'cors',credentials:'omit',
      referrerPolicy:'no-referrer',signal:controller.signal});
    if(!response.ok)throw Error('Høydedata mangler');
    bitmap=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
    context??=new OffscreenCanvas(size,size).getContext('2d',{willReadFrequently:true});
    context.drawImage(bitmap,0,0);
    const image=context.getImageData(0,0,size,size).data,{pixels,stat}=detail?ground(image,z,y):{pixels:relief(image,z,y)};
    if(!controller.signal.aborted)self.postMessage({id,pixels,stat},[pixels.buffer]);
  }catch{
    if(!controller.signal.aborted||pending.has(id))self.postMessage({id,error:true});
  }finally{
    clearTimeout(timer);pending.delete(id);bitmap?.close();
  }
};
