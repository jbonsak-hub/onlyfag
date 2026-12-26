// Run without a network connection. A periodic height field exercises both
// sides of the date line and both sides of sea level.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

test('Height textures wrap the date line, cache tiles and cancel stale views',async()=>{
  const messages=[],calls=[];
  let running=0,high=0,errors=false;
  const world={world:true,width:2048,height:1024,bounds:[.5,.5,1,1]};
  const detail={world:false,width:1536,height:768,bounds:[1,.32,128,256]};
  class Canvas{
    getContext(){return this;}
    drawImage(bitmap){this.bitmap=bitmap;}
    getImageData(){
      const {z,x,y}=this.bitmap;
      const n=256*2**z;
      const data=new Uint8ClampedArray(4*256*256);
      for(let j=0;j<256;j++)for(let i=0;i<256;i++){
        const k=4*(j*256+i);
        const u=(i+256*x+.5)/n, v=(j+256*y+.5)/n;
        const h=Math.round(4500*Math.sin(2*Math.PI*u)*Math.cos(2*Math.PI*v)+200*Math.sin(2*Math.PI*40*u)+32768);
        data[k]=h>>8;data[k+1]=h&255;data[k+3]=255;
      }
      return {data};
    }
  }
  const self={postMessage(message){messages.push(message)}};
  const ctx={
   self,console,setTimeout,clearTimeout,AbortController,OffscreenCanvas:Canvas,createImageBitmap:async a=>a,
   async fetch(url,opt){
     assert.equal(opt.referrerPolicy,'no-referrer');
     const [,z,x,y]=url.match(/terrarium\/(\d+)\/(\d+)\/(\d+)\.png$/).map(Number);
     assert(x>=0&&x<2**z&&y>=0&&y<2**z);
     calls.push({z,x,y});
     high=Math.max(++running,high);
     await new Promise(resolve=>{const timer=setTimeout(resolve,3);opt.signal.addEventListener('abort',()=>{clearTimeout(timer);resolve();})});
     running--;
     opt.signal.throwIfAborted();
     return {ok:!errors,blob:async()=>({width:256,height:256,z,x,y,close(){}})};
   }
  };
  runInNewContext(readFileSync(new URL('../assets/geography/physical-globe/height-worker.js',import.meta.url),'utf8'),ctx);
  const wait=async index=>{
   for(let i=0;i<1000;i++){
     if(messages.length>=index)return messages[index-1];
     await new Promise(r=>setTimeout(r,10));
   }
   throw Error('timeout');
  };
   self.onmessage({data:{id:1,...world}});
   const {mask,width,height}=await wait(1);
   const pix=(x,y)=>Array.from(mask.slice(4*(y*width+x),4*(y*width+x+1)));
   assert.equal(calls.length,16);assert.equal(high,4);
   assert.deepEqual(pix(5,0),[128,0,0,128]);assert.deepEqual(pix(42,height-1),[128,0,0,128]);
   assert(Math.abs(pix(0,512)[0]-pix(2047,512)[0])<5);
   assert(Math.abs(pix(512,512)[2]-191)<3);assert(Math.abs(pix(1536,512)[1]-230)<3);
   assert.equal(pix(512,512)[1],0);
   self.onmessage({data:{id:2,...detail}});
   const target=await wait(2);
   assert(target.mask&&target.mask.length===4*detail.width*detail.height);
   assert(calls.length<=36);
   const count=calls.length;
   self.onmessage({data:{id:3,...detail}});
   assert.deepEqual((await wait(3)).mask,target.mask);
   assert.equal(count,calls.length);
   self.onmessage({data:{id:4,...detail,bounds:[.5,.5,32,48]}});
   self.onmessage({data:{id:5,world:false,cancel:true}});
   self.onmessage({data:{id:6,...detail}});
   assert.equal((await wait(4)).id,6);
   errors=true;
   self.onmessage({data:{id:7,...detail,bounds:[.2,.55,16,32]}});
   assert.equal((await wait(5)).error,true);
   errors=false;
   self.onmessage({data:{id:8,...world}});
   self.onmessage({data:{id:9,...detail,bounds:[.75,.55,64,128]}});
   await wait(7);
   assert.equal(messages.filter(m=>m.error).length,1);
});
