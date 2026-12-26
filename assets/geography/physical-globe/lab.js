// Experimental satellite view. The quiz and navigation stay in welcome.js.
// Keep one complete equirectangular image behind the close-up mosaic.
import {source} from './satellite.js?v=g34-6533affc';

async function atlas(z){
  const rows=2**z, cols=rows*2;
  const image=document.createElement('canvas');
  image.width=cols*256;image.height=rows*256;
  const ctx=image.getContext('2d',{alpha:false});
  let cursor=0;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  async function load(){
    while(cursor<cols*rows){
      const i=cursor++, x=i%cols,y=Math.floor(i/cols);
      const res=await fetch(source+z+'/'+y+'/'+x+'.jpg',{mode:'cors',signal:controller.signal,
        credentials:'omit',referrerPolicy:'no-referrer'});
      if(!res.ok)throw Error('Satellittbildet er utilgjengelig');
      const bitmap=await createImageBitmap(await res.blob());
      ctx.drawImage(bitmap,x*256,y*256);
      bitmap.close();
    }
  }
  try {await Promise.all(Array.from({length:4},load));return image;}
  finally{controller.abort();clearTimeout(timeout);}
}

// The height worker encodes directional light on land and at sea in R/A,
// height in G and depth in B. Data textures must never be premultiplied.
const uniforms=`uniform sampler2D worldMask,localMask;
  uniform float style,amount,hasWorld,hasLocal;`;
function shader(sample){
  return `${sample}
    vec2 delta=uv-bounds.xy;
    delta.x-=floor(delta.x+.5);
    vec2 st=delta*bounds.zw+.5;
    float edge=max(abs(st.x-.5),abs(st.y-.5));
    float fine=showSatellite*(1.-smoothstep(.483,.501,edge));
    if(fine>0.)land=mix(land,texture2D(satellite,st).rgb,fine);
    vec3 c=land*(1.73-.73*land);
    if(style>0.){
      vec4 m=vec4(.50196,0.,0.,.50196);
      if(hasWorld>0. && (fine<1. || hasLocal<.5))m=texture2D(worldMask,vec2(fract(uv.x),uv.y));
      if(fine>0.&&hasLocal>0.)m=mix(m,texture2D(localMask,st),fine);
      float polar=smoothstep(.028,.083,min(uv.y,1.-uv.y));
      float h=m.g, depth=m.b;
      float shade=(m.r*255.-128.)/128.;
      if(style==2.){
        // Vary the hue without masking rivers, forests or settlements.
        vec3 tint=mix(vec3(.38,.65,.34),vec3(.95,.76,.39),min(1.,h*4.));
        tint=mix(tint,vec3(.86,.45,.26),clamp((h-.25)*2.5,0.,1.));
        tint=mix(tint,vec3(.96,.91,.85),clamp((h-.65)/.35,0.,1.));
        c=mix(c,tint,.56*amount*min(1.,h*90.));
      }
      if(style==3.){
        vec3 sea=mix(vec3(.23,.76,.81),vec3(.045,.35,.59),min(1.,depth*3.));
        sea=mix(sea,vec3(.014,.085,.23),clamp(1.5*depth-.5,0.,1.));
        c=mix(c,sea,.82*amount*polar*min(1.,depth*55.));
        shade+=(m.a*255.-128.)/128.;
      }
      // Leave room at both ends of the tone curve for snow and deep ravines.
      c+=amount*shade*(shade<0. ? .54*c : .43*(1.-c));
    }
    gl_FragColor=vec4(c*gain,coverage);`;
}

// Canvas fallback uses the same palette. Sample the aligned mask without
// allocating temporary arrays for individual pixels during pointer movement.
function colorize(rgba,style,amount,world,local){
  if(!style||(!world&&!local))return null;
  return (k,u,v,x,y)=>{
    const fine=x!==undefined&&local;
    const data=fine||world;
    if(!data)return;
    const {width,height,mask}=data;
    const j=4*(Math.floor((fine?y:v)*height)*width+Math.floor((fine?x:u)*width));
    let shade=(mask[j]-128)/128;
    const h=mask[j+1]/255,depth=mask[j+2]/255;
    let r=0,g=0,b=0,a=0;
    if(style===2&&h){
      const t=Math.min(1,h*4),s=Math.min(1,Math.max(0,(h-.25)*2.5)),q=Math.max(0,(h-.65)/.35);
      r=((.38+.57*t)*(1-s)+.86*s)*(1-q)+.96*q;
      g=((.65+.11*t)*(1-s)+.45*s)*(1-q)+.91*q;
      b=((.34+.05*t)*(1-s)+.26*s)*(1-q)+.85*q;
      a=.56*amount*Math.min(1,h*90);
    }else if(style===3&&depth){
      const t=Math.min(1,depth*3),s=Math.max(0,1.5*depth-.5);
      r=(.23-.185*t)*(1-s)+.014*s;
      g=(.76-.41*t)*(1-s)+.085*s;
      b=(.81-.22*t)*(1-s)+.23*s;
      const tPolar=Math.max(0,Math.min(1,(Math.min(v,1-v)-.028)/.055));
      a=.82*amount*Math.min(1,depth*55)*tPolar*tPolar*(3-2*tPolar);
      shade+=(mask[j+3]-128)/128;
    }
    const f=1+amount*shade*(shade<0 ? .54 : -.43),l=Math.max(0,amount*shade)*109.65;
    rgba[k]=(rgba[k]*(1-a)+255*a*r)*f+l;
    rgba[k+1]=(rgba[k+1]*(1-a)+255*a*g)*f+l;
    rgba[k+2]=(rgba[k+2]*(1-a)+255*a*b)*f+l;
  };
}

export function createLab(home,redraw){
  const find=selector=>home.querySelector(selector);
  const buttons=home.querySelectorAll('[data-style]');
  const strength=find('#power'), info=find('#blend'), status=find('[role=status]');
  const world={id:0,world:true,bounds:[.5,.5,1,1],width:2048,height:1024};
  let local, owner, seq=0, worker, style=0, amount=+strength.value/100;
  let detail='',close=false,wait,ready=false,unavailable=false;
  function report(){
    clearTimeout(wait);
    if(!ready)return;
    const current=close&&local?local:world;
    const failure=style&&(unavailable||current.error);
    status.textContent='';
    if(failure)status.textContent='Detaljerte høydedata mangler her';
    else if(detail==='loading'||(style&&!current.mask)){
      wait=setTimeout(()=>{status.textContent=detail==='loading'?'Henter satellittbilde …':'Henter høyder …';},600);
    }else if(detail==='fallback')status.textContent='Viser oversiktsbildet';
  }
  function request(job){
    if(!job||job.mask||job.pending||unavailable||!style)return;
    try{
      if(!worker){
        worker=new Worker(new URL('height-worker.js?v=g34-5f1880d8',import.meta.url),{type:'module'});
        worker.onerror=()=>{unavailable=true;worker.terminate();report();};
        worker.onmessage=({data})=>{
          const target=data.world?world:local;
          if(!target||target.id!==data.id)return;
          target.pending=false;
          target.error=data.error;
          target.mask=data.mask;
          report();redraw();
        };
      }
      job.pending=true;
      job.error=false;
      worker.postMessage(job);
    }catch{unavailable=true;}
  }
  return {
    uniforms,shader,
    async world(){
      const cover=find('#loading');
      try{
        let image;
        try{image=await atlas(1);}catch{image=await atlas(0);}
        ready=true;cover?.remove();report();
        return image;
      }catch(e){
        if(!cover)throw e;
        cover.textContent='Fikk ikke hentet satellittbilder. ';
        const retry=document.createElement('button');
        retry.textContent='Prøv igjen';retry.onclick=()=>location.reload();cover.append(retry);
        throw e;
      }
    },
    improve:()=>atlas(2),
    controls(jump,zoom){
      const selector=find('#places');
      selector.onchange=()=>{
        if(selector.value)jump(...selector.value.split(',').map(Number));
        selector.selectedIndex=0;
      };
      find('#closer').onclick=()=>zoom(1.6);
      find('#further').onclick=()=>zoom(1/1.6);
      for(const button of buttons)button.onclick=()=>{
        style=+button.dataset.style;
        for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
        info.hidden=!style;
        find('#legend').textContent=button.title;
        if(style){
          if(close)request(local);
          request(world);
        }
        report();redraw();
      };
      strength.oninput=()=>{amount=+strength.value/100;redraw();};
    },
    hasSheet(renderer,ratio,w,h){
      if(owner!==renderer)return false;
      // While panning we can still show the overlapping part of the last
      // mosaic. Don't leave a tiny rectangle behind when zooming way out.
      const span=Math.PI*ratio*Math.min(w,h);
      return span/local.bounds[3]>h*.50 && 2*span/local.bounds[2]>w*.50;
    },
    detailStatus(state){
      detail=state;
      close=!!state;
      if(!state&&local?.pending){
        worker.postMessage({world:false,cancel:true});
        local.pending=false;
      }
      if(state==='ready'&&local&&!local.error)request(local);
      report();
    },
    sheet(renderer,{width,height},bounds){
      owner=renderer;
      local={world:false,id:++seq,width,height,bounds};
      request(local);
    },
    gpu(gl,program,textureUnit){
      textureUnit('worldMask',4,gl.LINEAR);
      textureUnit('localMask',5,gl.LINEAR);
      const loc=name=>gl.getUniformLocation(program,name);
      const mode=loc('style'),strength=loc('amount'),global=loc('hasWorld'),detail=loc('hasLocal');
      let base=-1,last=-1;
      function upload(slot,{width,height,mask,id}){
        gl.activeTexture(gl.TEXTURE0+slot);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(mask.buffer));
        gl.activeTexture(gl.TEXTURE0);
        return id;
      }
      return photo=>{
        if(world.mask&&base!==world.id)base=upload(4,world);
        if(photo&&local.mask&&last!==local.id)last=upload(5,local);
        gl.uniform1f(global,base>=0?1:0);
        gl.uniform1f(detail,photo&&last===local.id?1:0);
        gl.uniform1f(mode,style);gl.uniform1f(strength,amount);
      };
    },
    software:(photo,data)=>colorize(data,style,amount,world.mask&&world,photo&&local.mask&&local)
  };
}
