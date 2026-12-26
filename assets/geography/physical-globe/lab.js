// Experimental satellite view. The quiz and navigation stay in welcome.js.
// Keep one complete equirectangular image behind the close-up mosaic.
import {source} from './satellite.js?v=g36-36cc7968';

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

// The first four controls mix shading, elevation, depth and seabed.
// The last two affect only land. At 100% saturation the palette is unchanged.
const uniforms=`uniform sampler2D worldMask,localMask,ocean;
  uniform vec4 effects;
  uniform vec2 landStyle;
  uniform float hasWorld,hasLocal,hasOcean;

  float structure(sampler2D map,vec2 uv,vec3 centre,vec2 stepUV){
    // Subtract the neighbourhood average, keeping the actual slope detail
    // without replacing the satellite colours. Tiles have a two-pixel apron.
    vec3 neighbours=texture2D(map,uv+stepUV).rgb+texture2D(map,uv-stepUV).rgb
      +texture2D(map,uv+vec2(stepUV.x,-stepUV.y)).rgb
      +texture2D(map,uv+vec2(-stepUV.x,stepUV.y)).rgb;
    return dot(centre-.25*neighbours,vec3(.28,.60,.12));
  }
  float rock(vec2 uv,vec3 bed,bool tiled){
    if(!tiled)return structure(ocean,uv,bed,vec2(1.75/4096.,1.75/2048.));
    vec2 grid=vec2(24.,12.);
    vec2 tile=vec2(fract(uv.x),clamp(uv.y,0.,.999999))*grid;
    vec2 cell=floor(texture2D(pages,(floor(tile)+.5)/grid).rg*255.+.5);
    vec2 pos=(cell+(fract(tile)*900.+2.)/904.)/4.;
    return structure(tiles,pos,bed,vec2(1.75/3616.));
  }`;
function shader(sample){
  return `${sample}
    vec2 delta=uv-bounds.xy;
    delta.x-=floor(delta.x+.5);
    vec2 st=delta*bounds.zw+.5;
    float edge=max(abs(st.x-.5),abs(st.y-.5));
    float fine=showSatellite*(1.-smoothstep(.483,.501,edge));
    if(fine>0.)land=mix(land,texture2D(satellite,st).rgb,fine);
    vec3 c=land*(1.73-.73*land);
    vec3 bed=vec3(0.);
    bool tiled=false;
    float water=0.,lake=0.;
    if(hasOcean>0.){
      if(detail>.5)tiled=terrainDetail(uv,ocean,bed);
      if(!tiled)bed=texture2D(ocean,uv,-.65).rgb;
      // A dark inland lake can have a positive surface elevation AND
      // negative bottom heights on adjoining DEM patches. Neither is land.
      float blue=clamp((bed.b-bed.r-.07)*9.,0.,1.)*clamp((bed.b-bed.g+.006)*16.,0.,1.);
      float dark=1.-smoothstep(.085,.17,max(max(land.r,land.g),land.b));
      water=blue*max(dark,clamp((land.b-land.r)*15.,0.,1.));
      lake=water*dark;
    }
    vec4 m=vec4(.50196,0.,0.,.50196);
    if(any(greaterThan(effects.xyz,vec3(0.)))){
      if(hasWorld>0. && (fine<1. || hasLocal<.5))m=texture2D(worldMask,vec2(fract(uv.x),uv.y));
      if(fine>0.&&hasLocal>0.)m=mix(m,texture2D(localMask,st),fine);
      float polar=smoothstep(.028,.083,min(uv.y,1.-uv.y));
      float h=m.g, depth=m.b;
      float shade=effects.x*(m.r*255.-128.)/128.*(1.-water);
      if(effects.y>0.){
        vec3 tint=mix(vec3(.38,.65,.34),vec3(.95,.76,.39),min(1.,h*4.));
        tint=mix(tint,vec3(.86,.45,.26),clamp((h-.25)*2.5,0.,1.));
        tint=mix(tint,vec3(.96,.91,.85),clamp((h-.65)/.35,0.,1.));
        c=mix(c,tint,.56*effects.y*min(1.,h*90.)*(1.-water));
      }
      if(effects.z>0.){
        vec3 sea=mix(vec3(.23,.76,.81),vec3(.045,.35,.59),min(1.,depth*3.));
        sea=mix(sea,vec3(.014,.085,.23),clamp(1.5*depth-.5,0.,1.));
        c=mix(c,sea,min(1.,.82*effects.z)*polar*min(1.,depth*55.)*(1.-lake));
        shade+=effects.z*(m.a*255.-128.)/128.*(1.-lake);
      }
      c+=shade*(shade<0. ? .54*c : .43*(1.-c));
    }
    if(landStyle.x!=1. || landStyle.y>0.){
      // Boost the distinction between forest, grassland and dry soil from
      // the photograph itself. Preserve brightness and the ocean palette.
      float dry=(1.-water)*(1.-clamp((land.b-land.r)*14.,0.,1.));
      float luma=dot(c,vec3(.2126,.7152,.0722));
      float sat=landStyle.x-1.;
      vec3 extra=max(0.,sat)*.44*(land-vec3(dot(land,vec3(.2126,.7152,.0722))));
      c+=dry*((c-luma)*sat+extra);
      if(landStyle.y>0. && dry>0. && hasOcean>0.){
        float contrast=rock(uv,bed,tiled);
        float amount=landStyle.y*dry*clamp((bed.r-bed.b+.045)*18.,0.,1.);
        // Near the ground these atlas pixels span many screen pixels.
        // Ease off so the high-resolution imagery can show through.
        amount*=1.-.65*smoothstep(2100.,9500.,radius);
        float change=clamp(1.42*contrast,-.245,.245)*amount;
        c+=change*min(vec3(1.),(change<0. ? c : 1.-c)*3.);
      }
    }
    if(effects.w>0. && water>0.){
      // Retain the shaded structures even when the user turns up depth tint.
      float contrast=(bed.g-.39)*(.15+1.15*max(0.,effects.w-1.));
      bed+=vec3(.8,1.,.94)*contrast;
      float weight=min(1.,effects.w)*(1.-.26*min(1.,effects.z));
      c=mix(c,bed,water*weight);
    }
    gl_FragColor=vec4(c*gain,coverage);`;
}

const unit=x=>Math.min(1,Math.max(0,x));
// Canvas fallback uses the same palette and the same georeferenced detail tiles.
function luminance(rgb,i){
  return .28*rgb[i]+.60*rgb[i+1]+.12*rgb[i+2];
}
function colorize(rgba,[shadow,tint,sea,relief,saturation,structure],world,local,ocean,tiles,radius){
  const near=unit((radius-2100)/7400);
  structure*=1-.65*near*near*(3-2*near);
  const sat=saturation-1,boost=Math.max(0,sat)*.28;
  if(!shadow&&!tint&&!sea&&!relief&&!sat&&!structure)return null;
  return (k,u,v,x,y)=>{
    const fine=x!==undefined&&local, data=fine||world;
    const red=rgba[k],green=rgba[k+1],blue=rgba[k+2];
    let wet=0,lake=0,rgb,j,stride;
    if(ocean){
      const tx=Math.floor(u*24),ty=Math.floor(v*12),tile=tiles?.[ty*24+tx];
      rgb=tile||ocean.data;
      stride=4*(tile?904:ocean.width);
      j=tile ? 4*((Math.floor(v*10800)-ty*900+2)*904+Math.floor(u*21600)-tx*900+2)
             : 4*(Math.floor(v*ocean.height)*ocean.width+Math.floor(u*ocean.width));
      const water=unit((rgb[j+2]-rgb[j]-17.85)*9/255)*unit((rgb[j+2]-rgb[j+1]+1.53)*16/255);
      const t=unit((70-Math.max(red,green,blue))/34),dark=t*t*(3-2*t);
      wet=water*Math.max(dark,unit((blue-red)/24));
      lake=wet*dark;
    }
    if(data&&(shadow||tint||sea)){
      const {width,height,mask}=data;
      const j=4*(Math.floor((fine?y:v)*height)*width+Math.floor((fine?x:u)*width));
      let shade=shadow*(mask[j]-128)/128*(1-wet);
      const h=mask[j+1]/255,depth=mask[j+2]/255;
      let r=0,g=0,b=0,a=0;
      if(tint&&h){
        const t=Math.min(1,h*4),s=unit((h-.25)*2.5),q=Math.max(0,(h-.65)/.35);
        r=((.38+.57*t)*(1-s)+.86*s)*(1-q)+.96*q;
        g=((.65+.11*t)*(1-s)+.45*s)*(1-q)+.91*q;
        b=((.34+.05*t)*(1-s)+.26*s)*(1-q)+.85*q;
        a=.56*tint*Math.min(1,h*90)*(1-wet);
      }else if(sea&&depth){
        const t=Math.min(1,depth*3),s=Math.max(0,1.5*depth-.5);
        r=(.23-.185*t)*(1-s)+.014*s;
        g=(.76-.41*t)*(1-s)+.085*s;
        b=(.81-.22*t)*(1-s)+.23*s;
        const pole=unit((Math.min(v,1-v)-.028)/.055);
        a=Math.min(1,.82*sea)*Math.min(1,depth*55)*pole*pole*(3-2*pole)*(1-lake);
        shade+=sea*(mask[j+3]-128)/128*(1-lake);
      }
      const f=1+shade*(shade<0 ? .54 : -.43),l=Math.max(0,shade)*109.65;
      rgba[k]=(rgba[k]*(1-a)+255*a*r)*f+l;
      rgba[k+1]=(rgba[k+1]*(1-a)+255*a*g)*f+l;
      rgba[k+2]=(rgba[k+2]*(1-a)+255*a*b)*f+l;
    }
    if(sat||structure){
      const dry=(1-wet)*(1-unit((blue-red)/26));
      if(dry>0){
        const luma=.2126*rgba[k]+.7152*rgba[k+1]+.0722*rgba[k+2];
        const source=.2126*red+.7152*green+.0722*blue;
        let light=0;
        // Stay within the atlas (or the two extra pixels on every tile).
        if(structure&&rgb&&j>=2*stride+8&&j<rgb.length-2*stride-8&&j%stride>=8&&j%stride<stride-8){
          const a=j-2*stride,b=j+2*stride;
          const blur=.25*(luminance(rgb,a-8)+luminance(rgb,a+8)+luminance(rgb,b-8)+luminance(rgb,b+8));
          const d=Math.min(62,Math.max(-62,1.42*(luminance(rgb,j)-blur)));
          light=d*structure*unit((rgb[j]-rgb[j+2]+11.475)*18/255)*unit((d<0?luma:255-luma)/85);
        }
        rgba[k]+=dry*(sat*(rgba[k]-luma)+boost*(red-source)+light);
        rgba[k+1]+=dry*(sat*(rgba[k+1]-luma)+boost*(green-source)+light);
        rgba[k+2]+=dry*(sat*(rgba[k+2]-luma)+boost*(blue-source)+light);
      }
    }
    if(!relief||!wet)return;
    const a=wet*Math.min(1,relief)*(1-.26*Math.min(1,sea));
    const extra=(rgb[j+1]-99.45)*(.15+1.15*Math.max(0,relief-1));
    rgba[k]+=(rgb[j]+.8*extra-rgba[k])*a;
    rgba[k+1]+=(rgb[j+1]+extra-rgba[k+1])*a;
    rgba[k+2]+=(rgb[j+2]+.94*extra-rgba[k+2])*a;
  };
}

export function createLab(home,redraw){
  const find=selector=>home.querySelector(selector);
  const buttons=home.querySelectorAll('[data-style]');
  const strength=find('#power'), info=find('#blend'), status=find('.tools [role=status]');
  const world={id:0,world:true,bounds:[.5,.5,1,1],width:2048,height:1024};
  const combined=find('#combined'), knobs=[...combined.querySelectorAll('input')];
  const effects=new Float32Array([0,0,0,0,1,0]);
  const layers=effects.subarray(0,4), landStyle=effects.subarray(4);
  const levels=[0,100,100,100,110];
  let local, upcoming, previous, owner, seq=0, worker, style=0;
  let ocean, oceanPixels, oceanLoading=false, oceanError=false;
  const needsHeight=()=>effects[0]>0 || effects[1]>0 || effects[2]>0;
  const needsRelief=()=>effects[3]>0 || effects[5]>0;
  // Keep the displayed frame and its heights paired during panning.
  // Reuse the previous mask on a quick zoom in/out, at most 12 MiB.
  function prepare({key,width,height,bounds}){
    if(upcoming?.key===key)return;
    if(local?.pending){worker.postMessage({world:false,cancel:true});local.pending=false;}
    cancelUpcoming();
    upcoming=previous?.key===key ? previous : {id:++seq,key,width,height,bounds,world:false};
    previous=null;
    request(upcoming);
  }
  function cancelUpcoming(){
    if(upcoming?.pending)worker.postMessage({world:false,cancel:true});
    clearTimeout(upcoming?.timer);
    upcoming=null;
  }
  function waitForMask(plan,resume){
    if(!needsHeight()||unavailable||!upcoming?.pending||upcoming.key!==plan.key)return false;
    const job=upcoming;
    // Never let a slow or unavailable height service block the photos.
    job.deadline??=performance.now()+140;
    const left=job.deadline-performance.now();
    if(left<=0)return false;
    job.resume=resume;
    clearTimeout(job.timer);
    job.timer=setTimeout(resume,Math.ceil(left));
    return true;
  }
  function requestOcean(){
    if(ocean||oceanLoading||(!needsRelief()&&!needsHeight()))return;
    oceanLoading=true;oceanError=false;
    const image=new Image();
    image.src=new URL('earth-relief.webp?v=20261201-2',import.meta.url).href;
    image.decode().then(()=>{ocean=image;},()=>{oceanError=true;})
      .finally(()=>{oceanLoading=false;report();redraw();});
  }
  function update(){
    const a=+strength.value/100;
    if(style===5){
      knobs.forEach((input,i)=>{
        effects[i]=+input.value/100;
        input.previousElementSibling.textContent=input.value+' %';
        input.setAttribute('aria-valuetext',input.value+' prosent');
      });
    }else{
      levels[style]=+strength.value;
      effects.set([style>=1&&style<=3 ? a:0, style===2 ? a:0, style===3 ? a:0, style===4 ? a:0,1,0]);
    }
    requestOcean();
    if(close)request(upcoming||local);
    request(world);
    report();
    redraw();
  }
  let detail='',close=false,wait,ready=false,unavailable=false;
  function report(){
    clearTimeout(wait);
    if(!ready)return;
    const current=close&&local?local:world;
    const failure=needsHeight()&&(unavailable||current.error);
    status.textContent='';
    if(needsRelief()&&oceanError)status.textContent='Kunne ikke hente terrengkartet';
    else if(failure)status.textContent='Detaljerte høydedata mangler her';
    else if(detail==='loading'||(needsHeight()&&!current.mask)||(needsRelief()&&oceanLoading)){
      wait=setTimeout(()=>{status.textContent=detail==='loading'?'Henter satellittbilde …':
        needsRelief()&&oceanLoading?'Henter terreng …':'Henter høyder …';},600);
    }else if(detail==='fallback'&&local){
      status.textContent='Viser oversiktsbildet';
      wait=setTimeout(()=>{status.textContent='';},2200);
    }
  }
  function request(job){
    if(!job||job.mask||job.pending||unavailable||!needsHeight())return;
    try{
      if(!worker){
        worker=new Worker(new URL('height-worker.js?v=g34-5f1880d8',import.meta.url),{type:'module'});
        worker.onerror=()=>{unavailable=true;worker.terminate();report();};
        worker.onmessage=({data})=>{
          const target=data.world?world:upcoming||local;
          if(!target||target.id!==data.id)return;
          target.pending=false;
          target.error=data.error;
          target.mask=data.mask;
          if(target===upcoming){
            clearTimeout(target.timer);
            target.resume?.();
          }else{report();redraw();}
        };
      }
      job.pending=true;
      job.error=false;
      const {id,width,height,bounds}=job;
      worker.postMessage({id,world:job.world,width,height,bounds});
    }catch{unavailable=true;}
  }
  return {
    uniforms,shader,prepare,waitForMask,
    photoSource:'satellite.js?v=g36-36cc7968',
    get seafloor(){return needsRelief();},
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
        info.hidden=!style||style===5;
        combined.hidden=style!==5;
        strength.value=levels[style]??100;
        update();
        find('#legend').textContent=button.title;
      };
      strength.oninput=combined.oninput=update;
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
      if(state!=='loading')cancelUpcoming();
      if(!state&&local?.pending){
        worker.postMessage({world:false,cancel:true});
        local.pending=false;
      }
      if(state==='ready'&&local&&!local.error)request(local);
      report();
    },
    sheet(renderer,{width,height},bounds){
      owner=renderer;
      previous=local?.mask ? local : null;
      local=upcoming||{world:false,id:++seq,width,height,bounds};
      clearTimeout(local.timer);
      local.resume=null;
      upcoming=null;
      if(!local.error)request(local);
    },
    gpu(gl,program,textureUnit){
      textureUnit('worldMask',4,gl.LINEAR);
      textureUnit('localMask',5,gl.LINEAR);
      textureUnit('ocean',6,gl.LINEAR);
      const loc=name=>gl.getUniformLocation(program,name);
      const mix=loc('effects'),accent=loc('landStyle'),bed=loc('hasOcean'),global=loc('hasWorld'),detail=loc('hasLocal');
      let hasOcean=false;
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
        if(!hasOcean && ocean && (needsHeight()||needsRelief())){
          gl.activeTexture(gl.TEXTURE6);
          const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
          let src=ocean;
          if(ocean.width>max){
            src=document.createElement('canvas');
            src.width=max;src.height=max/2;
            src.getContext('2d').drawImage(ocean,0,0,max,max/2);
          }
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.activeTexture(gl.TEXTURE0);
          hasOcean=true;
        }
        gl.uniform1f(bed,hasOcean&&(needsRelief()||needsHeight())?1:0);
        gl.uniform4fv(mix,layers);
        gl.uniform2fv(accent,landStyle);
      };
    },
    software(photo,data,tiles,radius){
      if(!style)return null;
      if((needsHeight()||needsRelief())&&ocean&&!oceanPixels){
        const c=document.createElement('canvas');
        c.width=ocean.width;c.height=ocean.height;
        const ctx=c.getContext('2d',{willReadFrequently:true});
        ctx.drawImage(ocean,0,0);
        oceanPixels=ctx.getImageData(0,0,c.width,c.height);
        c.width=c.height=1;
      }
      return colorize(data,effects,world.mask&&world,photo&&local.mask&&local,oceanPixels,tiles,radius);
    }
  };
}
