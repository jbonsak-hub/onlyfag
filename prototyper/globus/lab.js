// Shared renderer for the public geography globe and the authenticated JB editor.
import {favourite,followSettings,editSettings} from '../../assets/geography/physical-globe/settings.js?v=g39-5450ce57';
// Keep one complete equirectangular image behind the close-up mosaic.
import {source} from '../../assets/geography/physical-globe/satellite.js?v=g36-36cc7968';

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
      const blob=await res.blob();
      if(typeof createImageBitmap==='function'){
        const bitmap=await createImageBitmap(blob);
        ctx.drawImage(bitmap,x*256,y*256);
        bitmap.close();
      }else{
        const tile=new Image();
        tile.src=URL.createObjectURL(blob);
        try{await tile.decode();ctx.drawImage(tile,x*256,y*256);}
        finally{URL.revokeObjectURL(tile.src);}
      }
    }
  }
  try {await Promise.all(Array.from({length:4},load));return image;}
  finally{controller.abort();clearTimeout(timeout);}
}

// Use the physical atlas's existing fine relief once. A second high-pass
// filter here used to turn small variations into black lines during motion.
const uniforms=`uniform sampler2D worldMask,localMask,ocean,inland;
  uniform vec4 effects;
  uniform vec2 landStyle;
  uniform float hasWorld,hasLocal,hasOcean,zoomLevel,terrainOnly;`;
function shader(sample){
  return `${sample}
    vec2 delta=uv-bounds.xy;
    delta.x-=floor(delta.x+.5);
    vec2 st=delta*bounds.zw+.5;
    float edge=max(abs(st.x-.5),abs(st.y-.5));
    float fine=showSatellite*(1.-smoothstep(.46,.501,edge));
    if(fine>0.)land=mix(land,texture2D(satellite,st).rgb,fine);
    vec3 c=land*(1.73-.73*land);
    if(!any(greaterThan(effects,vec4(0.))) && landStyle.y==0. && landStyle.x==1.){
      gl_FragColor=vec4(c*gain,coverage);
      return;
    }
    float overview=1.-smoothstep(4.,20.,zoomLevel);
    float mapped=0.;
    if(zoomLevel<14.)mapped=texture2D(inland,uv).r*(1.-smoothstep(5.,14.,zoomLevel));
    vec3 bed=vec3(0.);
    if(hasOcean>0. && (detail<.5 || !terrainDetail(uv,ocean,bed)))bed=texture2D(ocean,uv,-.32).rgb;
    vec4 m=vec4(128./255.,0.,0.,128./255.);
    if(any(greaterThan(effects.xyz,vec3(0.))) || landStyle.y>0.){
      if(hasWorld>0. && (fine<1. || hasLocal<.5))m=texture2D(worldMask,vec2(fract(uv.x),uv.y));
      if(fine>0.&&hasLocal>0.)m=mix(m,texture2D(localMask,st),fine);
    }
    float water;
    ${composition}
    gl_FragColor=vec4(c*gain,coverage);`;
}
// The six percentages, shared by both renderers so JB controls one look.
// Expects land, bed, c, uv, m (shade, height, depth, seafloor shade), mapped
// lakes and overview, and leaves the finished colour in c.
export const composition=`
    float lake=0.,blue=0.;
    water=0.;
    if(hasOcean>0.){
      blue=clamp((bed.b-bed.r-.07)*9.,0.,1.)*clamp((bed.b-bed.g+.006)*16.,0.,1.);
      float dark=1.-smoothstep(.085,.17,max(max(land.r,land.g),land.b));
      water=blue*max(dark,clamp((land.b-land.r)*15.,0.,1.));
      lake=water*dark;
    }
    // Preserve high-altitude lakes even if a mixed shoreline pixel is
    // brown in the satellite image or the DEM says it is above sea level.
    water=max(water,mapped);
    lake=max(lake,mapped);
    float h=m.g,depth=m.b;
    if(water<1.){
      float sand=smoothstep(.015,.18,c.r-c.b)*(1.-smoothstep(-.045,.045,c.g-c.r));
      float terrain=hasOcean*overview*(1.-blue)*min(.92,landStyle.y*(.89+.33*sand)+.14*effects.y);
      vec3 earth=mix(c,bed,terrain);
      // A modest height tint leaves lowland soil and vegetation visible.
      if(effects.y>0.){
        vec3 tint=mix(vec3(.42,.62,.38),vec3(.82,.70,.52),smoothstep(.02,.34,h));
        tint=mix(tint,vec3(.85,.79,.72),smoothstep(.34,.96,h));
        earth=mix(earth,tint,min(1.,h*90.)*effects.y*(.34-.13*terrain));
      }
      float shade=(effects.x+(1.-overview)*.35*landStyle.y)*(m.r*255.-128.)/128.;
      float slope=1.-.54*terrain;
      float lighting=shade*slope*(.42-.17*overview);
      earth+=lighting*(lighting<0. ? earth : 1.-earth);
      float green=smoothstep(-.02,.085,c.g-c.r)*smoothstep(.01,.11,c.g-c.b);
      float mixStrength=min(1.,landStyle.y*1.8+effects.y);
      float sat=landStyle.x-1.;
      // Extra saturation mainly goes to plants. Avoid amplifying the
      // yellow/orange cast of bare terrain and the reds of rock shadows.
      sat=min(0.,sat)+max(0.,sat)*(.15+.84*green);
      sat-=mixStrength*overview*sand*.19*min(1.,landStyle.x);
      float luma=dot(earth,vec3(.2126,.7152,.0722));
      earth+=(earth-luma)*sat;
      earth+=(1.-smoothstep(.09,.43,luma))*vec3(.045,.067,.055)*mixStrength*overview;
      // White summit detail must be present in the relief or the photo.
      // Elevation alone would turn dry plateaus into snowfields.
      float white=max(min(c.r,min(c.g,c.b)),min(bed.r,min(bed.g,bed.b))*overview);
      float snow=smoothstep(.69,.94,white)*mixStrength;
      earth=mix(earth,max(earth,vec3(white)),snow);
      c=mix(c,earth,1.-water);
    }
    if(effects.z>0.){
      float polar=smoothstep(.028,.083,min(uv.y,1.-uv.y));
      vec3 sea=mix(vec3(.23,.76,.81),vec3(.045,.35,.59),min(1.,depth*3.));
      sea=mix(sea,vec3(.014,.085,.23),clamp(1.5*depth-.5,0.,1.));
      c=mix(c,sea,min(1.,.82*effects.z)*polar*min(1.,depth*55.)*(1.-lake));
      float shade=effects.z*(m.a*255.-128.)/128.*(1.-lake);
      c+=shade*(shade<0. ? .54*c : .43*(1.-c));
    }
    if(effects.w>0. && water>0.){
      float contrast=(bed.g-.39)*(.15+1.15*max(0.,effects.w-1.));
      bed+=vec3(.8,1.,.94)*contrast;
      float weight=min(1.,effects.w)*(1.-.26*min(1.,effects.z));
      c=mix(c,bed,water*weight*hasOcean);
    }
    c=mix(c,vec3(.085,.238,.34),mapped*.95);`;

const unit=x=>Math.min(1,Math.max(0,x));
function smooth(a,b,x){
  const t=unit((x-a)/(b-a));
  return t*t*(3-2*t);
}
function readPixels(image,mono=false){
  const canvas=document.createElement('canvas');
  const width=canvas.width=image.width,height=canvas.height=image.height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,width,height);
  canvas.width=canvas.height=1;
  if(!mono)return pixels;
  const data=new Uint8Array(width*height);
  for(let i=0;i<data.length;i++)data[i]=pixels.data[4*i];
  return {width,height,data};
}
// Canvas receives the brightened photo, so its water thresholds are
// expressed in display colours. The remaining palette follows the shader.
function colorize(rgba,[shadow,tint,sea,relief,saturation,structure],world,local,ocean,tiles,scale,lakes){
  if(!shadow&&!tint&&!sea&&!relief&&saturation===1&&!structure)return null;
  const overview=1-smooth(4,20,scale),showLakes=1-smooth(5,14,scale);
  const mixStrength=unit(structure*1.8+tint);
  const lightingPower=(shadow+(1-overview)*.35*structure)*(.42-.17*overview);
  return (k,u,v,gain,x,y)=>{
    const fine=x!==undefined&&local, data=fine||world;
    let r=rgba[k]/255,g=rgba[k+1]/255,b=rgba[k+2]/255;
    const mapped=lakes&&showLakes ? lakes.data[Math.floor(v*lakes.height)*lakes.width+Math.floor(u*lakes.width)]*showLakes/255:0;
    let water=mapped,lake=mapped,blue=0,br=0,bg=0,bb=0;
    if(ocean){
      const tx=Math.floor(u*24),ty=Math.floor(v*12),tile=tiles?.[ty*24+tx];
      const rgb=tile||ocean.data;
      const j=tile ? 4*((Math.floor(v*10800)-ty*900+2)*904+Math.floor(u*21600)-tx*900+2)
             : 4*(Math.floor(v*ocean.height)*ocean.width+Math.floor(u*ocean.width));
      br=rgb[j]/255;bg=rgb[j+1]/255;bb=rgb[j+2]/255;
      blue=unit((bb-br-.07)*9)*unit((bb-bg+.006)*16);
      const dark=1-smooth(.14,.27,Math.max(r,g,b));
      water=Math.max(water,blue*Math.max(dark,unit((b-r)*10.6)));
      lake=Math.max(lake,water*dark);
    }
    let h=0,depth=0,shade=0,bedShade=0;
    if(data){
      const {width,height,mask}=data;
      const i=4*(Math.floor((fine?y:v)*height)*width+Math.floor((fine?x:u)*width));
      h=mask[i+1]/255;depth=mask[i+2]/255;
      shade=(mask[i]-128)/128;bedShade=(mask[i+3]-128)/128;
    }
    if(water<1){
      const sand=smooth(.015,.18,r-b)*(1-smooth(-.045,.045,g-r));
      const terrain=ocean ? overview*(1-blue)*Math.min(.92,structure*(.89+.33*sand)+.14*tint):0;
      let er=r+(br-r)*terrain,eg=g+(bg-g)*terrain,eb=b+(bb-b)*terrain;
      if(tint&&h){
        const t=smooth(.02,.34,h),s=smooth(.34,.96,h);
        const weight=Math.min(1,h*90)*tint*(.34-.13*terrain);
        er+=((.42+.4*t)*(1-s)+.85*s-er)*weight;
        eg+=((.62+.08*t)*(1-s)+.79*s-eg)*weight;
        eb+=((.38+.14*t)*(1-s)+.72*s-eb)*weight;
      }
      const light=lightingPower*shade*(1-.54*terrain);
      er+=light*(light<0?er:1-er);
      eg+=light*(light<0?eg:1-eg);
      eb+=light*(light<0?eb:1-eb);
      const green=smooth(-.02,.085,g-r)*smooth(.01,.11,g-b);
      const sat=(saturation-1)*(saturation>1 ? .15+.84*green:1)-mixStrength*overview*sand*.19*unit(saturation);
      const luma=.2126*er+.7152*eg+.0722*eb;
      const lift=(1-smooth(.09,.43,luma))*mixStrength*overview;
      er+=(er-luma)*sat+lift*.045;
      eg+=(eg-luma)*sat+lift*.067;
      eb+=(eb-luma)*sat+lift*.055;
      const white=Math.max(Math.min(r,g,b),Math.min(br,bg,bb)*overview);
      const snow=smooth(.69,.94,white)*mixStrength;
      r+=(er+Math.max(0,white-er)*snow-r)*(1-water);
      g+=(eg+Math.max(0,white-eg)*snow-g)*(1-water);
      b+=(eb+Math.max(0,white-eb)*snow-b)*(1-water);
    }
    if(sea&&lake<1){
      const t=unit(depth*3),s=unit(1.5*depth-.5);
      const weight=unit(.82*sea)*smooth(.028,.083,Math.min(v,1-v))*unit(depth*55)*(1-lake);
      r+=((.23-.185*t)*(1-s)+.014*s-r)*weight;
      g+=((.76-.41*t)*(1-s)+.085*s-g)*weight;
      b+=((.81-.22*t)*(1-s)+.23*s-b)*weight;
      const light=sea*bedShade*(1-lake);
      r+=light*(light<0 ? .54*r:.43*(1-r));
      g+=light*(light<0 ? .54*g:.43*(1-g));
      b+=light*(light<0 ? .54*b:.43*(1-b));
    }
    if(relief&&water&&ocean){
      const contrast=(bg-.39)*(.15+1.15*Math.max(0,relief-1));
      const weight=water*unit(relief)*(1-.26*unit(sea));
      r+=(br+.8*contrast-r)*weight;
      g+=(bg+contrast-g)*weight;
      b+=(bb+.94*contrast-b)*weight;
    }
    // Apply planetary light last, exactly as in the WebGL path.
    rgba[k]=255*gain*(r+(.085-r)*mapped*.95);
    rgba[k+1]=255*gain*(g+(.238-g)*mapped*.95);
    rgba[k+2]=255*gain*(b+(.34-b)*mapped*.95);
  };
}

export function createLab(home,redraw){
  const find=selector=>home.querySelector(selector);
  const buttons=home.querySelectorAll('[data-style]');
  const strength=find('#power'), info=find('#blend'), status=find('.tools [role=status]');
  const world={id:0,world:true,bounds:[.5,.5,1,1],width:2048,height:1024};
  const combined=find('#combined'), knobs=combined?[...combined.querySelectorAll('input')]:[];
  const isPublic=home.hasAttribute?.('data-globe-public');
  const editor=home.hasAttribute?.('data-globe-editor');
  let notify,watch;
  const effects=new Float32Array([0,0,0,0,1,0]);
  const layers=effects.subarray(0,4), landStyle=effects.subarray(4);
  let published=favourite;
  function applyPercentages(values){values.forEach((value,i)=>{effects[i]=value/100;});}
  const levels=[0,100,100,100,110];
  let local, upcoming, previous, owner, seq=0, worker, style=0;
  let ocean, oceanPixels, oceanLoading=false, oceanError=false;
  let lakes,lakePixels,lakesStarted=false;
  // Unknown until the page has a drawing context. Fetch nothing before that.
  let streaming;
  const needsHeight=()=>effects[0]>0 || effects[1]>0 || effects[2]>0 || effects[5]>0;
  const terrainOnly=()=>style===7;
  const needsRelief=()=>terrainOnly() || effects[3]>0 || effects[5]>0;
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
    if(!needsRelief()&&!needsHeight())return;
    if(!terrainOnly()&&!lakesStarted){
      lakesStarted=true;
      const mask=new Image();
      mask.src=new URL('../../assets/geography/physical-globe/lake-coverage.png?v=g37-1',import.meta.url).href;
      mask.decode().then(()=>{lakes=mask;redraw();},()=>{lakesStarted=false;});
    }
    if(ocean||oceanLoading)return;
    oceanLoading=true;oceanError=false;
    const image=new Image();
    image.src=new URL('../../assets/geography/physical-globe/earth-relief.webp?v=20261201-2',import.meta.url).href;
    image.decode().then(()=>{ocean=image;},()=>{oceanError=true;})
      .finally(()=>{oceanLoading=false;report();redraw();});
  }
  function update(){
    if(isPublic){
      applyPercentages(published);
    }else if(terrainOnly()){
      effects.set([0,0,0,0,1,0]);
    }else if(style===6){
      applyPercentages(favourite);
    }else if(style===5){
      knobs.forEach((input,i)=>{
        effects[i]=+input.value/100;
        input.previousElementSibling.textContent=input.value+' %';
        input.setAttribute('aria-valuetext',input.value+' prosent');
      });
    }else{
      const a=+strength.value/100;
      levels[style]=+strength.value;
      effects.set([style>=1&&style<=3 ? a:0, style===2 ? a:0, style===3 ? a:0, style===4 ? a:0,1,0]);
    }
    if(streaming===false){
      requestOcean();
      if(close)request(upcoming||local);
      request(world);
    }
    report();
    redraw();
  }
  let detail='',close=false,wait,ready=false,unavailable=false;
  function report(){
    clearTimeout(wait);
    if(streaming)status?.replaceChildren();
    if(!ready||!status||streaming!==false)return;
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
        worker=new Worker(new URL('../../assets/geography/physical-globe/height-worker.js?v=g34-5f1880d8',import.meta.url),{type:'module'});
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
    effects:{layers,landStyle,get terrainOnly(){return terrainOnly();}},
    // true: tiles.js draws and streams its own tiles. false: WebGL 1 or canvas.
    begin(modern){streaming=modern;update();},
    reveal(){if(!ready){ready=true;find('#loading')?.remove();report();}},
    photoSource:'satellite.js?v=g36-36cc7968',
    get seafloor(){return needsRelief();},
    get terrain(){return terrainOnly()&&!!ocean;},
    get terrainPixels(){
      if(!this.terrain)return null;
      return oceanPixels??=readPixels(ocean);
    },
    observe(active){
      if(!isPublic||(!active&&!watch))return;
      if(!watch){
        style=5;
        update();
        watch=followSettings(values=>{
          if(values.some((n,i)=>n!==published[i])){published=values;update();}
        });
      }
      watch(active);
    },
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
    controls(jump,zoom,pauseRotation){
      const selector=find('#places');
      selector.onchange=()=>{
        if(selector.value)jump(...selector.value.split(',').map(Number));
        selector.selectedIndex=0;
      };
      find('#closer').onclick=()=>zoom(1.6);
      find('#further').onclick=()=>zoom(1/1.6);
      for(const button of buttons)button.onclick=()=>{
        // Freeze automatic spin so toggling styles compares the exact same view.
        pauseRotation?.();
        style=+button.dataset.style;
        for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
        info.hidden=!style||style>=5;
        combined.hidden=style!==5;
        strength.value=levels[style]??100;
        update();
        find('#legend').textContent=button.title;
        notify?.();
      };
      strength.oninput=combined.oninput=update;
      if(editor){
        style=5;
        info.hidden=true;
        combined.hidden=false;
        update();
        notify=editSettings(home,knobs,update);
      }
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
      textureUnit('inland',7,gl.LINEAR);
      const loc=name=>gl.getUniformLocation(program,name);
      const mix=loc('effects'),accent=loc('landStyle'),bed=loc('hasOcean'),global=loc('hasWorld'),detail=loc('hasLocal');
      const zoom=loc('zoomLevel'),terrain=loc('terrainOnly'),baseSampler=loc('relief');
      let hasOcean=false,lakesSent=false;
      function fit(image){
        const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
        if(image.width<=max)return image;
        const src=document.createElement('canvas');
        src.width=max;src.height=max/2;
        src.getContext('2d').drawImage(image,0,0,max,max/2);
        return src;
      }
      let base=-1,last=-1;
      function upload(slot,{width,height,mask,id}){
        gl.activeTexture(gl.TEXTURE0+slot);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(mask.buffer));
        gl.activeTexture(gl.TEXTURE0);
        return id;
      }
      return (photo,scale)=>{
        gl.uniform1f(zoom,scale);
        if(!lakesSent&&lakes){
          gl.activeTexture(gl.TEXTURE7);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,gl.LUMINANCE,gl.UNSIGNED_BYTE,fit(lakes));
          gl.activeTexture(gl.TEXTURE0);
          lakesSent=true;
        }
        if(world.mask&&base!==world.id)base=upload(4,world);
        if(photo&&local.mask&&last!==local.id)last=upload(5,local);
        gl.uniform1f(global,base>=0?1:0);
        gl.uniform1f(detail,photo&&last===local.id?1:0);
        if(!hasOcean && ocean && (needsHeight()||needsRelief())){
          gl.activeTexture(gl.TEXTURE6);
          const src=fit(ocean);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.activeTexture(gl.TEXTURE0);
          hasOcean=true;
        }
        // Slot 6 contains the original, unmodified terrain atlas. Reuse it
        // with the home page shader without re-uploading either background.
        const original=terrainOnly()&&hasOcean;
        gl.uniform1i(baseSampler,original?6:0);
        gl.uniform1f(terrain,original?1:0);
        gl.uniform1f(bed,hasOcean&&(needsRelief()||needsHeight())?1:0);
        gl.uniform4fv(mix,layers);
        gl.uniform2fv(accent,landStyle);
      };
    },
    software(photo,data,tiles,scale){
      if(!style)return null;
      if(ocean&&!oceanPixels)oceanPixels=readPixels(ocean);
      if(lakes&&!lakePixels)lakePixels=readPixels(lakes,true);
      return colorize(data,effects,world.mask&&world,photo&&local.mask&&local,oceanPixels,tiles,scale,lakePixels);
    }
  };
}
